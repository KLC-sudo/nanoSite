#!/usr/bin/env bash
set -euo pipefail

echo "=== Step 1: Configure PostgreSQL for Docker network ==="
sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/" /etc/postgresql/16/main/postgresql.conf
sed -i '1i host all all 172.17.0.0/16 md5' /etc/postgresql/16/main/pg_hba.conf
systemctl restart postgresql
echo "PostgreSQL updated"

echo "=== Step 2: Update .env to use Docker gateway ==="
cd /opt/nanoshield
sed -i 's/localhost:5432/172.17.0.1:5432/' .env
echo ".env updated"

echo "=== Step 3: Restart app container ==="
docker compose -f docker-compose.yml down nanoshield 2>/dev/null || true
docker compose -f docker-compose.yml up -d nanoshield

echo "=== Step 4: Run DB migrations & seed ==="
sleep 4
docker exec nanoshield-app npx prisma db push --accept-data-loss 2>&1
docker exec nanoshield-app node prisma/seed.js 2>&1

echo "=== Done! ==="
echo "App: http://84.247.169.87:3400"