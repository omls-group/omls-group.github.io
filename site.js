/* Enhance the generated HTML without downloading or rendering the content again. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const page = document.body.dataset.page;
  const theme = $('#theme');
  if (theme) theme.addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('omls-theme', root.dataset.theme); } catch (_) { /* Storage can be disabled. */ }
  });
  const menu = $('#menu'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  if (menu && nav) {
    menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    document.addEventListener('click', e => { if (!e.target.closest('#menu') && (!e.target.closest('#nav') || e.target.closest('#nav a'))) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
    addEventListener('pageshow', () => setMenu(false));
  }
  function missingImage(img) {
    if (!(img instanceof HTMLImageElement)) return;
    if (img.closest('.thumb')) img.parentNode.classList.add('empty');
    if (img.closest('.thumb, .avatar')) img.remove();
  }
  document.addEventListener('error', e => missingImage(e.target), true);
  for (const img of [...document.images]) if (img.complete && !img.naturalWidth) missingImage(img);
  const fileURL = u => { if (location.protocol === 'file:' && u.pathname.endsWith('/')) u.pathname += 'index.html'; return u; };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || location.protocol !== 'file:' || a.target || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const u = new URL(a.href);
    if (u.protocol === 'file:' && u.pathname.endsWith('/')) { e.preventDefault(); location.href = fileURL(u).href; }
  });
  const old = { home: './', team: 'team/', news: 'news/', publications: 'publications/', teaching: 'teaching/', students: 'teaching/#theses', openings: 'openings/', contact: 'contact/' };
  const hash = location.hash.slice(1);
  if (/^member-[a-z0-9-]+$/.test(hash) || (Object.hasOwn(old, hash) && page === 'home')) {
    location.replace(fileURL(new URL(hash.startsWith('member-') ? `team/${hash.slice(7)}/` : old[hash], document.baseURI)).href);
    return;
  }

  // Use only published page URLs and fixed event names. Contact links can contain email drafts.
  const endpoint = document.body.dataset.plausible;
  if (endpoint && !navigator.webdriver && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
    const start = () => {
      const url = new URL($('link[rel="canonical"]').href);
      if (location.origin !== url.origin || url.protocol !== 'https:') return;
      const failed = () => console.debug('Plausible event could not be delivered.');
      const send = (name, referrer) => fetch(endpoint, {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true,
        body: JSON.stringify({ name, domain: url.hostname, url: url.href, referrer })
      }).then(response => { if (!response.ok) failed(); }, failed);
      const origin = /^https?:\/\//.test(document.referrer) ? new URL(document.referrer).origin : undefined;
      send('pageview', origin === url.origin ? undefined : origin);
      document.addEventListener('click', e => {
        const link = e.target.closest('article.pub a[href]');
        if (link?.protocol !== 'https:') return;
        if (link.hostname === 'github.com') send('Code click');
        if (link.hostname === 'arxiv.org' || link.hostname === 'openreview.net') send('Paper click');
      });
    };
    if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true });
    else start();
  }
  const pressed = (selector, value, key) => $$(selector).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === value)));
  const headings = (container, selector, item) => {
    let group = null;
    for (const child of container.children) {
      if (child.matches(selector)) { group = child; group.hidden = true; }
      else if (group && child.matches(item) && !child.hidden) group.hidden = false;
    }
  };
  if (page === 'team') {
    const cards = $$('#team-grid .tcard');
    document.addEventListener('click', e => {
      const button = e.target.closest('[data-team]');
      if (!button) return;
      const role = button.dataset.team;
      pressed('[data-team]', role, 'team');
      cards.forEach(card => { card.hidden = role !== 'All' && card.dataset.role !== role; });
      $$('#team-grid .team-sec').forEach(section => {
        const visible = [...section.querySelectorAll('.tcard')].filter(card => !card.hidden).length;
        section.hidden = !visible;
        const heading = role === 'All' ? section.getAttribute('aria-label') : role;
        section.querySelector('h2').firstChild.textContent = heading + ' ';
        section.querySelector('.count').textContent = visible;
      });
    });
  }
  if (page === 'news') {
    const list = $('#news-list');
    document.addEventListener('click', e => {
      const button = e.target.closest('[data-news]');
      if (!button) return;
      const year = button.dataset.news;
      pressed('[data-news]', year, 'news');
      list.querySelectorAll('.nitem').forEach(item => { item.hidden = year !== 'All' && item.dataset.year !== year; });
      headings(list, '.yr', '.nitem');
    });
  }
  if (page === 'teaching') {
    const now = new Date(), month = now.getMonth() + 1;
    const semester = month >= 2 && month <= 7 ? `Spring Semester ${now.getFullYear()}` : `Fall Semester ${month === 1 ? now.getFullYear() - 1 : now.getFullYear()}`;
    $$('[data-semester]').forEach(link => {
      if (link.dataset.semester === semester) {
        link.classList.add('now'); link.title = 'Running this semester';
        link.textContent = link.textContent.replace(' ↗', ' · now ↗');
      }
    });
  }
  if (page !== 'publications') return;
  const list = $('#pub-list'), count = $('#pub-count');
  const papers = [...list.querySelectorAll('article.pub')].map(card => ({
    card, year: card.dataset.year, tags: card.dataset.tags.split('|'),
    text: [...card.querySelectorAll('h3, .authors, .venue, .ptags a')].map(e => e.textContent).join(' ').toLowerCase()
  }));
  const state = { year: 'All', q: '', topics: null };
  const empty = document.createElement('p');
  empty.className = 'empty'; empty.textContent = 'No papers match. Clear the filter or change the search.'; list.append(empty);
  function filter() {
    let found = 0;
    for (const paper of papers) {
      paper.card.hidden = !((state.year === 'All' || paper.year === state.year) && (!state.topics || paper.tags.some(t => state.topics.includes(t))) && (!state.q || paper.text.includes(state.q)));
      if (!paper.card.hidden) found++;
    }
    headings(list, '.year-head', 'article.pub');
    empty.hidden = found > 0;
    count.textContent = `Showing ${found} of ${papers.length} papers`;
    if (state.topics) {
      const label = document.createElement('b'); label.textContent = state.topics.join(', ');
      const clear = document.createElement('button'); clear.type = 'button'; clear.className = 'chip clear'; clear.dataset.clearTopic = ''; clear.textContent = 'Clear ×';
      count.append(' on ', label, ' ', clear);
    }
  }
  function readTopics() {
    const topic = new URLSearchParams(location.search).get('topic');
    state.topics = topic ? topic.slice(0, 1000).split(',').filter(Boolean).slice(0, 30) : null;
    if (state.topics && !state.topics.length) state.topics = null;
  }
  function setTopics(topics) {
    state.topics = topics;
    const url = new URL(location.href);
    if (topics) url.searchParams.set('topic', topics.join(',')); else url.searchParams.delete('topic');
    history.pushState(null, '', url);
    filter();
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button?.dataset.year) { state.year = button.dataset.year; pressed('[data-year].chip', state.year, 'year'); filter(); }
    else if (button?.hasAttribute('data-clear-topic')) setTopics(null);
    const topic = e.target.closest('a[data-topic]');
    if (topic && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault(); setTopics([topic.dataset.topic]); list.scrollIntoView({ block: 'start' });
    }
  });
  $('#pub-search').addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); filter(); });
  addEventListener('popstate', () => { readTopics(); filter(); });
  readTopics(); filter();
})();
