/**
 * @fileoverview Serviço de análise de frontend com Playwright
 * @description Este arquivo define o serviço responsável pela análise de páginas web
 * em execução usando Playwright, incluindo detecção de erros do console, problemas
 * de acessibilidade, performance e elementos quebrados.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../../common/prisma/prisma.service';
import { AnalyzeFrontendDto } from '../dto/analyze-frontend.dto';
import { MCP_DIRECTORIES } from '../../../../common/paths';
import { chromium, Browser, Page, ConsoleMessage } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Interface para erros do console
 * @interface ConsoleError
 * @property {string} type - Tipo do erro (error, warning, info)
 * @property {string} text - Texto da mensagem
 * @property {string} location - Localização do erro (URL)
 */
interface ConsoleError {
  type: 'error' | 'warning' | 'info' | 'log';
  text: string;
  location?: string;
  timestamp: Date;
}

/**
 * Interface para problemas de acessibilidade
 * @interface AccessibilityIssue
 * @property {string} id - ID do problema
 * @property {string} description - Descrição do problema
 * @property {string} severity - Severidade (serious, moderate, minor)
 * @property {string} element - Seletor do elemento afetado
 */
interface AccessibilityIssue {
  id: string;
  description: string;
  severity: 'serious' | 'moderate' | 'minor';
  element?: string;
}

/**
 * Interface para métricas de performance
 * @interface PerformanceMetrics
 * @property {number} loadTime - Tempo de carregamento em ms
 * @property {number} domContentLoaded - Tempo até DOMContentLoaded em ms
 * @property {number} firstContentfulPaint - Tempo até First Contentful Paint em ms
 * @property {number} largestContentfulPaint - Tempo até Largest Contentful Paint em ms
 * @property {number} totalBlockingTime - Tempo total de bloqueio em ms
 */
interface PerformanceMetrics {
  loadTime: number;
  domContentLoaded: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  totalBlockingTime?: number;
}

/**
 * Interface para resultado da análise
 * @interface FrontendAnalysisResult
 * @property {ConsoleError[]} consoleErrors - Erros do console
 * @property {AccessibilityIssue[]} accessibilityIssues - Problemas de acessibilidade
 * @property {PerformanceMetrics} performance - Métricas de performance
 * @property {string[]} brokenElements - Elementos quebrados (imagens, links, etc.)
 * @property {number} errorCount - Total de erros encontrados
 * @property {number} warningCount - Total de avisos encontrados
 * @property {string} screenshot - Base64 da screenshot (se solicitado)
 */
export interface FrontendAnalysisResult {
  consoleErrors: ConsoleError[];
  accessibilityIssues: AccessibilityIssue[];
  performance: PerformanceMetrics;
  brokenElements: string[];
  errorCount: number;
  warningCount: number;
  screenshot?: string;
  screenshotPath?: string;
  reportPath?: string;
  url: string;
  analyzedAt: Date;
}

/**
 * Serviço responsável pela análise de frontend com Playwright
 * @class FrontendAnalysisService
 * @description Gerencia análise de páginas web em execução usando Playwright,
 * incluindo detecção de erros, problemas de acessibilidade e performance.
 * @example
 * // Injetar o serviço
 * constructor(private frontendAnalysisService: FrontendAnalysisService) {}
 *
 * // Usar para analisar página
 * const analysis = await this.frontendAnalysisService.analyzeFrontend({
 *   url: 'http://localhost:3000',
 *   waitForSelector: '#app',
 * });
 */
@Injectable()
export class FrontendAnalysisService {
  /**
   * Logger para registrar eventos do serviço
   * @private
   * @readonly
   */
  private readonly logger = new Logger(FrontendAnalysisService.name);

  /**
   * Construtor do FrontendAnalysisService
   * @constructor
   * @param {PrismaService} prisma - Serviço Prisma para acesso ao banco de dados
   * @param {ConfigService} config - Serviço de configuração
   */
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Analisa uma página web em execução usando Playwright
   * @async
   * @method analyzeFrontend
   * @description Abre uma página no navegador, captura erros do console, verifica
   * acessibilidade e performance, e retorna um relatório detalhado.
   * @param {AnalyzeFrontendDto} dto - Dados da análise (URL, configurações)
   * @param {string} userId - ID do usuário (opcional)
   * @returns {Promise<FrontendAnalysisResult>} Resultado da análise com erros e métricas
   * @throws {BadRequestException} Quando a URL é inválida ou a página não carrega
   * @example
   * const result = await this.frontendAnalysisService.analyzeFrontend({
   *   url: 'http://localhost:3000',
   *   waitForSelector: '#app',
   *   checkAccessibility: true,
   *   checkPerformance: true,
   * });
   */
  /**
   * Normaliza URL para funcionar dentro do Docker
   * Substitui localhost pelo nome do serviço Docker quando necessário
   * @private
   * @param {string} url - URL original
   * @returns {string} URL normalizada
   */
  private normalizeUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      // Se estiver usando localhost e rodando no Docker, substituir pelo serviço Docker
      if (urlObj.hostname === 'localhost' || urlObj.hostname === '127.0.0.1') {
        // Detectar se estamos no Docker (via variável de ambiente ou filesystem)
        const isDocker = fs.existsSync('/.dockerenv') || process.env.DOCKER_ENV === 'true';
        
        if (isDocker) {
          // Se a porta for 2600 (frontend), usar o nome do serviço Docker
          const port = urlObj.port || (urlObj.protocol === 'https:' ? '443' : '80');
          if (port === '2600') {
            urlObj.hostname = 'frontend';
            this.logger.log(`URL normalizada para Docker: ${urlObj.toString()}`);
          } else {
            // Para outras portas no localhost, usar host.docker.internal (Windows/Mac)
            // No Linux, pode ser necessário configurar DOCKER_HOST_IP
            const dockerHost = process.env.DOCKER_HOST_IP || 'host.docker.internal';
            urlObj.hostname = dockerHost;
            this.logger.log(`URL normalizada para Docker host: ${urlObj.toString()}`);
          }
        }
      }
      return urlObj.toString();
    } catch (error) {
      // Se não for uma URL válida, retornar original
      return url;
    }
  }

  async analyzeFrontend(dto: AnalyzeFrontendDto, userId?: string): Promise<FrontendAnalysisResult> {
    const {
      url: originalUrl,
      waitForSelector,
      timeout = 30000,
      captureScreenshot = false,
      checkAccessibility = true,
      checkPerformance = true,
    } = dto;

    // Normalizar URL para Docker se necessário
    const url = this.normalizeUrl(originalUrl);

    // Validar URL
    try {
      new URL(url);
    } catch (error) {
      throw new BadRequestException(`URL inválida: ${url}`);
    }

    let browser: Browser | null = null;
    let page: Page | null = null;

    try {
      // Inicializar navegador
      this.logger.log(`Iniciando análise da página: ${url}`);
      
      // Configurações do Playwright
      const chromiumExecutablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
      const launchOptions: any = {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
        ],
      };

      // Usar Chromium do sistema se configurado (Docker)
      if (chromiumExecutablePath) {
        launchOptions.executablePath = chromiumExecutablePath;
        this.logger.log(`Usando Chromium do sistema: ${chromiumExecutablePath}`);
      }

      browser = await chromium.launch(launchOptions);

      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        ignoreHTTPSErrors: true,
      });

      page = await context.newPage();

      // Coletar erros do console
      const consoleErrors: ConsoleError[] = [];
      const consoleListener = (msg: ConsoleMessage) => {
        const type = msg.type() as 'error' | 'warning' | 'info' | 'log';
        const text = msg.text();
        const location = msg.location()?.url || url;

        if (type === 'error' || type === 'warning') {
          consoleErrors.push({
            type,
            text,
            location,
            timestamp: new Date(),
          });
        }
      };

      page.on('console', consoleListener);

      // Coletar erros de requisições falhadas
      const brokenElements: string[] = [];
      page.on('requestfailed', (request) => {
        const url = request.url();
        const failure = request.failure()?.errorText || 'Unknown error';
        brokenElements.push(`${url} - ${failure}`);
        this.logger.warn(`Request failed: ${url} - ${failure}`);
      });

      // Navegar para a página
      const startTime = Date.now();
      await page.goto(url, {
        waitUntil: 'networkidle',
        timeout,
      });

      // Aguardar seletor específico se fornecido
      if (waitForSelector) {
        try {
          await page.waitForSelector(waitForSelector, { timeout: 10000 });
        } catch (error) {
          this.logger.warn(`Seletor ${waitForSelector} não encontrado após 10s`);
        }
      }

      // Aguardar um pouco para garantir que todos os erros sejam capturados
      await page.waitForTimeout(2000);

      const loadTime = Date.now() - startTime;

      // Obter métricas de performance
      let performance: PerformanceMetrics = {
        loadTime,
        domContentLoaded: 0,
      };

      if (checkPerformance) {
        try {
          const performanceMetrics = await page.evaluate(() => {
            const navigation = window.performance.getEntriesByType(
              'navigation',
            )[0] as PerformanceNavigationTiming;
            const paint = window.performance.getEntriesByType('paint');
            const fcp = paint.find((entry: any) => entry.name === 'first-contentful-paint');
            const lcp = window.performance.getEntriesByType('largest-contentful-paint')[0] as any;

            return {
              domContentLoaded:
                navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
              firstContentfulPaint: fcp ? (fcp as any).startTime : undefined,
              largestContentfulPaint: lcp ? lcp.renderTime || lcp.loadTime : undefined,
            };
          });

          performance = {
            ...performance,
            ...performanceMetrics,
          };
        } catch (error) {
          this.logger.warn(`Erro ao coletar métricas de performance: ${error}`);
        }
      }

      // Verificar acessibilidade
      const accessibilityIssues: AccessibilityIssue[] = [];
      if (checkAccessibility) {
        try {
          // Verificar elementos sem alt text
          const imagesWithoutAlt = await page.$$eval('img', (images) => {
            return images
              .filter((img) => !img.alt && !img.getAttribute('aria-label'))
              .map((img) => ({
                id: img.id || img.src || 'unknown',
                element: img.outerHTML.substring(0, 100),
              }));
          });

          imagesWithoutAlt.forEach((img) => {
            accessibilityIssues.push({
              id: `missing-alt-${img.id}`,
              description: `Imagem sem texto alternativo: ${img.element}`,
              severity: 'serious',
              element: img.id,
            });
          });

          // Verificar botões sem texto
          const buttonsWithoutText = await page.$$eval('button', (buttons) => {
            return buttons
              .filter(
                (btn) =>
                  !btn.textContent?.trim() &&
                  !btn.getAttribute('aria-label') &&
                  !btn.querySelector('img[alt]'),
              )
              .map((btn) => ({
                id: btn.id || 'unknown',
                element: btn.outerHTML.substring(0, 100),
              }));
          });

          buttonsWithoutText.forEach((btn) => {
            accessibilityIssues.push({
              id: `missing-button-text-${btn.id}`,
              description: `Botão sem texto ou label acessível: ${btn.element}`,
              severity: 'moderate',
              element: btn.id,
            });
          });

          // Verificar links sem texto
          const linksWithoutText = await page.$$eval('a', (links) => {
            return links
              .filter((link) => !link.textContent?.trim() && !link.getAttribute('aria-label'))
              .map((link) => ({
                id: link.id || link.href || 'unknown',
                element: link.outerHTML.substring(0, 100),
              }));
          });

          linksWithoutText.forEach((link) => {
            accessibilityIssues.push({
              id: `missing-link-text-${link.id}`,
              description: `Link sem texto acessível: ${link.element}`,
              severity: 'moderate',
              element: link.id,
            });
          });

          // Verificar inputs sem labels
          const inputsWithoutLabel = await page.$$eval('input, textarea, select', (inputs) => {
            return inputs
              .filter((input) => {
                const id = (input as HTMLElement).id;
                if (!id) return true;
                const label = document.querySelector(`label[for="${id}"]`);
                return (
                  !label &&
                  !(input as HTMLElement).getAttribute('aria-label') &&
                  !(input as HTMLElement).getAttribute('aria-labelledby')
                );
              })
              .map((input) => {
                const htmlInput = input as HTMLInputElement;
                return {
                  id: htmlInput.id || htmlInput.name || 'unknown',
                  element: htmlInput.outerHTML.substring(0, 100),
                };
              });
          });

          inputsWithoutLabel.forEach((input) => {
            accessibilityIssues.push({
              id: `missing-input-label-${input.id}`,
              description: `Input sem label associado: ${input.element}`,
              severity: 'serious',
              element: input.id,
            });
          });
        } catch (error) {
          this.logger.warn(`Erro ao verificar acessibilidade: ${error}`);
        }
      }

      // Capturar screenshot se solicitado
      let screenshot: string | undefined;
      let screenshotPath: string | undefined;
      if (captureScreenshot) {
        try {
          const screenshotBuffer = await page.screenshot({ fullPage: true });
          screenshot = screenshotBuffer.toString('base64');

          // Salvar screenshot no storage/temp
          const tempDir = MCP_DIRECTORIES.temp();
          if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
          }

          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          const urlSlug = url.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
          screenshotPath = path.join(tempDir, `screenshot-${urlSlug}-${timestamp}.png`);
          fs.writeFileSync(screenshotPath, screenshotBuffer);
          this.logger.log(`Screenshot salvo em: ${screenshotPath}`);
        } catch (error) {
          this.logger.warn(`Erro ao capturar screenshot: ${error}`);
        }
      }

      // Contar erros e avisos
      const errorCount = consoleErrors.filter((e) => e.type === 'error').length;
      const warningCount = consoleErrors.filter((e) => e.type === 'warning').length;

      // Criar resultado da análise
      const result: FrontendAnalysisResult = {
        consoleErrors,
        accessibilityIssues,
        performance,
        brokenElements,
        errorCount,
        warningCount,
        screenshot,
        screenshotPath,
        url,
        analyzedAt: new Date(),
      };

      // Salvar relatório JSON no storage/temp
      let reportPath: string | undefined;
      try {
        const tempDir = MCP_DIRECTORIES.temp();
        if (!fs.existsSync(tempDir)) {
          fs.mkdirSync(tempDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const urlSlug = url.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
        reportPath = path.join(tempDir, `frontend-analysis-${urlSlug}-${timestamp}.json`);

        // Criar relatório completo com metadados
        const fullReport = {
          ...result,
          screenshotPath,
          metadata: {
            analyzedAt: result.analyzedAt,
            url: result.url,
            userId: userId || 'anonymous',
            totalIssues:
              result.errorCount + result.warningCount + result.accessibilityIssues.length,
            reportVersion: '1.0.0',
          },
        };

        fs.writeFileSync(reportPath, JSON.stringify(fullReport, null, 2), 'utf-8');
        this.logger.log(`Relatório salvo em: ${reportPath}`);

        // Atualizar result com reportPath
        result.reportPath = reportPath;
      } catch (error) {
        this.logger.warn(`Erro ao salvar relatório: ${error}`);
      }

      // Salvar log de execução no memory/execution-logs
      try {
        const memoryDir = MCP_DIRECTORIES.memory();
        const executionLogsDir = path.join(memoryDir, 'execution-logs');
        if (!fs.existsSync(executionLogsDir)) {
          fs.mkdirSync(executionLogsDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const logPath = path.join(executionLogsDir, `frontend-analysis-${timestamp}.log`);

        const logEntry = {
          timestamp: new Date().toISOString(),
          type: 'frontend-analysis',
          url,
          userId: userId || 'anonymous',
          summary: {
            errorCount,
            warningCount,
            accessibilityIssuesCount: accessibilityIssues.length,
            brokenElementsCount: brokenElements.length,
            loadTime: performance.loadTime,
          },
          status: errorCount === 0 && warningCount === 0 ? 'success' : 'warning',
        };

        fs.writeFileSync(logPath, JSON.stringify(logEntry, null, 2), 'utf-8');
        this.logger.log(`Log de execução salvo em: ${logPath}`);
      } catch (error) {
        this.logger.warn(`Erro ao salvar log de execução: ${error}`);
      }

      // Salvar análise no banco de dados se userId fornecido
      if (userId) {
        try {
          await this.prisma.codeAnalysis.create({
            data: {
              content: JSON.stringify(result, null, 2),
              language: 'frontend',
              type: 'frontend-analysis',
              userId,
              metrics: {
                create: [
                  {
                    name: 'error_count',
                    value: errorCount,
                    type: 'count',
                    description: 'Total de erros no console',
                  },
                  {
                    name: 'warning_count',
                    value: warningCount,
                    type: 'count',
                    description: 'Total de avisos no console',
                  },
                  {
                    name: 'accessibility_issues',
                    value: accessibilityIssues.length,
                    type: 'count',
                    description: 'Total de problemas de acessibilidade',
                  },
                  {
                    name: 'load_time',
                    value: performance.loadTime,
                    type: 'performance',
                    description: `Tempo de carregamento: ${performance.loadTime}ms`,
                  },
                ],
              },
              suggestions: [
                ...consoleErrors.filter((e) => e.type === 'error').map((e) => `Erro: ${e.text}`),
                ...accessibilityIssues.map((issue) => `Acessibilidade: ${issue.description}`),
                ...brokenElements.map((element) => `Elemento quebrado: ${element}`),
              ],
            },
          });
        } catch (error) {
          this.logger.warn(`Erro ao salvar análise no banco: ${error}`);
        }
      }

      this.logger.log(
        `Análise concluída: ${errorCount} erros, ${warningCount} avisos, ${accessibilityIssues.length} problemas de acessibilidade`,
      );

      return result;
    } catch (error) {
      this.logger.error(`Erro ao analisar frontend: ${error}`);
      throw new BadRequestException(
        `Erro ao analisar página: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      // Fechar navegador
      if (page) {
        try {
          await page.close();
        } catch (error) {
          this.logger.warn(`Erro ao fechar página: ${error}`);
        }
      }
      if (browser) {
        try {
          await browser.close();
        } catch (error) {
          this.logger.warn(`Erro ao fechar navegador: ${error}`);
        }
      }
    }
  }
}
