#!/usr/bin/env node

/**
 * Git Manager MCP Server
 * Gerencia operações Git: commits, branches, status, diffs, etc.
 */

import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { simpleGit } from 'simple-git';
import path from 'path';

const server = new Server(
  { name: 'git-manager', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

const git = simpleGit(process.env.PROJECT_ROOT || process.cwd());

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'git_status',
      description: 'Mostra o status do repositório Git (arquivos modificados, staged, etc)',
      inputSchema: { 
        type: 'object', 
        properties: {},
        required: []
      }
    },
    {
      name: 'git_branches',
      description: 'Lista todas as branches do repositório',
      inputSchema: { 
        type: 'object', 
        properties: {},
        required: []
      }
    },
    {
      name: 'git_commit',
      description: 'Cria um commit com as mudanças staged',
      inputSchema: {
        type: 'object',
        properties: {
          message: { type: 'string', description: 'Mensagem do commit' }
        },
        required: ['message']
      }
    },
    {
      name: 'git_diff',
      description: 'Mostra as diferenças entre versões',
      inputSchema: {
        type: 'object',
        properties: {
          file: { type: 'string', description: 'Arquivo específico (opcional)' }
        }
      }
    },
    {
      name: 'git_log',
      description: 'Mostra o histórico de commits',
      inputSchema: {
        type: 'object',
        properties: {
          limit: { type: 'number', description: 'Número de commits a mostrar', default: 10 }
        }
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case 'git_status':
        // Não requer parâmetros - args pode ser undefined ou {}
        const status = await git.status();
        return {
          content: [{ type: 'text', text: JSON.stringify(status, null, 2) }]
        };
      
      case 'git_branches':
        const branches = await git.branchLocal();
        return {
          content: [{ type: 'text', text: JSON.stringify(branches, null, 2) }]
        };
      
      case 'git_commit':
        await git.add('.');
        await git.commit(args.message);
        return {
          content: [{ type: 'text', text: `Commit criado: ${args.message}` }]
        };
      
      case 'git_diff':
        const diff = args.file 
          ? await git.diff([args.file])
          : await git.diff();
        return {
          content: [{ type: 'text', text: diff || 'Sem diferenças' }]
        };
      
      case 'git_log':
        const log = await git.log({ maxCount: args.limit || 10 });
        return {
          content: [{ type: 'text', text: JSON.stringify(log, null, 2) }]
        };
      
      default:
        throw new Error(`Ferramenta desconhecida: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Erro: ${error.message}` }],
      isError: true
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('✅ Git Manager MCP iniciado');

