#!/usr/bin/env python3
"""Generate the whole site from one offline Chrome render. No Python packages needed."""
import base64
import hashlib
import html
import json
import os
import pathlib
import re
import shutil
import subprocess
import tempfile

GOOGLE_SITE_VERIFICATION = ()  # Public Search Console meta tag values for the old and new sites.
PLAUSIBLE_ENDPOINT = ""  # Leave empty until the collector and privacy notice are approved.

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = f"https://{(ROOT / 'CNAME').read_text(encoding='ascii').strip()}/"
TEMPLATE = ROOT / "tools" / "template.html"
NAME = "OMLS Group"
FULL = "Optimization for Machine Learning Systems group"
UNI = "University of Basel"
DEPT = "Department of Mathematics and Computer Science"

PAGES = {  # page id: (path, title, description)
    "home": ("", f"{NAME} · Optimization for Machine Learning Systems, {UNI}",
             "Aurelien Lucchi’s group at the University of Basel studies optimization for deep learning, distributed training, LLM post-training and quantum machine learning."),
    "team": ("team/", f"Team · {NAME}, {UNI}",
             "Members of the OMLS group at the University of Basel: Aurelien Lucchi, postdocs, PhD students and alumni."),
    "news": ("news/", f"News · {NAME}, {UNI}",
             "News from the OMLS group at the University of Basel: accepted papers, new members and events."),
    "publications": ("publications/", f"Publications · {NAME}, {UNI}",
                     "Browse OMLS papers on optimization, deep learning theory, LLMs and quantum machine learning by topic, author, venue or year."),
    "teaching": ("teaching/", f"Teaching and Master's theses · {NAME}, {UNI}",
                 "OMLS courses in deep learning, continuous optimization and data science at the University of Basel, plus open Master’s thesis projects."),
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
    raise SystemExit("Chrome not found. Set CHROME to its executable path.")


def render():
    """The template runs app.js locally. Only a completed render emits build-output."""
    with tempfile.TemporaryDirectory() as profile:
        result = subprocess.run(
            [find_chrome(), "--headless", "--disable-background-networking", "--no-first-run",
             "--host-resolver-rules=MAP * ~NOTFOUND", f"--user-data-dir={profile}",
             "--dump-dom", TEMPLATE.as_uri()],
            capture_output=True, encoding="utf-8", timeout=90, check=True)
    marker = '<script id="build-output" type="application/json">'
    _, found, output = result.stdout.partition(marker)
    if not found:
        raise SystemExit("Missing build output. Check app.js in tools/template.html.\n" + result.stderr[-1000:])
    payload = json.loads(output.split("</script>", 1)[0])
    team = payload["data"]["TEAM"]
    slugs = {m["slug"] for m in team}
    if (len(slugs) != len(team) or any(not re.fullmatch("[a-z0-9-]+", slug) for slug in slugs)
            or slugs != payload["members"].keys() or PAGES.keys() != payload["sections"].keys()):
        raise SystemExit("Incomplete page export or duplicate profile slug.")
    return payload


def person(m, data):
    url = SITE + "team/" + m["slug"] + "/"
    return {"@type": "Person", "@id": url + "#person", "name": m["n"], "url": url,
            "jobTitle": m.get("r") or data["ROLE"][m["g"]]}


def structured(page, url, title, data, member):
    group = {"@id": SITE + "#group", "@type": "ResearchOrganization", "name": NAME, "url": SITE}
    website = {"@id": SITE + "#website", "@type": "WebSite", "url": SITE, "name": NAME, "publisher": group}
    kind = {"member": "ProfilePage", "contact": "ContactPage", "news": "CollectionPage",
            "publications": "CollectionPage", "team": "CollectionPage"}.get(page, "WebPage")
    result = {"@context": "https://schema.org", "@type": kind, "@id": url + "#page",
              "url": url, "name": title, "inLanguage": "en", "isPartOf": website}
    if page in ("home", "team", "contact"):
        group.update(alternateName=FULL, logo=SITE + "unibas-logo.svg",
                     parentOrganization={"@type": "CollegeOrUniversity", "name": UNI, "url": "https://www.unibas.ch/"},
                     address={"@type": "PostalAddress", "streetAddress": "Spiegelgasse 1",
                              "postalCode": "4051", "addressLocality": "Basel", "addressCountry": "CH"})
        result["mainEntity"] = {"@id": group["@id"]}
        if page == "home":
            group["knowsAbout"] = [r["t"] for r in data["RESEARCH"]]
        if page == "team":
            for m in data["TEAM"]:
                group.setdefault("alumni" if m["g"] == "Alumni" else "member", []).append(person(m, data))
    elif page == "member":
        profile = person(member, data)
        profile["alumniOf" if member["g"] == "Alumni" else "affiliation"] = {"@id": group["@id"]}
        for key, value in (("description", member.get("about")), ("knowsAbout", member.get("interests")),
                           ("sameAs", [link for _, link in member.get("links", [])]),
                           ("image", SITE + member["ph"] if member.get("ph") else None)):
            if value:
                profile[key] = value
        result["mainEntity"] = profile
        result["breadcrumb"] = {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i, "name": name, "item": link}
            for i, (name, link) in enumerate([(NAME, SITE), ("Team", SITE + "team/"), (member["n"], url)], 1)]}
    elif page == "publications":
        people = {m["n"]: person(m, data)["@id"] for m in data["TEAM"]}
        items = []
        for pos, p in enumerate(data["PUBS"], 1):
            authors = []
            for name in p["a"].split(","):
                name = name.strip().rstrip("*")
                author = {"@type": "Person", "name": name}
                if name in people:
                    author["@id"] = people[name]
                authors.append(author)
            article = {"@id": url + "#" + p["id"],
                       "@type": "CreativeWork" if p.get("v") == "Model release" else "ScholarlyArticle",
                       "name": p["t"], "author": authors, "datePublished": str(p["y"]), "keywords": p["tags"]}
            if p.get("k"):
                article["url"] = p["k"][0]["u"]
            items.append({"@type": "ListItem", "position": pos, "item": article})
        result["mainEntity"] = {"@type": "ItemList", "numberOfItems": len(items), "itemListElement": items}
    elif page == "teaching":
        courses = {}
        for _, name, cid in data["COURSES"]:
            courses.setdefault(name, cid)
        result["mainEntity"] = [{"@type": "Course", "name": name,
            "url": f"https://vorlesungsverzeichnis.unibas.ch/en/course-directory?id={cid}",
            "provider": {"@type": "CollegeOrUniversity", "name": UNI, "url": "https://www.unibas.ch/"}}
            for name, cid in courses.items()]
    return json.dumps(result, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def asset(filename):
    return filename + "?v=" + hashlib.sha256((ROOT / filename).read_bytes()).hexdigest()[:10]


def main():
    host = r"https://(?:[a-z0-9-]+\.)+[a-z]{2,63}/"
    if not re.fullmatch(host, SITE):
        raise SystemExit("CNAME must contain a single hostname.")
    if PLAUSIBLE_ENDPOINT and not re.fullmatch(host + "api/event", PLAUSIBLE_ENDPOINT):
        raise SystemExit("Expected an HTTPS Plausible /api/event endpoint without credentials or parameters.")
    if isinstance(GOOGLE_SITE_VERIFICATION, str) or any(
            not re.fullmatch(r"[A-Za-z0-9_-]+", token) for token in GOOGLE_SITE_VERIFICATION):
        raise SystemExit("Use a tuple of Search Console HTML tag content values.")
    payload = render()
    data = payload["data"]
    source = TEMPLATE.read_text(encoding="utf-8")
    head, rest = source.split("<!-- metadata -->")
    header, content = rest.split("<!-- end metadata -->")[1].split('<main id="main">')
    footer = content.split("</main>")[1].split("<!-- scripts -->")[0]
    theme = header.split("<script>")[1].split("</script>")[0]
    digest = base64.b64encode(hashlib.sha256(theme.encode()).digest()).decode()
    csp = (f"default-src 'none'; script-src 'self' 'sha256-{digest}'; style-src 'self' 'unsafe-inline'; "
           "img-src 'self'; frame-src https://www.google.com; base-uri 'self'; form-action 'none'")
    analytics = ""
    if PLAUSIBLE_ENDPOINT:
        csp += f"; connect-src {PLAUSIBLE_ENDPOINT}"
        analytics = f' data-plausible="{PLAUSIBLE_ENDPOINT}"'
    header = header.replace('href="styles.css"', f'href="{asset("styles.css")}"')
    pages = [(key, *values, None) for key, values in PAGES.items()]
    for m in data["TEAM"]:
        role = m.get("r") or data["ROLE"][m["g"]]
        desc = m.get("about") or f"{m['n']}, {role} in the {FULL} at the {UNI}."
        if len(desc) > 180:
            desc = desc[:178].rsplit(" ", 1)[0] + "…"
        pages.append(("member", "team/" + m["slug"] + "/", f"{m['n']} · {NAME}, {UNI}", desc, m))

    files = {}
    index = [f"# {NAME} · {UNI}", "", f"> The {FULL} is led by Aurelien Lucchi in the {DEPT}.",
             "", f"[Website]({SITE}) · [Sitemap]({SITE}sitemap.xml)", "", "## Group and research", ""]
    for page, path, title, desc, member in pages:
        url = SITE + path
        section = payload["members"][member["slug"]] if member else payload["sections"][page]
        if section.count("<h1>") != 1 or f'id="page-{page}"' not in section:
            raise SystemExit(f"Incomplete page at {url}")
        section = re.sub(r" +\n", "\n", section)
        for small in re.findall(r'src="(people/small/[^"]+)"', section):
            if not (ROOT / small).is_file():
                section = section.replace(small, small.replace("/small/", "/"))
        image = member.get("ph") if member else None
        meta = f'''<meta http-equiv="Content-Security-Policy" content="{csp}">
<base href="{'../' * path.count('/') or './'}">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="{url}">
<link rel="alternate" type="text/markdown" href="{url}index.md">
<link rel="describedby" href="{SITE}llms.txt">
<meta property="og:type" content="{'profile' if member else 'website'}">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{image or 'og-image.png'}">
<meta name="twitter:card" content="{'summary' if image else 'summary_large_image'}">
<script type="application/ld+json">{structured(page, url, title, data, member)}</script>'''
        nav = "team" if member else page
        if page == "home":
            for token in GOOGLE_SITE_VERIFICATION:
                meta += f'\n<meta name="google-site-verification" content="{token}">'
        top = header.replace("<body>", f'<body data-page="{page}"{analytics}>').replace('href="#main"', f'href="{path or "./"}#main"')
        top = top.replace(f'data-p="{nav}"', f'data-p="{nav}" aria-current="page"')
        scripts = ["site.js"] + {"home": ["landscape.js"], "contact": ["contact.js"]}.get(page, [])
        js = "".join(f'<script src="{asset(file)}"></script>\n' for file in scripts)
        files[path + "index.html"] = f'{head}{meta}{top}<main id="main">\n{section}\n</main>{footer}{js}</body>\n</html>\n'
        markdown = payload["markdown"][path if member else page].replace("@SITE@/", SITE)
        files[path + "index.md"] = f"{markdown}\n\n[Source]({url})\n"
        if member and "## People" not in index:
            index += ["", "## People", ""]
        label = member["n"] if member else title.split(" · ")[0]
        summary = (member.get("r") or data["ROLE"][member["g"]]) if member else desc
        index.append(f"- [{label}]({url}index.md) — {summary}")

    urls = "".join(f"  <url><loc>{html.escape(SITE + path)}</loc></url>\n" for _, path, *_ in pages)
    files["sitemap.xml"] = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n'
    files["robots.txt"] = f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n"
    files["llms.txt"] = "\n".join(index) + "\n"
    # Prepare every output in memory before changing the checkout.
    for name, text in files.items():
        dest = ROOT / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(text, encoding="utf-8")
    for folder in (ROOT / "team").iterdir():
        if folder.is_dir() and not folder.is_symlink() and folder.name not in payload["members"]:
            old = folder / "index.html"
            if old.is_file() and 'data-page="member"' in old.read_text(encoding="utf-8"):
                old.unlink()
                (folder / "index.md").unlink(missing_ok=True)
    print(f"Built {len(pages)} HTML pages and Markdown equivalents, sitemap.xml, robots.txt and llms.txt")


if __name__ == "__main__":
    main()
