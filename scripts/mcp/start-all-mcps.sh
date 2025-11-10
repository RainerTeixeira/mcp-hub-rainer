#!/bin/bash

# Script para iniciar todos os servidores MCP

echo "🚀 Iniciando todos os servidores MCP..."

# Verificar Docker
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker não está rodando. Por favor, inicie o Docker primeiro."
    exit 1
fi

# Verificar se a API está rodando
echo "🔍 Verificando dependências..."
if curl -s -f http://localhost:4000/api/health > /dev/null 2>&1; then
    echo "✅ API está rodando"
else
    echo "⚠️  API não está respondendo. Code Intelligence pode não funcionar."
    echo "💡 Inicie a API com: docker-compose --profile dev up -d app"
fi

# Iniciar todos os MCPs
echo ""
echo "🐳 Iniciando containers MCP..."
docker-compose --profile mcp up -d

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Todos os servidores MCP iniciados!"
    echo ""
    echo "📋 Servidores disponíveis:"
    echo "  🤖 Code Intelligence - Análise e refatoração de código"
    echo "  📦 Git Manager - Operações Git"
    echo "  📁 File System Manager - Gerenciamento de arquivos"
    echo "  🗄️  Database Viewer - Consultas ao banco"
    echo ""
    echo "📝 Comandos úteis:"
    echo "  Ver logs: docker-compose --profile mcp logs -f"
    echo "  Ver status: docker-compose --profile mcp ps"
    echo "  Parar: docker-compose --profile mcp stop"
    echo "  Remover: docker-compose --profile mcp down"
    echo ""
    echo "📚 Documentação: docs/guides/MCP_COMPLETE_SETUP.md"
else
    echo "❌ Erro ao iniciar os servidores MCP"
    exit 1
fi

