---
title: Pawspect API
emoji: 🐾
colorFrom: purple
colorTo: pink
sdk: docker
app_port: 8000
pinned: false
---

# Pawspect API

FastAPI + TensorFlow backend for [Pawspect](https://github.com/cryscode/ai-breed-classifier) —
breed prediction, purebred/mixed estimation, and breed health lookup for dogs and cats.

**⚠️ Not veterinary advice.** Predictions are AI estimates and can be wrong.

The YAML frontmatter above is read by Hugging Face Spaces (it's ignored by
GitHub). `app_port: 8000` is what stops Spaces from probing its default 7860 and
declaring the Space unhealthy.

## Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/predict` | multipart `image` + `species` (`dog`\|`cat`) |
| `GET` | `/api/health-info/{species}/{breed}` | health profile for one breed |
| `GET` | `/api/breeds/{species}` | all class labels for a species |
| `GET` | `/healthz` | liveness + which models are loaded |
| `POST`/`GET`/`DELETE` | `/api/scans` | Phase 2 scaffold — cross-device history |

Interactive docs at `/docs`.

## Configuration

| Env var | Default | Notes |
|---|---|---|
| `CORS_ALLOW_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | **Must** include the deployed frontend origin, comma-separated, no trailing slash |
| `PORT` | `8000` | Injected by Render/Railway/Fly; Spaces uses `app_port` above |
| `SKIP_MODEL_WARMUP` | unset | `1` defers CNN loading to the first request |
| `DATABASE_URL` | local SQLite | Swap for Postgres to make `/api/scans` durable |
| `MODEL_BASE_URL` | HF Hub repo | Override to mirror the weights elsewhere |

## Local run

```bash
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
./scripts/download_models.sh
uvicorn app.main:app --reload --port 8000
```

Needs ~2 GB RAM for the two CNNs. See [`DEPLOY.md`](../DEPLOY.md) for hosting.
