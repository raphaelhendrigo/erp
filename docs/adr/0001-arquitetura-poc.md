# ADR 0001 - Arquitetura de PoC SUAS

- Status: aceito
- Data: 2026-02-27

## Contexto

Era necessário entregar uma PoC SaaS de gestão SUAS com fluxo funcional amplo, requisitos de segurança/LGPD e execução local simples.

## Decisão

Adotar monorepo com Next.js 14 (frontend) + NestJS/Prisma (backend), PostgreSQL, Redis/BullMQ, Docker Compose e CI em GitHub Actions.

## Consequências

### Positivas

- Estrutura pronta para evolução cloud.
- Baixo atrito para demonstração local.
- Coesão entre módulos com tipos e padrões compartilhados.

### Negativas

- Algumas decisões de segurança avançada ficam para próxima fase (MFA mandatória, KMS, hardening de supply chain).

## Alternativas avaliadas

- Arquitetura de microserviços desde início: descartada para PoC por maior custo operacional.
- Backend sem ORM: descartado por velocidade de entrega e rastreabilidade de modelo.
