'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  BookOpen,
  Search,
  Plus,
  Eye,
  Clock,
  Tag,
  TrendingUp,
  Star,
  Loader2,
} from 'lucide-react';
import { useSearchIndexes, useSearchIndexStats } from '@/hooks/use-knowledge-base';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

const entityTypeLabels: Record<string, string> = {
  documentation: 'Documentação',
  code: 'Código',
  workflow: 'Workflow',
  user: 'Usuário',
};

const entityTypeColors: Record<string, string> = {
  documentation: 'bg-blue-500',
  code: 'bg-green-500',
  workflow: 'bg-purple-500',
  user: 'bg-orange-500',
};

export default function KnowledgeBasePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: articles, isLoading } = useSearchIndexes();
  const { data: stats } = useSearchIndexStats();

  // Calcular categorias com contagem
  const categories = useMemo(() => {
    if (!articles) return [];

    const categoryMap = new Map<string, number>();
    articles.forEach((article) => {
      const count = categoryMap.get(article.entityType) || 0;
      categoryMap.set(article.entityType, count + 1);
    });

    return Array.from(categoryMap.entries()).map(([type, count]) => ({
      id: type,
      name: entityTypeLabels[type] || type,
      count,
      color: entityTypeColors[type] || 'bg-gray-500',
    }));
  }, [articles]);

  // Filtrar artigos
  const filteredArticles = useMemo(() => {
    if (!articles) return [];

    return articles.filter((article) => {
      const matchesSearch =
        searchQuery === '' ||
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === null || article.entityType === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, selectedCategory]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando base de conhecimento...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Base de Conhecimento</h1>
          <p className="text-muted-foreground">
            Documentação técnica e recursos do sistema
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Artigo
        </Button>
      </div>

      {/* Search Bar */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar artigos, tags ou conteúdo..."
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Categories */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Categorias</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedCategory === null
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>Todas</span>
                    <span className="text-xs">{articles?.length || 0}</span>
                  </div>
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedCategory === category.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${category.color}`} />
                        <span>{category.name}</span>
                      </div>
                      <span className="text-xs">{category.count}</span>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-lg">Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total de Artigos</span>
                <span className="font-bold">{stats?.totalArticles || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Buscas Realizadas</span>
                <span className="font-bold">{stats?.totalViews || 0}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Categorias</span>
                <span className="font-bold">{categories.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content - Articles */}
        <div className="lg:col-span-3 space-y-4">
          {filteredArticles && filteredArticles.length > 0 ? (
            filteredArticles.map((article) => {
              const isFeatured = article.tags.includes('tutorial');
              
              return (
                <Card key={article.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      {isFeatured && (
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold hover:text-primary cursor-pointer mb-2">
                              {article.title}
                            </h3>
                            <Badge variant="outline" className="mb-2">
                              {entityTypeLabels[article.entityType] || article.entityType}
                            </Badge>
                          </div>
                          <Button variant="ghost" size="sm">
                            <BookOpen className="h-4 w-4 mr-2" />
                            Ler
                          </Button>
                        </div>

                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {article.content}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDistanceToNow(new Date(article.createdAt), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {article.tags.slice(0, 5).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary"
                            >
                              #{tag}
                            </span>
                          ))}
                          {article.tags.length > 5 && (
                            <span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">
                              +{article.tags.length - 5} mais
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground mb-2">
                  Nenhum artigo encontrado
                </p>
                <p className="text-sm text-muted-foreground">
                  Tente ajustar sua busca ou filtros
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
