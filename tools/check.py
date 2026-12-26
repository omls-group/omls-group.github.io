"""Check the generated site offline with Python's standard library."""
import json
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit

from build import GOOGLE_SITE_VERIFICATION, PLAUSIBLE_ENDPOINT, ROOT, SITE


class Page(HTMLParser):
    def __init__(self, file, url):
        super().__init__()
        self.base = url
        self.ids, self.links = set(), []
        self.verification = []
        self.endpoint = self.connect = None
        self.h1 = 0
        self.canonical = self.ld = self.structured = self.markdown = None
        self.feed(file.read_text(encoding="utf-8"))
        self.close()
        assert self.verification == (list(GOOGLE_SITE_VERIFICATION) if url == SITE else []), file
        assert self.endpoint == PLAUSIBLE_ENDPOINT and self.connect == (
            [f"connect-src {PLAUSIBLE_ENDPOINT}"] if PLAUSIBLE_ENDPOINT else []), file
        assert self.h1 == 1 and self.canonical == self.structured["url"] == url, file
        assert self.markdown == url + "index.md", file
        md = file.with_suffix(".md").read_text(encoding="utf-8")
        assert md.startswith("# ") and "@SITE@" not in md and f"[Source]({url})" in md, file

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "body":
            self.endpoint = a.get("data-plausible", "")
        if tag == "meta" and a.get("name") == "google-site-verification":
            self.verification.append(a["content"])
        if tag == "meta" and a.get("http-equiv") == "Content-Security-Policy":
            self.connect = [d.strip() for d in a["content"].split(";") if d.strip().startswith("connect-src")]
        if "id" in a:
            assert a["id"] not in self.ids, (self.base, a["id"])
            self.ids.add(a["id"])
        if tag == "h1":
            self.h1 += 1
        if tag == "base":
            self.base = urljoin(self.base, a["href"])
        if a.get("rel") == "canonical":
            self.canonical = a["href"]
        if a.get("type") == "text/markdown":
            self.markdown = a["href"]
        if tag == "script" and "src" in a:
            assert a["src"].split("?")[0] in {"site.js", "landscape.js", "contact.js"}, a
        if tag == "script" and a.get("type") == "application/ld+json":
            self.ld = ""
        if a.get("target") == "_blank":
            assert {"noopener", "noreferrer"}.intersection(a.get("rel", "").split()), a
        if tag in ("link", "a", "script", "img", "iframe"):
            link = a.get("src") or a.get("href")
            if link:
                self.links.append(urlsplit(urljoin(self.base, link)))

    def handle_data(self, data):
        if self.ld is not None:
            self.ld += data

    def handle_endtag(self, tag):
        if tag == "script" and self.ld is not None:
            self.structured = json.loads(self.ld)
            self.ld = None


def main():
    urls = [n.text for n in ET.parse(ROOT / "sitemap.xml").iterfind(".//{*}loc")]
    root = SITE
    assert f"Sitemap: {root}sitemap.xml" in (ROOT / "robots.txt").read_text().splitlines()
    pages = {p.relative_to(ROOT).as_posix().removesuffix("index.html"): p for p in ROOT.rglob("index.html")}
    assert len(urls) == len(pages) and set(urls) == {root + path for path in pages}
    parsed = {path: Page(file, root + path) for path, file in pages.items()}
    index = (ROOT / "llms.txt").read_text(encoding="utf-8")
    pubs = parsed["publications/"]
    citations = pubs.structured["mainEntity"]["itemListElement"]
    assert {p["item"]["@id"] for p in citations} == {
        pubs.canonical + "#" + i for i in pubs.ids if i.startswith("paper-")}
    for page in parsed.values():
        assert page.markdown in index, page.canonical
        for url in page.links:
            if url.netloc != urlsplit(root).netloc:
                continue
            path = unquote(url.path).lstrip("/")
            if path in parsed:
                assert not url.fragment or unquote(url.fragment) in parsed[path].ids, (page.canonical, url)
            else:
                assert (ROOT / path).is_file(), (page.canonical, url)
    print(f"Checked {len(parsed)} pages and {sum(len(p.links) for p in parsed.values())} references.")


if __name__ == "__main__":
    main()
