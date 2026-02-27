# SUAS SaaS PoC

PoC de sistema web em nuvem (SaaS) para gestão SUAS com monorepo, frontend Next.js 14, backend NestJS + Prisma, PostgreSQL, Redis/BullMQ, segurança e trilhas de auditoria.

## Stack

- Frontend: Next.js 14 (App Router), TypeScript, Tailwind, React Hook Form + Zod, TanStack Query
- Backend: NestJS (REST), Swagger/OpenAPI, Prisma ORM
- Banco: PostgreSQL
- Cache/Jobs: Redis + BullMQ
- Auth: JWT + Refresh Token, Argon2id, RBAC
- Testes: Jest (unit/integration), React Testing Library, Playwright
- Segurança: Helmet, CORS, rate limit, OWASP ZAP baseline (CI)
- Observabilidade: logs estruturados, request_id, healthcheck, métricas Prometheus

## Estrutura

```text
apps/
  api/        # NestJS + Prisma
  web/        # Next.js App Router
packages/
  shared/     # Schemas/tipos compartilhados (Zod)
  ui/         # Componentes UI compartilhados
infra/
  scripts/    # backup/restore
docs/         # PoC, arquitetura, matriz de requisitos, runbook
```

## Contas de demo (seed)

- `admin@demo.local / Admin#1234`
- `gestor@demo.local / Gestor#1234`
- `tecnico@demo.local / Tecnico#1234`
- `leitura@demo.local / Leitura#1234`

## Quick Start

1. Instalar dependências:

```bash
npm install
```

2. Subir stack com Docker Compose:

```bash
docker compose up --build
```

3. Endereços:

- Web: http://localhost:3000
- API: http://localhost:3001
- Swagger: http://localhost:3001/docs

## Comandos úteis

- Migração (db push): `npm run prisma:migrate`
- Seed: `npm run prisma:seed`
- Lint: `npm run lint`
- Unit tests: `npm run test:unit`
- Integration tests: `npm run test:integration`
- E2E: `npm run test:e2e`
- Audit: `npm run audit`
- ZAP baseline: `npm run zap:baseline`

## Segurança e LGPD na PoC

- Senhas com Argon2id
- CPF/NIS criptografados via AES-256-GCM + hash determinístico para busca/índice
- RBAC por perfis (ADMIN/GESTOR/TECNICO/LEITURA)
- `request_id` em logs e trilha de auditoria por módulo/ação
- Endpoint LGPD:
  - Exportar dados do titular (`zip/json`)
  - Anonimizar titular (somente ADMIN)

## Backups

- Backup: `infra/scripts/backup.sh`
- Restore: `infra/scripts/restore.sh <arquivo.sql>`

## CI

Workflow em `.github/workflows/ci.yml` com:

- lint
- unit + integration tests
- e2e
- dependency audit
- OWASP ZAP baseline

## Conventional Commits

Padrão adotado para evolução:

- `feat: ...`
- `fix: ...`
- `chore: ...`
- `docs: ...`
- `test: ...`

Veja também `CHANGELOG.md`.
