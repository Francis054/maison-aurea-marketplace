#!/bin/bash
# Serves this prototype on port 8003
cd "$(dirname "$0")" && python3 -m http.server 8003
