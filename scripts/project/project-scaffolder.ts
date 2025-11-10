#!/usr/bin/env node

/**
 * Script para criar novos projetos no MCP Knowledge Hub
 * Baseado nos templates disponíveis e integração global
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

// Configuração de tipos
interface TemplateConfig {
  name: string;
  description: string;
  technologies: string[];
}

interface ProjectInfo {
  name: string;
  path: string;
  type: string;
  createdAt: string;
  updatedAt?: string;
}

interface GlobalConfig {
  projects?: (string | ProjectInfo)[];
  templates?: Record<string, TemplateConfig>;
  settings?: {
    defaultAuthor?: string;
    defaultLicense?: string;
  };
}

interface ProjectConfig {
  name: string;
  type: string;
  description: string;
  version: string;
  author: string;
  license: string;
  createdAt: string;
  updatedAt: string;
  template: string;
  path: string;
  configFile: string;
}

// Configuração do hub global
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GLOBAL_CONFIG_PATH = path.join(__dirname, '..', 'config.json');
const PROJECTS_PATH = path.join(__dirname, '..', 'projects');
const TEMPLATES_PATH = path.join(__dirname, '..', 'templates');

// Templates disponíveis
const AVAILABLE_TEMPLATES: Record<string, TemplateConfig> = {
  'backend-nestjs': {
    name: 'backend-nestjs',
    description: 'Template para projetos backend com NestJS, TypeScript e arquitetura moderna',
    technologies: ['NestJS 11', 'TypeScript 5.x', 'Fastify 4', 'Prisma ORM', 'Jest Testing'],
  },
  'frontend-nextjs': {
    name: 'frontend-nextjs',
    description: 'Template para projetos frontend com Next.js, React e TypeScript enterprise-grade',
    technologies: ['Next.js 15', 'React 19', 'TypeScript 5.x', 'Tailwind CSS 4.x', 'PWA'],
  },
};

// Cores para o console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};

// Interface para leitura de entrada do usuário
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * Faz uma pergunta ao usuário e retorna a resposta
 */
const question = (query: string): Promise<string> => {
  return new Promise((resolve) => rl.question(query, resolve));
};

/**
 * Exibe uma mensagem de sucesso
 */
const success = (msg: string): void => {
  console.log(`\n${colors.green}✅ ${msg}${colors.reset}\n`);
};

/**
 * Exibe uma mensagem informativa
 */
const info = (msg: string): void => {
  console.log(`\n${colors.cyan}ℹ️  ${msg}${colors.reset}`);
};

/**
 * Exibe uma mensagem de erro e encerra o processo
 */
const error = (msg: string, exitCode = 1): never => {
  console.error(`\n${colors.red}❌ ${msg}${colors.reset}`);
  process.exit(exitCode);
};

/**
 * Lê a configuração global
 */
function readGlobalConfig(): GlobalConfig {
  try {
    const configContent = fs.readFileSync(GLOBAL_CONFIG_PATH, 'utf8');
    return JSON.parse(configContent) as GlobalConfig;
  } catch (err) {
    const error = err as Error;
    console.error(`❌ Erro ao ler configuração global: ${error.message}`);
    // Retorna um objeto vazio como fallback
    return {
      projects: [],
      templates: {},
      settings: {}
    };
  }
}

/**
 * Cria a estrutura do projeto
 */
async function createProjectStructure(projectName: string, template: string, globalConfig: GlobalConfig): Promise<ProjectConfig> {
  const projectPath = path.join(PROJECTS_PATH, projectName);
  const projectConfigPath = path.join(projectPath, 'config.json');
  const now = new Date().toISOString();

  // Criar diretório do projeto
  if (!fs.existsSync(projectPath)) {
    fs.mkdirSync(projectPath, { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'memories'), { recursive: true });
  } else {
    const overwrite = await question(`O projeto "${projectName}" já existe. Deseja sobrescrever? (s/n): `);
    if (overwrite.toLowerCase() !== 's') {
      error('Operação cancelada pelo usuário.');
    }
  }

  // Criar configuração do projeto
  const projectConfig: ProjectConfig = {
    name: projectName,
    type: template,
    description: `Projeto ${projectName} criado a partir do template ${template}`,
    version: '0.1.0',
    author: globalConfig.settings?.defaultAuthor || 'Rainer Global MCP',
    license: globalConfig.settings?.defaultLicense || 'MIT',
    createdAt: now,
    updatedAt: now,
    template: template,
    path: projectPath,
    configFile: projectConfigPath,
  };

  // Salvar configuração do projeto
  fs.writeFileSync(
    projectConfigPath,
    JSON.stringify(projectConfig, null, 2)
  );

  // Criar README básico
  const readmePath = path.join(projectPath, 'README.md');
  const readmeContent = `# ${projectName}

> ${projectConfig.description}

## Tecnologias

${AVAILABLE_TEMPLATES[template]?.technologies.map(tech => `- ${tech}`).join('\n')}

## Como executar

Adicione as instruções de execução aqui.
`;
  
  fs.writeFileSync(readmePath, readmeContent);

  success(`Projeto "${projectName}" criado com sucesso em: ${projectPath}`);
  
  return projectConfig;
}

/**
 * Atualiza o índice global de projetos
 */
function updateGlobalIndex(projectConfig: ProjectConfig): void {
  const globalConfig = readGlobalConfig();
  
  if (!globalConfig.projects) {
    globalConfig.projects = [];
  }

  // Verifica se o projeto já existe no índice
  const projectIndex = globalConfig.projects.findIndex(p => 
    typeof p === 'object' ? p.name === projectConfig.name : p === projectConfig.name
  );

  if (projectIndex === -1) {
    // Adiciona novo projeto
    globalConfig.projects.push({
      name: projectConfig.name,
      path: path.relative(process.cwd(), projectConfig.path),
      type: projectConfig.type,
      createdAt: projectConfig.createdAt,
    });
  } else {
    // Atualiza projeto existente
    if (typeof globalConfig.projects[projectIndex] === 'string') {
      globalConfig.projects[projectIndex] = {
        name: projectConfig.name,
        path: path.relative(process.cwd(), projectConfig.path),
        type: projectConfig.type,
        createdAt: projectConfig.createdAt,
      };
    } else {
      const project = globalConfig.projects[projectIndex] as ProjectInfo;
      project.updatedAt = new Date().toISOString();
      project.type = projectConfig.type;
    }
  }

  // Salvar configuração global atualizada
  fs.writeFileSync(GLOBAL_CONFIG_PATH, JSON.stringify(globalConfig, null, 2));
  
  success('Índice global de projetos atualizado com sucesso!');
}

/**
 * Função principal
 */
async function main(): Promise<void> {
  try {
    console.clear();
    console.log(`\n${colors.cyan}┌───────────────────────────────────────────────────────────────┐`);
    console.log(`│${colors.blue}        CRIADOR DE NOVOS PROJETOS - MCP KNOWLEDGE HUB${colors.reset}${colors.cyan}│`);
    console.log('└───────────────────────────────────────────────────────────────┘\n');

    // Ler configuração global
    const globalConfig = readGlobalConfig();
    
    // Solicitar nome do projeto
    const projectName = await question('\n📝 Nome do projeto: ');
    
    if (!projectName) {
      error('O nome do projeto é obrigatório.');
    }

    // Listar templates disponíveis
    console.log('\n📋 Templates disponíveis:');
    Object.entries(AVAILABLE_TEMPLATES).forEach(([key, template]) => {
      console.log(`\n  ${colors.blue}${key}${colors.reset}`);
      console.log(`  ${template.description}`);
      console.log(`  ${colors.yellow}Tecnologias: ${template.technologies.join(', ')}${colors.reset}`);
    });

    // Solicitar template
    const template = await question('\n🚀 Selecione o template (digite o nome): ');
    
    if (!AVAILABLE_TEMPLATES[template]) {
      error(`Template "${template}" não encontrado.`);
    }

    // Criar estrutura do projeto
    const projectConfig = await createProjectStructure(projectName, template, globalConfig);
    
    // Atualizar índice global
    updateGlobalIndex(projectConfig);

    console.log(`\n${colors.green}✨ Projeto criado com sucesso! ✨${colors.reset}\n`);
    console.log('Próximos passos:');
    console.log(`  - Acesse o diretório: ${colors.cyan}cd ${path.relative(process.cwd(), projectConfig.path)}${colors.reset}`);
    console.log(`  - Instale as dependências: ${colors.cyan}npm install${colors.reset}`);
    console.log(`  - Inicie o servidor: ${colors.cyan}npm run dev${colors.reset}\n`);

  } catch (error) {
    console.error('\n❌ Erro inesperado:', (error as Error).message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Executar o script se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { createProjectStructure, updateGlobalIndex, main };
