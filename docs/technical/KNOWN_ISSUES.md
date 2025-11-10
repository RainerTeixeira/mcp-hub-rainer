# Problemas Conhecidos

## Testes Falhos

### Serviço AI Analysis

Existem dois testes falhando no serviço de análise de IA:

1. `analyzeCode` - Falha ao tentar acessar `this.prisma.aiMetric.findMany`
2. `getMetrics` - O mesmo problema

O problema está relacionado ao modelo Prisma e à forma como ele é gerado. A solução requer:

1. Renomear o modelo de `aiMetric` para `Metric` no schema Prisma
2. Atualizar todas as referências no código para usar o novo nome
3. Regenerar o cliente Prisma

**Bloqueador**: Problemas de permissão no Windows estão impedindo a regeneração do cliente Prisma.

### Solução Proposta

1. Recriar o ambiente em uma nova máquina
2. Executar os comandos com privilégios administrativos
3. Considerar usar WSL2 para desenvolvimento no Windows

## Próximos Passos

1. Continuar com a integração frontend/backend
2. Resolver os testes falhos em uma nova sessão de desenvolvimento
3. Considerar usar Docker para desenvolvimento para evitar problemas de permissão