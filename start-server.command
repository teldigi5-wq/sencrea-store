#!/bin/bash
# macOS: double-click this file to start the site. Linux: run "bash start-server.command".
cd "$(dirname "$0")"
echo "Sencrea is running at http://localhost:8000  (press Ctrl+C to stop)"
( sleep 1; open "http://localhost:8000" 2>/dev/null || xdg-open "http://localhost:8000" 2>/dev/null ) &
python3 -m http.server 8000
