#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { program } from 'commander';

// Em ESM não existe __dirname, recriamos:
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configurações
const MCP_HOME = path.resolve(__dirname, '..'); // Diretório raiz do MCP
const PROJECTS_DIR = path.join(MCP_HOME, 'projects'); // Pasta projects dentro do MCP

interface ProjectConfig {
  name: string;
  path: string;
  createdAt: string;
  lastModified: string;
  settings: {
    autoBackup: boolean;
    maxMemoryItems: number;
  };
}

// Criar diretórios necessários
function ensureDirectories(): void {
  [MCP_HOME, PROJECTS_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`📁 Diretório criado: ${dir}`);
    }
  });
}

// Comandos CLI
program
  .name('mcp')
  .description('Gerenciador Global do MCP - Memory Context Protocol')
  .version('1.0.0');

// Comando: mcp init
program
  .command('init <project>')
  .description('Inicializa um novo projeto no MCP')
  .action((project: string) => {
    ensureDirectories();
    const projectPath = path.join(PROJECTS_DIR, project);

    if (fs.existsSync(projectPath)) {
      console.log(`⚠️  O projeto "${project}" já existe.`);
      return;
    }

    fs.mkdirSync(projectPath);

    // Criar configuração inicial
    const config: ProjectConfig = {
      name: project,
      path: projectPath,
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      settings: {
        autoBackup: true,
        maxMemoryItems: 1000,
      },
    };

    fs.writeFileSync(path.join(projectPath, 'config.json'), JSON.stringify(config, null, 2));

    console.log(`✅ Projeto "${project}" criado com sucesso!`);
    console.log(`📂 Local: ${projectPath}`);
  });

// Comando: mcp list
program
  .command('list')
  .description('Lista todos os projetos')
  .action(() => {
    ensureDirectories();

    if (!fs.existsSync(PROJECTS_DIR)) {
      console.log('Nenhum projeto encontrado.');
      return;
    }

    const projects = fs
      .readdirSync(PROJECTS_DIR, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => {
        const configPath = path.join(PROJECTS_DIR, dirent.name, 'config.json');
        let config: Partial<ProjectConfig> = {};

        if (fs.existsSync(configPath)) {
          try {
            config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
          } catch (e) {
            console.error(
              `Erro ao ler configuração do projeto ${dirent.name}:`,
              (e as Error).message
            );
          }
        }

        return {
          name: dirent.name,
          path: path.join(PROJECTS_DIR, dirent.name),
          ...config,
        } as ProjectConfig;
      });

    console.log('\n📋 Projetos MCP:');
    console.table(
      projects.map((p) => ({
        Nome: p.name,
        'Criado em': new Date(p.createdAt).toLocaleDateString(),
        'Itens de memória': p.settings?.maxMemoryItems || 'Não especificado',
        'Backup automático': p.settings?.autoBackup ? '✅' : '❌',
      }))
    );
  });

// Comando: mcp start
program
  .command('start')
  .description('Inicia o servidor MCP')
  .action(() => {
    console.log('🚀 Iniciando servidor MCP...');
    try {
      execSync('node --loader ts-node/esm server.ts', {
        stdio: 'inherit',
        cwd: path.join(__dirname, '..'),
      });
    } catch (error) {
      console.error('❌ Erro ao iniciar o servidor:', (error as Error).message);
      process.exit(1);
    }
  });

// Tratamento de erros
program.parseAsync(process.argv).catch(console.error);

// Se nenhum comando for fornecido, mostrar ajuda
if (process.argv.length <= 2) {
  program.outputHelp();
}
