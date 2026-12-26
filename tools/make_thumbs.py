#!/usr/bin/env python3
"""Create first-page preview images for the papers listed in app.js.

For every publication with an arXiv link (or, failing that, an OpenReview
link), this downloads the PDF and renders page 1 to thumbs/<id>.jpg.
Papers that already have a thumbnail are skipped, so after adding a paper
to app.js just run:

    python3 tools/make_thumbs.py

Requires pdftoppm (from poppler: `brew install poppler`).
"""
import pathlib, re, subprocess, sys, tempfile, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "thumbs"
UA = {"User-Agent": "omls-site-thumbnailer/1.0"}


def papers():
    src = (ROOT / "app.js").read_text(encoding="utf-8")
    block = src[src.index("const PUBS"):src.index("];", src.index("const PUBS"))]
    for line in block.splitlines():
        if "t:" not in line:
            continue
        ax = re.search(r"arxiv\.org/(?:abs|pdf)/(\d{4}\.\d{4,5})", line)
        orv = re.search(r'OR\("([A-Za-z0-9_-]+)"\)', line)
        if ax:
            yield ax.group(1), f"https://arxiv.org/pdf/{ax.group(1)}"
        elif orv:
            yield "or-" + orv.group(1), f"https://openreview.net/pdf?id={orv.group(1)}"


def main():
    OUT.mkdir(exist_ok=True)
    made = failed = 0
    with tempfile.TemporaryDirectory() as tmp:
        for key, url in papers():
            dest = OUT / f"{key}.jpg"
            if dest.exists():
                continue
            pdf = pathlib.Path(tmp) / f"{key}.pdf"
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                    with pdf.open("wb") as output:
                        while chunk := r.read(65536):
                            if output.tell() + len(chunk) > 64 * 1024 * 1024:
                                raise ValueError("PDF exceeds 64 MiB")
                            output.write(chunk)
                subprocess.run(["pdftoppm", "-f", "1", "-l", "1", "-singlefile", "-jpeg",
                                "-jpegopt", "quality=82", "-scale-to-x", "320", "-scale-to-y", "-1",
                                str(pdf), str(pdf.with_suffix(""))], check=True, timeout=60)
                dest.write_bytes(pdf.with_suffix(".jpg").read_bytes())
                print("made", dest.name)
                made += 1
            except Exception as e:  # keep going; the page simply shows no preview
                print("FAILED", key, url, e, file=sys.stderr)
                failed += 1
            time.sleep(1)  # be polite to arXiv
    print(f"{made} new thumbnail(s), {failed} failure(s)")
    if failed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
