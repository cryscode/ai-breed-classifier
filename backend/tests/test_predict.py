"""Tests for POST /api/predict (CNN mocked via the registry fixture)."""
from __future__ import annotations

from app.config import get_settings

PNG_BYTES = b"\x89PNG\r\n\x1a\n" + b"fake-image-bytes"  # content ignored (model mocked)


def _post(client, species="dog", content_type="image/png", data=PNG_BYTES):
    return client.post(
        "/api/predict",
        files={"image": ("pet.png", data, content_type)},
        data={"species": species},
    )


def test_confident_dog_returns_top3_and_purebred(client):
    client._registry._mode = "confident"
    r = _post(client, "dog")
    assert r.status_code == 200
    body = r.json()

    assert body["species"] == "dog"
    assert len(body["predictions"]) == 3
    # Highest confidence first.
    confs = [p["confidence"] for p in body["predictions"]]
    assert confs == sorted(confs, reverse=True)
    assert body["predictions"][0]["breed"] == "golden_retriever"
    assert body["predictions"][0]["display_name"] == "Golden Retriever"
    assert body["low_confidence"] is False
    assert body["purebred_estimate"]["is_purebred"] is True
    assert body["purebred_estimate"]["label"] == "Purebred"
    # Purebred -> health for the single top breed.
    assert [h["breed"] for h in body["health"]] == ["golden_retriever"]
    assert body["disclaimer"]


def test_low_confidence_flagged_and_health_suppressed(client):
    client._registry._mode = "uncertain"
    r = _post(client, "dog")
    assert r.status_code == 200
    body = r.json()
    assert body["top_confidence"] < get_settings().low_confidence_threshold
    assert body["low_confidence"] is True
    # We don't attach breed health to an untrusted prediction.
    assert body["health"] == []


def test_mixed_breed_reports_top3_health(client):
    client._registry._mode = "mixed"
    r = _post(client, "dog")
    body = r.json()
    assert body["low_confidence"] is False
    assert body["purebred_estimate"]["is_purebred"] is False
    assert body["purebred_estimate"]["label"] == "Likely Mixed Breed"
    # Not purebred -> health for all top-3 candidates.
    assert len(body["health"]) == 3


def test_confident_cat(client):
    client._registry._mode = "confident"
    r = _post(client, "cat")
    body = r.json()
    assert body["species"] == "cat"
    assert body["predictions"][0]["breed"] == "siamese"


def test_rejects_unknown_species(client):
    r = _post(client, species="hamster")
    assert r.status_code == 400
    assert "dog" in r.json()["detail"]


def test_rejects_non_image_content_type(client):
    r = _post(client, content_type="text/plain")
    assert r.status_code == 400


def test_rejects_empty_file(client):
    r = _post(client, data=b"")
    assert r.status_code == 400


def test_rejects_oversized_file(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "max_upload_bytes", 8)
    r = _post(client, data=b"x" * 64)
    assert r.status_code == 413
