#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

// Em ESM não existe __dirname, precisamos recriar
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔧 Configurando MCP globalmente...');

try {
  console.log('🔗 Criando link simbólico global...');

  // Diretório global de binários do npm
  const npmGlobalBin = execSync('npm root -g').toString().trim();
  const globalBinPath = path.join(npmGlobalBin, '..', 'bin');

  // Caminho do CLI
  const mcpCliPath = path.join(__dirname, '..', 'mcp-cli.ts');
  const linkPath = path.join(globalBinPath, 'mcp');

  try {
    // Remover link existente se houver
    if (fs.existsSync(linkPath)) {
      fs.unlinkSync(linkPath);
    }

    // Criar novo link
    fs.symlinkSync(mcpCliPath, linkPath, 'file');

    // Tornar executável (Unix-like)
    if (process.platform !== 'win32') {
      fs.chmodSync(linkPath, '755');
    }

    console.log('✅ MCP configurado com sucesso!');
    console.log('\n📝 Como usar:');
    console.log('  - Iniciar servidor: mcp start');
    console.log('  - Criar backup:     mcp backup');
    console.log('  - Ver status:       mcp status');
  } catch (error: unknown) {
    const err = error as Error;
    console.error('❌ Erro ao criar link simbólico:', err.message);
    console.log('\n⚠️  Para instalar manualmente, execute:');
    console.log('   npm link');
  }
} catch (error: unknown) {
  const err = error as Error;
  console.error('❌ Erro durante a instalação:', err.message);
  process.exit(1);
}
