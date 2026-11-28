#!/usr/bin/env python3
"""Verify every explainer page in headless Chrome via CDP.

Usage:
    python3 tools/verify.py --baseline /tmp/xp-base   # capture baseline screenshots & run checks
    python3 tools/verify.py --compare  /tmp/xp-base   # check runtime & diff against baseline
    python3 tools/verify.py                           # runtime/DOM/quiz checks only
"""
import argparse, asyncio, base64, json, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from PIL import Image, ImageChops
import websockets

ROOT = Path(__file__).resolve().parent.parent


def load_catalog():
    src = (ROOT / "assets" / "catalog.js").read_text()
    body = src[src.rindex("window.EXPLAINERS =") + len("window.EXPLAINERS ="):].strip().rstrip(";")
    return json.loads(body)


def find_chrome():
    for name in ("google-chrome", "chromium", "chromium-browser", "google-chrome-stable"):
        p = shutil.which(name)
        if p:
            return p
    sys.exit("verify.py: no Chrome/Chromium found on PATH")


class CDP:
    def __init__(self, ws):
        self.ws = ws
        self.seq = 0
        self.pending = {}
        self.events = []
        self._task = asyncio.create_task(self._reader())

    async def _reader(self):
        try:
            async for raw in self.ws:
                msg = json.loads(raw)
                if "id" in msg:
                    fut = self.pending.pop(msg["id"], None)
                    if fut and not fut.done():
                        fut.set_result(msg)
                else:
                    self.events.append(msg)
        except Exception:
            pass

    async def call(self, method, params=None):
        self.seq += 1
        mid = self.seq
        fut = asyncio.get_running_loop().create_future()
        self.pending[mid] = fut
        await self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        res = await asyncio.wait_for(fut, timeout=20)
        if "error" in res:
            raise RuntimeError(f"CDP {method}: {res['error']}")
        return res.get("result", {})

    async def eval(self, expr):
        r = await self.call("Runtime.evaluate", {
            "expression": expr,
            "returnByValue": True,
            "awaitPromise": True,
        })
        if "exceptionDetails" in r:
            raise RuntimeError(f"JS eval error: {r['exceptionDetails']}")
        return r.get("result", {}).get("value")

    async def close(self):
        self._task.cancel()


async def run_checks(args):
    cat = load_catalog()
    pages = [{"id": "index", "path": "index.html", "preview": {}}]
    for c in cat["categories"]:
        pages.extend(c["topics"])

    if args.only:
        want = set(args.only)
        pages = [p for p in pages if p["id"] in want]
        if not pages:
            sys.exit(f"No matching pages for {sorted(want)}")

    out_dir = Path(args.baseline or args.compare) if (args.baseline or args.compare) else None
    if args.baseline:
        out_dir.mkdir(parents=True, exist_ok=True)

    user_data = tempfile.mkdtemp(prefix="xp-verify-")
    chrome = subprocess.Popen(
        [
            find_chrome(),
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--remote-debugging-port=0",
            "--allow-file-access-from-files",
            "--hide-scrollbars",
            f"--user-data-dir={user_data}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )

    ws_url = None
    try:
        devtools_file = Path(user_data) / "DevToolsActivePort"
        for _ in range(100):
            if devtools_file.exists():
                lines = devtools_file.read_text().splitlines()
                if len(lines) >= 2:
                    ws_url = f"ws://127.0.0.1:{lines[0]}{lines[1]}"
                    break
            await asyncio.sleep(0.05)
        if not ws_url:
            err = chrome.stderr.read().decode(errors="replace")[-1000:]
            sys.exit(f"Chrome did not open DevToolsActivePort:\n{err}")

        failures = []
        diffs = []
        async with websockets.connect(ws_url, max_size=32 * 1024 * 1024) as browser_ws:
            browser = CDP(browser_ws)
            await browser.call("Target.setDiscoverTargets", {"discover": True})
            tgt = await browser.call("Target.createTarget", {"url": "about:blank"})
            tid = tgt["targetId"]
            # Connect to page target
            port = ws_url.split(":")[2].split("/")[0]
            page_ws_url = f"ws://127.0.0.1:{port}/devtools/page/{tid}"
            async with websockets.connect(page_ws_url, max_size=32 * 1024 * 1024) as page_ws:
                cdp = CDP(page_ws)
                await cdp.call("Page.enable")
                await cdp.call("Runtime.enable")
                await cdp.call("Emulation.setDeviceMetricsOverride", {
                    "width": 1000, "height": 900, "deviceScaleFactor": 1, "mobile": False
                })
                await cdp.call("Emulation.setEmulatedMedia", {
                    "features": [{"name": "prefers-reduced-motion", "value": "reduce"}]
                })

                themes = ("light", "dark") if (args.baseline or args.compare) else ("light",)
                seed_js = """
                (() => {
                  let s = 123456789;
                  Math.random = function() {
                    s = (s + 0x6D2B79F5) | 0;
                    let t = Math.imul(s ^ (s >>> 15), 1 | s);
                    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
                    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
                  };
                })();
                """
                for topic in pages:
                    page_path = (ROOT / topic["path"]).resolve()
                    url = page_path.as_uri()
                    for theme in themes:
                        cdp.events.clear()
                        reg = await cdp.call("Page.addScriptToEvaluateOnNewDocument", {
                            "source": f"try{{localStorage.setItem('xp-theme',{json.dumps(theme)})}}catch(e){{}}\n{seed_js}"
                        })
                        await cdp.call("Page.navigate", {"url": url})
                        # wait for loadEventFired
                        for _ in range(150):
                            if any(e.get("method") == "Page.loadEventFired" for e in cdp.events):
                                break
                            await asyncio.sleep(0.05)
                        await asyncio.sleep(0.35)
                        await cdp.call("Page.removeScriptToEvaluateOnNewDocument", {"identifier": reg["identifier"]})

                        # Check DOM, canvases, top bar, footer
                        clicks = topic.get("preview", {}).get("click", [])
                        info = await cdp.eval(f"""(() => {{
                          const errs = [];
                          const canvases = Array.from(document.querySelectorAll('canvas'));
                          const zeroCanvases = canvases.filter(c => {{
                            if (c.closest('[hidden]') || getComputedStyle(c).display === 'none') return false;
                            const r = c.getBoundingClientRect();
                            return r.width === 0 || r.height === 0 || c.width === 0 || c.height === 0;
                          }}).map(c => c.id || '(unnamed)');
                          const hasBar = !!document.querySelector('.xs-bar');
                          const hasFoot = !!document.querySelector('.xs-foot');
                          const clicks = {json.dumps(clicks)};
                          clicks.forEach(s => {{ const b = document.querySelector(s); if (b) b.click(); }});
                          return {{
                            theme: document.documentElement.getAttribute('data-theme'),
                            canvasCount: canvases.length,
                            zeroCanvases,
                            hasBar,
                            hasFoot,
                            hasQuiz: !!document.querySelector('#quiz'),
                            quizItems: document.querySelectorAll('#quiz .qitem').length
                          }};
                        }})()""")
                        await asyncio.sleep(0.25)

                        # Check exceptions and console.error
                        js_errors = []
                        for ev in cdp.events:
                            m = ev.get("method")
                            p = ev.get("params", {})
                            if m == "Runtime.exceptionThrown":
                                d = p.get("exceptionDetails", {})
                                txt = d.get("text", "")
                                exc = d.get("exception", {}).get("description", "")
                                js_errors.append(f"{txt} {exc}".strip())
                            elif m == "Runtime.consoleAPICalled" and p.get("type") == "error":
                                args_txt = " ".join(a.get("value", a.get("description", "")) for a in p.get("args", []))
                                # ignore offline CDN warnings if any? Wait: record them explicitly
                                js_errors.append(f"console.error: {args_txt}")

                        if js_errors:
                            failures.append(f"{topic['id']} ({theme}): JS errors: {js_errors}")
                        if info["zeroCanvases"]:
                            failures.append(f"{topic['id']} ({theme}): zero-size canvases: {info['zeroCanvases']}")
                        if topic["id"] != "index" and (not info["hasBar"] or not info["hasFoot"]):
                            failures.append(f"{topic['id']} ({theme}): missing site chrome bar={info['hasBar']} foot={info['hasFoot']}")

                        # Screenshot capture (before mutating quiz)
                        if out_dir is not None:
                            shot_path = out_dir / f"{topic['id']}-{theme}.png"
                            full_h = await cdp.eval("Math.min(14000, Math.max(900, document.documentElement.scrollHeight))")
                            shot = await cdp.call("Page.captureScreenshot", {
                                "format": "png",
                                "captureBeyondViewport": True,
                                "clip": {"x": 0, "y": 0, "width": 1000, "height": full_h, "scale": 1},
                            })
                            raw = base64.b64decode(shot["data"])
                            if args.baseline:
                                shot_path.write_bytes(raw)
                            elif args.compare:
                                if not shot_path.exists():
                                    failures.append(f"{topic['id']} ({theme}): missing baseline {shot_path}")
                                else:
                                    cur_tmp = out_dir / f"_cur_{topic['id']}-{theme}.png"
                                    cur_tmp.write_bytes(raw)
                                    im1 = Image.open(shot_path).convert("RGB")
                                    im2 = Image.open(cur_tmp).convert("RGB")
                                    cur_tmp.unlink()
                                    if im1.size != im2.size:
                                        diffs.append(f"{topic['id']} ({theme}): size changed {im1.size} -> {im2.size}")
                                    else:
                                        diff = ImageChops.difference(im1, im2)
                                        bbox = diff.getbbox()
                                        if bbox:
                                            # compute % pixels differing by > 8 in any channel
                                            px = diff.get_flattened_data() if hasattr(diff, "get_flattened_data") else diff.getdata()
                                            changed = sum(1 for r, g, b in px if r > 8 or g > 8 or b > 8)
                                            pct_diff = 100.0 * changed / (im1.width * im1.height)
                                            if pct_diff > args.max_diff:
                                                diffs.append(f"{topic['id']} ({theme}): {pct_diff:.2f}% pixels changed")

                        # Test quiz interaction on light pass
                        if theme == "light" and info["hasQuiz"]:
                            qres = await cdp.eval("""(() => {
                              const item = document.querySelector('#quiz .qitem');
                              if (!item) return {ok: false, reason: 'no .qitem'};
                              const btn = item.querySelector('button');
                              if (!btn) return {ok: false, reason: 'no button'};
                              btn.click();
                              const exp = item.querySelector('.qexp');
                              const score = document.querySelector('#quizScore');
                              return {
                                ok: !!exp && !exp.hidden && !!score && score.textContent.trim().length > 0,
                                expText: exp ? exp.textContent.slice(0, 40) : '',
                                scoreText: score ? score.textContent : ''
                              };
                            })()""")
                            if not qres["ok"]:
                                failures.append(f"{topic['id']} ({theme}): quiz click failed: {qres}")

                await cdp.close()
            await browser.close()

        print(f"Checked {len(pages)} pages ({len(themes)} theme(s) each): {len(failures)} failures, {len(diffs)} visual diffs")
        for f in failures:
            print("FAIL:", f)
        for d in diffs:
            print("DIFF:", d)
        if failures or diffs:
            sys.exit(1)
    finally:
        chrome.terminate()
        try:
            chrome.wait(timeout=5)
        except Exception:
            chrome.kill()
        shutil.rmtree(user_data, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--baseline", help="Directory to write baseline screenshots")
    ap.add_argument("--compare", help="Directory of baseline screenshots to compare against")
    ap.add_argument("--max-diff", type=float, default=1.5, help="Max allowed changed pixel %% (random sims may differ slightly)")
    ap.add_argument("only", nargs="*", help="Optional topic ids to check")
    args = ap.parse_args()
    asyncio.run(run_checks(args))


if __name__ == "__main__":
    main()
