# Deploying Pawspect

Two services, deployed independently:

| Service | Host | Why |
|---|---|---|
| `backend/` | **Google Cloud Run** | Scales to zero, enough RAM for TensorFlow, free tier covers a demo |
| `frontend/` | **Vercel** | Next.js is native there; `output: 'standalone'` is already configured |

## Why not Streamlit?

Streamlit fits when you have a model and no UI. `frontend/` is already a complete
Next.js app (component library, Tailwind brand palette, IndexedDB history, Vitest
+ Playwright suites) — moving to Streamlit means deleting it and rewriting the UI
as a Python script.

It also wouldn't run: the two CNNs need ~2 GB RAM (TensorFlow alone is ~1 GB
resident before a model loads), and Streamlit Community Cloud's free tier caps
around 1 GB.

## Why not Hugging Face Spaces?

It was the original plan, but **Docker Spaces require a PRO subscription**
($9/month) — only static Spaces are free. `create_repo` returns
`402 Payment Required`. If you ever do subscribe, `backend/README.md` still has
the correct Spaces frontmatter (`sdk: docker`, `app_port: 8000`) and the image
needs no changes.

## The memory constraint

This drives the hosting choice. **Render and Fly's 512 MB free tiers will OOM**
partway through loading the first model. Cloud Run lets you ask for 2 GB and only
bills while a request is in flight.

---

## 1. Backend → Cloud Run

Install the SDK and authenticate:

```bash
brew install --cask google-cloud-sdk
gcloud init                     # pick or create a project
gcloud auth login
```

Enable the APIs the source-based deploy needs:

```bash
gcloud services enable run.googleapis.com \
    cloudbuild.googleapis.com \
    artifactregistry.googleapis.com
```

Deploy from `backend/`:

```bash
gcloud run deploy pawspect-api \
    --source ./backend \
    --region us-central1 \
    --memory 2Gi \
    --cpu 2 \
    --cpu-boost \
    --timeout 300 \
    --allow-unauthenticated
```

- `--memory 2Gi` — below this the container OOMs while loading the models.
- `--cpu-boost` — extra CPU during startup, which meaningfully cuts the cold
  start spent loading TensorFlow.
- `--allow-unauthenticated` — it's a public API; without this every request 403s.
- Cloud Run injects `PORT` (8080). The image already binds `${PORT:-8000}`, so
  nothing needs changing.

`backend/.gcloudignore` keeps `.venv` (1.5 GB) and the weights out of the upload —
the build context stays ~250 KB and the weights are fetched during the image
build. Don't delete it.

The first build takes several minutes. When it finishes:

```bash
SERVICE_URL=$(gcloud run services describe pawspect-api \
    --region us-central1 --format='value(status.url)')
curl "$SERVICE_URL/api/healthz"
# {"status":"ok","models_loaded":["dog","cat"]}
```

`models_loaded` listing **both** is the real check — an empty list means the
weights didn't land.

> Use `/api/healthz`, **not** `/healthz`, against a `*.run.app` URL. Google Front
> End reserves the exact path `/healthz` and answers it with its own 404 page
> without ever forwarding to the container — which looks exactly like a broken
> deploy. `app/main.py` serves the same handler at both paths; `/healthz` is
> still what local dev and the compose healthcheck use.

> The SQLite DB at `/app/data` is ephemeral and resets on every new instance.
> Harmless today since `/api/scans` is an unwired Phase 2 scaffold; point
> `DATABASE_URL` at Cloud SQL when accounts land.

### Cold starts

Scale-to-zero is what keeps this free, and the cost is that the first request
after an idle period waits for the container to boot and load ~183 MB of models.
Budget 30–60s.

That exceeds `REQUEST_TIMEOUT_MS` in `frontend/src/lib/api.ts`, so the browser
aborts a cold-start request and shows "The request took too long." Either raise
that timeout, or pay for a warm instance:

```bash
gcloud run services update pawspect-api --region us-central1 --min-instances 1
```

`--min-instances 1` removes cold starts entirely but bills continuously for
2 GB — it is **not** covered by the free tier.

## 2. Frontend → Vercel

Import the repo at vercel.com/new, then in project settings:

- **Root Directory:** `frontend`
- **Environment variable:** `NEXT_PUBLIC_API_BASE_URL` = the Cloud Run service URL (no trailing slash)

`NEXT_PUBLIC_*` is inlined into the client bundle **at build time**, so changing
it later requires a redeploy, not just a restart.

## 3. Close the CORS loop

Point the backend at your Vercel domain:

```bash
gcloud run services update pawspect-api --region us-central1 \
    --set-env-vars CORS_ALLOW_ORIGINS=https://pawspect.vercel.app
```

Comma-separate to add more, and include no trailing slash — the browser matches
`Origin` exactly. Skipping this is the most common failure: the app loads fine
and every scan fails with an opaque "Couldn't reach the server."

Vercel preview deployments get unique URLs, so they'll be CORS-blocked until you
add them. `cors_origins_list` in `backend/app/config.py` is exact-match only;
supporting a wildcard needs `allow_origin_regex`.

## Verifying

1. `curl "$SERVICE_URL/api/healthz"` → `models_loaded: ["dog","cat"]`
2. Load the Vercel URL, open DevTools → Network, upload a dog photo
3. `POST /api/predict` should return 200. A CORS error means step 3 is wrong; a
   timeout on the first try is usually just a cold start — retry immediately and
   it should be fast.

Upload a **dog** photo specifically — a cat-only smoke test passes even if the
dog weights are wrong, which is exactly the bug that shipped in the first
containerization pass.

## Local Docker

```bash
docker compose up --build
```

Frontend on `:3000`, backend on `:8000`. Both `NEXT_PUBLIC_API_BASE_URL` and
`CORS_ALLOW_ORIGINS` are set to `localhost` in `docker-compose.yml` because the
browser — not the compose network — is what resolves them.
