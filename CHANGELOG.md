# Changelog (Conventional Commits)

## [0.1.0] - 2026-02-27

### feat
- feat(api): autenticação JWT + refresh token + reset/change password
- feat(api): módulos pessoas/famílias/atendimentos/creas/benefícios/acolhimento/chamados
- feat(api): LGPD exportação de titular e anonimização
- feat(web): UI de PoC com fluxos principais e dashboard
- feat(infra): docker compose com web/api/postgres/redis
- feat(ci): workflow com lint, testes, e2e e ZAP baseline

### test
- test(api): unit tests para atendimento e SLA de chamados
- test(api): integration tests com supertest para fluxos principais
- test(web): component tests de formulário de pessoa e tabela com filtros
- test(e2e): fluxo login -> pessoa -> atendimento -> chamado -> export

### docs
- docs: roteiro de PoC, matriz de requisitos, runbook, threat model, arquitetura e ADR
