#!/usr/bin/env node

/**
 * Database Viewer MCP Server
 * Visualiza e consulta o banco de dados PostgreSQL
 */

import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import pg from 'pg';

const { Client } = pg;

const server = new Server(
  { name: 'database-viewer', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

function getDbClient() {
  const dbUrl = process.env.DATABASE_URL || 
    `postgresql://${process.env.POSTGRES_USER || 'postgres'}:${process.env.POSTGRES_PASSWORD || 'postgres'}@${process.env.POSTGRES_HOST || 'postgres'}:${process.env.POSTGRES_PORT || 5432}/${process.env.POSTGRES_DB || 'rainers_mcp_hub'}`;
  
  return new Client({ connectionString: dbUrl });
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'db_list_tables',
      description: 'Lista todas as tabelas do banco de dados',
      inputSchema: { 
        type: 'object', 
        properties: {},
        required: []
      }
    },
    {
      name: 'db_describe_table',
      description: 'Descreve a estrutura de uma tabela',
      inputSchema: {
        type: 'object',
        properties: {
          table: { type: 'string', description: 'Nome da tabela' }
        },
        required: ['table']
      }
    },
    {
      name: 'db_query',
      description: 'Executa uma query SQL (apenas SELECT)',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Query SQL SELECT' }
        },
        required: ['query']
      }
    },
    {
      name: 'db_table_count',
      description: 'Conta registros em uma tabela',
      inputSchema: {
        type: 'object',
        properties: {
          table: { type: 'string', description: 'Nome da tabela' }
        },
        required: ['table']
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const client = getDbClient();
  
  try {
    await client.connect();
    
    switch (name) {
      case 'db_list_tables':
        const tables = await client.query(`
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public'
          ORDER BY table_name
        `);
        return {
          content: [{ type: 'text', text: JSON.stringify(tables.rows, null, 2) }]
        };
      
      case 'db_describe_table':
        const columns = await client.query(`
          SELECT column_name, data_type, is_nullable
          FROM information_schema.columns
          WHERE table_name = $1
          ORDER BY ordinal_position
        `, [args.table]);
        return {
          content: [{ type: 'text', text: JSON.stringify(columns.rows, null, 2) }]
        };
      
      case 'db_query':
        if (!args.query.trim().toUpperCase().startsWith('SELECT')) {
          throw new Error('Apenas queries SELECT são permitidas');
        }
        const result = await client.query(args.query);
        return {
          content: [{ type: 'text', text: JSON.stringify(result.rows, null, 2) }]
        };
      
      case 'db_table_count':
        const count = await client.query(`SELECT COUNT(*) as count FROM ${args.table}`);
        return {
          content: [{ type: 'text', text: JSON.stringify(count.rows[0], null, 2) }]
        };
      
      default:
        throw new Error(`Ferramenta desconhecida: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: 'text', text: `Erro: ${error.message}` }],
      isError: true
    };
  } finally {
    await client.end();
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('✅ Database Viewer MCP iniciado');

