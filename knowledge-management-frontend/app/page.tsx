import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  BookOpen,
  MessageSquare,
  Search,
  Workflow,
  BarChart3,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Zap,
  Shield,
  Globe,
} from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      icon: BookOpen,
      title: 'Base de Conhecimento',
      description: 'Gerencie e organize documentação técnica centralizada com busca inteligente',
      href: '/knowledge-base',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: MessageSquare,
      title: 'Chat com IA',
      description: 'Converse com assistente inteligente powered by OpenAI GPT-4',
      href: '/chat',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Search,
      title: 'Busca Inteligente',
      description: 'Encontre informações rapidamente com busca avançada e filtros',
      href: '/search',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: Workflow,
      title: 'Workflows Automatizados',
      description: 'Automatize tarefas e processos do seu fluxo de trabalho',
      href: '/workflows',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: BarChart3,
      title: 'Dashboard',
      description: 'Visualize métricas e gerencie seu sistema em tempo real',
      href: '/dashboard',
      color: 'from-indigo-500 to-purple-500',
    },
  ];

  const benefits = [
    'Integração completa com IA',
    'Interface moderna e intuitiva',
    'Segurança de nível empresarial',
    'Escalabilidade ilimitada',
    'Suporte 24/7',
    'Atualizações automáticas',
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 py-20 lg:py-32">
          <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20 px-6 py-3 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>Sistema Avançado de Gerenciamento v4.0.0</span>
            </div>
            
            <h1 className="text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
              <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Knowledge
              </span>
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Management Hub
              </span>
            </h1>
            
            <p className="max-w-3xl text-xl text-muted-foreground leading-relaxed">
              Plataforma completa para gerenciar conhecimento técnico, documentação e recursos,
              com integração de IA avançada e automação inteligente de workflows.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Link href="/auth/login">
                <Button size="lg" className="h-14 px-8 text-lg font-semibold bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all duration-300">
                  Começar Agora
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/knowledge-base">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-semibold border-2 hover:bg-primary/5 transition-all duration-300">
                  Explorar Plataforma
                </Button>
              </Link>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-12 max-w-2xl">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 lg:py-32 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold tracking-tight mb-4">
              Funcionalidades Principais
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Tudo que você precisa para gerenciar conhecimento de forma eficiente e moderna
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.title} href={feature.href}>
                  <Card className="group relative overflow-hidden border-0 bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1">
                    <CardContent className="p-8">
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className={`rounded-2xl bg-gradient-to-br ${feature.color} p-4 shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                          <Icon className="h-8 w-8 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                            {feature.title}
                          </h3>
                          <p className="text-muted-foreground leading-relaxed">
                            {feature.description}
                          </p>
                        </div>
                        <div className="flex items-center text-primary font-medium group-hover:translate-x-1 transition-transform duration-300">
                          Saiba mais
                          <ArrowRight className="ml-1 h-4 w-4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-20 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">99.9%</div>
              <div className="text-sm text-muted-foreground">Uptime</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">10K+</div>
              <div className="text-sm text-muted-foreground">Usuários Ativos</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">1M+</div>
              <div className="text-sm text-muted-foreground">Documentos Processados</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">24/7</div>
              <div className="text-sm text-muted-foreground">Suporte</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tech Stack Section */}
      <div className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold tracking-tight mb-4">
              Tecnologias de Ponta
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Construído com as melhores tecnologias do mercado para máxima performance e segurança
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6">
            {[
              { name: 'Next.js 14', icon: '⚡' },
              { name: 'TypeScript', icon: '🔷' },
              { name: 'TanStack Query', icon: '🔄' },
              { name: 'ShadCN/UI', icon: '🎨' },
              { name: 'NestJS', icon: '🚀' },
              { name: 'PostgreSQL', icon: '🐘' },
              { name: 'OpenAI', icon: '🤖' },
            ].map((tech) => (
              <Card key={tech.name} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-2">{tech.icon}</div>
                  <div className="text-sm font-medium">{tech.name}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-4xl font-bold tracking-tight">
              Pronto para Transformar seu Gerenciamento de Conhecimento?
            </h2>
            <p className="text-xl opacity-90">
              Junte-se a milhares de empresas que já confiam na nossa plataforma
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Link href="/auth/register">
                <Button size="lg" variant="secondary" className="h-14 px-8 text-lg font-semibold">
                  <Zap className="mr-2 h-5 w-5" />
                  Começar Gratuitamente
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-semibold border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10">
                  <Shield className="mr-2 h-5 w-5" />
                  Falar com Vendas
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
