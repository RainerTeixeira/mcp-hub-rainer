/**
 * API Client - Re-export da instância configurada do Axios
 * Este arquivo existe para compatibilidade com hooks que importam apiClient
 * @module lib/api-client
 */
export { api as apiClient } from './axios';

