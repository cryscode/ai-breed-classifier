#!/usr/bin/env bash
#
# Downloads the trained model weights (and, optionally, the Stage-2 training
# artifacts) that are too large to commit to git.
#
# Model weights live on the Hugging Face Hub:
#   https://huggingface.co/callinJade/pawspect_models
# Override MODEL_BASE_URL to point at a mirror (S3/GCS) if that changes.
#
# The Stage-2 .npy artifacts are NOT on the Hub — they're only needed to retrain
# the purebred logistic regression, so they still come from the team's Drive.
#
# Usage:
#   ./scripts/download_models.sh                    # models only (needed to serve)
#   ./scripts/download_models.sh --with-artifacts   # also fetch npy files used to
#                                                   # retrain the Stage-2 LR
set -euo pipefail

# backend/scripts/download_models.sh -> backend/
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODELS_DIR="$ROOT/models"
ARTIFACTS_DIR="$ROOT/ml_artifacts"

MODEL_BASE_URL="${MODEL_BASE_URL:-https://huggingface.co/callinJade/pawspect_models/resolve/main}"

# Stage-2 training artifacts (Google Drive file ids).
DOG_CONF_ID="1nndIlwdXc_IJeWJNc6lKUghxgHRgS20q"
DOG_LABELS_ID="1mtqnG29pF32hcnSWS6qbz02BuYuEw5g9"
CAT_CONF_ID="1TQ3xfbV5iAI6w41YnxJi3zqLODlpl5Zu"
CAT_LABELS_ID="16ErMnW1RnSvGsogo5gdCicswmFxlfZ6l"

# Guards against the failure mode where a bad URL silently writes an HTML error
# page to a .keras path and the model only explodes at load time.
MIN_MODEL_BYTES=$((50 * 1024 * 1024))

hf_dl() {
  # $1 = filename in the HF repo, $2 = destination path
  local name="$1" dest="$2"
  mkdir -p "$(dirname "$dest")"
  echo "→ $dest"
  curl -fsSL -o "$dest" "${MODEL_BASE_URL}/${name}"

  local size
  size=$(wc -c <"$dest")
  if [[ "$size" -lt "$MIN_MODEL_BYTES" ]]; then
    echo "✗ $dest is only ${size} bytes — expected >${MIN_MODEL_BYTES}." >&2
    echo "  The URL probably returned an error page rather than the model." >&2
    exit 1
  fi
}

gdrive_dl() {
  # $1 = Google Drive file id, $2 = destination path
  local id="$1" dest="$2"
  mkdir -p "$(dirname "$dest")"
  echo "→ $dest"
  curl -fsSL -o "$dest" "https://drive.google.com/uc?export=download&id=${id}"
}

echo "Downloading model weights (~180MB total) ..."
hf_dl "dog_model_final.keras" "$MODELS_DIR/dog/dog_model_final.keras"
hf_dl "cat_model_final.keras" "$MODELS_DIR/cat/cat_model_final.keras"

if [[ "${1:-}" == "--with-artifacts" ]]; then
  echo "Downloading Stage-2 training artifacts (npy) ..."
  gdrive_dl "$DOG_CONF_ID" "$ARTIFACTS_DIR/dog_test_confidence_scores.npy"
  gdrive_dl "$DOG_LABELS_ID" "$ARTIFACTS_DIR/dog_test_true_labels.npy"
  gdrive_dl "$CAT_CONF_ID" "$ARTIFACTS_DIR/test_confidence_scores.npy"
  gdrive_dl "$CAT_LABELS_ID" "$ARTIFACTS_DIR/test_true_labels.npy"
fi

echo "✓ Done. Models are in backend/models/."
