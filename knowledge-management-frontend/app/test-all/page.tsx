'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function TestAllPage() {
  const [results, setResults] = useState<any>({});
  const [loading, setLoading] = useState<string | null>(null);

  const runTest = async (testName: string, testFn: () => Promise<any>) => {
    setLoading(testName);
    try {
      const result = await testFn();
      setResults((prev: any) => ({
        ...prev,
        [testName]: { success: true, data: result }
      }));
    } catch (error: any) {
      setResults((prev: any) => ({
        ...prev,
        [testName]: { success: false, error: error.message || String(error) }
      }));
    } finally {
      setLoading(null);
    }
  };

  // Teste 1: Chat IA
  const testChat = async () => {
    const { aiService } = await import('@/lib/api/ai');

    console.log('🤖 Teste: Chat IA - Analyze Code');
    const analyze = await aiService.analyzeCode({
      code: 'function sum(a, b) { return a + b; }',
      language: 'javascript',
    });

    console.log('Métricas:', analyze.metrics);

    console.log('🤖 Teste: Chat IA - Criar sessão');
    // Remover os campos do DTO inexistentes.
    const session = await aiService.createSession({
      name: 'Sessão Teste GPT-4',
      description: 'Teste via frontend',
      model: 'gpt-4',
      provider: 'OPENAI',
    });
    console.log('Sessão IA criada:', session);

    return { analyze, session };
  };

  // Teste 3: Sistema de Busca (usar apenas histórico por enquanto)
  const testSearch = async () => {
    const { api } = await import('@/lib/axios');

    console.log('🔍 Teste: Busca - Histórico');
    const history = await api.get('/search/history');

    return { history: history.data };
  };

  // Teste 4: Workflows (apenas listar)
  const testWorkflows = async () => {
    const { workflowService } = await import('@/lib/api/workflows');

    console.log('⚙️ Teste: Workflows - Listar');
    const list = await workflowService.list({ limit: 10, offset: 0 });
    console.log('Workflows:', list.items);

    return { list };
  };

  // Teste 5: Health Check Completo
  const testHealthCheck = async () => {
    const { api } = await import('@/lib/axios');
    
    console.log('❤️ Teste: Health Check');
    const healthRes = await api.get('/health');
    console.log('Health:', healthRes.data);
    
    return healthRes.data;
  };

  const runAllTests = async () => {
    console.log('🚀 Iniciando todos os testes...\n');

    await runTest('health', testHealthCheck);
    await runTest('chat', testChat);
    await runTest('search', testSearch);
    await runTest('workflows', testWorkflows);

    console.log('\n✅ Todos os testes concluídos!');
  };

  const getStatusBadge = (testName: string) => {
    const result = results[testName];
    if (!result) return <Badge variant="outline">Não testado</Badge>;
    if (result.success) return <Badge className="bg-green-500">✅ Sucesso</Badge>;
    return <Badge variant="destructive">❌ Erro</Badge>;
  };

  return (
    <div className="container mx-auto p-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">🧪 Testes de Funcionalidades - KM Hub</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Botão para rodar todos os testes */}
          <div className="flex gap-2">
            <Button 
              onClick={runAllTests} 
              disabled={!!loading}
              className="w-full"
              size="lg"
            >
              {loading ? '🔄 Testando...' : '🚀 Executar Todos os Testes'}
            </Button>
          </div>

          {/* Grid de testes individuais */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Health Check */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">❤️ Health Check</CardTitle>
                  {getStatusBadge('health')}
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => runTest('health', testHealthCheck)}
                  disabled={loading === 'health'}
                  variant="outline"
                  className="w-full"
                >
                  {loading === 'health' ? 'Testando...' : 'Testar'}
                </Button>
              </CardContent>
            </Card>

            {/* Chat IA */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">🤖 Chat IA</CardTitle>
                  {getStatusBadge('chat')}
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => runTest('chat', testChat)}
                  disabled={loading === 'chat'}
                  variant="outline"
                  className="w-full"
                >
                  {loading === 'chat' ? 'Testando...' : 'Testar'}
                </Button>
              </CardContent>
            </Card>

            {/* Sistema de Busca */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">🔍 Sistema de Busca</CardTitle>
                  {getStatusBadge('search')}
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => runTest('search', testSearch)}
                  disabled={loading === 'search'}
                  variant="outline"
                  className="w-full"
                >
                  {loading === 'search' ? 'Testando...' : 'Testar'}
                </Button>
              </CardContent>
            </Card>

            {/* Workflows */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">⚙️ Workflows</CardTitle>
                  {getStatusBadge('workflows')}
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => runTest('workflows', testWorkflows)}
                  disabled={loading === 'workflows'}
                  variant="outline"
                  className="w-full"
                >
                  {loading === 'workflows' ? 'Testando...' : 'Testar'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Resultados */}
          {Object.keys(results).length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-bold mb-4">📊 Resultados dos Testes</h3>
              <div className="space-y-4">
                {Object.entries(results).map(([testName, result]: [string, any]) => (
                  <Card key={testName} className={result.success ? 'border-green-500' : 'border-red-500'}>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        {result.success ? '✅' : '❌'} {testName}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <pre className="text-xs overflow-auto max-h-64 bg-black/5 dark:bg-white/5 p-4 rounded">
                        {JSON.stringify(result, null, 2)}
                      </pre>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Instruções */}
          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded">
            <p className="font-bold mb-2">💡 Como usar:</p>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Clique em &quot;Executar Todos os Testes&quot; para testar tudo de uma vez</li>
              <li>Ou clique nos botões individuais para testar cada funcionalidade</li>
              <li>Abra o DevTools (F12) &gt; Console para ver logs detalhados</li>
              <li>Os resultados aparecerão abaixo com sucesso/erro</li>
            </ol>
          </div>

          {/* Navegação para páginas reais */}
          <div className="border-t pt-4">
            <p className="font-bold mb-2">🔗 Acessar Páginas Funcionais:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <a className="inline-flex items-center justify-center whitespace-nowrap rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground" href="/chat">Chat IA</a>
              <a className="inline-flex items-center justify-center whitespace-nowrap rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground" href="/search">Busca</a>
              <a className="inline-flex items-center justify-center whitespace-nowrap rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground" href="/workflows">Workflows</a>
              <a className="inline-flex items-center justify-center whitespace-nowrap rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground" href="/dashboard">Dashboard</a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

