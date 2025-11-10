/**
 * Tipos relacionados à base de conhecimento
 */

export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  authorId: string;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface KnowledgeCategory {
  id: string;
  name: string;
  description: string;
  articleCount: number;
}

export interface CreateArticleRequest {
  title: string;
  content: string;
  category: string;
  tags?: string[];
}

export interface UpdateArticleRequest {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
}
