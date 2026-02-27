# Roteiro de Demonstração da PoC (15-30 min)

## 1. Abertura (2 min)

1. Mostrar arquitetura rápida:
   - Web: `http://localhost:3000`
   - API/Swagger: `http://localhost:3001/docs`
2. Explicar que os dados são fictícios (seed).

## 2. Login e Perfis (3 min)

1. Entrar com `admin@demo.local / Admin#1234`.
2. Mostrar menu por módulos (sidebar).
3. (Opcional) testar logout/login com outro perfil (`gestor`, `tecnico`, `leitura`).

## 3. Cadastro de Pessoa/Família (4 min)

1. Ir em **Pessoas**.
2. Cadastrar nova pessoa com CPF mascarado e validações do formulário.
3. Enviar documento (PDF/imagem) para a pessoa.
4. Ir em **Famílias** e criar família vinculando uma pessoa.

## 4. Atendimento CRAS/PAIF (3 min)

1. Ir em **Atendimentos**.
2. Registrar atendimento (tipo, resumo, base legal, encaminhamento).
3. Mostrar lista/agenda simplificada de atendimentos.

## 5. CREAS/PAEFI (2 min)

1. Ir em **CREAS/PAEFI**.
2. Abrir caso com natureza/risco/medidas.
3. Adicionar atualização no histórico do caso.

## 6. Benefícios Eventuais (3 min)

1. Ir em **Benefícios**.
2. Criar solicitação com valor e base legal.
3. Alterar status para `EM_ANALISE` e `DEFERIDO`.
4. Mostrar histórico de eventos do benefício.

## 7. Acolhimento (2 min)

1. Ir em **Acolhimento**.
2. Registrar entrada em instituição e situação.

## 8. Chamados + SLA (4 min)

1. Ir em **Chamados**.
2. Abrir chamado com severidade (P1..P4).
3. Mostrar protocolo gerado e contadores SLA (resposta/solução).
4. Alterar status e exportar CSV.

## 9. Relatórios + Dashboard (3 min)

1. Abrir **Dashboard** e exibir KPIs.
2. Ir em **Relatórios** e filtrar por período/unidade.
3. Exportar CSV e PDF.

## 10. Integrações + Auditoria + LGPD (4 min)

1. Ir em **Integrações**:
   - Chamar stub REST/SOAP.
   - Exibir `integration_logs` com `correlation_id`.
2. Ir em **Auditoria** e mostrar eventos de criação/edição/export.
3. Em **Pessoas**, executar:
   - Exportar dados do titular (LGPD ZIP/JSON).
   - Anonimizar titular (somente ADMIN).

## 11. Fechamento técnico (2 min)

1. Mostrar endpoint de health: `/api/v1/health`.
2. Mostrar endpoint de métricas: `/api/v1/metrics`.
3. Apontar scripts de backup/restore em `infra/scripts`.
