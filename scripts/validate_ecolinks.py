
"""
SustainexEcom - EcoLinks Dataset Validation Engine

Purpose:
    Validate resource directory structure, data quality,
    classification, URLs and SDG associations.

Dependencies:
    Python standard library only.
"""

import json
import sys

from pathlib import Path
from collections import Counter
from urllib.parse import urlparse


# ==========================================================
# 01. PROJECT CONFIGURATION
# ==========================================================

ROOT = Path(__file__).resolve().parents[1]

DATA_PATH = ROOT / "assets" / "data" / "resources.json"

EXPECTED_COUNT = 24

EXPECTED_CATEGORIES = {
    "government",
    "international",
    "research",
    "data",
    "education",
    "action"
}

EXPECTED_SCOPES = {
    "India",
    "Global"
}

REQUIRED_FIELDS = {
    "id",
    "title",
    "organization",
    "category",
    "scope",
    "type",
    "description",
    "useCase",
    "url",
    "keywords",
    "sdgs",
    "featured"
}

TEXT_FIELDS = {
    "id",
    "title",
    "organization",
    "category",
    "scope",
    "type",
    "description",
    "useCase",
    "url"
}

VALID_RESOURCE_TYPES = {
    "Government Portal",
    "Organization",
    "Knowledge Portal",
    "Research Reports",
    "Research Portal",
    "Open Data",
    "Climate Data",
    "Learning Platform",
    "Learning Resource",
    "Action Initiative",
    "Conservation Initiative"
}

RESULTS = []


# ==========================================================
# 02. VALIDATION UTILITIES
# ==========================================================

def test(name, condition):

    passed = bool(condition)

    RESULTS.append({
        "test": name,
        "passed": passed
    })

    status = "PASS" if passed else "FAIL"

    print(f"{status} | {name}")


def valid_text(value):

    return (
        isinstance(value, str)
        and bool(value.strip())
    )


def normalize(value):

    return " ".join(
        str(value).casefold().split()
    )


def valid_url(value):

    if not valid_text(value):
        return False

    try:

        parsed = urlparse(value)

        return (
            parsed.scheme == "https"
            and bool(parsed.hostname)
            and "." in parsed.hostname
            and parsed.username is None
            and parsed.password is None
            and not any(c.isspace() for c in value)
        )

    except ValueError:

        return False


def valid_keywords(value):

    return (
        isinstance(value, list)
        and len(value) >= 3
        and all(valid_text(item) for item in value)
    )


def valid_sdgs(value):

    return (
        isinstance(value, list)
        and len(value) > 0
        and all(
            type(item) is int
            and 1 <= item <= 17
            for item in value
        )
    )


# ==========================================================
# 03. DATASET LOADING
# ==========================================================

def load_dataset():

    if not DATA_PATH.is_file():

        raise FileNotFoundError(
            f"Dataset not found: {DATA_PATH}"
        )

    with DATA_PATH.open(
        encoding="utf-8-sig"
    ) as file:

        records = json.load(file)

    if not isinstance(records, list):

        raise ValueError(
            "Dataset must contain a JSON array."
        )

    if not records:

        raise ValueError(
            "Dataset cannot be empty."
        )

    if not all(
        isinstance(record, dict)
        for record in records
    ):

        raise ValueError(
            "Every resource must be a JSON object."
        )

    return records


# ==========================================================
# 04. STRUCTURAL VALIDATION
# ==========================================================

def validate_structure(records):

    test(
        "Dataset contains 24 resources",
        len(records) == EXPECTED_COUNT
    )

    test(
        "Every record contains 12 required fields",
        all(
            set(record) == REQUIRED_FIELDS
            for record in records
        )
    )

    test(
        "All required text fields are populated",
        all(
            valid_text(record.get(field))
            for record in records
            for field in TEXT_FIELDS
        )
    )

    test(
        "Featured values are Boolean",
        all(
            type(record.get("featured")) is bool
            for record in records
        )
    )


# ==========================================================
# 05. IDENTITY AND DUPLICATE VALIDATION
# ==========================================================

def validate_identity(records):

    ids = [
        record.get("id")
        for record in records
    ]

    expected_ids = [
        f"RES-{number:03d}"
        for number in range(1, EXPECTED_COUNT + 1)
    ]

    test(
        "Resource IDs are unique",
        len({normalize(value) for value in ids})
        == len(records)
    )

    test(
        "Resource ID sequence is correct",
        ids == expected_ids
    )

    titles = [
        normalize(record.get("title"))
        for record in records
    ]

    test(
        "Resource titles are unique",
        len(set(titles)) == len(records)
    )

    urls = [
        str(record.get("url", "")).rstrip("/")
        for record in records
    ]

    test(
        "Resource URLs are unique",
        len(set(urls)) == len(records)
    )


# ==========================================================
# 06. CLASSIFICATION VALIDATION
# ==========================================================

def validate_classification(records):

    categories = Counter(
        normalize(record.get("category"))
        for record in records
    )

    scopes = Counter(
        str(record.get("scope"))
        for record in records
    )

    test(
        "All six expected categories are available",
        set(categories) == EXPECTED_CATEGORIES
    )

    test(
        "Every category contains four resources",
        all(
            categories.get(category, 0) == 4
            for category in EXPECTED_CATEGORIES
        )
    )

    test(
        "All geographic scopes are valid",
        set(scopes) == EXPECTED_SCOPES
    )

    test(
        "Geographic distribution is correct",
        scopes.get("India") == 8
        and scopes.get("Global") == 16
    )

    test(
        "All resource types are valid",
        all(
            isinstance(record.get("type"), str)
            and record["type"] in VALID_RESOURCE_TYPES
            for record in records
        )
    )


# ==========================================================
# 07. KEYWORD VALIDATION
# ==========================================================

def validate_keywords(records):

    test(
        "All resources contain valid keywords",
        all(
            valid_keywords(record.get("keywords"))
            for record in records
        )
    )

    test(
        "Keywords are unique within each resource",
        all(
            valid_keywords(record.get("keywords"))
            and len({
                normalize(keyword)
                for keyword in record["keywords"]
            }) == len(record["keywords"])
            for record in records
        )
    )


# ==========================================================
# 08. SDG VALIDATION
# ==========================================================

def validate_sdg_associations(records):

    test(
        "All SDG identifiers are valid",
        all(
            valid_sdgs(record.get("sdgs"))
            for record in records
        )
    )

    test(
        "No duplicate SDGs within resources",
        all(
            valid_sdgs(record.get("sdgs"))
            and len(set(record["sdgs"]))
            == len(record["sdgs"])
            for record in records
        )
    )


# ==========================================================
# 09. URL VALIDATION
# ==========================================================

def validate_urls(records):

    test(
        "All resources contain valid HTTPS URLs",
        all(
            valid_url(record.get("url"))
            for record in records
        )
    )


# ==========================================================
# 10. FEATURED RESOURCE VALIDATION
# ==========================================================

def validate_featured_resources(records):

    featured = [
        record
        for record in records
        if record.get("featured") is True
    ]

    test(
        "Exactly six featured resources are available",
        len(featured) == 6
    )

    featured_categories = Counter(
        normalize(record.get("category"))
        for record in featured
    )

    test(
        "Every category has one featured resource",
        all(
            featured_categories.get(category, 0) == 1
            for category in EXPECTED_CATEGORIES
        )
    )


# ==========================================================
# 11. CONTENT QUALITY VALIDATION
# ==========================================================

def validate_content(records):

    test(
        "Resource descriptions contain meaningful text",
        all(
            valid_text(record.get("description"))
            and len(record["description"].strip()) >= 40
            for record in records
        )
    )

    test(
        "Every resource contains a practical use case",
        all(
            valid_text(record.get("useCase"))
            and len(record["useCase"].strip()) >= 30
            for record in records
        )
    )


# ==========================================================
# 12. STATISTICAL REPORT
# ==========================================================

def print_report(records):

    passed = sum(
        result["passed"]
        for result in RESULTS
    )

    total = len(RESULTS)

    failed = total - passed

    categories = Counter(
        normalize(record.get("category"))
        for record in records
    )

    scopes = Counter(
        str(record.get("scope"))
        for record in records
    )

    types = Counter(
        str(record.get("type"))
        for record in records
    )

    sdgs = Counter(
        sdg
        for record in records
        if valid_sdgs(record.get("sdgs"))
        for sdg in record["sdgs"]
    )

    organizations = {
        normalize(record.get("organization"))
        for record in records
    }

    featured = [
        record
        for record in records
        if record.get("featured") is True
    ]

    print("\n" + "=" * 70)

    print("FINAL VALIDATION REPORT")

    print("=" * 70)

    print(f"Total resources       : {len(records)}")
    print(f"Categories            : {len(categories)}")
    print(f"Organization labels   : {len(organizations)}")
    print(f"Geographic scopes     : {len(scopes)}")
    print(f"Resource types        : {len(types)}")
    print(f"Unique SDGs           : {len(sdgs)}")
    print(f"Featured resources    : {len(featured)}")

    print(f"\nTotal tests           : {total}")
    print(f"Passed                : {passed}")
    print(f"Failed                : {failed}")
    print(f"Success rate          : {passed / total * 100:.2f}%")

    print("\nCATEGORY DISTRIBUTION")

    for category, count in sorted(categories.items()):

        print(f"{category:20} : {count}")

    print("\nGEOGRAPHIC DISTRIBUTION")

    for scope, count in sorted(scopes.items()):

        print(f"{scope:20} : {count}")

    print("\nRESOURCE TYPE DISTRIBUTION")

    for resource_type, count in sorted(types.items()):

        print(f"{resource_type:25} : {count}")

    print("\nSDG DISTRIBUTION")

    for sdg, count in sorted(sdgs.items()):

        print(f"SDG {sdg:02d}: {count} resources")

    print("\nFEATURED RESOURCES")

    for record in featured:

        print(
            f"{record.get('id')} | "
            f"{record.get('organization')} | "
            f"{record.get('category')}"
        )

    print("\nEXTERNAL LINK VERIFICATION")

    print("URL syntax validation: Completed")

    print("Live URL availability: Not tested")

    print("Source content review: Pending")

    print("\n" + "=" * 70)

    if failed == 0:

        print("ECOLINKS STRUCTURAL VALIDATION PASSED")

    else:

        print("ECOLINKS VALIDATION FAILED")

        print("\nFAILED CHECKS")

        for result in RESULTS:

            if not result["passed"]:

                print("-", result["test"])

    print("=" * 70)

    return failed


# ==========================================================
# 13. MAIN EXECUTION
# ==========================================================

def main():

    print("=" * 70)

    print("SUSTAINEXECOM - ECOLINKS DATASET AUDIT")

    print("=" * 70)

    try:

        records = load_dataset()

    except (
        OSError,
        ValueError,
        UnicodeError
    ) as error:

        print(f"DATASET ERROR: {error}")

        return 1

    validate_structure(records)

    validate_identity(records)

    validate_classification(records)

    validate_keywords(records)

    validate_sdg_associations(records)

    validate_urls(records)

    validate_featured_resources(records)

    validate_content(records)

    failed = print_report(records)

    return 1 if failed else 0


if __name__ == "__main__":

    sys.exit(main())
