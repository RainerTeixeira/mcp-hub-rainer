# Configuração do Banco de Dados PostgreSQL

Este documento descreve como configurar e gerenciar o banco de dados PostgreSQL para o projeto MCP Hub.

## Requisitos

- Docker e Docker Compose instalados
- Acesso a uma porta local (5432 para PostgreSQL e 5050 para pgAdmin)

## Iniciando o banco de dados

1. **Iniciar os containers**:
   ```bash
   ./scripts/db-manage.sh up
   ```

2. **Acessar o pgAdmin (interface web)**:
   - Acesse: http://localhost:5050
   - Email: admin@example.com
   - Senha: admin

3. **Conectar ao banco de dados no pgAdmin**:
   - Clique em "Add New Server"
   - Na aba "Connection":
     - Host name/address: `postgres`
     - Port: `5432`
     - Maintenance database: `postgres`
     - Username: `postgres`
     - Password: `postgres`

## Comandos úteis

- **Iniciar os containers**: `./scripts/db-manage.sh up`
- **Parar os containers**: `./scripts/db-manage.sh down`
- **Reiniciar do zero (apaga todos os dados)**: `./scripts/db-manage.sh reset`
- **Ver logs**: `./scripts/db-manage.sh logs`
- **Acessar via linha de comando**: `./scripts/db-manage.sh psql`
- **Abrir pgAdmin**: `./scripts/db-manage.sh pgadmin`

## Estrutura do banco de dados

- **Esquema principal**: `mcp_hub`
- **Usuários**:
  - `postgres` - Superusuário (não use em produção)
  - `mcp_application` - Usuário da aplicação
  - `mcp_migration` - Usuário para migrações

## Configuração da aplicação

Adicione as seguintes variáveis de ambiente no seu arquivo `.env`:

```env
# Configurações do PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mcp_db
DB_USER=postgres
DB_PASSWORD=postgres
DB_SSL=false

# Configurações do pgAdmin
PGADMIN_EMAIL=admin@example.com
PGADMIN_PASSWORD=admin
PGADMIN_PORT=5050
```

## Backup e Restauração

### Fazer backup

```bash
docker exec -t mcp_postgres pg_dump -U postgres -d mcp_db > backup_$(date +%Y-%m-%d_%H-%M-%S).sql
```

### Restaurar backup

```bash
cat backup_file.sql | docker exec -i mcp_postgres psql -U postgres -d mcp_db
```

## Segurança em Produção

**IMPORTANTE**: Antes de enviar para produção:

1. Altere todas as senhas padrão
2. Habilite SSL
3. Configure um usuário com privilégios mínimos necessários
4. Ative a autenticação segura
5. Configure backups regulares
6. Considere usar um serviço gerenciado de banco de dados em produção

## Solução de Problemas

- **Erro de permissão**: Verifique se o diretório de dados tem as permissões corretas
- **Porta em uso**: Verifique se as portas 5432 (PostgreSQL) e 5050 (pgAdmin) estão disponíveis
- **Problemas de conexão**: Verifique se o container está rodando com `docker ps`

## Recursos Adicionais

- [Documentação do PostgreSQL](https://www.postgresql.org/docs/)
- [Documentação do Docker](https://docs.docker.com/)
- [Documentação do pgAdmin](https://www.pgadmin.org/docs/)
