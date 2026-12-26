import json
import re
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]

PAGES = [
    "index.html",
    "projects.html",
    "ecosteps.html",
    "ecolabs.html",
    "ecovision.html",
    "ecolinks.html"
]

RESULTS = []


def check(name, condition):
    passed = bool(condition)
    RESULTS.append(passed)
    print(f"[{'PASS' if passed else 'FAIL'}] {name}")


class PageAudit(HTMLParser):

    def __init__(self):
        super().__init__()
        self.ids = []
        self.tags = Counter()
        self.references = []
        self.images = []
        self.metadata = {}
        self.lang = ""

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags[tag] += 1

        if attrs.get("id"):
            self.ids.append(attrs["id"])

        if tag == "html":
            self.lang = attrs.get("lang", "")

        if tag == "meta":
            name = attrs.get("name", "").lower()
            self.metadata[name] = attrs.get("content", "")

        if tag == "img":
            self.images.append(attrs)

        for attribute in ("src", "href"):
            value = attrs.get(attribute)

            if value:
                self.references.append(value)


def local_reference_exists(reference, page):

    if reference.startswith("#"):
        return True

    parsed = urlsplit(reference)

    if parsed.scheme or parsed.netloc:
        return True

    path = unquote(parsed.path)

    if not path:
        return True

    if path.startswith("/"):
        target = ROOT / path.lstrip("/")
    else:
        target = page.parent / path

    return target.exists()


print("=" * 65)
print("SUSTAINEXECOM - WEBSITE INTEGRATION AUDIT")
print("=" * 65)

for filename in PAGES:

    print(f"\nPAGE: {filename}")
    print("-" * 65)

    page = ROOT / filename

    check("Page exists", page.is_file())

    if not page.is_file():
        continue

    content = page.read_text(encoding="utf-8-sig")

    parser = PageAudit()
    parser.feed(content)

    duplicates = [
        item for item, count in Counter(parser.ids).items()
        if count > 1
    ]

    broken = sorted({
        reference
        for reference in parser.references
        if not local_reference_exists(reference, page)
    })

    check("HTML5 doctype",
          bool(re.search(r"<!doctype\s+html", content, re.I)))

    check("Language declared", bool(parser.lang))

    check("Page title present", parser.tags["title"] == 1)

    check("Single H1 heading", parser.tags["h1"] == 1)

    check("Main content present", parser.tags["main"] == 1)

    check("Shared header", "site-header" in parser.ids)

    check("Shared footer", "site-footer" in parser.ids)

    check("Main content ID", "main-content" in parser.ids)

    check("Viewport metadata",
          bool(parser.metadata.get("viewport")))

    check("Description metadata",
          bool(parser.metadata.get("description")))

    check("No duplicate IDs", not duplicates)

    check("Local asset references valid", not broken)

    check("Static images have alt attributes",
          all("alt" in image for image in parser.images))

    if duplicates:
        print("Duplicate IDs:", duplicates)

    if broken:
        print("Broken references:", broken)


print("\nJSON DATASET VALIDATION")
print("-" * 65)

datasets = sorted((ROOT / "assets/data").glob("*.json"))

for dataset in datasets:
    try:
        data = json.loads(
            dataset.read_text(encoding="utf-8-sig")
        )
        check(dataset.name, bool(data))

    except (ValueError, OSError) as error:
        check(dataset.name, False)
        print(error)


passed = sum(RESULTS)
total = len(RESULTS)
failed = total - passed

print("\n" + "=" * 65)
print("FINAL AUDIT SUMMARY")
print("=" * 65)

print("Pages:", len(PAGES))
print("Datasets:", len(datasets))
print("Total tests:", total)
print("Passed:", passed)
print("Failed:", failed)
print(f"Success rate: {passed / total * 100:.2f}%")

raise SystemExit(0 if failed == 0 else 1)