/**
 * @fileoverview Serviço de cache simples em memória
 * @description Este arquivo define um serviço de cache que armazena dados em memória
 * com suporte a TTL (Time To Live) para expiração automática de entradas.
 * @author Rainer
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';

/**
 * Tipo que define uma entrada no cache
 * @typedef {Object} CacheEntry
 * @property {any} value - O valor armazenado no cache
 * @property {number|null} expiresAt - Timestamp de expiração ou null se não expira
 */
type CacheEntry = { value: any; expiresAt: number | null };

/**
 * Serviço que implementa cache em memória
 * @class SimpleCacheService
 * @description Fornece funcionalidades de cache para melhorar o desempenho da aplicação.
 * Suporta armazenamento com TTL, recuperação, remoção e limpeza de dados.
 * @example
 * // Injetar o serviço
 * constructor(private cache: SimpleCacheService) {}
 *
 * // Usar o cache
 * this.cache.set('user:123', userData, 300); // 5 minutos
 * const user = this.cache.get('user:123');
 */
@Injectable()
export class SimpleCacheService {
  /**
   * Armazenamento interno do cache
   * @private
   * @type {Map<string, CacheEntry>}
   */
  private store = new Map<string, CacheEntry>();

  /**
   * Recupera um valor do cache
   * @method get
   * @template T - Tipo do valor retornado
   * @description Busca um valor no cache pela chave. Verifica automaticamente
   * se o valor expirou e o remove se necessário.
   * @param {string} key - Chave para buscar no cache
   * @returns {T | undefined} O valor armazenado ou undefined se não encontrado/expirado
   * @example
   * const userData = this.cache.get<User>('user:123');
   * if (userData) {
   *   // Usar dados do cache
   * }
   */
  get<T = any>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  /**
   * Armazena um valor no cache
   * @method set
   * @description Armazena um valor no cache com chave especificada.
   * Opcionalmente define um TTL para expiração automática.
   * @param {string} key - Chave para armazenar o valor
   * @param {any} value - Valor a ser armazenado
   * @param {number} [ttlSeconds] - Tempo de vida em segundos (opcional)
   * @returns {void} Não retorna valor
   * @example
   * // Armazenar sem expiração
   * this.cache.set('config', configData);
   *
   * // Armazenar com expiração de 5 minutos
   * this.cache.set('temp-data', data, 300);
   */
  set(key: string, value: any, ttlSeconds?: number) {
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null;
    this.store.set(key, { value, expiresAt });
  }

  /**
   * Remove um valor do cache
   * @method del
   * @description Remove uma entrada específica do cache pela chave.
   * @param {string} key - Chave do valor a ser removido
   * @returns {void} Não retorna valor
   * @example
   * this.cache.del('user:123');
   */
  del(key: string) {
    this.store.delete(key);
  }

  /**
   * Limpa todo o cache
   * @method clear
   * @description Remove todas as entradas do cache, limpando completamente o armazenamento.
   * @returns {void} Não retorna valor
   * @example
   * this.cache.clear(); // Remove todos os dados do cache
   */
  clear() {
    this.store.clear();
  }
}
