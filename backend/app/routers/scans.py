"""POST/GET /api/scans — Phase 2 (cross-device history) scaffold.

NOT used by the Phase 1 frontend, which keeps history device-locally in
IndexedDB. These endpoints define the API + DB shape so accounts can be layered
on later: every scan is stored with a NULLABLE ``user_id`` (anonymous today).
When auth arrives, resolve the current user and stamp ``user_id`` here; the
schema and client contract stay the same.
"""
from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import Scan, get_session
from ..schemas import BreedPrediction, PurebredEstimate, Species

router = APIRouter(prefix="/api/scans", tags=["scans (phase 2 scaffold)"])


class ScanCreate(BaseModel):
    species: Species
    predictions: list[BreedPrediction]
    top_confidence: float
    low_confidence: bool
    purebred_estimate: PurebredEstimate
    thumbnail_data_uri: str | None = Field(
        default=None, description="Small base64 data URI; keep well under a few hundred KB"
    )


class ScanRead(BaseModel):
    id: str
    species: str
    top_breed: str
    top_confidence: float
    low_confidence: bool
    purebred_label: str
    purebred_confidence: float
    predictions: list[BreedPrediction]
    thumbnail_data_uri: str | None
    created_at: str


def _to_read(scan: Scan) -> ScanRead:
    return ScanRead(
        id=scan.id,
        species=scan.species,
        top_breed=scan.top_breed,
        top_confidence=scan.top_confidence,
        low_confidence=scan.low_confidence,
        purebred_label=scan.purebred_label,
        purebred_confidence=scan.purebred_confidence,
        predictions=[BreedPrediction(**p) for p in json.loads(scan.predictions_json)],
        thumbnail_data_uri=scan.thumbnail_data_uri,
        created_at=scan.created_at.isoformat(),
    )


@router.post("", response_model=ScanRead, status_code=201)
def create_scan(payload: ScanCreate, session: Session = Depends(get_session)) -> ScanRead:
    if not payload.predictions:
        raise HTTPException(status_code=400, detail="predictions must not be empty.")
    top = payload.predictions[0]
    scan = Scan(
        user_id=None,  # Phase 2: set to the authenticated user's id
        species=payload.species,
        top_breed=top.breed,
        top_confidence=payload.top_confidence,
        low_confidence=payload.low_confidence,
        purebred_label=payload.purebred_estimate.label,
        purebred_confidence=payload.purebred_estimate.confidence,
        predictions_json=json.dumps([p.model_dump() for p in payload.predictions]),
        thumbnail_data_uri=payload.thumbnail_data_uri,
    )
    session.add(scan)
    session.commit()
    session.refresh(scan)
    return _to_read(scan)


@router.get("", response_model=list[ScanRead])
def list_scans(limit: int = 50, session: Session = Depends(get_session)) -> list[ScanRead]:
    limit = max(1, min(limit, 200))
    # Anonymous view: scans with no owner. With auth, filter by the current user.
    stmt = (
        select(Scan)
        .where(Scan.user_id.is_(None))
        .order_by(Scan.created_at.desc())
        .limit(limit)
    )
    return [_to_read(s) for s in session.execute(stmt).scalars().all()]


@router.delete("/{scan_id}", status_code=204, response_class=Response)
def delete_scan(scan_id: str, session: Session = Depends(get_session)) -> Response:
    scan = session.get(Scan, scan_id)
    if scan is None:
        raise HTTPException(status_code=404, detail="Scan not found.")
    session.delete(scan)
    session.commit()
    return Response(status_code=204)
