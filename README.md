# Pawspect — AI Pet Breed & Health Scanner

AI-powered web app that predicts a dog or cat’s breed from an uploaded image, estimates purebred vs. mixed, and provides breed-specific health insights. Built as an AI4ALL Team 7B project and extended into a full-stack ML application.

**⚠️ Not veterinary advice.** All health content is general and educational.
Breed predictions are AI estimates and can be wrong (especially for mixed breeds
and look-alike breeds). Always consult a licensed veterinarian.

---
## Features

- Upload a pet image (dog or cat)
- Top-3 breed predictions with confidence scores
- Purebred vs. mixed estimate
- Breed-specific health insights
- Scan history stored directly in the app (no account required)
---

## Architecture

Two independently deployable services:

```
frontend/   Next.js + TypeScript + Tailwind (UI)
backend/    FastAPI + TensorFlow/Keras (ML inference + APIs)

```

Hosting: **Vercel** (frontend) + **Google Cloud Run** (backend) — see [DEPLOY.md](DEPLOY.md).

**Prediction pipeline**

1. **CNN Models (EfficientNetV2S)**
   - Dog: 132 breeds
   - Cat: 14 breeds
   - Outputs top-3 predictions
2. **Logistic Regression**
   - Uses top-3 confidence scores
   - Predicts purebred vs. mixed 
3. **Health lookup**
   - Maps predictions to curated breed health data

Low-confidence predictions are flagged to avoid misleading certainty.

---
## Project Structure
```
pawspect/ 
├── frontend/                      # Next.js web app 
│   ├── src/app/                   # Pages (landing, scan, history) 
│   ├── src/components/            # UI components 
│   ├── src/lib/                   # API, utilities, local storage (history) 
│   └── e2e/                       # End-to-end tests (Playwright) 
│ 
├── backend/                       # FastAPI + ML system 
│   ├── app/ 
│   │   ├── routers/               # API routes (predict, health, scans) 
│   │   ├── inference.py           # Model inference pipeline 
│   │   ├── purebred.py            # Logistic regression logic 
│   │   ├── model_registry.py      # Model loading 
│   │   └── main.py                # App entry point 
│   │ 
│   ├── models/                    # Model configs + parameters 
│   ├── health_data/               # Breed health JSON data 
│   ├── scripts/                   # Training + data scripts 
│   └── tests/                     # Backend tests 
│ 
├── data/sources/                  # Raw dataset (dog_breeds.csv) 
├── notebooks/                     # Model experimentation (Colab) 
├── docker-compose.yml             # Full system container setup 
├── DEPLOY.md                      # Deployment guide 
└── README.md
```
---

## Prerequisites

- **Python 3.12** (TensorFlow 2.18 does not yet support 3.13)
- **Node.js 20+**
- ~2 GB free RAM for the two CNNs

## 1. Download Models
```bash
./backend/scripts/download_models.sh

# Optional: required only for retraining models
./backend/scripts/download_models.sh --with-artifacts
```

## 2. Run Backend

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```      

### Optional: Model & Training Details

- Model weights are hosted on Hugging Face: https://huggingface.co/callinJade/pawspect_models  
- You can override `MODEL_BASE_URL` to use a different mirror  

To retrain the purebred classification model:

```bash
pip install -r requirements-dev.txt
python -m scripts.train_purebred_lr
python -m scripts.build_health_data

```

## 3. Frontend (Next.js, port 3000)

```bash
cd frontend
npm install
npm run dev
```

Open: <http://localhost:3000>

---
## Usage
1. Go to `/scan`
2. Upload a pet image
3. View predictions + health insights
4. Save results
5. Access previous scans in `/history`

---

## API

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/predict` | multipart `image` + `species` (`dog`\|`cat`) → predictions, purebred estimate, health |
| `GET` | `/api/health-info/{species}/{breed}` | health profile for one breed |
| `GET` | `/api/breeds/{species}` | all class labels for a species |
| `GET` | `/healthz` (also `/api/healthz`) | liveness + which models are loaded. `/api/healthz` → service status |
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
## Results
- Strong top-1 and top-3 accuracy across most breeds
- Training shows increasing accuracy and decreasing loss (real feature learning)
- Model focuses on meaningful features (not background)
   Performs well across most supported breeds (132 dog, 14 cat classes)

Limitations:

- Confuses visually similar breeds
- Biased toward common, well-lit datasets
- Sensitive to image quality
- No detection for non-pet images

---

## Testing

```bash
# Backend
cd backend && pytest

# Frontend
cd frontend && npm test

# E2E
npm run test:e2e
```

---

## Deployment
- Frontend: Vercel
- Backend: Google Cloud Run (2GB memory recommended)

See `DEPLOY.md` for full instructions.

---

## Docker

Run the full system (frontend + backend) with Docker:

```bash
docker compose up --build

```
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

Note: Initial build may take a few minutes due to model downloads.

---

## Known limitations

- No dog/cat validation step
- Mixed-breed detection is heuristic (not genetic)
- Limited breed coverage
- Some health data incomplete or flagged for review
