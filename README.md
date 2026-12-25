# OMLS Group website

[Optimization for Machine Learning Systems group, University of Basel](https://omls.unibas.ch/)

## Edit and preview

| Change | Source |
| --- | --- |
| Papers, news, people, courses, thesis projects, research directions | Lists at the top of `app.js` |
| Page structure and fixed text | `tools/template.html` |
| Styles | `styles.css` |
| Filtering, navigation, theme and contact form | `site.js`, `contact.js` |
| Homepage illustration | `landscape.js` |
| Public hostname | `CNAME` |
| Metadata, Search Console and Plausible | `tools/build.py` |

Use Python 3.9+ and Google Chrome or Chromium. No pip or npm install is needed. Set `CHROME` to the browser executable if it isn't detected.

```sh
python3 tools/build.py
python3 tools/check.py
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the preview](http://127.0.0.1:8000/). Check the affected pages on narrow and wide screens. Commit the source and generated changes together in the PR. Rebuild after changing JS or CSS because the HTML includes asset versions derived from file contents.

### Adding content

- **Paper** — Add an entry to `PUBS` with venue, title, authors, links and one to three tags from `TOPICS`. Run `python3 tools/make_thumbs.py` before building to generate missing previews from arXiv or OpenReview. Only this optional step needs network access and Poppler's `pdftoppm`. Review any reported failures and commit new thumbnails.
- **Person** — Add an entry to `TEAM` and a square photo in `people/`. For small avatars, include an 80 × 80 copy with the same filename in `people/small/`. Without it, the original photo is used. Update both copies when replacing a photo.
- **News** — Insert the newest item at the top of `NEWS`. The first item gets the “New” label.

## How the site is built

The builder renders `tools/template.html` once in an isolated headless browser. It exports all page sections and profiles from `app.js`. The public pages contain their own content, navigation, canonical URLs and JSON-LD. Filtering works on that HTML. The browser loads the contact code only on Contact and the animation only on Home. The map loads after a visitor requests it.

The build generates `index.html` and a linked `index.md` for each route, plus `sitemap.xml`, `robots.txt` and an [llms.txt](https://llmstxt.org/) index. Edit the sources above and rebuild.

The homepage compares four paths on an illustrative loss surface. The [Muon](https://github.com/KellerJordan/Muon/blob/f98f1cacc0263b04290753e32be8d498c1efc806/muon.py#L5-L41) trace uses a one-row, two-column momentum matrix. Its exact polar factor reduces to a unit direction. The drawing illustrates an update rule and cannot establish relative training performance.

## Search and analytics

Set `GOOGLE_SITE_VERIFICATION` in `tools/build.py` to a tuple of the public [Search Console HTML tag](https://support.google.com/webmasters/answer/9008080) content values. Keep both domains’ tags during migration if they differ.

Leave `PLAUSIBLE_ENDPOINT` empty to disable analytics. After approval and publication of the privacy notice, set the HTTPS [Events API](https://plausible.io/docs/events-api) URL ending in `/api/event` and rebuild. Only the canonical URL, external referring origin and fixed event names are sent. The collector also receives IP and browser headers. Run `node tools/check-analytics.cjs` to check the payloads offline.
