#!/usr/bin/env tsx

import { spawn, ChildProcess } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

interface MCPServer {
  name: string;
  command: string;
  args: string[];
  config?: string;
  server: {
    host: string;
    port: number;
    logLevel: string;
  };
}

interface MCPConfig {
  mcpServers: Record<string, MCPServer>;
}

class MCPManager {
  private processes: Map<string, ChildProcess> = new Map();
  private config: MCPConfig;

  constructor() {
    this.loadConfig();
  }

  private loadConfig(): void {
    const configPath = path.join(process.cwd(), 'configs', 'mcp-config.json');
    const configData = fs.readFileSync(configPath, 'utf-8');
    this.config = JSON.parse(configData);
  }

  async startServer(serverName: string): Promise<void> {
    const server = this.config.mcpServers[serverName];
    if (!server) {
      throw new Error(`Servidor MCP '${serverName}' não encontrado`);
    }

    if (this.processes.has(serverName)) {
      console.log(`Servidor '${serverName}' já está rodando`);
      return;
    }

    console.log(`Iniciando servidor MCP: ${serverName}`);
    
    const childProcess = spawn(server.command, server.args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      cwd: process.cwd()
    });

    childProcess.stdout?.on('data', (data) => {
      console.log(`[${serverName}] ${data.toString()}`);
    });

    childProcess.stderr?.on('data', (data) => {
      console.error(`[${serverName}] ERROR: ${data.toString()}`);
    });

    childProcess.on('close', (code) => {
      console.log(`Servidor '${serverName}' encerrado com código ${code}`);
      this.processes.delete(serverName);
    });

    this.processes.set(serverName, childProcess);
    console.log(`Servidor '${serverName}' iniciado na porta ${server.server.port}`);
  }

  async stopServer(serverName: string): Promise<void> {
    const process = this.processes.get(serverName);
    if (!process) {
      console.log(`Servidor '${serverName}' não está rodando`);
      return;
    }

    console.log(`Parando servidor MCP: ${serverName}`);
    process.kill('SIGTERM');
    this.processes.delete(serverName);
  }

  async startAll(): Promise<void> {
    const serverNames = Object.keys(this.config.mcpServers);
    console.log(`Iniciando todos os servidores MCP: ${serverNames.join(', ')}`);
    
    for (const serverName of serverNames) {
      try {
        await this.startServer(serverName);
        // Aguarda um pouco entre cada inicialização
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Erro ao iniciar servidor '${serverName}':`, error);
      }
    }
  }

  async stopAll(): Promise<void> {
    console.log('Parando todos os servidores MCP...');
    
    for (const [serverName, process] of this.processes) {
      try {
        await this.stopServer(serverName);
      } catch (error) {
        console.error(`Erro ao parar servidor '${serverName}':`, error);
      }
    }
  }

  async restartServer(serverName: string): Promise<void> {
    await this.stopServer(serverName);
    await new Promise(resolve => setTimeout(resolve, 2000));
    await this.startServer(serverName);
  }

  listServers(): void {
    console.log('\n=== Servidores MCP Disponíveis ===');
    Object.entries(this.config.mcpServers).forEach(([name, server]) => {
      const status = this.processes.has(name) ? '🟢 RODANDO' : '🔴 PARADO';
      console.log(`${name}: ${status} (porta ${server.server.port})`);
    });
    console.log('================================\n');
  }

  async status(): Promise<void> {
    this.listServers();
    
    // Verifica portas em uso
    console.log('\n=== Verificação de Portas ===');
    const ports = Object.values(this.config.mcpServers).map(s => s.server.port);
    for (const port of ports) {
      try {
        const net = await import('net');
        const server = net.createServer();
        await new Promise((resolve, reject) => {
          server.listen(port, () => {
            server.close(() => resolve(true));
          });
          server.on('error', () => reject(false));
        });
        console.log(`Porta ${port}: ✅ Disponível`);
      } catch {
        console.log(`Porta ${port}: ❌ Em uso`);
      }
    }
  }
}

// CLI Interface
async function main() {
  const manager = new MCPManager();
  const command = process.argv[2];
  const serverName = process.argv[3];

  try {
    switch (command) {
      case 'start':
        if (serverName) {
          await manager.startServer(serverName);
        } else {
          await manager.startAll();
        }
        break;
      
      case 'stop':
        if (serverName) {
          await manager.stopServer(serverName);
        } else {
          await manager.stopAll();
        }
        break;
      
      case 'restart':
        if (!serverName) {
          console.error('Nome do servidor é obrigatório para restart');
          process.exit(1);
        }
        await manager.restartServer(serverName);
        break;
      
      case 'status':
        await manager.status();
        break;
      
      case 'list':
        manager.listServers();
        break;
      
      default:
        console.log(`
Uso: mcp-manager <comando> [servidor]

Comandos:
  start [servidor]    - Inicia um servidor específico ou todos
  stop [servidor]     - Para um servidor específico ou todos
  restart <servidor>  - Reinicia um servidor específico
  status              - Mostra status de todos os servidores
  list                - Lista servidores disponíveis

Exemplos:
  mcp-manager start
  mcp-manager start git-manager
  mcp-manager stop ai-assistant
  mcp-manager restart monitor
  mcp-manager status
        `);
    }
  } catch (error) {
    console.error('Erro:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { MCPManager };
