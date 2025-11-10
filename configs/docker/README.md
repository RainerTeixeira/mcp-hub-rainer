# Configuração Docker

Este diretório contém os arquivos de configuração necessários para executar o ambiente Docker do MCP Knowledge Hub.

## 📋 Pré-requisitos

- Docker Engine 20.10+
- Docker Compose 2.0+
- 4GB de RAM disponível (mínimo)
- 2 vCPUs (mínimo)

## 🐳 Serviços Disponíveis

### PostgreSQL

- **Versão**: 15 (Alpine)
- **Porta**: 5432
- **Credenciais Padrão**:
  - Usuário: `postgres`
  - Senha: `postgres`
  - Banco de Dados: `mcp_db`

### pgAdmin 4

- **Versão**: Mais recente
- **Porta**: 5050
- **Credenciais Padrão**:
  - Email: `admin@example.com`
  - Senha: `admin`

## 🚀 Como Iniciar

1. **Configurar Variáveis de Ambiente**
   ```bash
   cp ../configs/env/.env.example ../configs/env/.env.development
   # Edite o arquivo .env.development conforme necessário
   ```

2. **Iniciar os Containers**
   ```bash
   docker-compose -f ../configs/docker/docker-compose.yml up -d
   ```

3. **Verificar o Status dos Serviços**
   ```bash
   docker-compose -f ../configs/docker/docker-compose.yml ps
   ```

## 🔧 Configuração

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto ou use o arquivo `configs/env/.env.development` com as seguintes variáveis:

```env
# Configurações do PostgreSQL
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=mcp_db
POSTGRES_PORT=5432

# Configurações do pgAdmin
PGADMIN_DEFAULT_EMAIL=admin@example.com
PGADMIN_DEFAULT_PASSWORD=admin
PGADMIN_PORT=5050
```

### Volumes

- `postgres_data`: Armazena os dados persistentes do PostgreSQL

## 🛠️ Comandos Úteis

- **Reconstruir e Reiniciar os Serviços**:
  ```bash
  docker-compose -f ../configs/docker/docker-compose.yml up -d --build
  ```

- **Visualizar Logs**:
  ```bash
  # Todos os logs
  docker-compose -f ../configs/docker/docker-compose.yml logs -f
  
  # Logs específicos do PostgreSQL
  docker-compose -f ../configs/docker/docker-compose.yml logs -f postgres
  ```

- **Acessar o Shell do Container**:
  ```bash
  docker-compose -f ../configs/docker/docker-compose.yml exec postgres bash
  ```

- **Parar os Serviços**:
  ```bash
  docker-compose -f ../configs/docker/docker-compose.yml down
  ```

- **Parar e Remover Tudo (incluindo volumes)**:
  ```bash
  docker-compose -f ../configs/docker/docker-compose.yml down -v
  ```

## 🔒 Segurança

⚠️ **Importante**: Antes de colocar em produção, certifique-se de:

1. Alterar as senhas padrão
2. Configurar SSL para o PostgreSQL
3. Restringir o acesso ao pgAdmin apenas para IPs autorizados
4. Atualizar as permissões de volume conforme necessário

## 🔄 Backup e Restauração

### Backup do Banco de Dados

```bash
docker-compose -f ../configs/docker/docker-compose.yml exec postgres pg_dump -U postgres mcp_db > backup_$(date +%Y%m%d).sql
```

### Restaurar Banco de Dados

```bash
cat backup_file.sql | docker-compose -f ../configs/docker/docker-compose.yml exec -T postgres psql -U postgres mcp_db
```

## 🐞 Solução de Problemas

### Erro de Permissão
Se encontrar erros de permissão, tente:
```bash
sudo chown -R $USER:$USER .
```

### Limpar Recursos Não Utilizados
```bash
docker system prune -a --volumes
```

## 📚 Recursos Adicionais

- [Documentação do PostgreSQL](https://www.postgresql.org/docs/15/index.html)
- [Documentação do pgAdmin](https://www.pgadmin.org/docs/)
- [Documentação do Docker Compose](https://docs.docker.com/compose/)

## 📄 Licença

Este projeto está licenciado sob a [Licença MIT](../LICENSE).
