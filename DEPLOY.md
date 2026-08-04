# Deploying Pawspect

Two services, deployed independently:

| Service | Host | Why |
|---|---|---|
| `backend/` | **Hugging Face Spaces** (Docker SDK) | Free CPU tier has enough RAM for TensorFlow; the weights already live on the Hub |
| `frontend/` | **Vercel** | Next.js is native there; `output: 'standalone'` is already configured |

## Why not Streamlit?

Streamlit fits when you have a model and no UI. `frontend/` is already a complete
Next.js app (component library, Tailwind brand palette, IndexedDB history, Vitest
+ Playwright suites) — moving to Streamlit means deleting it and rewriting the UI
as a Python script.

It also wouldn't run: the two CNNs need ~2 GB RAM (TensorFlow alone is ~1 GB
resident before a model loads), and Streamlit Community Cloud's free tier caps
around 1 GB.

## The memory constraint

This drives the whole hosting choice. **Render and Fly's free tiers (512 MB) will
OOM** — the container dies partway through loading the first model. You need a
host with ~2 GB. Hugging Face Spaces' free CPU tier is the most generous option
and is where the weights already are.

---

## 1. Backend → Hugging Face Spaces

Create a Space (**SDK: Docker**, blank template), then push `backend/` as its
root — that's the directory containing `Dockerfile` and the `README.md` whose
frontmatter sets `app_port: 8000`.

```bash
git clone https://huggingface.co/spaces/<you>/pawspect-api /tmp/pawspect-api
cp -r backend/. /tmp/pawspect-api/
cd /tmp/pawspect-api
git add -A && git commit -m "Deploy Pawspect API" && git push
```

The first build takes a while — it installs TensorFlow and downloads 183 MB of
weights. Watch the build log; when it's live:

```bash
curl https://<you>-pawspect-api.hf.space/healthz
# {"status":"ok","models_loaded":["dog","cat"]}
```

`models_loaded` listing both is the real check — an empty list means the weights
didn't land.

Then set `CORS_ALLOW_ORIGINS` in **Settings → Variables and secrets** to your
Vercel URL (step 2). It's a plain variable, not a secret.

> The SQLite DB at `/app/data` is ephemeral on Spaces and resets on restart.
> Harmless today since `/api/scans` is an unwired Phase 2 scaffold; point
> `DATABASE_URL` at hosted Postgres when accounts land.

## 2. Frontend → Vercel

Import the repo, then in project settings:

- **Root Directory:** `frontend`
- **Environment variable:** `NEXT_PUBLIC_API_BASE_URL` = `https://<you>-pawspect-api.hf.space` (no trailing slash)

`NEXT_PUBLIC_*` is inlined into the client bundle **at build time**, so changing
it later requires a redeploy, not just a restart.

## 3. Close the CORS loop

Go back to the Space and set `CORS_ALLOW_ORIGINS` to your Vercel domain:

```
CORS_ALLOW_ORIGINS=https://pawspect.vercel.app
```

Comma-separate to add previews, and include no trailing slash — the browser
matches `Origin` exactly. Skipping this is the single most common failure: the
app loads fine and every scan fails with an opaque "Couldn't reach the server."

## Verifying

1. `curl https://<space>/healthz` → `models_loaded: ["dog","cat"]`
2. Load the Vercel URL, open DevTools → Network, upload a dog photo
3. `POST /api/predict` should return 200. A CORS error means step 3 is wrong; a
   502/504 means the backend OOMed or is still warming up.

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
