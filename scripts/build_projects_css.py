from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
CSS_DIR = ROOT / "assets/css"
HTML = ROOT / "projects.html"
BUNDLE = CSS_DIR / "projects.bundle.css"

FILES = [
    "variables.css",
    "reset.css",
    "neumorphism.css",
    "components.css",
    "animations.css",
    "layout.css",
    "projects.css",
    "dashboard.css",
    "research.css",
    "responsive.css"
]

html = HTML.read_text(encoding="utf-8")

pattern = re.compile(
    r'<link\b[^>]*href=["\']assets/css/([^"\']+)["\'][^>]*>',
    re.IGNORECASE
)

matches = list(pattern.finditer(html))

if "assets/css/projects.bundle.css" in html:
    print("HTML already uses the bundle.")
else:
    actual_order = [
        match.group(1) for match in matches
    ]

    if actual_order != FILES:
        raise SystemExit(
            f"Unexpected CSS order: {actual_order}"
        )

parts = []

for filename in FILES:

    path = CSS_DIR / filename

    if not path.is_file():
        raise SystemExit(f"Missing: {filename}")

    content = path.read_text(encoding="utf-8-sig")

    if re.search(r"@import\b", content, re.I):
        raise SystemExit(
            f"Review CSS imports in {filename}"
        )

    content = re.sub(
        r'@charset\s+["\'][^"\']+["\']\s*;',
        "",
        content,
        flags=re.I
    )

    parts.append(
        f"\n/* SOURCE: {filename} */\n{content}\n"
    )

    print(f"PASS: {filename}")

BUNDLE.write_text(
    "\n".join(parts),
    encoding="utf-8"
)

if "assets/css/projects.bundle.css" not in html:

    backup = ROOT / "projects.html.bak"

    if not backup.exists():
        shutil.copy2(HTML, backup)

    first = matches[0]

    for match in reversed(matches[1:]):
        html = (
            html[:match.start()]
            + html[match.end():]
        )

    html = (
        html[:first.start()]
        + '<link rel="stylesheet" '
          'href="assets/css/projects.bundle.css">'
        + html[first.end():]
    )

    HTML.write_text(html, encoding="utf-8")

print("\n" + "=" * 55)
print("CSS BUILD SUMMARY")
print("=" * 55)
print("Source CSS files:", len(FILES))
print("Bundled CSS files: 1")
print("Requests reduced: 9")
print("Bundle size:", round(
    BUNDLE.stat().st_size / 1024, 2
), "KB")
print("BUILD SUCCESSFUL")