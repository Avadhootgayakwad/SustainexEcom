
"""
SustainexEcom - EcoLabs Research Reference Audit

Validates research metadata, reference URL structure,
image availability and classification consistency.

This script does not establish scientific accuracy.
"""

import json
import csv
from pathlib import Path
from collections import Counter
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parents[1]

DATA_PATH = ROOT / "assets/data/scientific-studies.json"

REPORT_PATH = ROOT / "docs/ecolabs-reference-audit.csv"


VALID_CATEGORIES = {
    "packaging",
    "biomaterials",
    "energy",
    "water",
    "circular",
    "carbon"
}

VALID_MATURITY = {
    "Commercial",
    "Early commercial",
    "Research and development"
}

VALID_EVIDENCE = {
    "Established research",
    "Emerging research"
}


def valid_reference(url):

    if not isinstance(url, str):
        return False

    try:
        parsed = urlparse(url)

        return (
            parsed.scheme == "https"
            and bool(parsed.hostname)
            and "." in parsed.hostname
        )

    except ValueError:
        return False


def valid_text(value):

    return (
        isinstance(value, str)
        and bool(value.strip())
    )


def valid_list(value):

    return (
        isinstance(value, list)
        and len(value) > 0
        and all(valid_text(item) for item in value)
    )


def main():

    print("=" * 70)
    print("SUSTAINEXECOM - ECOLABS RESEARCH REFERENCE AUDIT")
    print("=" * 70)

    with DATA_PATH.open(
        encoding="utf-8-sig"
    ) as file:

        studies = json.load(file)

    if not isinstance(studies, list) or not studies:
        raise ValueError("Expected a non-empty JSON array.")

    results = []
    seen_ids = set()

    for study in studies:

        study_id = study.get("id", "")
        title = study.get("title", "")
        category = study.get("category", "")
        source = study.get("source", "")
        source_url = study.get("sourceUrl", "")
        maturity = study.get("maturity", "")
        evidence = study.get("evidence", "")
        image = study.get("image", "")

        image_path = ROOT / image

        checks = {

            "Unique ID":
                valid_text(study_id)
                and study_id not in seen_ids,

            "Research title":
                valid_text(title),

            "Valid category":
                category in VALID_CATEGORIES,

            "Reference organization":
                valid_text(source),

            "HTTPS reference":
                valid_reference(source_url),

            "Technology maturity":
                maturity in VALID_MATURITY,

            "Evidence classification":
                evidence in VALID_EVIDENCE,

            "Research summary":
                valid_text(study.get("summary")),

            "Scientific principle":
                valid_text(study.get("principle")),

            "Benefits":
                valid_list(study.get("benefits")),

            "Limitations":
                valid_list(study.get("limitations")),

            "Applications":
                valid_list(study.get("applications")),

            "Research image":
                bool(image)
                and image_path.is_file()
                and image_path.suffix.lower() == ".webp"

        }

        seen_ids.add(study_id)

        failed_checks = [
            name
            for name, passed in checks.items()
            if not passed
        ]

        status = "FAIL" if failed_checks else "PASS"

        domain = (
            urlparse(source_url).hostname or ""
            if valid_reference(source_url)
            else ""
        )

        results.append({

            "research_id": study_id,
            "title": title,
            "category": category,
            "organization": source,
            "reference_url": source_url,
            "reference_domain": domain,
            "maturity": maturity,
            "evidence": evidence,
            "checks_passed": sum(checks.values()),
            "total_checks": len(checks),
            "metadata_status": status,
            "failed_checks": "; ".join(failed_checks),
            "scientific_review": "Pending manual verification"

        })

        print(f"{study_id} | {status} | {title}")

        for failure in failed_checks:
            print(f"    Failed: {failure}")

    REPORT_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with REPORT_PATH.open(
        "w",
        newline="",
        encoding="utf-8-sig"
    ) as file:

        writer = csv.DictWriter(
            file,
            fieldnames=list(results[0].keys())
        )

        writer.writeheader()
        writer.writerows(results)

    passed = sum(
        row["metadata_status"] == "PASS"
        for row in results
    )

    total_checks = sum(
        row["total_checks"]
        for row in results
    )

    passed_checks = sum(
        row["checks_passed"]
        for row in results
    )

    print("\n" + "=" * 70)
    print("FINAL AUDIT REPORT")
    print("=" * 70)

    print(f"Research records     : {len(results)}")
    print(f"Records passed       : {passed}")
    print(f"Records failed       : {len(results) - passed}")
    print(f"Total metadata checks: {total_checks}")
    print(f"Checks passed        : {passed_checks}")
    print(f"Checks failed        : {total_checks - passed_checks}")

    print("\nREFERENCE DOMAIN DISTRIBUTION")

    domains = Counter(
        row["reference_domain"]
        for row in results
    )

    for domain, count in domains.most_common():
        print(f"{domain}: {count}")

    print("\nSCIENTIFIC REVIEW STATUS")
    print("Pending manual verification")

    print("\nReport saved to:")
    print(REPORT_PATH)

    print("\nIMPORTANT:")
    print("Metadata validation does not prove scientific accuracy.")
    print("Individual claims require supporting publications.")


if __name__ == "__main__":
    main()
