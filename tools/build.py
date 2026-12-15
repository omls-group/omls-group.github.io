#!/usr/bin/env python3
"""Build the static site: one HTML file per page, plus sitemap.xml, robots.txt and llms.txt.

Edit the content in app.js (data) and tools/template.html (page structure), then run

    python3 tools/build.py

and commit the generated files (index.html, team/, news/, publications/, teaching/,
openings/, contact/, sitemap.xml, robots.txt, llms.txt).

How it works: each page is rendered once in headless Chrome from the template, so the
generated HTML already contains all the text (search engines and AI crawlers that do not
run JavaScript can read it). app.js still runs in the browser for filters, search, the
contact form and the animation, so the pages look and behave exactly as before.

Needs Google Chrome (or Chromium) and BeautifulSoup (`pip install beautifulsoup4`).
To preview locally, run `python3 -m http.server` in the repository and open
http://localhost:8000/ (opening the files directly does not follow the folder links).
"""
import concurrent.futures, datetime, html, json, os, pathlib, shutil, subprocess, sys, tempfile
from bs4 import BeautifulSoup

# The public address of the site. Change this if the site moves (e.g. to https://omls.dmi.unibas.ch/).
SITE = "https://omls-group.github.io/"

ROOT = pathlib.Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "tools" / "template.html"
NAME = "OMLS Group"
FULL = "Optimization for Machine Learning Systems group"
UNI = "University of Basel"
DEPT = "Department of Mathematics and Computer Science"

PAGES = {  # page id: (path, title, description)
    "home": ("", f"{NAME} · Optimization for Machine Learning Systems, {UNI}",
             "The OMLS group at the University of Basel, led by Aurelien Lucchi, works on optimization and the theory of deep learning: optimizer dynamics, loss landscapes, distributed training, LLM post-training and quantum machine learning."),
    "team": ("team/", f"Team · {NAME}, {UNI}",
             "Members of the OMLS group at the University of Basel: Aurelien Lucchi, postdocs, PhD students and alumni."),
    "news": ("news/", f"News · {NAME}, {UNI}",
             "News from the OMLS group at the University of Basel: accepted papers, new members and events."),
    "publications": ("publications/", f"Publications · {NAME}, {UNI}",
                     "Papers by the OMLS group at the University of Basel on optimization, SDE models of optimizers, deep learning theory, distributed and private training, LLMs and quantum machine learning."),
    "teaching": ("teaching/", f"Teaching and Master's theses · {NAME}, {UNI}",
                 "Courses taught by the OMLS group at the University of Basel (Foundations of Deep Learning, Continuous Optimization, Mathematics of Data Science) and open Master's thesis projects."),
    "openings": ("openings/", f"PhD and postdoc positions · {NAME}, {UNI}",
                 "Open PhD and postdoc positions in optimization and deep learning theory in the OMLS group at the University of Basel, and how to apply."),
    "contact": ("contact/", f"Contact · {NAME}, {UNI}",
                "Contact the OMLS group, Department of Mathematics and Computer Science, University of Basel, Spiegelgasse 1, 4051 Basel."),
}


def find_chrome():
    for c in [os.environ.get("CHROME"), "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              shutil.which("google-chrome"), shutil.which("google-chrome-stable"), shutil.which("chromium"), shutil.which("chromium-browser")]:
        if c and pathlib.Path(c).exists():
            return c
    sys.exit("Chrome not found. Set the CHROME environment variable to its path.")


CHROME = find_chrome()


def render(page, member=None, export=False):
    """Render the template for one page in headless Chrome and return the resulting HTML."""
    soup = BeautifulSoup(TEMPLATE.read_text(encoding="utf-8"), "html.parser")
    soup.body["data-page"] = page
    if member:
        soup.body["data-member"] = member
    for f in soup.select("iframe.map"):            # don't load Google Maps while rendering
        f["data-src"] = f.attrs.pop("src", "")
    if export:
        tag = soup.new_tag("script")
        tag.string = 'document.body.setAttribute("data-json", JSON.stringify(window.OMLS_DATA))'
        soup.body.append(tag)
    # written next to the template so its <base href="../"> points at the site root
    with tempfile.NamedTemporaryFile("w", suffix=".html", dir=TEMPLATE.parent, prefix=".render-", delete=False, encoding="utf-8") as tmp:
        tmp.write(str(soup))
    try:
        with tempfile.TemporaryDirectory() as profile:
            out = subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--no-first-run",
                                  f"--user-data-dir={profile}", "--virtual-time-budget=3000", "--dump-dom", pathlib.Path(tmp.name).as_uri()],
                                 capture_output=True, text=True, timeout=120)
    finally:
        os.unlink(tmp.name)
    if "<body" not in out.stdout:
        sys.exit(f"Rendering {page} {member or ''} failed:\n{out.stderr[-2000:]}")
    return out.stdout


def ld(obj):
    return json.dumps(obj, ensure_ascii=False, indent=1)


def org(data, with_members=False):
    o = {"@type": "ResearchOrganization", "@id": SITE + "#group", "name": NAME, "alternateName": FULL, "url": SITE,
         "logo": SITE + "unibas-logo.svg",
         "parentOrganization": {"@type": "CollegeOrUniversity", "name": UNI, "url": "https://www.unibas.ch/",
                                "department": {"@type": "Organization", "name": DEPT, "url": "https://dmi.unibas.ch/"}},
         "address": {"@type": "PostalAddress", "streetAddress": "Spiegelgasse 1", "postalCode": "4051", "addressLocality": "Basel", "addressCountry": "CH"},
         "knowsAbout": [r["t"] for r in data["RESEARCH"]] + data["TOPICS"]}
    lead = next(m for m in data["TEAM"] if m["g"] == "Professor")
    o["founder"] = {"@type": "Person", "name": lead["n"], "url": SITE + f"team/{lead['slug']}/"}
    if with_members:
        o["member"] = [{"@type": "Person", "name": m["n"], "url": SITE + f"team/{m['slug']}/", "jobTitle": m.get("r") or data["ROLE"][m["g"]]}
                       for m in data["TEAM"] if m["g"] != "Alumni"]
        o["alumni"] = [{"@type": "Person", "name": m["n"], "url": SITE + f"team/{m['slug']}/"} for m in data["TEAM"] if m["g"] == "Alumni"]
    return o


def article(p):
    links = [k["u"] for k in p.get("k", [])]
    a = {"@type": "ScholarlyArticle", "headline": p["t"], "name": p["t"],
         "author": [{"@type": "Person", "name": n.strip().rstrip("*")} for n in p["a"].split(",")],
         "datePublished": str(p["y"]), "keywords": ", ".join(p["tags"])}
    if links:
        a["url"] = links[0]
        if len(links) > 1:
            a["sameAs"] = links[1:]
    if p.get("v"):
        a["publication"] = {"@type": "PublicationEvent", "name": p["v"]}
    return a


def structured(page, data, member=None):
    if page == "home":
        return [{"@context": "https://schema.org", "@type": "WebSite", "name": NAME, "url": SITE, "publisher": {"@id": SITE + "#group"}},
                {"@context": "https://schema.org", **org(data, with_members=True)}]
    if page == "team":
        return [{"@context": "https://schema.org", **org(data, with_members=True)}]
    if page == "publications":
        return [{"@context": "https://schema.org", "@type": "CollectionPage", "name": "Publications of the OMLS group", "url": SITE + "publications/",
                 "about": {"@id": SITE + "#group"},
                 "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": article(p)} for i, p in enumerate(data["PUBS"])]}}]
    if page == "teaching":
        courses = {}
        for sem, name, cid in data["COURSES"]:
            courses.setdefault(name, cid)
        return [{"@context": "https://schema.org", "@type": "Course", "name": name, "url": f"https://vorlesungsverzeichnis.unibas.ch/en/course-directory?id={cid}",
                 "provider": {"@type": "CollegeOrUniversity", "name": UNI, "url": "https://www.unibas.ch/"}, "inLanguage": "en"} for name, cid in courses.items()]
    if page == "openings":
        return [{"@context": "https://schema.org", "@type": "WebPage", "name": "PhD and postdoc positions in the OMLS group", "url": SITE + "openings/", "about": {"@id": SITE + "#group"}}]
    if page == "contact":
        return [{"@context": "https://schema.org", "@type": "ContactPage", "url": SITE + "contact/", "about": {"@id": SITE + "#group"}},
                {"@context": "https://schema.org", **org(data)}]
    if page == "member":
        m = member
        person = {"@type": "Person", "name": m["n"], "url": SITE + f"team/{m['slug']}/", "jobTitle": m.get("r") or data["ROLE"][m["g"]],
                  "affiliation" if m["g"] != "Alumni" else "alumniOf": {"@type": "ResearchOrganization", "name": NAME, "url": SITE,
                                                                        "parentOrganization": {"@type": "CollegeOrUniversity", "name": UNI}},
                  "sameAs": [u for _, u in m.get("links", [])]}
        if m.get("e"):
            person["email"] = "mailto:" + m["e"]
        if m.get("ph"):
            person["image"] = SITE + m["ph"]
        if m.get("about"):
            person["description"] = m["about"]
        if m.get("interests"):
            person["knowsAbout"] = m["interests"]
        works = [article(p) for p in data["PUBS"] if m["n"] in p["a"].replace("*", "")]
        page_ld = {"@context": "https://schema.org", "@type": "ProfilePage", "url": SITE + f"team/{m['slug']}/", "mainEntity": person}
        if works:
            page_ld["hasPart"] = works
        crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": NAME, "item": SITE},
            {"@type": "ListItem", "position": 2, "name": "Team", "item": SITE + "team/"},
            {"@type": "ListItem", "position": 3, "name": m["n"], "item": SITE + f"team/{m['slug']}/"}]}
        return [page_ld, crumbs]
    return []


def finish(dom, page, path, title, desc, data, member=None):
    """Keep only this page's section, set <base>, and add title, description, social and structured data."""
    soup = BeautifulSoup(dom, "html.parser")
    keep = f"page-{page}"
    for sec in soup.select("main > section.page"):
        if sec.get("id") == keep:
            sec.attrs.pop("hidden", None)
        else:
            sec.decompose()
    for f in soup.select("iframe.map[data-src]"):
        f["src"] = f.attrs.pop("data-src")
    if page != "home":
        for s in soup.select('script[src^="landscape.js"]'):
            s.decompose()
    head = soup.head
    for t in head.select('meta[name="robots"], meta[name="description"], link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]'):
        t.decompose()
    for c in list(head.children):            # drop the "edit the template" comment
        if c.__class__.__name__ == "Comment":
            c.extract()
    depth = path.count("/")
    head.base["href"] = "../" * depth if depth else "./"
    head.title.string = title
    url = SITE + path
    tags = [("meta", {"name": "description", "content": desc}), ("link", {"rel": "canonical", "href": url}),
            ("meta", {"property": "og:type", "content": "profile" if page == "member" else "website"}),
            ("meta", {"property": "og:site_name", "content": NAME}), ("meta", {"property": "og:title", "content": title}),
            ("meta", {"property": "og:description", "content": desc}), ("meta", {"property": "og:url", "content": url}),
            ("meta", {"property": "og:image", "content": SITE + (member["ph"] if member and member.get("ph") else "og-image.png")}),
            ("meta", {"name": "twitter:card", "content": "summary" if member else "summary_large_image"})]
    anchor = head.title
    for name, attrs in tags:
        t = soup.new_tag(name, attrs=attrs)
        anchor.insert_after(t); anchor = t
    for obj in structured(page, data, member):
        s = soup.new_tag("script", attrs={"type": "application/ld+json"})
        s.string = ld(obj)
        head.append(s)
    out = ROOT / path / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("<!DOCTYPE html>\n" + str(soup.html) + "\n", encoding="utf-8")
    return path


def llms_txt(data):
    L = [f"# {NAME} ({FULL}), {UNI}", "",
         f"> Research group led by Aurelien Lucchi in the {DEPT}, {UNI}. The group works on optimization for machine learning and the theory of deep learning.", "",
         f"Website: {SITE}", "", "## Research directions", ""]
    L += [f"- **{r['t']}**: {r['s']}" for r in data["RESEARCH"]]
    L += ["", "## People", ""]
    for m in data["TEAM"]:
        role = m.get("r") or data["ROLE"][m["g"]]
        L.append(f"- [{m['n']}]({SITE}team/{m['slug']}/): {role}" + (f". Interests: {', '.join(m['interests'])}" if m.get("interests") else ""))
    L += ["", "## Publications", ""]
    for p in data["PUBS"]:
        link = p["k"][0]["u"] if p.get("k") else ""
        L.append(f"- {p['t']}. {p['a']}. {p.get('v') or 'Preprint'}, {p['y']}." + (f" {link}" if link else "") + f" Topics: {', '.join(p['tags'])}.")
    courses = list(dict.fromkeys(c[1] for c in data["COURSES"]))
    L += ["", "## Teaching", "", "Courses at the University of Basel: " + ", ".join(courses) + f". Master's thesis projects: {SITE}teaching/#theses", "",
          "## Positions", "", f"PhD and postdoc positions in optimization and deep learning theory: {SITE}openings/", "",
          "## Contact", "", f"{NAME}, {DEPT}, {UNI}, Spiegelgasse 1, 4051 Basel, Switzerland. Email: aurelien.lucchi@unibas.ch. {SITE}contact/", ""]
    return "\n".join(L)


def main():
    print("Reading data from app.js …")
    data = json.loads(BeautifulSoup(render("home", export=True), "html.parser").body["data-json"])
    jobs = [(page, path, t, d, None) for page, (path, t, d) in PAGES.items()]
    for m in data["TEAM"]:
        role = m.get("r") or data["ROLE"][m["g"]]
        desc = (m.get("about") or f"{m['n']}, {role} in the OMLS group at the University of Basel.")
        desc = desc if len(desc) <= 200 else desc[:desc.rfind(" ", 0, 197)] + "…"
        jobs.append(("member", f"team/{m['slug']}/", f"{m['n']} · {NAME}, {UNI}", desc, m))

    def build(job):
        page, path, title, desc, member = job
        return finish(render(page, member["slug"] if member else None), page, path, title, desc, data, member)

    print(f"Rendering {len(jobs)} pages …")
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        for path in ex.map(build, jobs):
            print("  /" + path)

    # remove pages of people who are no longer listed
    keep = {m["slug"] for m in data["TEAM"]}
    for d in (ROOT / "team").iterdir():
        if d.is_dir() and d.name not in keep and [f.name for f in d.iterdir()] == ["index.html"]:
            shutil.rmtree(d); print("  removed /team/" + d.name + "/")

    today = datetime.date.today().isoformat()
    urls = "".join(f"  <url><loc>{html.escape(SITE + j[1])}</loc><lastmod>{today}</lastmod></url>\n" for j in jobs)
    (ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n', encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n", encoding="utf-8")
    (ROOT / "llms.txt").write_text(llms_txt(data), encoding="utf-8")
    print("Wrote sitemap.xml, robots.txt, llms.txt")

    if not (ROOT / "og-image.png").exists():   # preview image for links shared on Slack, X, LinkedIn …
        with tempfile.TemporaryDirectory() as profile:
            subprocess.run([CHROME, "--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", f"--user-data-dir={profile}",
                            "--virtual-time-budget=5000", "--window-size=1200,630", f"--screenshot={ROOT / 'og-image.png'}", (ROOT / "index.html").as_uri()],
                           capture_output=True, timeout=120)
        print("Wrote og-image.png")
    print("Done.")


if __name__ == "__main__":
    main()
