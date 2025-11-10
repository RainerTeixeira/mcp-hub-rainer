# Integração Seed → UI - TODO para Cobertura Total

Este arquivo lista, em ordem de prioridade, tudo que ainda precisa ser implementado/adaptado para garantir que **100% dos dados gerados pelo seed estejam visíveis e utilizáveis no frontend**.

---

## 1. DASHBOARD

- [ ] Exibir Sessions de IA reais (nome, modelo, provedor, Qtd msgs)
  - Novo hook: `useAISessions`
  - Componente sugerido: `AISessionList`
  - Adicionar slot/section na dashboard
- [ ] Cards/widgets para execuções de workflow recentes (com status)
  - Novo hook: `useWorkflowExecutions`
  - Componente: `WorkflowExecutionsWidget`
- [ ] Cards para métricas do sistema (`system_metrics` do seed: cpu/mem/disk)
  - Hook: `useSystemMetrics`
  - Componente: `SystemMetricsWidget`
- [ ] Listar health checks detalhados (`health_checks`): status de recursos
  - Hook: `useHealthChecks`
  - Componente: `HealthChecksWidget`
- [ ] Exibir preferências do usuário (profile/admin)
  - Hook: `useUserPreferences`
  - Componente: `UserPreferencesPanel`
- [ ] Exibir sessões ativas do usuário
  - Hook: `useUserSessions`
  - Componente: `UserSessionsPanel`
- [ ] Tokens/autorização ativos (tabela, admin)
  - Hook: `useAuthTokens`
  - Componente: `AuthTokensTable`

---

## 2. WORKFLOWS

- [ ] Exibir execuções (e status) para cada workflow
  - Novo hook: `useWorkflowExecutions`
  - Widget/modal: `WorkflowExecutionsModal`
- [ ] Exibir steps de execuções
  - Hook: `useWorkflowExecutionSteps`
  - Componente: `WorkflowExecutionStepsPanel`

---

## 3. KNOWLEDGE BASE

- [ ] Buscar e listar SearchIndex reais (não mock)
  - Atualizar hook: `useSearchIndexes` (buscar endpoint `/search-index`)
  - Exibir dados do seed, não apenas artigos fixos

---

## 4. PROFILE / ADMIN

- [ ] Trazer preferências do usuário logado
- [ ] Trazer sessões abertas pelo usuário
- [ ] (Admin) Listar todos tokens ativos e concedidos
- [ ] (Admin) Visualizar health checks e métricas gerais
- [ ] (Admin) Painel de auditoria de execuções

---

## Hooks/Componentes Prioritários Registrados neste TODO

- useAISessions / AISessionList
- useWorkflowExecutions / WorkflowExecutionsWidget
- useSystemMetrics / SystemMetricsWidget
- useHealthChecks / HealthChecksWidget
- useUserPreferences / UserPreferencesPanel
- useUserSessions / UserSessionsPanel
- useAuthTokens / AuthTokensTable
- useWorkflowExecutionSteps / WorkflowExecutionStepsPanel
- Atualizar useSearchIndexes

> Consulte este arquivo como checklist para avançar na integração seed→UI profissional.
