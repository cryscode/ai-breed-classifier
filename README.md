# Pawspect — AI Pet Breed & Health Scanner

> AI4ALL Team 7B project, productized. Upload a photo of a dog or cat; Pawspect
> predicts the breed, estimates purebred vs. mixed, and shows breed-relevant
> health information. Mobile-first, works great on desktop, free, no ads.

**⚠️ Not veterinary advice.** All health content is general and educational.
Breed predictions are AI estimates and can be wrong (especially for mixed breeds
and look-alike breeds). Always consult a licensed veterinarian.

---

## Architecture

Two independently deployable services:

```
frontend/   Next.js (App Router) + TypeScript + Tailwind  → the web app (mobile-first)
backend/    FastAPI + TensorFlow/Keras                     → model inference + APIs
            scripts/download_models.sh                     → fetch the large model files
```

Hosting: **Vercel** (frontend) + **Google Cloud Run** (backend) — see [DEPLOY.md](DEPLOY.md).

**Prediction pipeline** (extracted verbatim from the team's notebooks):

1. **CNN** — two `EfficientNetV2S` transfer-learning models (input 224×224, raw
   `[0,255]` pixels through `efficientnet_v2.preprocess_input`). Dog model: **132
   breeds**; cat model: **14 breeds**. Returns a softmax over breeds; we surface
   the **top 3**.
2. **Stage-2 logistic regression** — estimates **purebred vs. mixed** from the
   top-3 confidence scores (`backend/scripts/train_purebred_lr.py`; served in
   pure numpy from committed JSON params).
3. **Health lookup** — static `health_data/*.json` keyed by the exact model
   labels, returned for the predicted breed(s). Dog data is merged from
   `data/sources/dog_breeds.csv` (conditions + breed facts); unmatched dogs are
   flagged `needs_review`. Cat data is curated. The three wild-canid classes
   (dhole, dingo, African wild dog) get a "not a domestic breed" notice in the
   UI instead of a health card.

There is **no "is this even a dog/cat" gate**, so the app (a) asks the user to
pick the species and (b) flags low-confidence results (top-1 < 0.50) with a
"results may be uncertain" message instead of pretending to be sure.

---

## Prerequisites

- **Python 3.12** (TensorFlow 2.18 does not yet support 3.13)
- **Node.js 20+**
- ~2 GB free RAM for the two CNNs

## 1. Get the model files

The ~92 MB `.keras` files are **not** in git.

```bash
# Fetches backend/models/{dog,cat}/*.keras
./backend/scripts/download_models.sh

# (optional) also fetch the npy files needed to retrain the Stage-2 LR
./backend/scripts/download_models.sh --with-artifacts
```

The weights are hosted on the [Hugging Face Hub](https://huggingface.co/callinJade/pawspect_models);
override `MODEL_BASE_URL` to point at a mirror. The Stage-2 `.npy` artifacts
aren't on the Hub and still come from the team's Google Drive.

## 2. Backend (FastAPI, port 8000)

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt          # or requirements-dev.txt for tests

# The Stage-2 params (models/*/purebred_lr.json) and health_data/*.json are
# committed. To regenerate them:
#   pip install -r requirements-dev.txt
#   python -m scripts.train_purebred_lr      # needs the --with-artifacts npy files
#   python -m scripts.build_health_data      # dogs from data/sources/dog_breeds.csv

uvicorn app.main:app --reload --port 8000
```

Startup loads both CNNs (a few seconds). Set `SKIP_MODEL_WARMUP=1` to defer that
to the first request during fast iteration.

Quick check:

```bash
curl localhost:8000/healthz
curl -X POST localhost:8000/api/predict -F species=dog -F image=@/path/to/dog.jpg
```

Interactive API docs: <http://localhost:8000/docs>

## 3. Frontend (Next.js, port 3000)

```bash
cd frontend
npm install
cp .env.local.example .env.local     # NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
npm run dev
```

Open <http://localhost:3000>. Routes: `/` (landing), `/scan` (upload → results),
`/history` (device-local saved scans).

---

## API

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/predict` | multipart `image` + `species` (`dog`\|`cat`) → predictions, purebred estimate, health |
| `GET` | `/api/health-info/{species}/{breed}` | health profile for one breed |
| `GET` | `/api/breeds/{species}` | all class labels for a species |
| `GET` | `/healthz` (also `/api/healthz`) | liveness + which models are loaded. Use `/api/healthz` on Cloud Run — Google Front End reserves `/healthz` on `*.run.app` |
| `POST`/`GET`/`DELETE` | `/api/scans` | **Phase 2 scaffold** — cross-device history (see below) |

`POST /api/predict` response:

```jsonc
{
  "species": "dog",
  "predictions": [{ "breed": "golden_retriever", "display_name": "Golden Retriever", "confidence": 0.91 }],
  "top_confidence": 0.91,
  "low_confidence": false,
  "purebred_estimate": { "label": "Purebred", "is_purebred": true, "confidence": 1.0 },
  "health": [{ "breed": "golden_retriever", "conditions": ["Skin allergies"], "screenings": [], "care": [], "breed_facts": { "origin": "Scotland", "size": "21-24 in tall", "lifespan": "12-14 years", "temperament": "..." }, "needs_review": false, "disclaimer": "..." }],
  "disclaimer": "..."
}
```

---

## History (two phases)

- **Phase 1 (built):** anonymous, **device-local** history in **IndexedDB**
  (`frontend/src/lib/history.ts`). Stores a thumbnail, full predictions,
  purebred estimate, and timestamp per scan. Browsable at `/history`. No login.
- **Phase 2 (scaffolded, not wired up):** the backend `scans` table + `/api/scans`
  endpoints already exist, keyed by a **nullable `user_id`** (anonymous today).
  When accounts arrive (magic link / OAuth), stamp `user_id` on create and filter
  reads by it — no schema rewrite. The IndexedDB record shape mirrors the table
  so syncing is a field-by-field mapping.

---

## Testing

```bash
# Backend (CNN is mocked — no TensorFlow or model files needed)
cd backend && pip install -r requirements-dev.txt && pytest

# Frontend unit/component tests (Vitest)
cd frontend && npm test

# Frontend end-to-end (Playwright): full scan flow with real uploaded images
# and screenshots. /api/predict is intercepted so every results path (confident,
# low-confidence, wild-canid) is deterministic; screenshots land in e2e/screenshots/.
cd frontend && npx playwright install chromium && npm run test:e2e
```

---

## Brand palette

Configured as Tailwind theme colors (`frontend/tailwind.config.ts`):

| Token | Hex | Use |
|---|---|---|
| `blush` | `#F2E4E8` | page background |
| `mauve` | `#725873` | secondary text / borders |
| `plum` | `#3C2040` | primary brand (headers, primary buttons, nav) |
| `lavender-gray` | `#AAABBF` | muted text / dividers |
| `peach` | `#F2CAA7` | accents, confidence bars, badges |

---

## Known limitations

- No dog/cat gate — off-topic images rely on the low-confidence threshold.
- The models confuse look-alike breeds (American vs. British Shorthair; terriers;
  large fluffy dogs), so we always show top-3 and are explicit about confidence.
- The purebred/mixed estimate is a prototype heuristic (trained on a
  top-1-confidence proxy label), not a genetic test.
- The three wild-canid classes (dhole, dingo, African wild dog) aren't domestic
  breeds; when one is the top prediction the UI shows a "not a domestic breed"
  notice instead of a health card.
- Dog health data comes from `data/sources/dog_breeds.csv`, which is uneven: many
  rows share generic conditions/temperament and it covers only ~78 of our 132
  dog labels. The other 54 are flagged `needs_review`. This is the tradeoff for
  using a single real, sourced dataset over AI-written text.

## Docker

Runs both services together — frontend on `:3000`, backend on `:8000`.

```bash
# Build and start everything
docker compose up --build

# Run in background
docker compose up --build -d

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop everything
docker compose down
```

The first build installs TensorFlow and downloads 183 MB of weights, so expect
it to take several minutes. The frontend waits on the backend's `/healthz`.

## Deployment

See [DEPLOY.md](DEPLOY.md) — Vercel for the frontend, Google Cloud Run for the
backend (2 GB memory for the CNNs, scale-to-zero so it's free when idle; 512 MB
free tiers elsewhere will OOM, and HF Docker Spaces now require a paid plan).