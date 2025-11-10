'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import {
  Workflow as WorkflowIcon,
  Play,
  Pause,
  Settings,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { useWorkflows, useUpdateWorkflow } from '@/hooks/use-workflows';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

const statusConfig: Record<string, { icon: any; color: string; label: string; spin?: boolean; badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  COMPLETED: { icon: CheckCircle2, color: 'text-green-500', label: 'Concluído', badgeVariant: 'default' },
  IN_PROGRESS: { icon: Loader2, color: 'text-blue-500', label: 'Em Progresso', spin: true, badgeVariant: 'default' },
  PENDING: { icon: Clock, color: 'text-yellow-500', label: 'Pendente', badgeVariant: 'secondary' },
  FAILED: { icon: XCircle, color: 'text-red-500', label: 'Falhou', badgeVariant: 'destructive' },
  CANCELLED: { icon: AlertCircle, color: 'text-gray-500', label: 'Cancelado', badgeVariant: 'outline' },
  DRAFT: { icon: FileText, color: 'text-gray-400', label: 'Rascunho', badgeVariant: 'outline' },
  ARCHIVED: { icon: FileText, color: 'text-gray-300', label: 'Arquivado', badgeVariant: 'outline' },
};

const typeLabels: Record<string, string> = {
  APPROVAL: 'Aprovação',
  NOTIFICATION: 'Notificação',
  PROCESS: 'Processo',
  SCHEDULED: 'Agendado',
  MANUAL: 'Manual',
  AUTOMATED: 'Automatizado',
  INTEGRATION: 'Integração',
};

export default function WorkflowsPage() {
  const { data: workflows, isLoading } = useWorkflows();
  const updateWorkflow = useUpdateWorkflow();

  const toggleWorkflow = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'IN_PROGRESS' ? 'PENDING' : 'IN_PROGRESS';
    await updateWorkflow.mutateAsync({ id, data: { status: newStatus } });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Carregando workflows...</p>
        </div>
      </div>
    );
  }

  const activeWorkflows = workflows?.filter((w) => w.status === 'IN_PROGRESS' || w.status === 'PENDING') || [];
  const runningWorkflows = workflows?.filter((w) => w.status === 'IN_PROGRESS') || [];
  const failedWorkflows = workflows?.filter((w) => w.status === 'FAILED') || [];
  const completedWorkflows = workflows?.filter((w) => w.status === 'COMPLETED') || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 p-3 shadow-lg">
              <WorkflowIcon className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Workflows
              </h1>
              <p className="text-xl text-muted-foreground mt-2">
                Gerencie e monitore seus processos de negócio
              </p>
            </div>
          </div>
          <Button size="lg" className="gap-3 h-12 px-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg hover:shadow-xl transition-all duration-300">
            <Plus className="h-5 w-5" />
            Novo Workflow
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 p-3">
                  <WorkflowIcon className="h-6 w-6 text-blue-500" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{workflows?.length || 0}</div>
                  <p className="text-sm font-medium text-muted-foreground">Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="rounded-xl bg-gradient-to-br from-green-500/20 to-green-500/10 p-3">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-green-500">{completedWorkflows.length}</div>
                  <p className="text-sm font-medium text-muted-foreground">Concluídos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10 p-3">
                  <Loader2 className="h-6 w-6 text-blue-500" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-500">{runningWorkflows.length}</div>
                  <p className="text-sm font-medium text-muted-foreground">Em Execução</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="rounded-xl bg-gradient-to-br from-red-500/20 to-red-500/10 p-3">
                  <XCircle className="h-6 w-6 text-red-500" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-red-500">{failedWorkflows.length}</div>
                  <p className="text-sm font-medium text-muted-foreground">Com Falha</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Workflows List */}
        <div className="space-y-6">
          {workflows && workflows.length > 0 ? (
            workflows.map((workflow) => {
              const statusInfo = statusConfig[workflow.status] || statusConfig.PENDING;
              const StatusIcon = statusInfo.icon;
              const statusColor = statusInfo.color;
              const shouldSpin = statusInfo.spin;

              return (
                <Card key={workflow.id} className="group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 p-3 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
                          <WorkflowIcon className="h-6 w-6 text-orange-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <CardTitle className="text-2xl font-bold">{workflow.name}</CardTitle>
                            <Badge variant={statusInfo.badgeVariant} className="text-xs font-medium">
                              {typeLabels[workflow.type] || workflow.type}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground mb-4">
                            {workflow.description || 'Sem descrição'}
                          </p>
                          <div className="flex items-center gap-6 text-sm text-muted-foreground flex-wrap">
                            {workflow.priority && (
                              <span className="flex items-center gap-2">
                                <Settings className="h-4 w-4" />
                                Prioridade {workflow.priority}
                              </span>
                            )}
                            <span className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              Atualizado{' '}
                              {formatDistanceToNow(new Date(workflow.updatedAt), {
                                addSuffix: true,
                                locale: ptBR,
                              })}
                            </span>
                            <span className={`flex items-center gap-2 font-medium ${statusColor}`}>
                              <StatusIcon
                                className={`h-4 w-4 ${shouldSpin ? 'animate-spin' : ''}`}
                              />
                              {statusInfo.label}
                            </span>
                            {workflow.startedAt && (
                              <span className="flex items-center gap-2">
                                <Play className="h-4 w-4" />
                                Iniciado{' '}
                                {formatDistanceToNow(new Date(workflow.startedAt), {
                                  addSuffix: true,
                                  locale: ptBR,
                                })}
                              </span>
                            )}
                            {workflow.completedAt && (
                              <span className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4" />
                                Concluído{' '}
                                {formatDistanceToNow(new Date(workflow.completedAt), {
                                  addSuffix: true,
                                  locale: ptBR,
                                })}
                              </span>
                            )}
                          </div>

                          {/* Metadata Preview */}
                          {workflow.metadata && (
                            <div className="mt-4 flex items-center gap-3 flex-wrap">
                              {workflow.metadata.category && (
                                <Badge variant="outline" className="text-xs font-medium">
                                  📁 {workflow.metadata.category}
                                </Badge>
                              )}
                              {workflow.metadata.estimatedDuration && (
                                <Badge variant="outline" className="text-xs font-medium">
                                  ⏱️ {workflow.metadata.estimatedDuration}
                                </Badge>
                              )}
                              {workflow.metadata.successRate && (
                                <Badge variant="outline" className="text-xs font-medium">
                                  ✅ {workflow.metadata.successRate}% sucesso
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="lg"
                          onClick={() => toggleWorkflow(workflow.id, workflow.status)}
                          disabled={updateWorkflow.isPending}
                          className="h-12 w-12 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                          aria-label={workflow.status === 'IN_PROGRESS' ? 'Pausar workflow' : 'Iniciar workflow'}
                          title={workflow.status === 'IN_PROGRESS' ? 'Pausar' : 'Iniciar'}
                        >
                          {workflow.status === 'IN_PROGRESS' ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5" />
                          )}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="lg" 
                          className="h-12 w-12 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                          title="Configurações" 
                          aria-label="Configurações do workflow"
                        >
                          <Settings className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              );
            })
          ) : (
            <Card className="border-0 bg-card/50 backdrop-blur-sm">
              <CardContent className="pt-16 pb-16 text-center">
                <div className="rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 p-8 mx-auto mb-6 w-fit">
                  <WorkflowIcon className="h-16 w-16 text-orange-500" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Nenhum workflow encontrado</h3>
                <p className="text-muted-foreground mb-6">Comece criando seu primeiro workflow automatizado</p>
                <Button size="lg" className="gap-3 h-12 px-8 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg hover:shadow-xl transition-all duration-300">
                  <Plus className="h-5 w-5" />
                  Criar Primeiro Workflow
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
