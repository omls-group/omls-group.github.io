# OMLS Group website

Website of the Optimization for Machine Learning Systems group, University of Basel:
https://omls-group.github.io/

## How the site is built

Each page is a static HTML file (`index.html`, `team/`, `team/<name>/`, `news/`, `publications/`,
`teaching/`, `openings/`, `contact/`) so that search engines and AI assistants can read it.
These files are **generated**, so don't edit them by hand. Edit the sources instead:

| What | Where |
| --- | --- |
| Papers, news, people, courses, thesis projects, research directions | `app.js` (the lists at the top) |
| Page structure and fixed text | `tools/template.html` |
| Styles | `styles.css` |
| Home page animation | `landscape.js` |

Then rebuild and commit everything, including the generated files:

```sh
python3 tools/make_thumbs.py   # only if you added papers: makes their first-page previews
python3 tools/build.py         # writes all pages, sitemap.xml, robots.txt and llms.txt
```

`build.py` needs Google Chrome and BeautifulSoup (`pip install beautifulsoup4`).

To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000/.
Opening the files directly doesn't follow the folder links.

### Adding things

- **A paper:** add an entry to `PUBS` in `app.js` with its venue, title, authors, links and 1–3 `tags` from `TOPICS`.
  Group members in the author list are highlighted automatically.
- **A person:** add an entry to `TEAM` and put a square photo in `people/`. Their profile page is created by the build.
- **A news item:** add it at the top of `NEWS`. The first item gets the "New" label.

### If the site moves

Change `SITE` at the top of `tools/build.py` (for example to `https://omls.dmi.unibas.ch/`) and rebuild.
