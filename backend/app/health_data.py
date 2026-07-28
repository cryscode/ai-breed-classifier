"""Static breed -> health-information lookup.

Loads the curated JSON files (health_data/dog_breeds.json,
health_data/cat_breeds.json) once and serves per-breed profiles. Entries are
keyed by the exact model class labels. Anything not explicitly curated falls
back to a conservative, ``needs_review``-flagged general-care profile rather
than inventing specifics.
"""
from __future__ import annotations

import json
from pathlib import Path

from .naming import to_display_name
from .schemas import HealthProfile, Species

DISCLAIMER = (
    "This is general, educational information about breed tendencies — not "
    "veterinary advice, and not a diagnosis of your pet. Individual animals "
    "vary. Always consult a licensed veterinarian for real health concerns."
)


def _general_profile(breed: str) -> HealthProfile:
    return HealthProfile(
        breed=breed,
        display_name=to_display_name(breed),
        conditions=[
            "No breed-specific hereditary conditions are catalogued here yet",
        ],
        screenings=[
            "Routine annual wellness exam",
            "Core vaccinations and parasite prevention kept up to date",
            "Dental checks",
        ],
        care=[
            "Balanced diet and regular exercise appropriate to size and age",
            "Discuss any breed-specific screening with your veterinarian",
        ],
        needs_review=True,
        disclaimer=DISCLAIMER,
    )


class HealthDataStore:
    def __init__(self, dog: dict, cat: dict) -> None:
        self._data: dict[str, dict] = {"dog": dog, "cat": cat}

    @classmethod
    def load(cls, health_data_dir: Path) -> "HealthDataStore":
        def _read(name: str) -> dict:
            path = Path(health_data_dir) / name
            return json.loads(path.read_text()) if path.exists() else {}

        return cls(dog=_read("dog_breeds.json"), cat=_read("cat_breeds.json"))

    def get(self, species: Species, breed: str) -> HealthProfile:
        entry = self._data.get(species, {}).get(breed)
        if entry is None:
            return _general_profile(breed)
        return HealthProfile(
            breed=breed,
            display_name=entry.get("display_name") or to_display_name(breed),
            conditions=entry.get("conditions", []),
            screenings=entry.get("screenings", []),
            care=entry.get("care", []),
            breed_facts=entry.get("breed_facts"),
            needs_review=entry.get("needs_review", False),
            disclaimer=entry.get("disclaimer") or DISCLAIMER,
        )

    def profiles_for(self, species: Species, breeds: list[str]) -> list[HealthProfile]:
        return [self.get(species, b) for b in breeds]
