#!/usr/bin/env node

/**
 * Code Intelligence MCP Server
 * 
 * Servidor MCP global que se conecta à API NestJS para análise inteligente de código,
 * refatoração e execução de comandos.
 */

import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Configuração da API
const API_URL = process.env.NEXT_PUBLIC_API_URL;
const API_PREFIX = process.env.API_PREFIX;

// Inicializar servidor MCP
const server = new Server(
  {
    name: 'code-intelligence',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

console.error('🚀 Code Intelligence MCP Server iniciado!');
console.error(`🔗 Conectando à API: ${API_URL}/${API_PREFIX}`);

/**
 * Faz requisição HTTP para a API
 */
async function apiRequest(endpoint, method = 'GET', body = null) {
  const url = `${API_URL}/${API_PREFIX}${endpoint}`;
  
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error (${response.status}): ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Erro ao chamar API: ${error.message}`);
  }
}

// Listar ferramentas disponíveis
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'analyze_code',
        description: 'Analisa código e identifica problemas de segurança, performance, boas práticas e melhorias específicas para a stack (NestJS, PostgreSQL, Prisma ORM, TypeScript)',
        inputSchema: {
          type: 'object',
          properties: {
            code: {
              type: 'string',
              description: 'Código a ser analisado',
            },
            language: {
              type: 'string',
              description: 'Linguagem de programação (ex: typescript, javascript)',
            },
            filePath: {
              type: 'string',
              description: 'Caminho do arquivo (opcional, mas ajuda no contexto)',
            },
            focus: {
              type: 'string',
              description: 'Foco da análise: security, performance, architecture, best-practices, all',
              enum: ['security', 'performance', 'architecture', 'best-practices', 'all'],
              default: 'all',
            },
          },
          required: ['code', 'language'],
        },
      },
      {
        name: 'refactor_code',
        description: 'Refatora código seguindo boas práticas e padrões da stack. Pode melhorar legibilidade, performance, segurança ou arquitetura.',
        inputSchema: {
          type: 'object',
          properties: {
            code: {
              type: 'string',
              description: 'Código a ser refatorado',
            },
            goal: {
              type: 'string',
              description: 'Objetivo da refatoração (ex: "melhorar performance", "usar AWS SDK v3", "remover código duplicado", "melhorar segurança")',
            },
            filePath: {
              type: 'string',
              description: 'Caminho do arquivo (opcional)',
            },
            language: {
              type: 'string',
              description: 'Linguagem de programação (opcional, inferida do filePath se não fornecido)',
            },
          },
          required: ['code', 'goal'],
        },
      },
      {
        name: 'exec_command',
        description: 'Executa comandos shell de forma segura no projeto. Útil para rodar testes, migrations, builds, etc.',
        inputSchema: {
          type: 'object',
          properties: {
            command: {
              type: 'string',
              description: 'Comando a ser executado (ex: "npm run test", "prisma migrate dev", "npm run build")',
            },
            cwd: {
              type: 'string',
              description: 'Diretório de trabalho (opcional, padrão: raiz do projeto)',
            },
            timeout: {
              type: 'number',
              description: 'Timeout em milissegundos (opcional, padrão: 60000)',
              default: 60000,
            },
          },
          required: ['command'],
        },
      },
      {
        name: 'analyze_frontend',
        description: 'Analisa uma página web em execução usando Playwright. Detecta erros do console, problemas de acessibilidade, performance e elementos quebrados.',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'URL da página a ser analisada (ex: "http://localhost:3000")',
            },
            waitForSelector: {
              type: 'string',
              description: 'Seletor CSS para aguardar antes de analisar (opcional, ex: "#app")',
            },
            timeout: {
              type: 'number',
              description: 'Timeout em milissegundos (opcional, padrão: 30000)',
              default: 30000,
            },
            captureScreenshot: {
              type: 'boolean',
              description: 'Capturar screenshot da página (opcional, padrão: false)',
              default: false,
            },
            checkAccessibility: {
              type: 'boolean',
              description: 'Verificar problemas de acessibilidade (opcional, padrão: true)',
              default: true,
            },
            checkPerformance: {
              type: 'boolean',
              description: 'Verificar métricas de performance (opcional, padrão: true)',
              default: true,
            },
          },
          required: ['url'],
        },
      },
    ],
  };
});

// Listar recursos disponíveis
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'api://health',
        name: 'API Health',
        description: 'Status de saúde da API NestJS',
        mimeType: 'application/json',
      },
      {
        uri: 'api://metrics',
        name: 'AI Metrics',
        description: 'Métricas de análises de IA realizadas',
        mimeType: 'application/json',
      },
    ],
  };
});

// Ler recursos
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  try {
    if (uri === 'api://health') {
      const health = await apiRequest('/health');
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(health, null, 2),
          },
        ],
      };
    }

    if (uri === 'api://metrics') {
      const metrics = await apiRequest('/ai/metrics?limit=10');
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(metrics, null, 2),
          },
        ],
      };
    }

    throw new Error(`Recurso não encontrado: ${uri}`);
  } catch (error) {
    throw new Error(`Erro ao ler recurso ${uri}: ${error.message}`);
  }
});

// Executar ferramentas
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'analyze_code': {
        if (!args.code || !args.language) {
          throw new Error('code e language são obrigatórios');
        }

        const result = await apiRequest('/ai/analyze', 'POST', {
          code: args.code,
          language: args.language,
          filePath: args.filePath,
          focus: args.focus || 'all',
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'refactor_code': {
        if (!args.code || !args.goal) {
          throw new Error('code e goal são obrigatórios');
        }

        const result = await apiRequest('/ai/refactor', 'POST', {
          code: args.code,
          goal: args.goal,
          filePath: args.filePath,
          language: args.language,
        });

        return {
          content: [
            {
              type: 'text',
              text: result.refactoredCode || JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'exec_command': {
        if (!args.command) {
          throw new Error('command é obrigatório');
        }

        const result = await apiRequest('/ai/exec', 'POST', {
          command: args.command,
          cwd: args.cwd,
          timeout: args.timeout || 60000,
        });

        return {
          content: [
            {
              type: 'text',
              text: result.output || JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'analyze_frontend': {
        if (!args.url) {
          throw new Error('url é obrigatória');
        }

        const result = await apiRequest('/ai/analyze-frontend', 'POST', {
          url: args.url,
          waitForSelector: args.waitForSelector,
          timeout: args.timeout || 30000,
          captureScreenshot: args.captureScreenshot || false,
          checkAccessibility: args.checkAccessibility !== false,
          checkPerformance: args.checkPerformance !== false,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Ferramenta desconhecida: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Erro ao executar ${name}: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Tratamento de erros
server.onerror = (error) => {
  console.error('[MCP Error]', error);
};

process.on('SIGINT', async () => {
  await server.close();
  process.exit(0);
});

// Iniciar servidor via stdio
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('✅ Servidor MCP conectado e pronto para receber requisições');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

