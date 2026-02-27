# Threat Model (STRIDE resumido)

## Escopo

- Frontend Next.js (`apps/web`)
- API NestJS (`apps/api`)
- PostgreSQL
- Redis/BullMQ
- Upload local

## Ameaças e Controles

| STRIDE | Ameaça | Impacto | Controles na PoC |
|---|---|---|---|
| Spoofing | Token roubado/reuso de sessão | Acesso indevido | JWT curto + refresh token rotativo + logout revoga refresh |
| Tampering | Alteração de payload/params | Corrupção de dados | DTO validation (`whitelist`, `forbidNonWhitelisted`), RBAC e auditoria |
| Repudiation | Usuário negar ação | Falta de rastreabilidade | `audit_logs` com `user_id`, `module`, `action`, `request_id` |
| Information Disclosure | Exposição de CPF/NIS em logs/banco | Violação LGPD | AES-256-GCM em app layer + hash deterministic + redaction de logs |
| Denial of Service | Flood em endpoints | Indisponibilidade | Rate limiting global (IP/usuário), healthcheck e monitoração |
| Elevation of Privilege | Usuário com perfil baixo acessar ações admin | Quebra de segurança | Guardas `JwtAuthGuard` + `RolesGuard` + segregação por módulo |

## Superfícies relevantes

- `/api/v1/auth/*`
- `/api/v1/persons`, `/api/v1/lgpd/*`
- `/api/v1/uploads/*`
- `/api/v1/integrations/*`

## Riscos residuais

- MFA TOTP ainda não ativado (apenas preparado).
- Upload em filesystem local (não WORM, sem antivírus inline).
- Audit dependency report contém vulnerabilidades transitivas que exigem upgrade major.

## Roadmap de segurança recomendado

1. Migrar chave AES de `.env` para KMS.
2. Implementar TOTP obrigatório para perfis críticos.
3. Assinar/criptografar backups e retenção com política formal.
4. Adicionar SAST/DAST adicionais e policy-as-code.
