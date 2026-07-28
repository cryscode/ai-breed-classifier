"""Tests for the health-info and breed-list endpoints, and the fallback path."""
from __future__ import annotations

from app.config import get_settings
from app.health_data import HealthDataStore


def test_breeds_list_dog(client):
    r = client.get("/api/breeds/dog")
    assert r.status_code == 200
    body = r.json()
    assert body["count"] == 132
    assert {"breed": "golden_retriever", "display_name": "Golden Retriever"} in body["breeds"]


def test_breeds_list_unknown_species(client):
    assert client.get("/api/breeds/fish").status_code == 404


def test_health_info_matched_dog_from_csv(client):
    """Matched dogs carry CSV-sourced conditions + breed_facts, no needs_review."""
    r = client.get("/api/health-info/dog/golden_retriever")
    assert r.status_code == 200
    body = r.json()
    assert body["display_name"] == "Golden Retriever"
    assert body["needs_review"] is False
    assert len(body["conditions"]) > 0
    assert body["breed_facts"] is not None
    assert body["breed_facts"]["origin"] == "Scotland"
    assert body["disclaimer"]


def test_unmatched_dog_flagged_needs_review(client):
    """Dogs with no confident CSV match are needs_review, not silent AI fallback."""
    r = client.get("/api/health-info/dog/bernese_mountain_dog")
    body = r.json()
    assert body["needs_review"] is True
    assert body["breed_facts"] is None


def test_health_info_cat_breed(client):
    r = client.get("/api/health-info/cat/maine_coon")
    body = r.json()
    assert any("cardiomyopathy" in c.lower() for c in body["conditions"])


def test_health_info_unknown_breed_falls_back(client):
    """An unknown breed returns a conservative needs_review profile, not a 404."""
    r = client.get("/api/health-info/dog/totally_made_up_breed")
    assert r.status_code == 200
    body = r.json()
    assert body["needs_review"] is True
    assert body["disclaimer"]


def test_store_direct_lookup():
    store = HealthDataStore.load(get_settings().health_data_dir)
    profile = store.get("cat", "sphynx")
    assert profile.display_name == "Sphynx"
    assert profile.needs_review is False
