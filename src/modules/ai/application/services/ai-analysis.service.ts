/**
 * @fileoverview Serviço de análise de código com IA
 * @description Este arquivo define o serviço responsável pela análise de código
 * usando inteligência artificial, incluindo métricas e sugestões de melhoria.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable, Logger, Optional, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../../common/prisma/prisma.service';
import { getStackContext, getStackContextDescription } from '../utils/stack-context.util';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Tipo para resultado de análise externa de IA
 * @typedef {Object} ExternalAnalysisResult
 * @property {Object} metrics - Métricas do código analisado
 * @property {number} metrics.lines - Número de linhas de código
 * @property {string} metrics.complexity - Complexidade do código
 * @property {Object} suggestions - Sugestões de melhoria
 * @property {string[]} suggestions.improvements - Lista de melhorias sugeridas
 */
type ExternalAnalysisResult = {
  metrics: { lines: number; complexity: string };
  suggestions: { improvements: string[] };
};

/**
 * Serviço responsável pela análise de código com IA do Cursor
 * @class AiAnalysisService
 * @description Gerencia análise de código usando IA integrada do Cursor IDE,
 * incluindo geração de métricas, sugestões de melhoria e armazenamento de resultados.
 * @example
 * // Injetar o serviço
 * constructor(private aiAnalysisService: AiAnalysisService) {}
 *
 * // Usar para analisar código
 * const analysis = await this.aiAnalysisService.analyzeCode(code, 'typescript', userId);
 */
@Injectable()
export class AiAnalysisService {
  /**
   * Logger para registrar eventos do serviço
   * @private
   * @readonly
   */
  private readonly logger = new Logger(AiAnalysisService.name);

  /**
   * Construtor do AiAnalysisService
   * @constructor
   * @param {PrismaService} prisma - Serviço Prisma para acesso ao banco de dados
   * @param {ConfigService} config - Serviço de configuração (opcional)
   */
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly config?: ConfigService,
  ) {}

  /**
   * Gera prompt estruturado para análise usando IA do Cursor
   * @private
   * @method generateCursorPrompt
   * @description Gera um prompt estruturado que o Cursor IDE pode processar usando sua IA integrada
   * @param {string} prompt - Prompt base para análise
   * @returns {string} Prompt formatado para o Cursor
   */
  private generateCursorPrompt(prompt: string): string {
    return `[CURSOR_AI_PROMPT]
${prompt}

Por favor, analise usando a IA integrada do Cursor IDE e forneça uma resposta estruturada.`;
  }

  /**
   * Gera análise local inteligente usando IA do Cursor IDE
   * @private
   * @method generateLocalAnalysis
   * @description Gera análise básica usando heurísticas e padrões conhecidos
   * @param {string} code - Código a ser analisado
   * @param {string} language - Linguagem de programação
   * @param {string} filePath - Caminho do arquivo
   * @param {string} focus - Foco da análise
   * @param {string} stackDescription - Descrição da stack
   * @returns {string} Análise gerada localmente
   */
  private generateLocalAnalysis(
    code: string,
    language: string,
    filePath?: string,
    focus: string = 'all',
    stackDescription?: string,
  ): string {
    const lines = code.split('\n').length;
    const suggestions: string[] = [];

    // Análise de segurança
    if (focus === 'security' || focus === 'all') {
      if (code.includes('eval(') || code.includes('Function(')) {
        suggestions.push('⚠️ SEGURANÇA: Evite usar eval() ou Function() - risco de code injection');
      }
      if (code.includes('password') && !code.includes('hash') && !code.includes('bcrypt')) {
        suggestions.push('⚠️ SEGURANÇA: Certifique-se de que senhas estão sendo hasheadas');
      }
      if (code.includes('process.env') && code.includes('SECRET') && !code.includes('??')) {
        suggestions.push('⚠️ SEGURANÇA: Adicione fallback para variáveis de ambiente críticas');
      }
    }

    // Análise de performance
    if (focus === 'performance' || focus === 'all') {
      if (code.includes('.map(') && code.includes('.filter(') && code.includes('.map(')) {
        suggestions.push(
          '⚡ PERFORMANCE: Considere combinar múltiplos .map()/.filter() em uma única iteração',
        );
      }
      if (code.includes('await') && code.match(/await\s+[^;]+await/g)) {
        suggestions.push(
          '⚡ PERFORMANCE: Considere usar Promise.all() para operações assíncronas paralelas',
        );
      }
      if (code.includes('SELECT *')) {
        suggestions.push('⚡ PERFORMANCE: Evite SELECT * - selecione apenas colunas necessárias');
      }
    }

    // Análise de arquitetura
    if (focus === 'architecture' || focus === 'all') {
      if (code.includes('class ') && code.length > 500) {
        suggestions.push('🏗️ ARQUITETURA: Considere dividir classes grandes em módulos menores');
      }
      if ((code.match(/function\s+\w+/g) || []).length > 10 && lines > 200) {
        suggestions.push(
          '🏗️ ARQUITETURA: Arquivo muito grande - considere separar em múltiplos arquivos',
        );
      }
    }

    // Análise de boas práticas
    if (focus === 'best-practices' || focus === 'all') {
      if (!code.includes('try') && (code.includes('await') || code.includes('fetch'))) {
        suggestions.push(
          '✅ BOAS PRÁTICAS: Adicione tratamento de erros (try/catch) para operações assíncronas',
        );
      }
      if (code.includes('any') && language === 'typescript') {
        suggestions.push('✅ BOAS PRÁTICAS: Evite usar "any" - use tipos específicos ou "unknown"');
      }
      if (!code.includes('//') && !code.includes('/*') && lines > 50) {
        suggestions.push(
          '✅ BOAS PRÁTICAS: Considere adicionar comentários para funções complexas',
        );
      }
    }

    // Análise específica da stack
    if (stackDescription) {
      if (code.includes('mongoose')) {
        suggestions.push('📦 STACK: Este projeto usa Prisma ORM com PostgreSQL - não use Mongoose');
      }
      if (
        code.includes('@prisma/client') &&
        code.includes('findUnique') &&
        !code.includes('where')
      ) {
        suggestions.push(
          '📦 STACK: Verifique se está usando corretamente o Prisma ORM com PostgreSQL',
        );
      }
    }

    // Se não houver sugestões específicas, adicionar análise genérica
    if (suggestions.length === 0) {
      suggestions.push('📝 Use a IA integrada do Cursor IDE para análise detalhada');
      suggestions.push(
        '💡 Pressione Ctrl+L no Cursor e peça: "Analise este código para problemas de segurança, performance e boas práticas"',
      );
    }

    return `Análise de Código ${language}${filePath ? ` - ${filePath}` : ''}

${stackDescription ? `Stack: ${stackDescription}\n` : ''}
Foco: ${focus}

Métricas:
- Linhas de código: ${lines}
- Complexidade: ${lines < 50 ? 'Baixa' : lines < 200 ? 'Média' : 'Alta'}

Sugestões:
${suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}

💡 DICA: Para análise mais detalhada, use a IA integrada do Cursor IDE (Ctrl+L) com o prompt:
"Analise este código ${language}${filePath ? ` do arquivo ${filePath}` : ''} focando em ${focus === 'all' ? 'segurança, performance, arquitetura e boas práticas' : focus}."`;
  }

  /**
   * Analisa código usando análise local/Cursor AI
   * @private
   * @async
   * @method callExternalAI
   * @description Gera análise usando heurísticas locais e instruções para IA do Cursor IDE
   * @param {string} code - Código a ser analisado
   * @param {string} language - Linguagem de programação do código
   * @param {string} filePath - Caminho do arquivo (opcional)
   * @param {string} focus - Foco da análise (opcional)
   * @returns {Promise<ExternalAnalysisResult>} Resultado da análise
   */
  private async callExternalAI(
    code: string,
    language: string,
    filePath?: string,
    focus: string = 'all',
  ): Promise<ExternalAnalysisResult> {
    if (!this.config) {
      throw new Error('ConfigService não está disponível');
    }
    const stackContext = getStackContext(this.config);
    const stackDescription = getStackContextDescription(stackContext);

    // Usar análise local/Cursor AI
    const analysisText = this.generateLocalAnalysis(
      code,
      language,
      filePath,
      focus,
      stackDescription,
    );

    const lines = code.split('\n').length;

    // Extrair sugestões do texto de análise
    const suggestions = analysisText
      .split('\n')
      .filter(
        (line: string) =>
          line.trim().length > 0 &&
          (line.includes('-') || line.includes('•') || line.match(/^\d+\./)),
      )
      .slice(0, 10)
      .map((line: string) => line.trim().replace(/^[-•\d.\s]+/, ''));

    return {
      metrics: {
        lines,
        complexity: lines < 50 ? 'low' : lines < 200 ? 'medium' : 'high',
      },
      suggestions: {
        improvements:
          suggestions.length > 0
            ? suggestions
            : ['Análise concluída. Use a IA do Cursor para análise detalhada.'],
      },
    };
  }

  /**
   * Analisa código usando IA do Cursor e armazena resultados
   * @async
   * @method analyzeCode
   * @description Analisa código fornecido usando análise local/Cursor AI,
   * gerando métricas e sugestões de melhoria, e armazenando os resultados no banco de dados.
   * @param {string} code - Código a ser analisado
   * @param {string} language - Linguagem de programação do código
   * @param {string} userId - ID do usuário que solicitou a análise (opcional)
   * @param {string} filePath - Caminho do arquivo (opcional)
   * @param {string} focus - Foco da análise: security, performance, architecture, best-practices, all
   * @returns {Promise<Object>} Resultado da análise com ID, métricas, sugestões e data de criação
   * @throws {BadRequestException} Quando userId não é fornecido
   * @example
   * const analysis = await this.aiAnalysisService.analyzeCode(
   *   'function hello() { console.log("Hello World"); }',
   *   'javascript',
   *   'user-id-123',
   *   'src/app.ts',
   *   'security'
   * );
   */
  async analyzeCode(
    code: string,
    language: string,
    userId?: string,
    filePath?: string,
    focus: string = 'all',
  ) {
    let result: ExternalAnalysisResult;
    // Normalizar código de entrada para evitar erros ao chamar split em undefined
    const normalizedCode = typeof code === 'string' ? code : String(code ?? '');
    const normalizedLanguage =
      typeof language === 'string' ? language : String(language ?? 'javascript');

    // Usar análise local/Cursor AI
    try {
      result = await this.callExternalAI(normalizedCode, normalizedLanguage, filePath, focus);
    } catch (err) {
      this.logger.warn(`Análise falhou: ${String(err)}`);
      result = {
        metrics: { lines: normalizedCode.split('\n').length, complexity: 'medium' },
        suggestions: {
          improvements: [
            'Use a IA do Cursor IDE para análise detalhada (Ctrl+L)',
            'Verifique se o código segue as boas práticas da stack',
          ],
        },
      };
    }

    if (!userId) {
      // Código exige usuário relacionado conforme schema Prisma; validar entrada
      throw new BadRequestException('UserId é obrigatório');
    }

    try {
      const analysis = await this.prisma.codeAnalysis.create({
        data: {
          content: normalizedCode,
          language: normalizedLanguage,
          type: 'code-review',
          userId: userId,
          metrics: {
            create: [
              {
                name: 'lines',
                value: result.metrics.lines,
                type: 'basic',
                description: 'Number of lines of code',
              },
              {
                name: 'complexity',
                value: 1,
                type: 'basic',
                description: result.metrics.complexity,
              },
            ],
          },
          suggestions: result.suggestions.improvements,
        },
      });

      // Carregar as métricas criadas
      const metrics = await this.prisma.metric.findMany({
        where: { codeAnalysisId: analysis.id },
        select: {
          id: true,
          name: true,
          value: true,
          description: true,
          type: true,
          createdAt: true,
        },
      });

      return {
        id: analysis.id,
        metrics,
        suggestions: analysis.suggestions,
        createdAt: analysis.createdAt,
      };
    } catch (e) {
      this.logger.error(`Persisting analysis failed, returning non-persisted result: ${String(e)}`);
      return {
        id: 'transient',
        metrics: [
          {
            id: 'lines',
            name: 'lines',
            value: result.metrics.lines,
            description: 'Number of lines of code',
            type: 'basic',
            createdAt: new Date(),
          },
          {
            id: 'complexity',
            name: 'complexity',
            value: 1,
            description: result.metrics.complexity,
            type: 'basic',
            createdAt: new Date(),
          },
        ],
        suggestions: result.suggestions.improvements,
        createdAt: new Date(),
      } as any;
    }
  }

  /**
   * Obtém métricas de análises recentes
   * @async
   * @method getMetrics
   * @description Busca as 10 métricas mais recentes de análises de código realizadas.
   * @returns {Promise<Object>} Objeto contendo array de métricas com detalhes
   * @example
   * const { metrics } = await this.aiAnalysisService.getMetrics();
   * console.log(`Encontradas ${metrics.length} métricas`);
   */
  async getMetrics(limit?: number) {
    const defaultLimitRaw = this.config?.get<number | string>('AI_METRICS_DEFAULT_LIMIT', 10);
    const defaultLimit =
      typeof defaultLimitRaw === 'string' ? parseInt(defaultLimitRaw, 10) : defaultLimitRaw;
    const metricsLimit = limit || defaultLimit;
    try {
      const metrics = await this.prisma.metric.findMany({
        take: metricsLimit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          value: true,
          description: true,
          type: true,
          createdAt: true,
        },
      });
      return { metrics };
    } catch (e) {
      this.logger.error(`Fetching metrics failed, returning empty list: ${String(e)}`);
      return { metrics: [] };
    }
  }

  /**
   * Refatora código usando IA
   * @async
   * @method refactorCode
   * @description Refatora código seguindo boas práticas e padrões da stack
   * @param {string} code - Código a ser refatorado
   * @param {string} goal - Objetivo da refatoração
   * @param {string} filePath - Caminho do arquivo (opcional)
   * @param {string} language - Linguagem de programação (opcional)
   * @returns {Promise<string>} Código refatorado
   * @example
   * const refactored = await this.aiAnalysisService.refactorCode(
   *   'function old() { return data.map(x => x.value); }',
   *   'melhorar performance e usar async/await'
   * );
   */
  async refactorCode(
    code: string,
    goal: string,
    filePath?: string,
    language?: string,
  ): Promise<string> {
    if (!this.config) {
      throw new Error('ConfigService não está disponível');
    }
    const stackContext = getStackContext(this.config);
    const stackDescription = getStackContextDescription(stackContext);

    // Inferir linguagem do filePath se não fornecido
    const inferredLanguage =
      language ||
      (filePath ? filePath.split('.').pop()?.toLowerCase() || 'typescript' : 'typescript');

    try {
      // Retornar instruções para usar IA do Cursor IDE
      this.logger.debug('Retornando instruções para usar IA do Cursor IDE');
      return `[REFATORAÇÃO VIA CURSOR IDE]

Para refatorar este código usando a IA integrada do Cursor:

1. Selecione o código abaixo
2. Pressione Ctrl+L (ou Cmd+L no Mac)
3. Digite: "${goal}"

Código original:
\`\`\`${inferredLanguage}
${code}
\`\`\`

O Cursor IDE irá refatorar o código usando sua IA integrada, que já está incluída na IDE e não requer API externa.

${stackDescription ? `\nContexto da Stack:\n${stackDescription}` : ''}`;
    } catch (err) {
      this.logger.error(`Refactoring failed: ${String(err)}`);

      // Retornar instruções para Cursor em caso de erro
      return `[REFATORAÇÃO VIA CURSOR IDE]

Use a IA integrada do Cursor:

1. Selecione o código
2. Pressione Ctrl+L
3. Digite: "${goal}"

Código:
\`\`\`${inferredLanguage}
${code}
\`\`\``;
    }
  }

  /**
   * Executa comandos shell de forma segura
   * @async
   * @method execCommand
   * @description Executa comandos shell no projeto
   * @param {string} command - Comando a ser executado
   * @param {string} cwd - Diretório de trabalho (opcional)
   * @param {number} timeout - Timeout em milissegundos (padrão: do env COMMAND_TIMEOUT ou 60000)
   * @returns {Promise<string>} Saída do comando
   * @throws {Error} Quando o comando falha ou excede o timeout
   * @example
   * const output = await this.aiAnalysisService.execCommand('npm run test', './src', 30000);
   */
  async execCommand(command: string, cwd?: string, timeout?: number): Promise<string> {
    const defaultTimeout = this.config?.get<number>('COMMAND_TIMEOUT', 60000);
    const commandTimeout = timeout || defaultTimeout;
    // Lista de comandos permitidos (whitelist para segurança)
    const allowedCommands = [
      'npm',
      'yarn',
      'pnpm',
      'node',
      'npx',
      'prisma',
      'tsc',
      'ts-node',
      'jest',
      'eslint',
      'prettier',
      'git',
      'ls',
      'cat',
      'pwd',
      'echo',
    ];

    const commandBase = command.trim().split(/\s+/)[0];
    const isAllowed = allowedCommands.some((allowed) => commandBase.startsWith(allowed));

    if (!isAllowed) {
      throw new Error(
        `Comando não permitido: ${commandBase}. Comandos permitidos: ${allowedCommands.join(', ')}`,
      );
    }

    const workingDir = cwd || process.cwd();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), commandTimeout);

      const { stdout, stderr } = await execAsync(command, {
        cwd: workingDir,
        signal: controller.signal,
        env: process.env,
      });

      clearTimeout(timeoutId);

      if (stderr && !stdout) {
        return `Erro: ${stderr}`;
      }

      return stdout || stderr || 'Comando executado com sucesso (sem saída)';
    } catch (error: any) {
      if (error.signal === 'SIGABRT') {
        throw new Error(`Comando excedeu o timeout de ${commandTimeout}ms`);
      }

      const errorMessage = error.stderr || error.message || String(error);
      throw new Error(`Erro ao executar comando: ${errorMessage}`);
    }
  }
}
