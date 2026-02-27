# Arquitetura da PoC

## Visão geral

Monorepo com frontend SPA/SSR (Next), backend REST versionado (Nest), banco relacional (Postgres), fila/cache (Redis/BullMQ), uploads locais e CI com segurança básica.

## Diagrama (Mermaid)

```mermaid
flowchart LR
    U[Usuário] --> W[Next.js Web\napps/web]
    W -->|JWT Bearer| A[NestJS API\napps/api\n/api/v1]
    A --> P[(PostgreSQL)]
    A --> R[(Redis/BullMQ)]
    A --> F[(Filesystem uploads)]
    A --> M[/Metrics\n/api/v1/metrics/]
    A --> H[/Health\n/api/v1/health/]
    A --> S[/Swagger\n/docs/]

    subgraph Monorepo
      W
      A
      SH[packages/shared]
      UI[packages/ui]
      INF[infra/scripts]
      DOC[docs]
    end

    GH[GitHub Actions] --> A
    GH --> W
    GH --> Z[OWASP ZAP baseline]
```

## Decisões principais

- API versionada via `/api/v1`.
- Multitenancy com `tenant_id` nas tabelas principais.
- Segurança em camadas: auth + RBAC + validação + auditoria + criptografia.
- Preparação cloud: Docker Compose pronto; K8s opcional em `infra/k8s`.
- Clean architecture pragmática: módulos por domínio, services e persistência via Prisma.

## Módulos de domínio implementados

- `auth`
- `users`
- `units`
- `persons`
- `families`
- `attendances`
- `creas`
- `benefits`
- `shelters`
- `tickets`
- `reports`
- `dashboard`
- `integrations`
- `lgpd`
- `uploads`
- `audit`
- `health`
- `metrics`

## Dados e Seeds

- 50 pessoas
- 20 famílias
- 200 atendimentos
- 30 benefícios
- 15 casos CREAS
- 10 acolhimentos
- 40 chamados
