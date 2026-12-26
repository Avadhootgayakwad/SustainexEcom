from playwright.sync_api import sync_playwright
from pathlib import Path

BASE_URL = "http://127.0.0.1:5500"

PAGES = [
    "index.html",
    "projects.html",
    "ecosteps.html",
    "ecolabs.html",
    "ecovision.html",
    "ecolinks.html"
]

WIDTHS = [
    320, 375, 425, 768,
    1024, 1366, 1440, 1920
]

RESULTS = []
FAILURES = []

def check(name, condition):
    passed = bool(condition)
    RESULTS.append(passed)

    if not passed:
        FAILURES.append(name)

print("=" * 65)
print("SUSTAINEXECOM - AUTOMATED BROWSER AUDIT")
print("=" * 65)

with sync_playwright() as playwright:

    browser = playwright.chromium.launch(
        channel="chrome",
        headless=True
    )

    context = browser.new_context(
        reduced_motion="reduce"
    )

    page = context.new_page()

    errors = []
    failed_requests = []

    page.on(
        "pageerror",
        lambda error: errors.append(str(error))
    )

    page.on(
        "response",
        lambda response: failed_requests.append(
            f"{response.status}: {response.url}"
        )
        if response.status >= 400
        and response.url.startswith(BASE_URL)
        else None
    )

    for filename in PAGES:

        print(f"\nPAGE: {filename}")
        print("-" * 65)

        for width in WIDTHS:

            errors.clear()
            failed_requests.clear()

            before = len(FAILURES)
            prefix = f"{filename} [{width}px]"

            page.set_viewport_size({
                "width": width,
                "height": 900
            })

            response = page.goto(
                f"{BASE_URL}/{filename}",
                wait_until="load",
                timeout=30000
            )

            page.wait_for_timeout(700)

            # Trigger lazy-loaded images
            page.evaluate("""
                async () => {
                    const images = [
                        ...document.images
                    ];

                    images.forEach(img => {
                        img.loading = "eager";
                    });

                    await Promise.race([
                        Promise.all(
                            images.map(img =>
                                img.decode().catch(() => {})
                            )
                        ),
                        new Promise(resolve =>
                            setTimeout(resolve, 3000)
                        )
                    ]);
                }
            """)

            audit = page.evaluate("""
                () => ({
                    noOverflow:
                        document.documentElement.scrollWidth
                        <= window.innerWidth + 1,

                    header:
                        document.querySelectorAll(
                            "#site-header a"
                        ).length > 0,

                    footer:
                        document.querySelectorAll(
                            "#site-footer a"
                        ).length > 0,

                    mainVisible:
                        document.querySelector("main")
                        ?.getBoundingClientRect().height > 0,

                    imagesLoaded:
                        [...document.images].every(
                            img => img.complete
                            && img.naturalWidth > 0
                        ),

                    uniqueIDs:
                        new Set(
                            [...document.querySelectorAll("[id]")]
                            .map(el => el.id)
                        ).size ===
                        document.querySelectorAll("[id]").length
                })
            """)

            check(
                f"{prefix} HTTP status",
                response and response.ok
            )

            check(
                f"{prefix} No horizontal overflow",
                audit["noOverflow"]
            )

            check(
                f"{prefix} Navigation rendered",
                audit["header"]
            )

            check(
                f"{prefix} Footer rendered",
                audit["footer"]
            )

            check(
                f"{prefix} Main content visible",
                audit["mainVisible"]
            )

            check(
                f"{prefix} Images loaded",
                audit["imagesLoaded"]
            )

            check(
                f"{prefix} Unique IDs",
                audit["uniqueIDs"]
            )

            check(
                f"{prefix} No JavaScript exceptions",
                not errors
            )

            check(
                f"{prefix} No local HTTP failures",
                not failed_requests
            )

            if len(FAILURES) == before:
                print(f"[PASS] {width}px - 9/9")
            else:
                print(f"[FAIL] {width}px")

                for failure in FAILURES[before:]:
                    print("  ", failure)

                if errors:
                    print("  JS errors:", errors)

                if failed_requests:
                    print("  HTTP errors:", failed_requests)

    browser.close()

total = len(RESULTS)
passed = sum(RESULTS)
failed = total - passed

print("\n" + "=" * 65)
print("FINAL BROWSER AUDIT SUMMARY")
print("=" * 65)

print("Pages:", len(PAGES))
print("Screen widths:", len(WIDTHS))
print("Total tests:", total)
print("Passed:", passed)
print("Failed:", failed)
print(f"Success rate: {passed / total * 100:.2f}%")

if FAILURES:
    print("\nFAILED CHECKS:")

    for failure in FAILURES:
        print("-", failure)

raise SystemExit(0 if failed == 0 else 1)