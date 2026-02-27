# Runbook Operacional

## 1. Pré-requisitos

- Docker Desktop (engine Linux ativo)
- Node.js 20+
- npm 10+

## 2. Variáveis de ambiente

Arquivo base: `.env.example`

Principais variáveis:

- `DATABASE_URL`
- `REDIS_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `ENCRYPTION_KEY` (32 chars para AES-256-GCM)
- `NEXT_PUBLIC_API_URL`

## 3. Subida local com Docker

```bash
docker compose up --build
```

Serviços:

- Web: `http://localhost:3000`
- API: `http://localhost:3001`
- Swagger: `http://localhost:3001/docs`

## 4. Operação sem Docker (dev)

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

## 5. Testes

```bash
npm run lint
npm run test:unit
npm run test:integration
npm run test:e2e
npm run audit
npm run zap:baseline
```

## 6. Backup/Restore

Backup:

```bash
./infra/scripts/backup.sh
```

Restore:

```bash
./infra/scripts/restore.sh backups/suas_poc_YYYYMMDD_HHMMSS.sql
```

Agendamento sugerido (cron):

```cron
0 2 * * * /opt/suas/infra/scripts/backup.sh
```

## 7. Troubleshooting

### Docker não sobe

- Verifique se Docker engine está ativo.
- Verifique portas `3000`, `3001`, `5432`, `6379`.

### API não conecta no banco

- Validar `DATABASE_URL`.
- Confirmar readiness do serviço `db`.

### Erro de criptografia

- `ENCRYPTION_KEY` precisa ter exatamente 32 caracteres.

### Login falha

- Execute novamente seed:

```bash
npm run prisma:seed -w @suas/api
```

### E2E falha por ambiente

- Garantir Docker disponível para o `webServer` no Playwright.

## 8. Observabilidade

- Health: `/api/v1/health`
- Metrics: `/api/v1/metrics`
- Logs estruturados com `request_id`
