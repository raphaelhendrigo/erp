#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Uso: ./infra/scripts/restore.sh <arquivo.sql>"
  exit 1
fi

FILE="$1"
if [ ! -f "$FILE" ]; then
  echo "Arquivo não encontrado: $FILE"
  exit 1
fi

docker compose exec -T db psql -U postgres -d suas_poc < "$FILE"
echo "Restore concluído de: $FILE"
