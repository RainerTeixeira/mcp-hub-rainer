'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import * as authLib from '@/lib/auth';

// Forçar página dinâmica para evitar pré-renderização
export const dynamic = 'force-dynamic';

function OAuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithOAuth } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const error = searchParams.get('error');
        const provider = searchParams.get('provider') as 'google' | 'github' | null;
        
        // Se houver erro na URL, exibir mensagem
        if (error) {
          setStatus('error');
          setErrorMessage(error === 'access_denied' 
            ? 'Autenticação cancelada pelo usuário' 
            : `Erro na autenticação: ${error}`);
          setTimeout(() => router.push('/auth/login'), 3000);
          return;
        }

        // Se não houver code ou provider, redirecionar para login
        if (!code || !provider) {
          setStatus('error');
          setErrorMessage('Parâmetros inválidos na URL de callback');
          setTimeout(() => router.push('/auth/login'), 3000);
          return;
        }

        // Processar callback OAuth
        const user = await authLib.handleOAuthCallback(code, provider);
        
        setStatus('success');
        
        // Redirecionar para dashboard após 1 segundo
        setTimeout(() => {
          router.push('/dashboard');
        }, 1000);
      } catch (error: any) {
        console.error('❌ Erro no callback OAuth:', error);
        setStatus('error');
        setErrorMessage(error?.message || 'Erro ao processar autenticação OAuth');
        setTimeout(() => router.push('/auth/login'), 3000);
      }
    };

    handleCallback();
  }, [searchParams, router]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border bg-card/70 backdrop-blur-sm shadow-xl">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center gap-4 py-8">
            {status === 'loading' && (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-lg font-medium">Processando autenticação...</p>
                <p className="text-sm text-muted-foreground text-center">
                  Aguarde enquanto finalizamos seu login
                </p>
              </>
            )}
            
            {status === 'success' && (
              <>
                <CheckCircle2 className="h-12 w-12 text-green-500" />
                <p className="text-lg font-medium">Autenticação bem-sucedida!</p>
                <p className="text-sm text-muted-foreground text-center">
                  Redirecionando para o dashboard...
                </p>
              </>
            )}
            
            {status === 'error' && (
              <>
                <XCircle className="h-12 w-12 text-destructive" />
                <p className="text-lg font-medium text-destructive">Erro na autenticação</p>
                <p className="text-sm text-muted-foreground text-center">
                  {errorMessage}
                </p>
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Você será redirecionado para a página de login...
                </p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border bg-card/70 backdrop-blur-sm shadow-xl">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center gap-4 py-8">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-lg font-medium">Carregando...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    }>
      <OAuthCallbackContent />
    </Suspense>
  );
}

