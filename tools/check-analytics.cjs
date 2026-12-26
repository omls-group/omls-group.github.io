// Exercise the real site script with a local collector stub. No browser or network.
const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(__dirname + '/../site.js', 'utf8');
const site = 'https://site.invalid/', endpoint = 'https://stats.invalid/api/event';

function visit({ plausible = endpoint, url = site + '?secret=1#private', navigator = {} } = {}) {
  const events = [], clicks = [];
  const document = {
    body: { dataset: { page: 'home', plausible } }, images: [], baseURI: site,
    referrer: 'https://search.invalid/private?q=secret',
    querySelector: s => s === 'link[rel="canonical"]' ? { href: site } : null,
    addEventListener(type, fn) { if (type === 'click') clicks.push(fn); }
  };
  const fetch = (target, options) => {
    assert.equal(target, endpoint);
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'no-referrer');
    events.push(JSON.parse(options.body));
    return Promise.resolve({ ok: true });
  };
  const location = Object.assign(new URL(url), { replace() {} });
  require('node:vm').runInNewContext(source, { document, navigator, location, fetch, URL });
  for (const href of ['mailto:private@example.org?body=secret', 'https://arxiv.org/abs/1', 'https://github.com/code'])
    for (const click of clicks) click({ target: { closest: s => s === 'article.pub a[href]' && href.startsWith('https:') ? new URL(href) : null } });
  return events;
}

const page = { domain: 'site.invalid', url: site };
assert.deepEqual(visit(), [
  { ...page, name: 'pageview', referrer: 'https://search.invalid' },
  { ...page, name: 'Paper click' }, { ...page, name: 'Code click' }
]);
for (const options of [{ plausible: '' }, { url: 'http://localhost/' }, { url: site + '#team' },
  { navigator: { globalPrivacyControl: true } }, { navigator: { doNotTrack: '1' } }, { navigator: { webdriver: true } }])
  assert.deepEqual(visit(options), []);
