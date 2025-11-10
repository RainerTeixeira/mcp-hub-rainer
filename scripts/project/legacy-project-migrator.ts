import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

// Interface para a configuração do projeto
interface ProjectConfig {
  name: string;
  type: 'backend' | 'frontend';
  path: string;
  createdAt: string;
  lastModified: string;
  settings: {
    autoBackup: boolean;
    maxMemoryItems: number;
  };
  endpoints: {
    development: string;
    production: string;
  };
}

// Interface para a memória do projeto
interface ProjectMemory {
  id: string;
  type: string;
  content: string;
  createdAt: string;
  tags: string[];
}

// Projetos existentes
const EXISTING_PROJECTS: string[] = [
  'C:\\Desenvolvimento\\rainer-portfolio-backend',
  'C:\\Desenvolvimento\\rainer-portfolio-frontend',
];

// Configurações do MCP
const MCP_HOME: string = path.resolve(__dirname, '..');
const PROJECTS_DIR: string = path.join(MCP_HOME, 'projects');

// Criar diretório de projetos se não existir
if (!fs.existsSync(PROJECTS_DIR)) {
  fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  console.log(`📂 Diretório de projetos criado: ${PROJECTS_DIR}`);
}

/**
 * Configura um projeto existente no MCP
 * @param projectPath Caminho completo para o projeto
 */
function setupProject(projectPath: string): void {
  const projectName: string = path.basename(projectPath);
  const projectConfigPath: string = path.join(PROJECTS_DIR, projectName, 'config.json');

  // Criar diretório do projeto
  const projectDir: string = path.join(PROJECTS_DIR, projectName);
  if (!fs.existsSync(projectDir)) {
    fs.mkdirSync(projectDir, { recursive: true });
    console.log(`\n🔄 Configurando projeto: ${projectName}`);
  } else {
    console.log(`\nℹ️  Projeto já existe: ${projectName}`);
    return;
  }

  // Determinar o tipo de projeto com base no nome
  const projectType: 'backend' | 'frontend' = 
    projectName.toLowerCase().includes('backend') ? 'backend' : 'frontend';
  
  // Criar configuração básica
  const config: ProjectConfig = {
    name: projectName,
    type: projectType,
    path: projectPath,
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString(),
    settings: {
      autoBackup: true,
      maxMemoryItems: 1000,
    },
    endpoints: {
      development: `http://localhost:${projectType === 'backend' ? '2001' : '2000'}`,
      production: '',
    },
  };

  // Criar diretório de memórias
  const memoriesDir: string = path.join(projectDir, 'memories');
  fs.mkdirSync(memoriesDir, { recursive: true });

  // Criar memória inicial
  const initialMemory: ProjectMemory = {
    id: 'initial-config',
    type: 'system',
    content: `Projeto ${projectName} configurado no MCP em ${new Date().toISOString()}`,
    createdAt: new Date().toISOString(),
    tags: ['setup', 'initial'],
  };

  // Salvar memória inicial
  fs.writeFileSync(
    path.join(memoriesDir, 'initial-memory.json'),
    JSON.stringify(initialMemory, null, 2)
  );

  // Salvar configuração
  fs.writeFileSync(projectConfigPath, JSON.stringify(config, null, 2));

  console.log(`✅ Projeto configurado: ${projectName}`);
  console.log(`   - Tipo: ${config.type}`);
  console.log(`   - Caminho: ${projectPath}`);
  console.log(`   - Memórias: ${memoriesDir}`);
}

// Iniciar configuração dos projetos
console.log('🚀 Iniciando configuração dos projetos no MCP...');

// Configurar cada projeto
EXISTING_PROJECTS.forEach((projectPath: string) => {
  try {
    if (fs.existsSync(projectPath)) {
      setupProject(projectPath);
    } else {
      console.warn(`⚠️  Projeto não encontrado: ${projectPath}`);
    }
  } catch (error) {
    console.error(`❌ Erro ao configurar o projeto ${projectPath}:`, error);
  }
});

console.log('\n🎉 Configuração concluída!');
console.log('Para iniciar o MCP, execute:');
console.log('  cd C:\\Desenvolvimento\\MCPs');
console.log('  npm start');
