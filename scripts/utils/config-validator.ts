#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { glob } from 'glob';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '../');

// Tipos para os padrões de valores hardcoded
interface Pattern {
  pattern: RegExp;
  type: 'port' | 'url' | 'credential' | 'path' | 'database' | 'email' | 'other';
  description?: string;
}

// Padrões comuns de valores hardcoded que devem ser variáveis de ambiente
const HARDCODED_PATTERNS: Pattern[] = [
  // Portas
  { 
    pattern: /port\s*[:=]\s*['"]?\d{4,5}['"]?/gi, 
    type: 'port',
    description: 'Porta hardcoded - deve ser uma variável de ambiente'
  },

  // URLs
  { 
    pattern: /(http|https):\/\/localhost(:\d+)?/gi, 
    type: 'url',
    description: 'URL localhost hardcoded - deve ser uma variável de ambiente'
  },
  { 
    pattern: /(http|https):\/\/127\.0\.0\.1(:\d+)?/gi, 
    type: 'url',
    description: 'URL localhost hardcoded - deve ser uma variável de ambiente'
  },

  // Credenciais
  {
    pattern: /(password|pwd|secret|token|key|api[_-]?key|auth)[=:]['"]\w+['"]/gi,
    type: 'credential',
    description: 'Credencial hardcoded - NUNCA deve estar no código-fonte!'
  },

  // Caminhos de arquivo
  { 
    pattern: /[\/\\](?:uploads|logs|data|temp|tmp)[\/\\]/gi, 
    type: 'path',
    description: 'Caminho de diretório hardcoded - deve ser uma variável de ambiente'
  },

  // Configurações de banco de dados
  { 
    pattern: /(host|database|user|password|port)\s*[:=]\s*['"].+?['"]/gi, 
    type: 'database',
    description: 'Configuração de banco de dados hardcoded - deve ser uma variável de ambiente'
  },

  // Configurações de e-mail
  {
    pattern: /(smtp|email|mail)[.:]*(host|port|user|pass|from)\s*[:=]\s*['"].+?['"]/gi,
    type: 'email',
    description: 'Configuração de e-mail hardcoded - deve ser uma variável de ambiente'
  },
];

// Ignorar diretórios
const IGNORE_DIRS: string[] = [
  '**/node_modules/**',
  '**/.git/**',
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
  '**/logs/**',
  '**/uploads/**',
  '**/backups/**',
  '**/public/**',
];

// Extensões de arquivo para verificar
const FILE_EXTENSIONS: string[] = ['.js', '.ts', '.jsx', '.tsx', '.json', '.env', '.yaml', '.yml'];

// Resultados da verificação
interface CheckResult {
  file: string;
  line: number;
  match: string;
  pattern: Pattern;
  context: string;
}

/**
 * Encontrar todos os arquivos relevantes
 */
async function findFiles(): Promise<string[]> {
  const patterns = FILE_EXTENSIONS.map(ext => `**/*${ext}`);
  const ignore = [...IGNORE_DIRS];
  
  const files = await glob(patterns, { 
    cwd: rootDir, 
    ignore,
    absolute: true,
    nodir: true 
  });
  
  return files;
}

/**
 * Verificar um arquivo em busca de valores hardcoded
 */
async function checkFile(filePath: string): Promise<CheckResult[]> {
  const content = await fs.promises.readFile(filePath, 'utf-8');
  const lines = content.split('\n');
  const results: CheckResult[] = [];
  const relativePath = path.relative(rootDir, filePath);

  lines.forEach((line, index) => {
    HARDCODED_PATTERNS.forEach(pattern => {
      const matches = [...line.matchAll(pattern.pattern)];
      
      matches.forEach(match => {
        if (match[0]) {
          // Obter contexto (linha anterior, atual e próxima)
          const context = [
            index > 0 ? `${index}: ${lines[index - 1]?.trim() || ''}` : '',
            `${index + 1}: ${line.trim()}`,
            index < lines.length - 1 ? `${index + 2}: ${lines[index + 1]?.trim() || ''}` : ''
          ].filter(Boolean).join('\n');

          results.push({
            file: relativePath,
            line: index + 1,
            match: match[0],
            pattern,
            context
          });
        }
      });
    });
  });

  return results;
}

/**
 * Gerar relatório
 */
function generateReport(results: CheckResult[]): void {
  if (results.length === 0) {
    console.log('✅ Nenhum valor hardcoded suspeito encontrado!');
    return;
  }

  // Agrupar por tipo
  const byType: Record<string, CheckResult[]> = {};
  results.forEach(result => {
    if (!byType[result.pattern.type]) {
      byType[result.pattern.type] = [];
    }
    byType[result.pattern.type].push(result);
  });

  // Ordenar por tipo e arquivo
  const sortedTypes = Object.entries(byType).sort(([a], [b]) => a.localeCompare(b));
  
  console.log('\n🚨 Valores Hardcoded Encontrados\n');
  
  let totalIssues = 0;
  
  sortedTypes.forEach(([type, items]) => {
    console.log(`📌 ${type.toUpperCase()} (${items.length} ocorrências)`);
    console.log('─'.repeat(80));
    
    // Agrupar por arquivo
    const byFile: Record<string, CheckResult[]> = {};
    items.forEach(item => {
      if (!byFile[item.file]) {
        byFile[item.file] = [];
      }
      byFile[item.file].push(item);
    });
    
    Object.entries(byFile).forEach(([file, fileItems]) => {
      console.log(`\n📄 ${file}:`);
      
      fileItems.forEach(item => {
        console.log(`  🔍 Linha ${item.line}: ${item.match}`);
        console.log(`  ℹ️  ${item.pattern.description || 'Possível valor hardcoded'}`);
        console.log('  ' + '-'.repeat(60));
        totalIssues++;
      });
    });
    
    console.log('\n');
  });
  
  console.log(`🚨 Total de problemas encontrados: ${totalIssues}`);
  console.log('\n💡 Dica: Considere mover esses valores para variáveis de ambiente ou arquivos de configuração.\n');
}

/**
 * Função principal
 */
async function main(): Promise<void> {
  try {
    console.log('🔍 Procurando por valores hardcoded...\n');
    
    const files = await findFiles();
    console.log(`📂 ${files.length} arquivos encontrados para verificação`);
    
    const results: CheckResult[] = [];
    
    for (const file of files) {
      try {
        const fileResults = await checkFile(file);
        results.push(...fileResults);
      } catch (error) {
        console.error(`❌ Erro ao verificar o arquivo ${file}:`, (error as Error).message);
      }
    }
    
    generateReport(results);
    
    if (results.length > 0) {
      process.exit(1); // Falha no processo se encontrar problemas
    }
    
  } catch (error) {
    console.error('❌ Erro durante a verificação:', error);
    process.exit(1);
  }
}

// Executar a verificação
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { findFiles, checkFile, generateReport, main };
