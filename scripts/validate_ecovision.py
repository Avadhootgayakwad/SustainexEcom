
"""
SustainexEcom - EcoVision Dataset Validation

Validates gallery records, category distribution,
image assets, searchable metadata and SDG associations.
"""

import json
from pathlib import Path
from collections import Counter
from urllib.parse import urlparse
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

DATA_PATH = ROOT / "assets/data/gallery.json"

IMAGE_FOLDER = ROOT / "assets/images/ecovision"

CATEGORIES = {
    "pollution",
    "climate",
    "biodiversity",
    "innovation",
    "circular",
    "action"
}

REQUIRED_FIELDS = {
    "id",
    "title",
    "category",
    "image",
    "alt",
    "summary",
    "description",
    "impact",
    "action",
    "keywords",
    "sdgs",
    "attribution"
}

TEXT_FIELDS = {
    "id",
    "title",
    "category",
    "image",
    "alt",
    "summary",
    "description",
    "impact",
    "action"
}

EXPECTED_IMAGES = {
    "air-pollution.webp",
    "water-pollution.webp",
    "electronic-waste.webp",
    "melting-glaciers.webp",
    "drought-impact.webp",
    "flood-impact.webp",
    "forest-ecosystem.webp",
    "wildlife-conservation.webp",
    "marine-ecosystem.webp",
    "solar-energy.webp",
    "wind-energy.webp",
    "green-architecture.webp",
    "waste-recycling.webp",
    "reusable-products.webp",
    "sustainable-packaging.webp",
    "tree-plantation.webp",
    "community-cleanup.webp",
    "urban-gardening.webp"
}

results = []


def test(name, condition):

    status = "PASS" if condition else "FAIL"

    results.append((name, bool(condition)))

    print(f"{status} | {name}")


def valid_text(value):

    return (
        isinstance(value, str)
        and bool(value.strip())
    )


def valid_image(path, dimensions, budget):

    try:

        if not path.is_file():
            return False

        with Image.open(path) as image:

            valid = (
                image.format == "WEBP"
                and image.size == dimensions
            )

            image.verify()

        return (
            valid
            and path.stat().st_size <= budget
        )

    except Exception:

        return False


def valid_attribution(value):

    required_fields = {
        "creator",
        "sourceUrl",
        "license",
        "licenseUrl",
        "modifications",
        "type",
        "verificationStatus"
    }

    return (
        isinstance(value, dict)
        and set(value.keys()) == required_fields
        and all(
            isinstance(item, str)
            for item in value.values()
        )
        and value["type"] in {
            "ai-generated",
            "sourced"
        }
    )

    return (
        isinstance(value, dict)
        and set(value.keys()) == {
            "creator",
            "sourceUrl",
            "license"
        }
        and all(
            isinstance(item, str)
            for item in value.values()
        )
    )


def attribution_complete(value):

    if not valid_attribution(value):
        return False

    required_text = [
        "creator",
        "license",
        "modifications",
        "verificationStatus"
    ]

    if not all(
        valid_text(value[field])
        for field in required_text
    ):
        return False

    if value["type"] == "ai-generated":
        return True

    try:

        source = urlparse(value["sourceUrl"])

        return (
            source.scheme in {"http", "https"}
            and bool(source.hostname)
        )

    except ValueError:
        return False

    if not valid_attribution(value):
        return False

    if not all(
        valid_text(item)
        for item in value.values()
    ):
        return False

    try:

        url = urlparse(value["sourceUrl"])

        return (
            url.scheme in {"http", "https"}
            and bool(url.hostname)
        )

    except ValueError:

        return False


print("=" * 70)
print("SUSTAINEXECOM - ECOVISION DATASET AUDIT")
print("=" * 70)

with DATA_PATH.open(encoding="utf-8-sig") as file:

    gallery = json.load(file)

if not isinstance(gallery, list):

    raise ValueError("Gallery dataset must be a JSON array.")

if not all(isinstance(item, dict) for item in gallery):

    raise ValueError("Every gallery record must be an object.")


# ==========================================================
# DATASET VALIDATION
# ==========================================================

test("Dataset contains 18 records",
     len(gallery) == 18)

test("Every record contains 12 required fields",
     all(
         set(item.keys()) == REQUIRED_FIELDS
         for item in gallery
     ))

test("All required text fields are populated",
     all(
         all(
             valid_text(item.get(field))
             for field in TEXT_FIELDS
         )
         for item in gallery
     ))

ids = [item.get("id") for item in gallery]

test("Gallery IDs are unique",
     len(ids) == len(set(ids)))

test("Gallery ID sequence is correct",
     set(ids) == {
         f"VIS-{number:03d}"
         for number in range(1, 19)
     })

titles = [item.get("title") for item in gallery]

test("Gallery titles are unique",
     len(titles) == len(set(titles)))

distribution = Counter(
    item.get("category")
    for item in gallery
)

test("All six categories are available",
     set(distribution) == CATEGORIES)

test("Every category contains three records",
     all(
         distribution.get(category) == 3
         for category in CATEGORIES
     ))


# ==========================================================
# SEARCH METADATA VALIDATION
# ==========================================================

test("All records contain valid keywords",
     all(
         isinstance(item.get("keywords"), list)
         and len(item["keywords"]) >= 3
         and all(
             valid_text(keyword)
             for keyword in item["keywords"]
         )
         for item in gallery
     ))

test("Keywords are unique within each record",
     all(
         len(item["keywords"]) ==
         len(set(item["keywords"]))
         for item in gallery
     ))


# ==========================================================
# SDG VALIDATION
# ==========================================================

test("All SDG identifiers are valid",
     all(
         isinstance(item.get("sdgs"), list)
         and bool(item["sdgs"])
         and all(
             type(sdg) is int and 1 <= sdg <= 17
             for sdg in item["sdgs"]
         )
         for item in gallery
     ))

test("No duplicate SDGs within records",
     all(
         len(item["sdgs"]) ==
         len(set(item["sdgs"]))
         for item in gallery
     ))


# ==========================================================
# IMAGE VALIDATION
# ==========================================================

paths = [
    item.get("image", "")
    for item in gallery
]

test("Image paths are unique",
     len(paths) == len(set(paths)))

test("Image paths use the EcoVision directory",
     all(
         path.startswith("assets/images/ecovision/")
         and Path(path).name in EXPECTED_IMAGES
         and path ==
         f"assets/images/ecovision/{Path(path).name}"
         for path in paths
     ))

test("All expected gallery images are referenced",
     {Path(path).name for path in paths}
     == EXPECTED_IMAGES)

test("All gallery images are valid optimized WebP",
     all(
         valid_image(
             ROOT / path,
             (800, 600),
             120 * 1024
         )
         for path in paths
     ))

test("Hero image is valid optimized WebP",
     valid_image(
         IMAGE_FOLDER / "ecovision-hero.webp",
         (1200, 900),
         250 * 1024
     ))

test("All images have alternative text",
     all(
         valid_text(item.get("alt"))
         for item in gallery
     ))


# ==========================================================
# ATTRIBUTION VALIDATION
# ==========================================================

test("All attribution objects have valid structure",
     all(
         valid_attribution(item.get("attribution"))
         for item in gallery
     ))

complete_credits = sum(
    attribution_complete(item.get("attribution"))
    for item in gallery
)


# ==========================================================
# FINAL REPORT
# ==========================================================

passed = sum(
    condition
    for _, condition in results
)

failed = len(results) - passed

print("\n" + "=" * 70)
print("FINAL VALIDATION REPORT")
print("=" * 70)

print(f"Gallery records : {len(gallery)}")
print(f"Categories      : {len(distribution)}")
print(f"Total tests     : {len(results)}")
print(f"Passed          : {passed}")
print(f"Failed          : {failed}")

print("\nCATEGORY DISTRIBUTION")

for category, count in sorted(distribution.items()):

    print(f"{category:15} : {count}")

sdg_distribution = Counter(
    sdg
    for item in gallery
    for sdg in item.get("sdgs", [])
)

print("\nSDG DISTRIBUTION")

for sdg, count in sorted(sdg_distribution.items()):

    print(f"SDG {sdg:02d}: {count} records")

print("\nIMAGE ATTRIBUTION METADATA STATUS")
print("Metadata completeness does not verify usage rights.")

print(f"Complete metadata : {complete_credits}")
print(f"Incomplete metadata : {len(gallery) - complete_credits}")

if complete_credits != len(gallery):

    print(
        "WARNING: Complete actual image credits "
        "before public deployment."
    )

print("=" * 70)

if failed:

    raise SystemExit(1)

print("ECOVISION STRUCTURAL VALIDATION PASSED")
