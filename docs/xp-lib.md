# XP API reference (read this instead of assets/*.js)

## XP.lib (assets/explainer.js) — `const {…} = XP.lib;`
DOM/fmt: `$(sel,root)` `$$(sel,root)→[]` `root` `C('--token')→css value` `clamp(x,a,b)` `f1..f4(x)→toFixed` `fmtN` (int or ≤2dp) `pct(x)→'12.3%'` `pp(x)→'12.34%'` `comma(n)`=`nf(n)` `fmtSig(x)` `SANS MONO RM(reduced motion) TAU SQ2PI`
KaTeX: `tex(el, s, display)`; auto-render of `$$…$$` and `\(…\)` runs on load if KaTeX auto-render is loaded. `markOverflow markAllOverflow`
Canvas lifecycle: `fit(canvas)→{ctx,w,h}` (HiDPI, clears; call at top of every draw) · `redraws.push(draw)` (rerun on resize/theme change) · `redrawAll()` · `setH(cv, widePx, narrowPx)` (<560px wide → narrow) · `onScreen(el, cb(isVisible))`
Controls: `bindRange(input, out, cb(v), fmtOrDecimals)` (calls once) · `setRange(input,v)` · `pickBtns(attr, cb(value))` for `[data-attr]` button groups (toggles .on/aria-pressed) · `pressSeg(sel, attr, v)` set pressed state
Axes:
- `cax(ctx,w,h,{xmin=0,xmax,ymax,left=44,right=12,top=12,bottom=24,yticks,ny=4,yfmt,xfmt,xgap=58,ygrid,xlabels,yscale(Y0,Y1)})→{X0,X1,Y0,Y1,xs(x),ixs(px),ys(v)}` continuous axes + grid
- `frame(ctx,w,h,{lo,hi,ymax,left=40,top=12,ny=3,yfmt,grid,step,minLabel,lab(k),lmin,lmax})→{X0,X1,Y0,Y1,bw,xc(k),xr(x),ys}` integer/bar axes; `probFrame` = frame with left 44, ny 4
- `niceTicks(max,count)` `ticksIn(lo,hi,count)` `stepFmt(ticks)→fmt` `intStep(px,minPx)` `yGrid(ctx,X0,X1,ys,ticks,fmt)` `xAxis(ctx,X0,X1,Y0,lo,hi,fmt)` `clipTo(ctx,A)` (then ctx.restore())
Marks: `dot(ctx,x,y,r)` (uses current fillStyle) · `ring(ctx,x,y,r,color,lw=1.5)` · `vline(ctx,x,y0,y1,color,dash,lw=1.5)` · `hline(ctx,x0,x1,y,color,lw=1)` · `dashH(ctx,x0,x1,y,color,lw)` · `seg(ctx,x0,y0,x1,y1,color,lw,dash,alpha)` · `bar(ctx,x,w,y,Y0,color)` · `roundRect(ctx,x,y,w,h,r)` · `drawBars(ctx,F,lo,hi,val(k),color|fn,frac=.8)` · `pathFn(ctx,A,f,x0,x1,n)` (then stroke) · `fillFn(ctx,A,f,x0,x1,color,n)` · `drawHistDensity(ctx,A,counts,bw,n,color)` (bins from 0) · `histDraw(ctx,A,counts,x0,bw,n,color)` · `histMax(counts,bw,n)`
Text: `txt(ctx,s,x,y,color,align='left',font='11px MONO',base='top')` · `panelTitle(ctx,s,x,y,color=--ink-2)` · `label(ctx,x,y,text,color,X0,X1)` (flips side past middle) · `tag(ctx,text,x,y,color,align)` (text on surface box) · `tagAt(ctx,text,x,y,color,X0,X1)` (keeps inside) · `emptyNote(ctx,w,h,text)`
Random: `rng(seed)→()=>[0,1)` seeded · `gauss()` `gaussS()` N(0,1) · `expS()` · `gammaS(a)` · `poisS(λ)` · `binom(n,p)` · `flips(n)→[0/1]` · `shuffled(arr)` · `longestRun(a)→{len,start}` · `switches(a)` · `corr(x,y)`
Math: `erfc` `Phi(z)` `phi(z)` `nPDF(x,m,s)` `lf(n)=ln n!` `lgam`(=`gammaln`) `lchoose(n,k)` `gammaPQ(a,x)→[P,Q]` `gammaP(a,x)` `gammaQuantile(a,p)` `gPDF(t,a,λ)` `gCDF(t,a,λ)` `gQ(a,λ,p)` `gYmax(a,λ,x1)` `poisPMF(λ,k)` `betacf` `ibeta(x,a,b)` (regularized incomplete beta = Beta CDF)
Quiz: `XP.quiz(Q, {box:'#quiz', score:'#quizScore', yes, no, labels})`, `Q=[{s:'question html', o:['opt',…], a:correctIndex, e:'explanation'}]`; yes/no mode: `a` is boolean.

## Other globals
- `XP.data` from datasets.js: `GALTON` (string), `SONS[{mp,h}]` (inches), `SLEEP` (paired diffs), `SLEEP_D1`, `SLEEP_D2`, `BIKES[{t (°C), y (casual rentals), work (0/1)}]` (731 days, Capital Bikeshare 2011–12)
- penguins.js `XP.data.PENGUINS` · digits.js `DIGITS{n,X,y}` (8×8, 0–16) · digits32.js `DIGITS32{n,X,y}` · digit-maps.js `DIGIT_MAPS{TSNE,UMAP,PERP}` · digit-parts.js `DIGIT_PARTS` · portrait.js `PORTRAIT{w,h,px}` · voices.js `VOICES{rate,n,clips[{x,text,who}]}` · europe-genes.js `EUROPE{countries,n,k,who,pcs,eval,total,land,borders}`. Never open these files; the header comment (`head -12 file`) says the row format.
- linalg.js `XP.linalg = {eigSym, svd}` (`sed -n 1,25p assets/linalg.js` for signatures)
- stage.js `XP.stage = {Stage, Stage3, Timeline, matrixUI, controls, link, nextFrame, ease, m:{eye,copy,mul,apply,det2,det3,inv2,lerp,rot2,rot3,axisAngle3,sv2,interp2,ease,fmt,parseNum}}`; usage in its header (`sed -n 1,20p assets/stage.js`); a page using it: data-science/pca.html

## Theme tokens (CSS vars, read in JS with C())
`--bg --surface --surface-2 --ink --ink-2 --ink-3 --line --accent(-soft) --gold(-soft) --one(-soft) --zero(-soft) --cat-1..3 --axis-1..3 --serif --sans --mono`. Meaning: real data --accent; chance/simulated --ink-3; reader's guess --gold; right/wrong & heads/tails --one/--zero.

## Markup classes (assets/explainer.css)
Page: `header.hero > p.kicker, h1, p.lede, div.hero-play(p.ask, canvas, .legend, .controls, p.hint)` · `nav.toc > ol > li > a[href=#id]` · `section#id > div.secnum('01'), h2, p…` · `h3`
Widget: `div.widget > p.widget-title('★ …' for centrepiece), div.controls, canvas[style=height:Npx][role=img][aria-label], div.legend, div.readout[aria-live=polite]`
Controls: `label.ctrl text <input type=range id><output id>` · `button.btn(.primary|.on|.guess|.right|.wrong)` · `div.seg[role=group] > button.btn[data-x][aria-pressed]` · `button.linkbtn` · `div.sticky-ctrl`
Legend swatches: `.legend > span > i.sw.dot|.sw.line|.sw.dash[style=background|border-color:var(--x)] + span`
Readout bits: `b`, `.ok`, `.warn`, `.gd`; `.msg`; `canvas.pick|.tap` (pointer cursors)
Text blocks: `.callout`, `.cap`, `.muted`, `small`, `em.term`, `details>summary`, `.mathbox`, `.facts>li`, `.datarow`, `.cast-q`, `.pair>.mcap`, `.minis>.mini>.mcap`, `.table-wrap>table.summary`
Uses: `div.cards > div.card > h4, p` (also `.card .f`, `.card .v` for stat cards)
Quiz: `<div class="widget"><div class="quiz" id="quiz"></div><div class="readout" id="quizScore" style="margin-top:10px" aria-live="polite"></div></div>`
