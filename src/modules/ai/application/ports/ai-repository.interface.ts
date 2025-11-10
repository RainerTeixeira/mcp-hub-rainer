export interface AIRepositoryInterface {
  analyzeCode(code: string, language: string): Promise<any>;
  getMetrics(): Promise<any>;
}
