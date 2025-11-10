#!/bin/bash

# Cores para o output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para mostrar mensagens formatadas
print_message() {
    echo -e "${GREEN}[MCP DB]${NC} $1"
}

# Função para mostrar avisos
print_warning() {
    echo -e "${YELLOW}[AVISO]${NC} $1"
}

# Verifica se o docker-compose está instalado
if ! command -v docker-compose &> /dev/null; then
    print_warning "docker-compose não encontrado. Tentando usar 'docker compose'..."
    if ! command -v docker &> /dev/null || ! docker compose version &> /dev/null; then
        echo "Erro: Docker e docker-compose são necessários para executar este script."
        exit 1
    fi
    DOCKER_COMPOSE_CMD="docker compose"
else
    DOCKER_COMPOSE_CMD="docker-compose"
fi

# Carrega as variáveis de ambiente
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
else
    print_warning "Arquivo .env não encontrado. Usando valores padrão."
fi

# Define valores padrão
DB_NAME=${DB_NAME:-mcp_db}
DB_USER=${DB_USER:-postgres}
DB_PASSWORD=${DB_PASSWORD:-postgres}
DB_PORT=${DB_PORT:-5432}
PGADMIN_PORT=${PGADMIN_PORT:-5050}

case "$1" in
    up)
        print_message "Iniciando o PostgreSQL e pgAdmin..."
        $DOCKER_COMPOSE_CMD up -d
        ;;
    
    down)
        print_message "Parando os containers..."
        $DOCKER_COMPOSE_CMD down
        ;;
    
    reset)
        print_warning "Isso irá remover todos os dados do banco. Tem certeza? [s/N]"
        read -r response
        if [[ "$response" =~ ^([sS][iI][mM]|[sS])$ ]]; then
            print_message "Removendo volumes e containers..."
            $DOCKER_COMPOSE_CMD down -v
            print_message "Iniciando novamente..."
            $DOCKER_COMPOSE_CMD up -d
        else
            print_message "Operação cancelada."
        fi
        ;;
    
    logs)
        $DOCKER_COMPOSE_CMD logs -f
        ;;
    
    psql)
        PGPASSWORD=$DB_PASSWORD psql -h localhost -p $DB_PORT -U $DB_USER -d $DB_NAME
        ;;
    
    pgadmin)
        print_message "Abrindo pgAdmin no navegador..."
        open "http://localhost:$PGADMIN_PORT"
        ;;
    
    *)
        echo "Uso: $0 {up|down|reset|logs|psql|pgadmin}"
        echo ""
        echo "Comandos disponíveis:"
        echo "  up      - Inicia os containers do PostgreSQL e pgAdmin"
        echo "  down    - Para os containers"
        echo "  reset   - Remove todos os dados e inicia do zero"
        echo "  logs    - Mostra os logs dos containers"
        echo "  psql    - Conecta ao banco de dados via psql"
        echo "  pgadmin - Abre o pgAdmin no navegador"
        ;;
esac
