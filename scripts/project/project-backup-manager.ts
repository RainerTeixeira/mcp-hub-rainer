import fs from 'fs-extra';
import path from 'path';
import { execSync } from 'child_process';
import moment from 'moment-timezone';
import { fileURLToPath } from 'url';

// Configurações de tipo
interface BackupConfig {
  armazenamento: {
    caminhos: {
      backups: string;
      memorias: string;
    };
    backup: {
      maxBackups: number;
    };
  };
}

// Em ESM não existe __dirname, precisamos recriar
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carregar configurações
const configPath = path.join(__dirname, '..', 'config.json');
const config: BackupConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

// Constantes
const BACKUP_DIR = path.join(__dirname, '..', config.armazenamento.caminhos.backups);
const MEMORIES_DIR = path.join(__dirname, '..', config.armazenamento.caminhos.memorias);
const MAX_BACKUPS = config.armazenamento.backup.maxBackups || 30;
const BACKUP_PREFIX = 'mcp-backup';

/**
 * Gera um nome de arquivo de backup com timestamp
 */
const getBackupFilename = (): string => {
  const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss');
  return `${BACKUP_PREFIX}_${timestamp}.zip`;
};

/**
 * Cria um novo backup das memórias
 */
const createBackup = async (): Promise<string> => {
  try {
    console.log('🔄 Iniciando backup das memórias...');

    // Garantir que o diretório de backups existe
    await fs.ensureDir(BACKUP_DIR);

    // Nome do arquivo de backup
    const backupFile = path.join(BACKUP_DIR, getBackupFilename());

    // Comando para criar o arquivo zip
    const cmd = `powershell Compress-Archive -Path "${MEMORIES_DIR}\\*" -DestinationPath "${backupFile}" -Force`;

    // Executar o comando
    execSync(cmd, { stdio: 'inherit' });

    console.log(`✅ Backup criado com sucesso: ${backupFile}`);

    // Rotacionar backups antigos
    await rotateBackups();

    return backupFile;
  } catch (error) {
    console.error('❌ Erro ao criar backup:', error);
    throw error;
  }
};

/**
 * Remove backups antigos, mantendo apenas os mais recentes
 */
const rotateBackups = async (): Promise<void> => {
  try {
    const files = await fs.readdir(BACKUP_DIR);
    const backupFiles = files
      .filter((file) => file.startsWith(BACKUP_PREFIX) && file.endsWith('.zip'))
      .map((file) => ({
        name: file,
        time: fs.statSync(path.join(BACKUP_DIR, file)).mtime.getTime(),
      }))
      .sort((a, b) => b.time - a.time);

    // Manter apenas os MAX_BACKUPS mais recentes
    const filesToDelete = backupFiles.slice(MAX_BACKUPS);

    if (filesToDelete.length > 0) {
      console.log(`♻️  Removendo ${filesToDelete.length} backups antigos...`);

      for (const file of filesToDelete) {
        const filePath = path.join(BACKUP_DIR, file.name);
        await fs.remove(filePath);
        console.log(`   Removido: ${file.name}`);
      }
    }
  } catch (error) {
    console.error('⚠️  Erro ao rotacionar backups:', error);
    // Não interromper o fluxo principal em caso de erro na rotação
  }
};

/**
 * Função principal para executar o backup
 */
const runBackup = async (): Promise<void> => {
  try {
    console.log('🚀 Iniciando processo de backup...');

    if (!fs.existsSync(MEMORIES_DIR)) {
      console.error(`❌ Diretório de memórias não encontrado: ${MEMORIES_DIR}`);
      process.exit(1);
    }

    await createBackup();
    console.log('✨ Backup concluído com sucesso!');
  } catch (error) {
    console.error('❌ Falha ao executar backup:', error);
    process.exit(1);
  }
};

// Executar se chamado diretamente
if (import.meta.url === `file://${process.argv[1]}`) {
  runBackup();
}

export { runBackup };
