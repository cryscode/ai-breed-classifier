"""Generate the breed health-data JSON files.

DOGS  -> health_data/dog_breeds.json, built from data/sources/dog_breeds.csv.
        conditions + breed_facts come from the CSV, matched to the 132 model
        labels by normalized name (lowercase, strip underscores/spaces/
        punctuation) plus a small hand-resolved same-breed alias map (DOG_ALIASES,
        reported on each run for review). Dogs with no confident CSV match get a
        conservative needs_review placeholder — never invented / AI text.

CATS  -> health_data/cat_breeds.json, from the curated CATS dict below. This
        script will NOT overwrite an existing cat_breeds.json (product decision:
        keep the current cat data as-is for now). Delete the file first to
        regenerate it.

Usage (from backend/):  python -m scripts.build_health_data
"""
from __future__ import annotations

import csv
import json
import re
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))
from app.naming import to_display_name  # noqa: E402

REPO_ROOT = BACKEND_DIR.parent
CSV_PATH = REPO_ROOT / "data" / "sources" / "dog_breeds.csv"

DISCLAIMER = (
    "This is general, educational information about breed tendencies — not "
    "veterinary advice, and not a diagnosis of your pet. Individual animals "
    "vary. Always consult a licensed veterinarian for real health concerns."
)

# Hand-resolved same-breed matches (model label -> exact CSV "Breed"). Applied
# only where I'm confident it's the SAME breed (old name / spelling / country
# prefix / documented synonym). Reported every run so they can be reviewed.
DOG_ALIASES: dict[str, str] = {
    "basset": "Basset Hound",                 # Oxford label for the Basset Hound
    "blenheim_spaniel": "English Toy Spaniel",  # Blenheim = King Charles / English Toy Spaniel color
    "boston_bull": "Boston Terrier",           # old name
    "brabancon_griffon": "Brussels Griffon",   # Petit Brabançon is a Brussels Griffon
    "cairn": "Cairn Terrier",
    "cardigan": "Cardigan Welsh Corgi",
    "doberman": "Doberman Pinscher",
    "english_springer": "English Springer Spaniel",
    "eskimo_dog": "American Eskimo Dog",
    "japanese_spaniel": "Japanese Chin",       # old name for the same breed
    "kelpie": "Australian Kelpie",
    "lhasa": "Lhasa Apso",
    "malinois": "Belgian Malinois",
    "maltese_dog": "Maltese",
    "mexican_hairless": "Xoloitzcuintli",      # Xolo = Mexican Hairless
    "pekinese": "Pekingese",                    # spelling variant
    "pembroke": "Welsh Corgi",                  # Pembroke; CSV lists Cardigan separately
}

C_WEIGHT = "Maintain a healthy weight with portion control and regular exercise"
C_DENTAL = "Regular dental care (brushing and professional cleanings)"
C_VET = "Keep up with annual wellness exams, vaccinations, and parasite prevention"

# --- CATS: curated (unchanged) --------------------------------------------------
CATS: dict[str, tuple[list[str], list[str], list[str]]] = {
    "abyssinian": (
        ["Renal amyloidosis", "Progressive retinal atrophy (PRA)", "Pyruvate kinase deficiency", "Periodontal disease"],
        ["PK-deficiency and PRA genetic testing", "Annual kidney bloodwork", "Regular eye exams"],
        [C_DENTAL, "Provide climbing/enrichment for this active breed", C_VET],
    ),
    "american_bobtail": (
        ["Hip dysplasia", "Obesity", "Tailbone sensitivity in some lines"],
        ["Orthopedic/mobility checks", "Weight monitoring"],
        [C_WEIGHT, "Gentle handling around the short tail", C_VET],
    ),
    "american_shorthair": (
        ["Hypertrophic cardiomyopathy (HCM)", "Obesity", "Periodontal disease"],
        ["Cardiac screening (echocardiogram)", "Weight monitoring", "Dental exams"],
        [C_WEIGHT, C_DENTAL, C_VET],
    ),
    "bengal": (
        ["Progressive retinal atrophy (PRA-b)", "Hypertrophic cardiomyopathy (HCM)", "Pyruvate kinase deficiency", "Patellar luxation"],
        ["PRA-b and PK genetic testing", "Echocardiogram screening", "Annual eye exams"],
        ["Lots of play and vertical space for this high-energy breed", C_WEIGHT, C_VET],
    ),
    "birman": (
        ["Hypertrophic cardiomyopathy (HCM)", "Polycystic kidney disease (PKD)", "Congenital hypotrichosis (rare)"],
        ["Cardiac and kidney screening", "PKD genetic testing where available"],
        ["Watch for coordination or breathing changes", C_WEIGHT, C_VET],
    ),
    "bombay": (
        ["Hypertrophic cardiomyopathy (HCM)", "Brachycephalic/craniofacial issues", "Excessive tearing", "Obesity"],
        ["Cardiac screening", "Monitor breathing and eye health"],
        ["Interactive play to prevent weight gain", "Keep eyes clean", C_VET],
    ),
    "british_shorthair": (
        ["Hypertrophic cardiomyopathy (HCM)", "Polycystic kidney disease (PKD)", "Obesity"],
        ["HCM echocardiogram screening after age 2", "PKD genetic testing"],
        ["Avoid overfeeding this laid-back breed", C_WEIGHT, C_VET],
    ),
    "egyptian_mau": (
        ["Hypertrophic cardiomyopathy (HCM)", "Urinary tract issues", "Leukodystrophy (rare)"],
        ["Cardiac screening", "Monitor urinary habits"],
        ["Watch for coordination problems", "Encourage hydration", C_VET],
    ),
    "maine_coon": (
        ["Hypertrophic cardiomyopathy (HCM)", "Hip dysplasia", "Spinal muscular atrophy (SMA)", "Polycystic kidney disease"],
        ["HCM (MYBPC3) and SMA genetic testing", "Echocardiogram by age 2, then ongoing", "Hip evaluation"],
        ["Watch for limb weakness or exercise intolerance", C_WEIGHT, C_VET],
    ),
    "persian": (
        ["Polycystic kidney disease (PKD)", "Brachycephalic airway/breathing issues", "Excessive tearing and eye conditions", "Dental crowding"],
        ["PKD genetic testing", "Annual kidney bloodwork", "Eye and breathing checks"],
        ["Daily face/eye cleaning and coat grooming", C_DENTAL, C_VET],
    ),
    "ragdoll": (
        ["Hypertrophic cardiomyopathy (HCM)", "Bladder/urinary stones", "Obesity"],
        ["HCM (RAGD variant) genetic testing", "Annual cardiac screening", "Urinary monitoring"],
        [C_WEIGHT, "Encourage water intake", C_VET],
    ),
    "russian_blue": (
        ["Obesity", "Bladder/urinary stones", "Stress-related conditions"],
        ["Weight monitoring", "Urinary health checks"],
        ["Keep a consistent, low-stress routine", C_WEIGHT, C_VET],
    ),
    "siamese": (
        ["Progressive retinal atrophy (PRA)", "Amyloidosis (liver)", "Asthma/respiratory issues", "Dental disease"],
        ["Annual eye exams", "Liver function monitoring with age", "Dental exams"],
        [C_DENTAL, "Minimize airway irritants (smoke, dust)", C_VET],
    ),
    "sphynx": (
        ["Hypertrophic cardiomyopathy (HCM)", "Skin conditions and oiliness", "Respiratory infections", "Dental disease"],
        ["Cardiac screening every 1-2 years", "Regular skin checks"],
        ["Weekly bathing/skin cleaning", "Keep indoors and warm", C_DENTAL],
    ),
}


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def _cap(s: str) -> str:
    s = s.strip()
    return s[0].upper() + s[1:] if s else s


def parse_conditions(cell: str) -> list[str]:
    return [_cap(x) for x in cell.split(",") if x.strip()]


def build_breed_facts(row: dict) -> dict:
    ht = (row.get("Height (in)") or "").strip()
    life = (row.get("Longevity (yrs)") or "").strip()
    facts = {
        "origin": (row.get("Country of Origin") or "").strip() or None,
        "size": f"{ht} in tall" if ht else None,
        "lifespan": f"{life} years" if life else None,
        "temperament": (row.get("Character Traits") or "").strip() or None,
        "coat": (row.get("Fur Color") or "").strip() or None,
        "eye_color": (row.get("Color of Eyes") or "").strip() or None,
    }
    return {k: v for k, v in facts.items() if v}


def build_dogs(labels: list[str], csv_rows: dict[str, dict]):
    csv_by_norm = {norm(b): b for b in csv_rows}
    out: dict[str, dict] = {}
    matched: list[tuple[str, str]] = []
    aliased: list[tuple[str, str]] = []
    unmatched: list[str] = []

    for label in labels:
        csv_name = None
        via = None
        if norm(label) in csv_by_norm:
            csv_name, via = csv_by_norm[norm(label)], "exact"
        elif label in DOG_ALIASES and DOG_ALIASES[label] in csv_rows:
            csv_name, via = DOG_ALIASES[label], "alias"

        if csv_name:
            row = csv_rows[csv_name]
            out[label] = {
                "display_name": to_display_name(label),
                "conditions": parse_conditions(row.get("Common Health Problems", "")),
                "screenings": [],
                "care": [],
                "breed_facts": build_breed_facts(row),
                "needs_review": False,
                "source": f"csv:{csv_name}" + (" (hand-matched)" if via == "alias" else ""),
                "disclaimer": DISCLAIMER,
            }
            (aliased if via == "alias" else matched).append((label, csv_name))
        else:
            out[label] = {
                "display_name": to_display_name(label),
                "conditions": ["No breed-specific data available from the source dataset yet"],
                "screenings": [],
                "care": [],
                "breed_facts": None,
                "needs_review": True,
                "source": "unmatched",
                "disclaimer": DISCLAIMER,
            }
            unmatched.append(label)

    return out, matched, aliased, unmatched


def build_cats(labels: list[str]) -> dict:
    out = {}
    for label in labels:
        conditions, screenings, care = CATS[label]
        out[label] = {
            "display_name": to_display_name(label),
            "conditions": conditions,
            "screenings": screenings,
            "care": care,
            "breed_facts": None,
            "needs_review": False,
            "disclaimer": DISCLAIMER,
        }
    return out


def main() -> None:
    models_dir = BACKEND_DIR / "models"
    health_dir = BACKEND_DIR / "health_data"
    health_dir.mkdir(parents=True, exist_ok=True)

    dog_labels = json.loads((models_dir / "dog" / "labels.json").read_text())
    cat_labels = json.loads((models_dir / "cat" / "labels.json").read_text())

    csv_rows: dict[str, dict] = {}
    with open(CSV_PATH, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            csv_rows[row["Breed"].strip()] = row

    dog_data, matched, aliased, unmatched = build_dogs(dog_labels, csv_rows)
    (health_dir / "dog_breeds.json").write_text(json.dumps(dog_data, indent=2) + "\n")

    # --- report -----------------------------------------------------------------
    print(f"CSV breeds: {len(csv_rows)}  |  dog labels: {len(dog_labels)}")
    print(f"\nEXACT normalized matches: {len(matched)}")
    print(f"HAND-RESOLVED alias matches (REVIEW THESE): {len(aliased)}")
    for lab, csvb in aliased:
        print(f"    {lab:<32} -> {csvb}")
    print(f"\nUNMATCHED -> needs_review: {len(unmatched)}")
    print("   " + ", ".join(unmatched))
    print(f"\ndog_breeds.json written: {len(dog_data)} entries "
          f"({len(matched) + len(aliased)} matched, {len(unmatched)} needs_review)")

    # Cats: preserve existing file; only generate if missing.
    cat_path = health_dir / "cat_breeds.json"
    if cat_path.exists():
        print(f"\ncat_breeds.json left untouched (already exists).")
    else:
        cat_path.write_text(json.dumps(build_cats(cat_labels), indent=2) + "\n")
        print(f"\ncat_breeds.json created: {len(cat_labels)} entries.")


if __name__ == "__main__":
    main()
