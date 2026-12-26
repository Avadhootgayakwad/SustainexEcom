
"""
SustainexEcom - EcoVision Image Preparation
Converts source images into optimized WebP assets.
"""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / "assets/images/ecovision"

NAMES = [
    "ecovision-hero",
    "air-pollution",
    "water-pollution",
    "electronic-waste",
    "melting-glaciers",
    "drought-impact",
    "flood-impact",
    "forest-ecosystem",
    "wildlife-conservation",
    "marine-ecosystem",
    "solar-energy",
    "wind-energy",
    "green-architecture",
    "waste-recycling",
    "reusable-products",
    "sustainable-packaging",
    "tree-plantation",
    "community-cleanup",
    "urban-gardening"
]

EXTENSIONS = {
    ".jpg", ".jpeg", ".png",
    ".webp", ".avif", ".jfif"
}

passed = 0
failed = 0

FOLDER.mkdir(parents=True, exist_ok=True)

print("=" * 65)
print("ECOVISION IMAGE PREPARATION")
print("=" * 65)

for name in NAMES:

    target = FOLDER / f"{name}.webp"

    candidates = [
        path for path in FOLDER.iterdir()
        if path.is_file()
        and path.suffix.lower() in EXTENSIONS
        and path.stem.lower() in {
            name, f"{name}.webp"
        }
    ]

    if not candidates:
        print(f"MISSING | {name}")
        failed += 1
        continue

    source = target if target.exists() else candidates[0]

    dimensions = (
        (1200, 900)
        if name == "ecovision-hero"
        else (800, 600)
    )

    budget = (
        250 * 1024
        if name == "ecovision-hero"
        else 120 * 1024
    )

    temporary = FOLDER / f"{name}.tmp.webp"

    try:

        with Image.open(source) as original:

            image = ImageOps.exif_transpose(original)
            image = image.convert("RGB")

            image = ImageOps.fit(
                image,
                dimensions,
                method=Image.Resampling.LANCZOS
            )

            for quality in range(85, 34, -5):

                image.save(
                    temporary,
                    format="WEBP",
                    quality=quality,
                    method=6
                )

                if temporary.stat().st_size <= budget:
                    break

        with Image.open(temporary) as check:

            if check.format != "WEBP":
                raise ValueError("Invalid WebP format")

            if check.size != dimensions:
                raise ValueError("Incorrect dimensions")

        if temporary.stat().st_size > budget:
            raise ValueError("Image exceeds size budget")

        temporary.replace(target)

        size_kb = target.stat().st_size / 1024

        print(
            f"PASS | {target.name} | "
            f"{dimensions[0]}x{dimensions[1]} | "
            f"{size_kb:.2f} KB"
        )

        passed += 1

    except Exception as error:

        temporary.unlink(missing_ok=True)

        print(f"FAIL | {name} | {error}")
        failed += 1

print("=" * 65)
print(f"Total images : {len(NAMES)}")
print(f"Passed       : {passed}")
print(f"Failed       : {failed}")
print("=" * 65)

if failed:
    raise SystemExit(1)
