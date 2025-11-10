'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  BarChart3,
  Users,
  FileText,
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useDashboardStats, useRecentWorkflows, useRecentSearches, useSystemHealth } from '@/hooks/use-dashboard';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: recentWorkflows, isLoading: workflowsLoading } = useRecentWorkflows(5);
  const { data: recentSearches, isLoading: searchesLoading } = useRecentSearches(5);
  const { data: systemHealth } = useSystemHealth();

  const statsCards = [
    {
      title: 'Total de Usuários',
      value: stats?.users.total || 0,
      change: `+${stats?.users.new || 0}`,
      trend: 'up',
      icon: Users,
      color: 'text-blue-500',
    },
    {
      title: 'Análises de Código',
      value: stats?.codeAnalysis.total || 0,
      change: `${stats?.codeAnalysis.avgScore.toFixed(1) || 0}% média`,
      trend: 'up',
      icon: FileText,
      color: 'text-green-500',
    },
    {
      title: 'Workflows Ativos',
      value: stats?.workflows.active || 0,
      change: `${stats?.workflows.total || 0} total`,
      trend: 'up',
      icon: Activity,
      color: 'text-purple-500',
    },
    {
      title: 'Buscas Hoje',
      value: stats?.searches.today || 0,
      change: `${stats?.searches.total || 0} total`,
      trend: 'up',
      icon: BarChart3,
      color: 'text-orange-500',
    },
  ];

  if (statsLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-3 shadow-lg">
              <BarChart3 className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Dashboard
              </h1>
              <p className="text-xl text-muted-foreground mt-2">
                Visão geral do sistema e métricas em tempo real
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {statsCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title} className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`rounded-xl bg-gradient-to-br ${stat.color.replace('text-', 'from-').replace('-500', '-500/20')} to-${stat.color.replace('text-', '').replace('-500', '-500/10')} p-3 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                      <Icon className="h-6 w-6 text-current" />
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold mb-1">{stat.value}</div>
                      <div className="flex items-center gap-1 text-sm text-green-500 font-medium">
                        <TrendingUp className="h-4 w-4" />
                        <span>{stat.change}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Recent Workflows */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 p-2">
                  <Activity className="h-6 w-6 text-blue-500" />
                </div>
                Workflows Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {workflowsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Carregando workflows...</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentWorkflows && recentWorkflows.length > 0 ? (
                    recentWorkflows.map((workflow: any) => {
                      const statusColor =
                        workflow.status === 'FAILED'
                          ? 'text-red-500'
                          : workflow.status === 'COMPLETED'
                          ? 'text-green-500'
                          : workflow.status === 'IN_PROGRESS'
                          ? 'text-blue-500'
                          : 'text-gray-500';

                      const Icon =
                        workflow.status === 'FAILED'
                          ? AlertCircle
                          : workflow.status === 'COMPLETED'
                          ? CheckCircle
                          : Activity;

                      return (
                        <div key={workflow.id} className="group flex items-start gap-4 p-4 rounded-lg hover:bg-accent/50 transition-all duration-200">
                          <div className={`rounded-xl bg-gradient-to-br from-current/20 to-current/10 p-3 ${statusColor} group-hover:scale-110 transition-transform duration-200`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm mb-1">{workflow.name}</p>
                            <p className="text-xs text-muted-foreground mb-2">
                              {workflow.type} • {workflow.status}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(workflow.updatedAt), {
                                addSuffix: true,
                                locale: ptBR,
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-12">
                      <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                      <p className="text-sm text-muted-foreground">Nenhum workflow encontrado</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Searches */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 p-2">
                  <BarChart3 className="h-6 w-6 text-green-500" />
                </div>
                Buscas Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {searchesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Carregando buscas...</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentSearches && recentSearches.length > 0 ? (
                    recentSearches.map((search: any) => (
                      <div key={search.id} className="group flex items-start gap-4 p-4 rounded-lg hover:bg-accent/50 transition-all duration-200">
                        <div className="rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 p-3 text-green-500 group-hover:scale-110 transition-transform duration-200">
                          <BarChart3 className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm mb-1 truncate">{search.query}</p>
                          <p className="text-xs text-muted-foreground mb-2">
                            {search.results?.count || 0} resultados
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(search.createdAt), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                      <p className="text-sm text-muted-foreground">Nenhuma busca realizada</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <Card className="border-0 bg-card/50 backdrop-blur-sm hover:shadow-xl transition-all duration-300 mb-8">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 p-2">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
              Status do Sistema
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">API Backend</span>
                  <span className="text-green-500 flex items-center gap-2 font-medium">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    {systemHealth?.status === 'ok' ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-1000" style={{ width: '98%' }} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Banco de Dados</span>
                  <span className="text-green-500 flex items-center gap-2 font-medium">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    {systemHealth?.database?.status === 'up' ? 'Online' : 'Offline'}
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-1000" style={{ width: '95%' }} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Workflows Ativos</span>
                  <span className="text-blue-500 flex items-center gap-2 font-medium">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                    {stats?.workflows.active || 0} ativos
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-1000" 
                    style={{ 
                      width: `${Math.min(((stats?.workflows.active || 0) / (stats?.workflows.total || 1)) * 100, 100)}%` 
                    }} 
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Workflow Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-green-500 mb-2">{stats?.workflows.completed || 0}</div>
              <p className="text-sm font-medium text-muted-foreground">Concluídos</p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-blue-500 mb-2">{stats?.workflows.inProgress || 0}</div>
              <p className="text-sm font-medium text-muted-foreground">Em Progresso</p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-orange-500 mb-2">
                {(stats?.workflows.total || 0) - (stats?.workflows.completed || 0) - (stats?.workflows.inProgress || 0) - (stats?.workflows.failed || 0)}
              </div>
              <p className="text-sm font-medium text-muted-foreground">Pendentes</p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-red-500 mb-2">{stats?.workflows.failed || 0}</div>
              <p className="text-sm font-medium text-muted-foreground">Falharam</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

