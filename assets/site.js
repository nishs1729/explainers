/*
 * Site-wide chrome shared by every page: the theme switch, the top bar and,
 * on explainer pages, the series / "more in this category" navigation.
 * Pages keep their own styles; this file only adds elements styled by site.css.
 * Load it after catalog.js, both with `defer`.
 */
(function () {
  'use strict';
  const root = document.documentElement;
  const KEY = 'xp-theme';
  const SCRIPT = document.currentScript;
  const BASE = new URL('../', SCRIPT ? SCRIPT.src : location.href);   // site root (this file lives in assets/)
  const CAT = window.EXPLAINERS || {site: {title: 'Explainers'}, categories: []};
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;

  /* ---------- theme ---------- */
  function pref() { try { const t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : 'auto'; } catch (e) { return 'auto'; } }
  function effective() { const p = pref(); return p !== 'auto' ? p : (mq && mq.matches ? 'dark' : 'light'); }
  function apply(p) {
    if (p === 'light' || p === 'dark') root.setAttribute('data-theme', p); else root.removeAttribute('data-theme');
  }
  const system = () => (mq && mq.matches ? 'dark' : 'light');
  // Only a choice that differs from the device's setting is stored, so choosing
  // the device's own theme goes back to following the device.
  function setTheme(p) {
    if (p === system()) p = 'auto';
    try { if (p === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, p); } catch (e) {}
    apply(p); syncButtons(); fire();
  }
  function fire() { document.dispatchEvent(new CustomEvent('xp-themechange', {detail: {theme: effective()}})); }
  if (mq) (mq.addEventListener ? mq.addEventListener('change', () => { if (pref() === 'auto') { syncButtons(); fire(); } }) : mq.addListener(() => { if (pref() === 'auto') { syncButtons(); fire(); } }));
  // another tab changed the theme
  window.addEventListener('storage', e => { if (e.key === KEY) { apply(pref()); syncButtons(); fire(); } });
  apply(pref());

  const SUN = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="currentColor"/><g stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/></g></svg>';
  const MOON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.6 10.2A6 6 0 0 1 5.8 2.4a6 6 0 1 0 7.8 7.8z" fill="currentColor"/></svg>';
  // one button: shows where a click takes you (moon in light mode, sun in dark mode)
  function themeSwitch() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'xs-theme';
    b.addEventListener('click', () => setTheme(effective() === 'dark' ? 'light' : 'dark'));
    return b;
  }
  function syncButtons() {
    const dark = effective() === 'dark', label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    document.querySelectorAll('.xs-theme').forEach(b => { b.innerHTML = dark ? SUN : MOON; b.title = label; b.setAttribute('aria-label', label); });
  }

  /* ---------- catalog lookups ---------- */
  const url = path => new URL(path, BASE).href;
  const strip = h => h.split('#')[0].split('?')[0].replace(/\/index\.html$/, '/');
  const here = strip(location.href);
  let current = null, category = null;
  CAT.categories.forEach(c => c.topics.forEach(t => { if (strip(url(t.path)) === here) { current = t; category = c; } }));
  const byId = id => { for (const c of CAT.categories) for (const t of c.topics) if (t.id === id) return t; return null; };
  const seriesOf = (c, t) => (c.series || []).find(s => s.topics.includes(t.id)) || null;

  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));

  /* ---------- top bar ---------- */
  function topBar() {
    const nav = el('nav', 'xs-bar'); nav.setAttribute('aria-label', 'Site');
    const inner = el('div', 'xs-in');
    const crumbs = el('div', 'xs-crumbs');
    crumbs.appendChild(el('a', 'xs-home', esc(CAT.site.title))).href = url('index.html');
    if (category) {
      crumbs.appendChild(el('span', 'xs-sep', '/')).setAttribute('aria-hidden', 'true');
      crumbs.appendChild(el('a', null, esc(category.title))).href = url('index.html#' + category.id);
      const s = seriesOf(category, current);
      if (s) crumbs.appendChild(el('span', 'xs-step', `${esc(s.title)} · ${s.topics.indexOf(current.id) + 1} of ${s.topics.length}`));
    }
    inner.appendChild(crumbs);
    inner.appendChild(themeSwitch());
    nav.appendChild(inner);
    document.body.insertBefore(nav, document.body.firstChild);
  }

  /* ---------- bottom navigation on explainer pages ---------- */
  function bottomNav() {
    const nav = el('nav', 'xs-next'); nav.setAttribute('aria-label', 'More explainers');
    const inner = el('div', 'xs-in');
    const s = seriesOf(category, current);
    if (s) {
      const i = s.topics.indexOf(current.id);
      inner.appendChild(el('p', 'xs-kick', `Series · ${esc(s.title)}`));
      const ol = el('ol', 'xs-steps');
      s.topics.forEach((id, j) => {
        const t = byId(id); if (!t) return;
        const li = el('li', j === i ? 'is-current' : '');
        if (j === i) li.innerHTML = `<span class="xs-n">${j + 1}</span><span>${esc(t.short || t.title)}</span>`;
        else { const a = el('a', null, `<span class="xs-n">${j + 1}</span><span>${esc(t.short || t.title)}</span>`); a.href = url(t.path); li.appendChild(a); }
        if (j === i) li.setAttribute('aria-current', 'page');
        ol.appendChild(li);
      });
      inner.appendChild(ol);
      const pn = el('div', 'xs-pn');
      const card = (t, dir) => {
        const a = el('a', 'xs-card xs-c-' + dir);
        a.href = url(t.path);
        a.innerHTML = `<span class="xs-dir">${dir === 'prev' ? '← Previous' : 'Next →'}</span><strong>${esc(t.title)}</strong><span class="xs-sum">${esc(t.summary)}</span>`;
        return a;
      };
      if (i > 0) pn.appendChild(card(byId(s.topics[i - 1]), 'prev'));
      if (i < s.topics.length - 1) pn.appendChild(card(byId(s.topics[i + 1]), 'next'));
      else { const a = el('a', 'xs-card xs-c-next'); a.href = url('index.html'); a.innerHTML = `<span class="xs-dir">End of the series</span><strong>All explainers</strong><span class="xs-sum">Back to the full collection.</span>`; pn.appendChild(a); }
      inner.appendChild(pn);
    }
    const inSeries = new Set(s ? s.topics : []);
    const more = category.topics.filter(t => t.id !== current.id && !inSeries.has(t.id));
    if (more.length) {
      inner.appendChild(el('p', 'xs-kick', `More in ${esc(category.title)}`));
      const ul = el('ul', 'xs-more');
      more.forEach(t => { const li = el('li'); li.innerHTML = `<a href="${url(t.path)}">${esc(t.title)}</a><span>${esc(t.summary)}</span>`; ul.appendChild(li); });
      inner.appendChild(ul);
    }
    if (!s && !more.length) return;
    nav.appendChild(inner);
    const main = document.querySelector('main');
    if (main && main.parentNode) main.parentNode.insertBefore(nav, main.nextSibling); else document.body.appendChild(nav);
  }

  /* ---------- footer: a random quote and links for browsing ---------- */
  let quotes = null, lastQuote = -1;
  function showQuote(fig) {
    if (!quotes || !quotes.length) return;
    let i; do { i = Math.floor(Math.random() * quotes.length); } while (quotes.length > 1 && i === lastQuote);
    lastQuote = i;
    const x = quotes[i];
    fig.querySelector('blockquote').textContent = '\u201C' + x.q + '\u201D';
    fig.querySelector('figcaption').innerHTML = `${esc(x.a)}${x.s ? `<span class="xs-src">${esc(x.s)}</span>` : ''}`;
    fig.hidden = false;
  }
  function loadQuotes(fig) {
    if (window.XP_QUOTES) { quotes = window.XP_QUOTES; showQuote(fig); return; }
    const sc = document.createElement('script');
    sc.src = url('assets/quotes.js');
    sc.onload = () => { quotes = window.XP_QUOTES || []; showQuote(fig); };
    document.head.appendChild(sc);
  }
  function footer() {
    const all = [];
    CAT.categories.forEach(c => c.topics.forEach(t => all.push(t)));
    const pool = all.filter(t => t !== current);
    const foot = el('footer', 'xs-foot');
    const inner = el('div', 'xs-in');
    // quote
    const fig = el('figure', 'xs-quote');
    fig.hidden = true;
    fig.innerHTML = '<blockquote></blockquote><figcaption></figcaption>';
    const again = el('button', 'xs-again', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Another quote');
    again.type = 'button';
    again.addEventListener('click', () => showQuote(fig));
    fig.appendChild(again);
    inner.appendChild(fig);
    // browse
    const nav = el('nav', 'xs-browse'); nav.setAttribute('aria-label', 'Browse');
    let h = '<p class="xs-kick">Browse</p><ul>';
    CAT.categories.forEach(c => {
      h += `<li><a href="${url('index.html#' + c.id)}">${esc(c.title)}</a> <span class="xs-count">${c.topics.length}</span>`;
      const ss = (c.series || []).filter(s => s.topics.length);
      if (ss.length) {
        h += '<ul>';
        ss.forEach(s => { const first = byId(s.topics[0]); if (first) h += `<li><a href="${url(first.path)}">${esc(s.title)}</a> <span class="xs-count">${s.topics.length} parts</span></li>`; });
        h += '</ul>';
      }
      h += '</li>';
    });
    h += `<li><a href="${url('index.html')}">All explainers</a></li></ul>`;
    nav.innerHTML = h;
    if (pool.length) {
      const r = el('a', 'xs-random', '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="5.5" cy="5.5" r="1.1" fill="currentColor"/><circle cx="10.5" cy="10.5" r="1.1" fill="currentColor"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/></svg>Surprise me');
      const pick = () => { r.href = url(pool[Math.floor(Math.random() * pool.length)].path); };
      pick();
      r.addEventListener('click', pick);   // a fresh pick each time, set before the browser follows the link
      nav.appendChild(r);
    }
    if (CAT.site.repo) {
      const g = el('a', 'xs-repo', '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>Source on GitHub');
      g.href = CAT.site.repo;
      nav.appendChild(g);
    }
    inner.appendChild(nav);
    foot.appendChild(inner);
    // replace the page's own footer, if it has one
    const old = [...document.body.children].reverse().find(n => n.tagName === 'FOOTER');
    if (old) old.replaceWith(foot); else document.body.appendChild(foot);
    loadQuotes(fig);
  }

  function init() {
    topBar();
    if (current) bottomNav();
    footer();
    syncButtons();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.XP = Object.assign(window.XP || {}, {catalog: CAT, base: BASE, url, effectiveTheme: effective, setTheme, byId, seriesOf, esc});
})();
