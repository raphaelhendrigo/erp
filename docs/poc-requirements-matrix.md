# Matriz de Requisitos da PoC

| Requisito | Como demonstrar | Tela/API | Evidência |
|---|---|---|---|
| Login/logout/refresh/reset/troca senha | Executar fluxo de autenticação | `POST /api/v1/auth/*`, tela `/login` | JWT emitido, refresh válido, auditoria em `audit_logs` |
| RBAC por perfis | Acessar módulos com perfis diferentes | Guard `@Roles`, tela web por perfil | Rotas protegidas e erro de acesso para perfil indevido |
| Gestão de usuários | CRUD de usuários | `GET/POST/PATCH/DELETE /api/v1/users` | Usuários com vínculo a unidade e papéis |
| Auditoria | Criar/editar/excluir e exportar | `GET /api/v1/audit` | Logs com módulo, ação, entity_id, request_id |
| Cadastro de pessoa | Cadastrar pessoa com CPF/NIS | `/pessoas`, `POST /api/v1/persons` | CPF/NIS criptografados + hash no banco |
| Prontuário/família | Criar família e composição | `/familias`, `POST /api/v1/families` | Família com membros e renda/vulnerabilidades |
| Upload documentos | Upload PDF/imagem | `POST /api/v1/uploads/person/:personId` | Registro em `documents` + arquivo local |
| Atendimentos CRAS/PAIF | Registrar atendimento e agenda | `/atendimentos`, `/api/v1/attendances` | Atendimento com base legal, referral e trilha |
| CREAS/PAEFI simplificado | Abrir caso e atualizar histórico | `/creas`, `/api/v1/creas/cases` | Caso + updates + anexos (via módulo upload) |
| Benefício eventual | Solicitar/analisar/deferir/indeferir | `/beneficios`, `/api/v1/benefits` | Status/eventos e relatório por período |
| Acolhimento | Registrar entrada/saída | `/acolhimentos`, `/api/v1/shelters` | Histórico de acolhimento |
| Chamados com SLA | Abrir chamado e acompanhar contadores | `/chamados`, `/api/v1/tickets` | Protocolo, severidade, SLA response/resolve |
| Export CSV | Exportar chamados/relatórios | `/api/v1/tickets/export.csv`, `/api/v1/reports/*.csv` | Download do arquivo |
| Dashboard KPIs | Exibir agregados mensais | `/dashboard`, `/api/v1/dashboard/kpis` | Gráficos/listas por mês/severidade |
| Relatórios filtráveis + PDF | Filtrar e exportar PDF simples | `/relatorios`, `/api/v1/reports/*.pdf` | Download PDF gerado |
| Integrações stub + logs | Chamar REST/SOAP mock | `/integracoes`, `/api/v1/integrations/*` | `integration_logs` com request/response/status |
| LGPD export titular | Exportar ZIP/JSON | `POST /api/v1/lgpd/person/:id/export` | Arquivo ZIP gerado + audit log |
| LGPD anonimização | Anonimizar titular | `POST /api/v1/lgpd/person/:id/anonymize` | PII removida e evento de auditoria |
| Rate limiting | Exceder chamadas | Throttler global | Resposta 429 após limite |
| Hardening OWASP | Headers e validação | Helmet + ValidationPipe | Cabeçalhos de segurança e whitelist DTO |
| Logs estruturados | Correlacionar request | `nestjs-pino` | Logs com `request_id` e sem PII em claro |
| Healthcheck | Verificar DB/Redis | `GET /api/v1/health` | Status ok com checks |
| Métricas básicas | Expor métricas Prometheus | `GET /api/v1/metrics` | `http_requests_total`, latência e default metrics |
| Backup/restore | Executar scripts | `infra/scripts/backup.sh`, `restore.sh` | SQL dump criado e restaurável |
| CI + segurança | Rodar pipeline | `.github/workflows/ci.yml` | lint, testes, e2e, audit, ZAP baseline |
