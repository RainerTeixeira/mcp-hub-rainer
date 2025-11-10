/**
 * Re-export da instância configurada do Axios
 * A configuração principal está em lib/axios.ts
 * @module lib/api/base
 */
export { api as default, handleApiError } from '../axios';
