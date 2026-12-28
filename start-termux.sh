#!/data/data/com.termux/files/usr/bin/bash
cd "$(dirname "$0")"
source .venv/bin/activate
if [ -z "$GEMINI_API_KEY" ]; then
  echo 'Set your key first: export GEMINI_API_KEY="YOUR_KEY_HERE"'
  exit 1
fi
python server.py
