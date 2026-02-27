#!/usr/bin/env bash
set -euo pipefail

mkdir -p backups
TS=$(date +%Y%m%d_%H%M%S)
FILE="backups/suas_poc_${TS}.sql"

docker compose exec -T db pg_dump -U postgres -d suas_poc > "$FILE"
echo "Backup gerado: $FILE"
