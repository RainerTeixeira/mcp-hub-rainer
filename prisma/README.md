# Prisma - Banco & Seed

Esta pasta contém:

- O schema de banco oficial do projeto (`schema.prisma`)
- Scripts de seed e automação (ex: `seed.ts`)
- Configuração do TypeScript dedicada (`tsconfig.prisma.json`)

## Como rodar o seed

```bash
npm run prisma:seed
```

Ou:

```bash
ts-node --project prisma/tsconfig.prisma.json prisma/seed.ts
```

## Documentação detalhada do Seed

Veja [../docs/setup/SEED_AUTOMATION.md](../docs/setup/SEED_AUTOMATION.md).

## Dicas/procedimentos

- Use comandos Prisma (migrate, generate) sempre que alterar o schema
- O seed pode ser expandido conforme seu domínio: mantenha clean code e exemplos comentados
- Não inclua arquivos aplicacionais fora desse contexto nesta pasta
- Use o seed como base para integração/testes e UX demo

> **Pasta mantida de acordo com melhores práticas Prisma, monorepo e integração dev/prod/test**
