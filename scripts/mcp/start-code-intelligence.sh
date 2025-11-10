#!/bin/bash

# Script para iniciar o servidor MCP Code Intelligence

echo "🚀 Iniciando Code Intelligence MCP Server..."

# Verificar se Docker está rodando
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker não está rodando. Por favor, inicie o Docker primeiro."
    exit 1
fi

# Verificar se a API está rodando
echo "🔍 Verificando se a API está rodando..."
if curl -s -f http://localhost:4000/api/health > /dev/null 2>&1; then
    echo "✅ API está rodando"
else
    echo "⚠️  API não está respondendo em http://localhost:4000"
    echo "💡 Inicie a API primeiro com: docker-compose up -d app"
fi

# Iniciar o servidor MCP
echo "🐳 Iniciando container MCP..."
docker-compose --profile mcp up -d code-intelligence-mcp

if [ $? -eq 0 ]; then
    echo "✅ Servidor MCP Code Intelligence iniciado!"
    echo "📋 Container: rainers-code-intelligence-mcp"
    echo "📝 Para ver logs: docker logs -f rainers-code-intelligence-mcp"
    echo "🛑 Para parar: docker-compose --profile mcp stop code-intelligence-mcp"
else
    echo "❌ Erro ao iniciar o servidor MCP"
    exit 1
fi

