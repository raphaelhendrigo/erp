# TODO PoC

## Stubs e limitações intencionais

- MFA TOTP: não implementado nesta versão (campo `mfaSecret` preparado no modelo de usuário).
- Integrações externas: endpoints e client são mock/stub (sem chamadas reais para serviços governamentais).
- RBAC granular por permissão: modelo de permissões está implementado e seedado; enforcement fino por permissão específica por rota pode ser expandido.
- Upload para storage em nuvem: PoC usa filesystem local (`uploads/`).

## Próximas evoluções recomendadas

- Substituir chave AES em `.env` por KMS (AWS KMS/Azure Key Vault/GCP KMS).
- Adicionar trilhas de auditoria detalhadas por diffs de entidades.
- Implementar fila de notificação e SLA breach com worker dedicado.
- Harden de ZAP e SAST adicional (Semgrep, CodeQL, trivy em imagens).
- Subir manifests K8s completos (`infra/k8s`) para homologação.
