#!/usr/bin/env bash
# ── NanoShield — Deploy script ──────────────────────────────────────
# Run on the Contabo VPS after git push.
set -euo pipefail

APP_DIR="/opt/nanoshield"
ENV_FILE="${APP_DIR}/.env"

echo "=== NanoShield Deploy ==="

# 1. Ensure directory exists
mkdir -p "$APP_DIR"
cd "$APP_DIR"

# 2. Pull latest code
if [ -d .git ]; then
  git pull
else
  git clone https://github.com/KLC-sudo/nanoSite.git "$APP_DIR"
fi

# 3. Build & start Docker
docker compose -f docker-compose.yml down 2>/dev/null || true
docker compose -f docker-compose.yml build --pull nanoshield
docker compose -f docker-compose.yml up -d nanoshield

# 4. Run DB migrations and seed
sleep 3
docker exec nanoshield-app npx prisma migrate deploy 2>/dev/null || true
docker exec nanoshield-app node prisma/seed.js 2>/dev/null || true

echo "=== NanoShield deployed successfully on port 3400 ==="