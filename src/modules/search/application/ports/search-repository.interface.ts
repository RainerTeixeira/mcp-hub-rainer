export interface SearchRepositoryInterface {
  searchUsers(query: string): Promise<any[]>;
  searchWorkflows(query: string): Promise<any[]>;
  indexContent(entityType: string, entityId: string, content: string, title: string): Promise<any>;
  getHistory(): Promise<any[]>;
}
