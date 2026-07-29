#!/usr/bin/env bash
#
# Downloads the trained model weights (and, optionally, the Stage-2 training
# artifacts) that are too large to commit to git.
#
# ── DECISION TO FINALIZE ────────────────────────────────────────────────────
# These currently pull from the team's shared Google Drive via public-link
# download. That works today, but for production the ~92MB .keras files should
# live on stable object storage (S3 / GCS / Hugging Face Hub). Set MODEL_BASE_URL
# (or the *_ID env vars) to point elsewhere once that's decided; Drive links can
# break if files move or permissions change.
# ────────────────────────────────────────────────────────────────────────────
#
# Usage:
#   ./scripts/download_models.sh                    # models only (needed to serve)
#   ./scripts/download_models.sh --with-artifacts   # also fetch npy files used to
#                                                     # retrain the Stage-2 LR
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODELS_DIR="$ROOT/backend/models"
ARTIFACTS_DIR="$ROOT/backend/ml_artifacts"

# Google Drive file ids (override via env if hosting moves).
DOG_MODEL_ID="${DOG_MODEL_ID:-1uPMJhQ25PbL5jIL6rUPcbpkfjPzGld9t}"
CAT_MODEL_ID="${CAT_MODEL_ID:-1hTJdOJaE2ETbKJoVBwCA7gNbdmARPyoa}"

DOG_CONF_ID="1nndIlwdXc_IJeWJNc6lKUghxgHRgS20q"
DOG_LABELS_ID="1mtqnG29pF32hcnSWS6qbz02BuYuEw5g9"
CAT_CONF_ID="1TQ3xfbV5iAI6w41YnxJi3zqLODlpl5Zu"
CAT_LABELS_ID="16ErMnW1RnSvGsogo5gdCicswmFxlfZ6l"

gdrive_dl() {
  # $1 = Google Drive file id, $2 = destination path
  local id="$1" dest="$2"
  mkdir -p "$(dirname "$dest")"
  echo "→ $dest"
  curl -fsSL -o "$dest" "https://drive.google.com/uc?export=download&id=${id}"
}

echo "Downloading model weights (~180MB total) ..."
gdrive_dl "$DOG_MODEL_ID" "$MODELS_DIR/dog/dog_model_final.keras"
gdrive_dl "$CAT_MODEL_ID" "$MODELS_DIR/cat/cat_model_final.keras"

if [[ "${1:-}" == "--with-artifacts" ]]; then
  echo "Downloading Stage-2 training artifacts (npy) ..."
  gdrive_dl "$DOG_CONF_ID" "$ARTIFACTS_DIR/dog_test_confidence_scores.npy"
  gdrive_dl "$DOG_LABELS_ID" "$ARTIFACTS_DIR/dog_test_true_labels.npy"
  gdrive_dl "$CAT_CONF_ID" "$ARTIFACTS_DIR/test_confidence_scores.npy"
  gdrive_dl "$CAT_LABELS_ID" "$ARTIFACTS_DIR/test_true_labels.npy"
fi

echo "✓ Done. Models are in backend/models/."
