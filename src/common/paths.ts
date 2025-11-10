import fs from 'fs';
import path from 'path';

/**
 * Obtém o diretório raiz do MCP seguindo a seguinte precedência:
 * 1) Variável de ambiente `MCP_ROOT` (recomendado usar caminho absoluto)
 * 2) Sobe diretórios a partir do `process.cwd()` procurando um marcador de repositório
 *    (diretório `.git` ou `package.json` cujo `name` contenha "mcp")
 * 3) Como fallback, retorna `process.cwd()`
 *
 * @returns Caminho absoluto para a raiz do MCP
 * @example
 * const root = getMcpRoot();
 * console.log(root); // "C:\\Desenvolvimento\\mcp-hub-rainer"
 */
export function getMcpRoot(): string {
  const envRoot = process.env.MCP_ROOT;
  if (envRoot && fs.existsSync(envRoot)) {
    return path.resolve(envRoot);
  }

  // Attempt to find repo root by walking up looking for markers
  let currentDir = process.cwd();
  const maxLevels = 10;
  for (let i = 0; i < maxLevels; i += 1) {
    const pkgJsonPath = path.join(currentDir, 'package.json');
    const gitDirPath = path.join(currentDir, '.git');

    if (fs.existsSync(gitDirPath)) {
      return currentDir;
    }

    if (fs.existsSync(pkgJsonPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8')) as { name?: string };
        if (pkg && typeof pkg.name === 'string' && pkg.name.toLowerCase().includes('mcp')) {
          return currentDir;
        }
      } catch {
        // ignore parse errors and continue walking up
      }
    }

    const parent = path.dirname(currentDir);
    if (parent === currentDir) {
      break;
    }
    currentDir = parent;
  }

  return process.cwd();
}

/**
 * Junta segmentos de caminho relativos à raiz do MCP.
 *
 * @param segments Segmentos do caminho (por exemplo, 'configs', 'mcp-config.json')
 * @returns Caminho absoluto resultante a partir da raiz do MCP
 * @example
 * const configPath = mcpPath('configs', 'mcp-config.json');
 */
export function mcpPath(...segments: string[]): string {
  return path.join(getMcpRoot(), ...segments);
}

/**
 * Conjunto de atalhos para diretórios conhecidos a partir da raiz do MCP.
 * Use estas funções para evitar caminhos hardcoded e manter consistência.
 *
 * @example
 * const uploadsDir = MCP_DIRECTORIES.uploads();
 */
export const MCP_DIRECTORIES = {
  configs: () => mcpPath('configs'),
  projects: () => mcpPath('projects'),
  templates: () => mcpPath('templates'),
  public: () => mcpPath('public'),
  storage: () => mcpPath('storage'),
  uploads: () => mcpPath('storage', 'uploads'),
  temp: () => mcpPath('storage', 'temp'),
  workflows: () => mcpPath('workflows'),
  memory: () => mcpPath('memory'),
  knowledge: () => mcpPath('knowledge'),
};
