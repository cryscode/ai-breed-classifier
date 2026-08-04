# Change CRLF in the bottom right to LF before running
#!/bin/bash
set -e

echo "Downloading dog model..."
wget -q -O models/dog/dog_model_final.keras \
    "https://huggingface.co/callinJade/pawspect_models/resolve/main/dog_model_final.keras"

echo "Downloading cat model..."
wget -q -O models/cat/cat_model_final.keras \
    "https://huggingface.co/callinJade/pawspect_models/resolve/main/cat_model_final.keras"

echo "Done"