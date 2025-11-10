# Seed & Reset Automático do Banco - Setup Profissional

Este documento explica como configurar, rodar e expandir o seed automatizado da aplicação, padronizando um ambiente limpo de desenvolvimento, teste e integração.

---

## 1. O que o seed faz?

O script `prisma/seed.ts` popula automaticamente:

- Usuários (vários roles: admin, user, guest, moderator)
- Refresh tokens reais
- Workflows de TODOS os tipos (process/approval/notification/automated/scheduled/manual/integration), cada um com steps
- Sessions de IA, incluindo mensagens com providers OpenAI e Anthropic
- Análises de código com métricas
- Histórico de buscas (8 exemplos, datas variadas)
- Index de busca (`SearchIndex`)
- Campos ricos em `metadata` e `config` de workflows

**Relacionamento realista**:

- Usuários são donos de workflows, buscas, sessões IA, etc.
- Steps de workflows ligados corretamente aos workflows.

---

## 2. Como rodar o seed com o tsconfig dedicado?

```bash
npm run prisma:seed
```

Esse script executará:

```bash
ts-node --project prisma/tsconfig.prisma.json prisma/seed.ts
```

- O arquivo `tsconfig.prisma.json` HERDA do `tsconfig.json`, mas inclui só o seed!
- Isso resolve lint/erro de verificação tipagem TS e ESLint.

---

## 3. Como expandir o seed para outros dados?

- Copie/adapte o padrão de criação/loop para novas entidades.
- Use `uuid()` para todos os ids.
- Para steps extra, exemplo:

```ts
for (...) { await prisma.workflowStep.create({ data: { ... } }); }
```

- Para sessões extra de IA/mensagens, siga o padrão dos exemplos.

**Boas práticas:**

- Sempre gere senhas hash com `bcrypt`.
- Simule dados recentes e antigos para dashboards (veja função randomDate e exemplos de uso de `Date.now()` menos offset).
- Use os campos de metadata/config para testes avançados.

---

## 4. Integração com ESLint e tsconfig dedicado

- O seed não deve ser incluído no tsconfig geral do projeto (isso gera false-positives).
- O script de seed usa `tsconfig.prisma.json`, incluído na configuração do ESLint via override apenas para prisma (ou ignore se quiser).
- Quando adicionar outros scripts no futuro (ex: reset total do banco, migrações fake), crie ENTRY POINTS separados para cada um.

---

## 5. O que observar depois de rodar o seed?

- Verifique pelo dashboard/admin que:
  - Usuários de todos os papéis existem
  - Existem workflows de todos os tipos, steps conectados, workflows de integração
  - A IA tem pelo menos 2 sessões e várias mensagens
  - Code analysis aparece nos relatórios
  - Histórico de buscas mostra queries variadas e recentes

- Permite testes E2E, UX e integrações visuais realistas e completas.

---

## 6. Resumo do fluxo

```text
Rodar seed
    → Limpa tudo
    → Cria users (+tokens)
    → Cria workflows + steps (todos os tipos)
    → Cria sessões IA + mensagens
    → Cria históricos de busca
    → Cria code analysis
    → Cria índices/search
    → Pronto para: testes, demos e dev
```

---

## 7. Exemplos de Consultas após seed

- Listar usuários:

```sql
select id, email, role from "users";
```

- Ver workflows e passos:

```sql
select w.name, s.name as step from "workflows" w join "workflow_steps" s on w.id = s."workflowId";
```

---

## 8. Checagem rápida pós-seed

- Dashboard carrega com estatísticas
- Login funciona usando credenciais do seed
- Sites `/workflows` e `/dashboard` mostram cards/status corretos
- Testes automatizados passam e criam dados adicionais

---

**Dúvidas? Veja os exemplos e comentários no prisma/seed.ts ou chame a equipe para discutir padrões de test data.**
