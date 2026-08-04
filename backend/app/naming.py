"""Convert model class labels (snake_case) into human-readable display names."""
from __future__ import annotations

# Overrides where naive title-casing reads wrong. Keys are exact model labels.
_OVERRIDES: dict[str, str] = {
    "african_hunting_dog": "African Wild Dog",
    "airedale": "Airedale Terrier",
    "american_staffordshire_terrier": "American Staffordshire Terrier",
    "appenzeller": "Appenzeller Sennenhund",
    "basset": "Basset Hound",
    "bedlington_terrier": "Bedlington Terrier",
    "blenheim_spaniel": "Blenheim Spaniel",
    "bluetick": "Bluetick Coonhound",
    "boston_bull": "Boston Terrier",
    "brabancon_griffon": "Brussels Griffon",
    "cairn": "Cairn Terrier",
    "cardigan": "Cardigan Welsh Corgi",
    "chow": "Chow Chow",
    "clumber": "Clumber Spaniel",
    "curly_coated_retriever": "Curly-Coated Retriever",
    "dandie_dinmont": "Dandie Dinmont Terrier",
    "dhole": "Dhole",
    "doberman": "Doberman Pinscher",
    "eskimo_dog": "American Eskimo Dog",
    "flat_coated_retriever": "Flat-Coated Retriever",
    "german_short_haired_pointer": "German Shorthaired Pointer",
    "german_shorthaired": "German Shorthaired Pointer",
    "groenendael": "Belgian Groenendael",
    "ibizan_hound": "Ibizan Hound",
    "kelpie": "Australian Kelpie",
    "lhasa": "Lhasa Apso",
    "malamute": "Alaskan Malamute",
    "malinois": "Belgian Malinois",
    "maltese_dog": "Maltese",
    "mexican_hairless": "Xoloitzcuintli (Mexican Hairless)",
    "miniature_pinscher": "Miniature Pinscher",
    "pekinese": "Pekingese",
    "pembroke": "Pembroke Welsh Corgi",
    "redbone": "Redbone Coonhound",
    "scotch_terrier": "Scottish Terrier",
    "shih_tzu": "Shih Tzu",
    "staffordshire_bullterrier": "Staffordshire Bull Terrier",
    "toy_terrier": "English Toy Terrier",
    "walker_hound": "Treeing Walker Coonhound",
    "wire_haired_fox_terrier": "Wire Fox Terrier",
    # Cats
    "egyptian_mau": "Egyptian Mau",
}


def to_display_name(label: str) -> str:
    if label in _OVERRIDES:
        return _OVERRIDES[label]
    # Title-case each token; keep short connectors lowercase mid-name.
    words = label.replace("-", " ").split("_")
    return " ".join(w.capitalize() for w in words if w)
