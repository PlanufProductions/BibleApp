#!/bin/zsh
cd "$(dirname "$0")"
echo "Starting Planuf Productions..."
echo "When it says Local, open http://127.0.0.1:5175/BibleApp/"
npm run dev -- --port 5175
