#!/usr/bin/env bash
# Uso: ./crear.sh guiones/mi-guion.json [voz]   ->  videos/<id>.mp4, .jpg, .srt y .txt
set -euo pipefail
cd "$(dirname "$0")"
PY=${PYTHON:-python3}; "$PY" -c 'import piper_tts' 2>/dev/null || { python3 -m venv .venv; .venv/bin/pip -q install piper-tts numpy; PY=.venv/bin/python; }
for m in ffmpeg node; do command -v $m >/dev/null || { echo "Falta $m"; exit 1; }; done
ID=$(basename "$1" .json); mkdir -p videos ".tmp/$ID"
"$PY" motor/audio.py "$1" ".tmp/$ID" ${2:-es_MX-ald-medium}
node motor/render.mjs ".tmp/$ID" ".tmp/$ID.png" --hoja
[ "${SOLO_HOJA:-}" ] && { echo "Revisa .tmp/$ID.png"; exit; }
node motor/render.mjs ".tmp/$ID" "videos/$ID.mp4"
cp ".tmp/$ID/subtitulos.srt" "videos/$ID.srt"
"$PY" - "$1" "videos/$ID.txt" <<'P'
import json,sys
g=json.load(open(sys.argv[1],encoding='utf8'))
open(sys.argv[2],'w',encoding='utf8').write(f"TÍTULO\n{g['titulo']}\n\nDESCRIPCIÓN\n{g['descripcion']}\n\nETIQUETAS\n{', '.join(g['etiquetas'])}\n")
P
echo "Listo: videos/$ID.mp4"
