/*
 * Home page: renders the sidebar (categories + series), the series overview
 * (default), filtered category/series views, or full-catalog search/list views.
 * Load after catalog.js and site.js.
 */
(function () {
  'use strict';
  const XP = window.XP, CAT = XP.catalog, esc = XP.esc;
  const VKEY = 'xp-view', CKEY = 'xp-collapsed';
  const $ = s => document.querySelector(s);
  const content = $('#content'), q = $('#q'), empty = $('#empty');
  const sideNav = $('#sideNav'), sideTog = $('#sideTog'), sideLabel = $('#sideLabel'), scopeNote = $('#scopeNote');

  $('#siteTitle').textContent = CAT.site.title;
  $('#siteTagline').textContent = CAT.site.tagline || '';
  document.title = CAT.site.title;

  let view = 'cards';
  try { if (localStorage.getItem(VKEY) === 'list') view = 'list'; } catch (e) {}

  let collapsed = new Set();
  try { collapsed = new Set(JSON.parse(localStorage.getItem(CKEY) || '[]')); } catch (e) {}
  const saveCollapsed = () => { try { localStorage.setItem(CKEY, JSON.stringify([...collapsed])); } catch (e) {} };

  const CHEV = '<svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const plural = (n, w, p) => `${n} ${n === 1 ? w : (p || w + 's')}`;
  const thumbSrc = t => XP.url(`assets/thumbs/${t.id}-${XP.effectiveTheme()}.png`);
  const catById = id => CAT.categories.find(c => c.id === id) || null;

  // groups: each series in order, then any standalone topics not in a series
  function groups(c) {
    const out = [], used = new Set();
    (c.series || []).forEach(s => {
      const topics = s.topics.map(id => c.topics.find(t => t.id === id)).filter(Boolean);
      topics.forEach(t => used.add(t.id));
      if (topics.length) out.push({series: s, topics});
    });
    const rest = c.topics.filter(t => !used.has(t.id));
    if (rest.length) out.push({series: null, topics: rest});
    return out;
  }

  function parseHash(raw) {
    const h = decodeURIComponent((raw || '').replace(/^#/, '')).trim();
    if (!h || h === 'overview') return {kind: 'overview'};
    if (h === 'all') return {kind: 'all'};
    const slash = h.indexOf('/');
    if (slash > 0) {
      const catId = h.slice(0, slash), sid = h.slice(slash + 1);
      const c = catById(catId);
      if (c) {
        if (sid === 'more' && groups(c).some(g => !g.series)) return {kind: 'series', catId, seriesId: 'more'};
        if ((c.series || []).some(s => s.id === sid)) return {kind: 'series', catId, seriesId: sid};
        return {kind: 'cat', catId};
      }
    }
    if (catById(h)) return {kind: 'cat', catId: h};
    return {kind: 'overview'};
  }

  function routeLabel(r) {
    if (r.kind === 'all') return 'All explainers';
    if (r.kind === 'cat') {
      const c = catById(r.catId);
      return c ? c.title : 'Series overview';
    }
    if (r.kind === 'series') {
      const c = catById(r.catId);
      if (!c) return 'Series overview';
      if (r.seriesId === 'more') return `More in ${c.title}`;
      const s = (c.series || []).find(x => x.id === r.seriesId);
      return s ? s.title : c.title;
    }
    return 'Series overview';
  }

  let route = parseHash(location.hash);

  function toggle(tag, key, label, bodyId, searching) {
    const open = searching || !collapsed.has(key);
    return `<${tag} class="tog-h"><button type="button" class="tog" data-key="${esc(key)}" aria-expanded="${open}" aria-controls="${bodyId}"${searching ? ' disabled' : ''}>${CHEV}<span>${esc(label)}</span></button></${tag}>`;
  }

  function matches(t, c, s, terms) {
    if (!terms.length) return true;
    const hay = [t.title, t.short, t.summary, (t.tags || []).join(' '), c.title, s ? s.title : ''].join(' ').toLowerCase();
    return terms.every(w => hay.includes(w));
  }

  function thumbHTML(t, cls) {
    return `<div class="${cls}"><span class="ph" aria-hidden="true">${esc((t.short || t.title).charAt(0))}</span>` +
      `<img src="${thumbSrc(t)}" alt="" loading="lazy" data-thumb="${esc(t.id)}" onerror="this.remove()"></div>`;
  }

  function cardHTML(t, part) {
    return `<li><a class="card" href="${XP.url(t.path)}">${thumbHTML(t, 'thumb')}` +
      `<div class="card-body">${part ? `<span class="part">Part ${part}</span>` : ''}<h4>${esc(t.title)}</h4><p>${esc(t.summary)}</p>` +
      `${(t.tags || []).length ? `<div class="tags">${t.tags.slice(0, 3).map(g => `<span>${esc(g)}</span>`).join('')}</div>` : ''}</div>` +
      `</a></li>`;
  }

  function rowHTML(t, part) {
    return `<li>${part ? `<span class="num">${part}</span>` : ''}<a href="${XP.url(t.path)}">${esc(t.title)}</a><p>${esc(t.summary)}</p></li>`;
  }

  function topicListHTML(items, ordered) {
    return view === 'cards'
      ? `<ul class="grid">${items.map(x => cardHTML(x.t, x.part)).join('')}</ul>`
      : `<${ordered ? 'ol' : 'ul'} class="list${ordered ? '' : ' unordered'}">${items.map(x => rowHTML(x.t, x.part)).join('')}</${ordered ? 'ol' : 'ul'}>`;
  }

  function mosaicTopics(topics) {
    const n = topics.length;
    if (n <= 4) return topics;
    const idxs = [0, Math.round((n - 1) / 3), Math.round((2 * (n - 1)) / 3), n - 1];
    return [...new Set(idxs)].map(i => topics[i]);
  }

  function seriesCardHTML(c, g) {
    const s = g.series;
    const sid = s ? s.id : 'more';
    const href = `#${esc(c.id)}/${esc(sid)}`;
    const title = s ? s.title : `More in ${c.title}`;
    const blurb = s ? s.blurb : '';
    const meta = s ? `${plural(g.topics.length, 'part')} · read in order` : plural(g.topics.length, 'explainer');
    const pics = mosaicTopics(g.topics);
    const first = g.topics[0];
    const parts = g.topics.map((t, i) => `<li><a href="${XP.url(t.path)}"><span class="s-n">${s ? i + 1 : '·'}</span><span>${esc(t.short || t.title)}</span></a></li>`).join('');
    return `<article class="s-card">` +
      `<a class="s-mosaic n-${pics.length}" href="${href}" aria-label="Open ${esc(title)}">${pics.map(t => thumbHTML(t, 's-cell')).join('')}</a>` +
      `<div class="s-body"><div class="s-head"><a class="s-title" href="${href}"><h3>${esc(title)}</h3></a><span class="meta">${meta}</span></div>` +
      `${blurb ? `<p class="s-blurb">${esc(blurb)}</p>` : ''}` +
      `<ol class="s-parts">${parts}</ol>` +
      `<div class="s-foot"><a class="s-open" href="${href}">Browse ${plural(g.topics.length, 'explainer')} →</a>` +
      `${s && first ? `<a class="s-start" href="${XP.url(first.path)}">Start at Part 1: ${esc(first.short || first.title)}</a>` : ''}</div>` +
      `</div></article>`;
  }

  function renderOverview() {
    return CAT.categories.map(c => {
      const gs = groups(c);
      const sc = gs.filter(g => g.series).length;
      const meta = sc ? `${plural(sc, 'series', 'series')} · ${plural(c.topics.length, 'explainer')}` : plural(c.topics.length, 'explainer');
      return `<section class="cat" id="cat-${esc(c.id)}">` +
        `<div class="cat-head"><h2>${esc(c.title)}</h2><span class="meta">${meta}</span></div>` +
        `<div class="cat-body">${c.blurb ? `<p class="blurb">${esc(c.blurb)}</p>` : ''}` +
        `<div class="s-list">${gs.map(g => seriesCardHTML(c, g)).join('')}</div>` +
        `</div></section>`;
    }).join('');
  }

  function renderSeriesPage(c, g) {
    const s = g.series;
    const title = s ? s.title : `More in ${c.title}`;
    const blurb = s ? s.blurb : c.blurb;
    const meta = s ? `${plural(g.topics.length, 'part')} · read in order` : plural(g.topics.length, 'explainer');
    const items = g.topics.map((t, i) => ({t, part: s ? i + 1 : 0}));
    return `<section class="cat">` +
      `<p class="cat-kick"><a href="#${esc(c.id)}">${esc(c.title)}</a> · ${s ? 'Series' : 'Standalone'}</p>` +
      `<div class="cat-head"><h2>${esc(title)}</h2><span class="meta">${meta}</span></div>` +
      `<div class="cat-body">${blurb ? `<p class="blurb">${esc(blurb)}</p>` : ''}` +
      `<div class="group">${topicListHTML(items, !!s)}</div>` +
      `</div></section>`;
  }

  function renderCatalog(cats, terms, allowCollapse) {
    const searching = terms.length > 0;
    let html = '', shown = 0;
    cats.forEach(c => {
      let body = '', count = 0;
      const gs = groups(c), multi = gs.length > 1;
      gs.forEach(g => {
        const s = g.series;
        const items = g.topics.map((t, i) => ({t, part: s ? i + 1 : 0})).filter(x => matches(x.t, c, s, terms));
        if (!items.length) return;
        shown += items.length; count += items.length;
        const list = topicListHTML(items, !!s);
        if (s) {
          const key = `series:${c.id}/${s.id}`, id = `gb-${c.id}-${s.id}`, open = !allowCollapse || searching || !collapsed.has(key);
          const head = allowCollapse
            ? toggle('h3', key, s.title, id, searching)
            : `<h3><a href="#${esc(c.id)}/${esc(s.id)}">${esc(s.title)}</a></h3>`;
          body += `<div class="group"><div class="group-head">${head}<span class="meta">${plural(g.topics.length, 'part')} · read in order</span></div>` +
            `<div class="group-body" id="${id}"${open ? '' : ' hidden'}>${s.blurb ? `<p class="blurb">${esc(s.blurb)}</p>` : ''}${list}</div></div>`;
        } else {
          body += `<div class="group">${multi ? `<div class="group-head"><h3>More in ${esc(c.title)}</h3></div>` : ''}${list}</div>`;
        }
      });
      if (!body) return;
      const key = `cat:${c.id}`, id = `cb-${c.id}`, open = !allowCollapse || searching || !collapsed.has(key);
      const head = allowCollapse
        ? toggle('h2', key, c.title, id, searching)
        : `<h2>${esc(c.title)}</h2>`;
      html += `<section class="cat" id="cat-${esc(c.id)}"><div class="cat-head">${head}<span class="meta">${plural(searching ? count : c.topics.length, 'explainer')}</span></div>` +
        `<div class="cat-body" id="${id}"${open ? '' : ' hidden'}>${c.blurb ? `<p class="blurb">${esc(c.blurb)}</p>` : ''}${body}</div></section>`;
    });
    return {html, shown};
  }

  function countMatches(terms) {
    let totalTopics = 0, totalSeries = 0, totalMatches = 0;
    const byCat = new Map(), byGroup = new Map();
    CAT.categories.forEach(c => {
      totalTopics += c.topics.length;
      let catMatches = 0;
      groups(c).forEach(g => {
        const sid = g.series ? g.series.id : 'more';
        if (g.series) totalSeries++;
        const n = g.topics.filter(t => matches(t, c, g.series, terms)).length;
        byGroup.set(`${c.id}/${sid}`, n);
        catMatches += n;
      });
      byCat.set(c.id, catMatches);
      totalMatches += catMatches;
    });
    return {totalTopics, totalSeries, totalMatches, byCat, byGroup};
  }

  function sideLink(href, label, count, active, cls, dim) {
    return `<a class="side-link${cls ? ' ' + cls : ''}${active ? ' is-active' : ''}${dim ? ' is-dim' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}>` +
      `<span>${esc(label)}</span><span class="side-n">${count}</span></a>`;
  }

  function renderSidebar(searching, counts) {
    const isOv = !searching && route.kind === 'overview';
    const isAll = route.kind === 'all' || (searching && route.kind === 'overview');
    let html = `<div class="side-top">` +
      sideLink('#overview', 'Series overview', counts.totalSeries, isOv, '', false) +
      sideLink('#all', searching ? 'All matches' : 'All explainers', searching ? counts.totalMatches : counts.totalTopics, isAll, '', searching && counts.totalMatches === 0) +
      `</div><div class="side-sec"><p class="side-kick">Categories</p><ul class="side-cats">`;
    CAT.categories.forEach(c => {
      const catCount = searching ? counts.byCat.get(c.id) : c.topics.length;
      const catActive = route.kind === 'cat' && route.catId === c.id;
      html += `<li>${sideLink('#' + esc(c.id), c.title, catCount, catActive, 'is-cat', searching && catCount === 0)}`;
      const gs = groups(c);
      if (gs.length) {
        html += '<ul class="side-sub">';
        gs.forEach(g => {
          const sid = g.series ? g.series.id : 'more';
          const label = g.series ? g.series.title : `More in ${c.title}`;
          const gCount = searching ? counts.byGroup.get(`${c.id}/${sid}`) : g.topics.length;
          const gActive = route.kind === 'series' && route.catId === c.id && route.seriesId === sid;
          html += `<li>${sideLink(`#${esc(c.id)}/${esc(sid)}`, label, gCount, gActive, '', searching && gCount === 0)}</li>`;
        });
        html += '</ul>';
      }
      html += '</li>';
    });
    html += '</ul></div>';
    sideNav.innerHTML = html;
    sideLabel.textContent = searching && route.kind === 'overview' ? 'All matches' : routeLabel(route);
  }

  function render() {
    const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const searching = terms.length > 0;
    const counts = countMatches(terms);

    renderSidebar(searching, counts);
    scopeNote.innerHTML = '';

    let html = '', shown = 1;
    if (!searching) {
      if (route.kind === 'overview') {
        html = renderOverview();
      } else if (route.kind === 'all') {
        const res = renderCatalog(CAT.categories, [], true);
        html = res.html; shown = res.shown;
      } else if (route.kind === 'cat') {
        const c = catById(route.catId);
        const res = renderCatalog(c ? [c] : CAT.categories, [], true);
        html = res.html; shown = res.shown;
      } else if (route.kind === 'series') {
        const c = catById(route.catId);
        const g = c && groups(c).find(x => (x.series ? x.series.id : 'more') === route.seriesId);
        html = (c && g) ? renderSeriesPage(c, g) : renderOverview();
      }
    } else {
      // Searching: scope to active category/series if selected, with a clear path to widen
      const scoped = route.kind === 'cat' || route.kind === 'series';
      let cats = CAT.categories;
      if (route.kind === 'cat') {
        const c = catById(route.catId); if (c) cats = [c];
      } else if (route.kind === 'series') {
        const c = catById(route.catId);
        const g = c && groups(c).find(x => (x.series ? x.series.id : 'more') === route.seriesId);
        if (c && g) cats = [{...c, series: g.series ? [g.series] : [], topics: g.topics}];
      }
      const res = renderCatalog(cats, terms, false);
      if (scoped && res.shown === 0 && counts.totalMatches > 0) {
        const allRes = renderCatalog(CAT.categories, terms, false);
        html = allRes.html; shown = allRes.shown;
        scopeNote.innerHTML = `<div class="scope-note"><span>No matches in <strong>${esc(routeLabel(route))}</strong> — showing all ${plural(counts.totalMatches, 'match', 'matches')} across the collection.</span><button type="button" data-widen>Switch to All matches</button></div>`;
      } else {
        html = res.html; shown = res.shown;
        if (scoped && counts.totalMatches > res.shown) {
          scopeNote.innerHTML = `<div class="scope-note"><span>Filtered to <strong>${esc(routeLabel(route))}</strong> (${plural(res.shown, 'match', 'matches')}).</span><button type="button" data-widen>Show all ${plural(counts.totalMatches, 'match', 'matches')}</button></div>`;
        }
      }
    }

    content.innerHTML = html;
    empty.hidden = shown > 0;
    document.body.dataset.view = view;
    document.querySelectorAll('.views button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  }

  // mobile drawer toggle
  const mqMobile = window.matchMedia('(max-width: 860px)');
  function setDrawer(open) {
    sideTog.setAttribute('aria-expanded', String(open));
    sideNav.hidden = mqMobile.matches && !open;
  }
  const syncDrawer = () => setDrawer(false);
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', syncDrawer); else mqMobile.addListener(syncDrawer);
  sideTog.addEventListener('click', () => setDrawer(sideTog.getAttribute('aria-expanded') !== 'true'));

  function navigateTo(hash, scrollTop) {
    const next = parseHash(hash);
    route = next;
    if (mqMobile.matches) setDrawer(false);
    render();
    if (scrollTop && window.scrollY > 180) window.scrollTo({top: 0, behavior: 'auto'});
  }

  window.addEventListener('hashchange', () => navigateTo(location.hash, true));

  document.querySelector('main').addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      const h = a.getAttribute('href');
      if (h === '#overview' && q.value.trim()) q.value = '';
      if (h === location.hash || (h === '#overview' && !location.hash)) { e.preventDefault(); navigateTo(h, true); }
      else if (mqMobile.matches) setDrawer(false);
    }
    const widen = e.target.closest('button[data-widen]');
    if (widen) { location.hash = '#all'; }
  });

  document.querySelectorAll('.views button').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    try { localStorage.setItem(VKEY, view); } catch (e) {}
    render();
  }));
  q.addEventListener('input', render);
  content.addEventListener('click', e => {
    const b = e.target.closest('button.tog'); if (!b || b.disabled) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
    if (open) collapsed.delete(b.dataset.key); else collapsed.add(b.dataset.key);
    saveCollapsed();
  });
  document.addEventListener('xp-themechange', () => {
    document.querySelectorAll('img[data-thumb]').forEach(img => { img.src = thumbSrc(XP.byId(img.dataset.thumb)); });
  });

  syncDrawer();
  render();
})();
