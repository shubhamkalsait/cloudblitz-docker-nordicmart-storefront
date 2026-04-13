#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "Copying .env.example to .env"
  cp .env.example .env
fi

echo "Building and starting NordicMart stack..."
docker compose up -d --build

PORT="${APP_PORT:-8080}"
echo ""
echo "Wait for health (max ~60s)..."
for i in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    echo "OK: http://localhost:${PORT}/api/health"
    echo "Open http://localhost:${PORT} in your browser."
    exit 0
  fi
  sleep 2
done

echo "Health check did not pass in time. Inspect: docker compose logs -f"
exit 1
