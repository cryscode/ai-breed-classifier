"""Tests for the Phase-2 scans scaffold (anonymous, nullable user_id)."""
from __future__ import annotations


def _sample_scan():
    return {
        "species": "dog",
        "predictions": [
            {"breed": "golden_retriever", "display_name": "Golden Retriever", "confidence": 0.91},
            {"breed": "kuvasz", "display_name": "Kuvasz", "confidence": 0.05},
        ],
        "top_confidence": 0.91,
        "low_confidence": False,
        "purebred_estimate": {"label": "Purebred", "is_purebred": True, "confidence": 0.99},
        "thumbnail_data_uri": None,
    }


def test_create_list_delete_scan(client):
    created = client.post("/api/scans", json=_sample_scan())
    assert created.status_code == 201
    scan = created.json()
    assert scan["top_breed"] == "golden_retriever"
    assert scan["id"]

    listed = client.get("/api/scans")
    assert listed.status_code == 200
    assert any(s["id"] == scan["id"] for s in listed.json())

    deleted = client.delete(f"/api/scans/{scan['id']}")
    assert deleted.status_code == 204
    assert all(s["id"] != scan["id"] for s in client.get("/api/scans").json())


def test_create_rejects_empty_predictions(client):
    payload = _sample_scan()
    payload["predictions"] = []
    assert client.post("/api/scans", json=payload).status_code == 400
