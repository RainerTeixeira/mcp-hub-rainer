#!/usr/bin/env node

/**
 * File System Manager MCP Server
 * Gerencia operações de arquivos: ler, escrever, listar, criar diretórios, etc.
 */

import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, ReadResourceRequestSchema, ListResourcesRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs/promises';
import path from 'path';

const server = new Server(
  { name: 'filesystem-manager', version: '1.0.0' },
  { capabilities: { tools: {}, resources: {} } }
);

const PROJECT_ROOT = process.env.PROJECT_ROOT || process.cwd();

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'read_file',
      description: 'Lê o conteúdo de um arquivo',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Caminho do arquivo' }
        },
        required: ['path']
      }
    },
    {
      name: 'write_file',
      description: 'Escreve conteúdo em um arquivo',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Caminho do arquivo' },
          content: { type: 'string', description: 'Conteúdo a escrever' }
        },
        required: ['path', 'content']
      }
    },
    {
      name: 'list_directory',
      description: 'Lista arquivos e diretórios',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Caminho do diretório', default: '.' }
        },
        required: []
      }
    },
    {
      name: 'create_directory',
      description: 'Cria um diretório',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Caminho do diretório' }
        },
        required: ['path']
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    const safePath = path.resolve(PROJECT_ROOT, args.path || '.');
    
    // Segurança: garantir que está dentro do projeto
    if (!safePath.startsWith(PROJECT_ROOT)) {
      throw new Error('Acesso negado: caminho fora do projeto');
    }
    
    switch (name) {
      case 'read_file':
        const content = await fs.readFile(safePath, 'utf-8');
        return { content: [{ type: 'text', text: content }] };
      
      case 'write_file':
        await fs.mkdir(path.dirname(safePath), { recursive: true });
        await fs.writeFile(safePath, args.content, 'utf-8');
        return { content: [{ type: 'text', text: `Arquivo escrito: ${args.path}` }] };
      
      case 'list_directory':
        const entries = await fs.readdir(safePath, { withFileTypes: true });
        const list = entries.map(entry => ({
          name: entry.name,
          type: entry.isDirectory() ? 'directory' : 'file'
        }));
        return { content: [{ type: 'text', text: JSON.stringify(list, null, 2) }] };
      
      case 'create_directory':
        await fs.mkdir(safePath, { recursive: true });
        return { content: [{ type: 'text', text: `Diretório criado: ${args.path}` }] };
      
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
console.error('✅ File System Manager MCP iniciado');

