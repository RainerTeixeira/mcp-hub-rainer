#!/usr/bin/env node

/**
 * Script de configuração inicial do Rainer's Global MCP Knowledge Hub
 * Este script ajuda a configurar o ambiente de desenvolvimento
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

// Em ESM não existe __dirname, precisamos recriar
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cores para o console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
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
 * Exibe uma mensagem de aviso
 */
const warning = (msg: string): void => {
  console.log(`\n${colors.yellow}⚠️  ${msg}${colors.reset}`);
};

/**
 * Exibe uma mensagem de erro e encerra o processo
 */
const error = (msg: string, exitCode = 1): never => {
  console.error(`\n${colors.red}❌ ${msg}${colors.reset}`);
  process.exit(exitCode);
};

/**
 * Exibe o banner do sistema
 */
const showBanner = (): void => {
  console.clear();
  console.log(colors.cyan);
  console.log('┌───────────────────────────────────────────────────────────────┐');
  console.log(
    '│' +
      colors.bright +
      "           RAINER'S GLOBAL MCP KNOWLEDGE HUB" +
      colors.reset +
      colors.cyan +
      '           │'
  );
  console.log(
    '│' +
      colors.dim +
      '            Sistema de Gerenciamento de Conhecimento' +
      colors.reset +
      colors.cyan +
      '         │'
  );
  console.log('└───────────────────────────────────────────────────────────────┘' + colors.reset);
  console.log('');
};

/**
 * Verifica se o arquivo .env existe e cria um modelo se necessário
 */
const checkEnvFile = async (): Promise<void> => {
  const envPath = path.join(__dirname, '..', '.env');
  const envExamplePath = path.join(__dirname, '..', '.env.example');

  if (!fs.existsSync(envPath)) {
    info('Arquivo .env não encontrado. Criando um novo...');

    if (fs.existsSync(envExamplePath)) {
      fs.copyFileSync(envExamplePath, envPath);
      success('Arquivo .env criado com sucesso a partir de .env.example');
    } else {
      warning('Arquivo .env.example não encontrado. Criando .env vazio...');
      fs.writeFileSync(envPath, '# Configurações do Ambiente\nNODE_ENV=development\nPORT=2000\n');
      success('Arquivo .env criado com configurações padrão');
    }
  } else {
    success('Arquivo .env já existe');
  }
};

/**
 * Instala as dependências do projeto
 */
const installDependencies = async (): Promise<void> => {
  info('Instalando dependências...');

  try {
    execSync('npm install', { stdio: 'inherit' });
    success('Dependências instaladas com sucesso!');
  } catch (err) {
    error('Falha ao instalar dependências: ' + (err as Error).message);
  }
};

/**
 * Configuração inicial do projeto
 */
const setup = async (): Promise<void> => {
  try {
    // Mostrar banner
    showBanner();

    info('Iniciando configuração do ambiente de desenvolvimento...');

    // Verificar Node.js
    const nodeVersion = process.versions.node;
    info(`Versão do Node.js: ${nodeVersion}`);

    if (parseInt(nodeVersion.split('.')[0]) < 18) {
      warning('Recomenda-se o uso do Node.js 18 ou superior');
    }

    // Verificar e configurar .env
    await checkEnvFile();

    // Instalar dependências
    const shouldInstall = await question('Deseja instalar as dependências? (s/n): ');
    if (shouldInstall.toLowerCase() === 's') {
      await installDependencies();
    }

    success('Configuração concluída com sucesso! 🎉');

    info('Próximos passos:');
    console.log(`  1. Edite o arquivo ${colors.cyan}.env${colors.reset} com suas configurações`);
    console.log(
      `  2. Execute ${colors.cyan}npm run dev${colors.reset} para iniciar o servidor de desenvolvimento`
    );
    console.log(`  3. Acesse ${colors.cyan}http://localhost:2000${colors.reset} no navegador\n`);
  } catch (err) {
    error('Erro durante a configuração: ' + (err as Error).message);
  } finally {
    rl.close();
  }
};

// Executar configuração
setup();
