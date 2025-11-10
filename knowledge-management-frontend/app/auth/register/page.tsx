'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Loader2, UserPlus, Eye, EyeOff } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const { register, loginWithOAuth, isAuthLoading, authError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');

  const isValidUsername = useMemo(() => /^[a-zA-Z0-9_]{3,20}$/.test(username), [username]);
  const isValidEmail = useMemo(() => /[^@\s]+@[^@\s]+\.[^@\s]+/.test(email), [email]);
  const isValidPassword = useMemo(() => password.length >= 6, [password]);
  const isConfirmValid = useMemo(() => confirmPassword === password && confirmPassword.length > 0, [confirmPassword, password]);

  useEffect(() => {
    setUsernameError(username.length === 0 || isValidUsername ? '' : 'Usuário deve ter 3-20 caracteres (letras, números ou _)');
  }, [username, isValidUsername]);

  useEffect(() => {
    setEmailError(email.length === 0 || isValidEmail ? '' : 'Insira um e-mail válido');
  }, [email, isValidEmail]);

  useEffect(() => {
    setPasswordError(password.length === 0 || isValidPassword ? '' : 'Mínimo de 6 caracteres');
  }, [password, isValidPassword]);

  useEffect(() => {
    setConfirmError(confirmPassword.length === 0 || isConfirmValid ? '' : 'As senhas não coincidem');
  }, [confirmPassword, isConfirmValid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    if (!isValidUsername) {
      setError('Usuário inválido. Use apenas letras, números e _ (3-20 caracteres)');
      return;
    }

    if (!fullName.trim()) {
      setError('Nome completo é obrigatório');
      return;
    }

    await register({ 
      email, 
      password, 
      name: fullName, 
      fullName: fullName,
      username 
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-12 flex items-center justify-center">
        <Card className="w-full max-w-md border bg-card/70 backdrop-blur-sm shadow-xl">
          <CardHeader>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-3 shadow-lg">
                <UserPlus className="h-6 w-6 text-primary-foreground" />
              </div>
              <CardTitle className="text-3xl font-bold tracking-tight">Criar Conta</CardTitle>
              <p className="text-sm text-muted-foreground max-w-xs">
                Preencha seus dados para começar
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {/* OAuth */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="h-11 font-medium hover:bg-accent/50 transition-colors border-2 hover:border-primary/50"
                  onClick={() => {
                    console.log('🔐 Iniciando OAuth Google...');
                    loginWithOAuth('google');
                  }}
                  disabled={isAuthLoading}
                  aria-label="Continuar com Google"
                >
                  <span className="mr-2 inline-flex h-5 w-5 items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C33.441,6.053,28.943,4,24,4C12.955,4,4,12.955,4,24 s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657 C33.441,6.053,28.943,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c4.873,0,9.287-1.859,12.645-4.896l-5.842-4.938C29.769,35.523,27.015,36.5,24,36.5 c-5.188,0-9.594-3.5-11.236-8.178l-6.542,5.036C9.55,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.106,5.564l0.003-0.002l5.842,4.938 C36.835,39.755,44,35,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
                  </span>
                  <span className="text-sm">Google</span>
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="h-11 font-medium hover:bg-accent/50 transition-colors border-2 hover:border-primary/50"
                  onClick={() => {
                    console.log('🔐 Iniciando OAuth GitHub...');
                    loginWithOAuth('github');
                  }}
                  disabled={isAuthLoading}
                  aria-label="Continuar com GitHub"
                >
                  <span className="mr-2 inline-flex h-5 w-5 items-center justify-center flex-shrink-0">
                    {/* GitHub logo */}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                  </span>
                  <span className="text-sm">GitHub</span>
                </Button>
              </div>
              <div className="flex items-center gap-4">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground font-medium">ou</span>
                <Separator className="flex-1" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 mt-6">
              <div className="space-y-2">
                <label htmlFor="username" className="text-sm font-medium">
                  Nome de Usuário
                </label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="seu_usuario"
                  required
                  aria-invalid={!!usernameError}
                  aria-describedby={usernameError ? 'username-error' : undefined}
                />
                {usernameError && (
                  <p id="username-error" className="text-xs text-destructive">{usernameError}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="fullName" className="text-sm font-medium">
                  Nome Completo
                </label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Seu nome completo"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  aria-invalid={!!emailError}
                  aria-describedby={emailError ? 'email-error' : undefined}
                />
                {emailError && (
                  <p id="email-error" className="text-xs text-destructive">{emailError}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Senha
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Crie uma senha"
                    required
                    aria-invalid={!!passwordError}
                    aria-describedby={passwordError ? 'password-error' : undefined}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-2 flex items-center text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordError && (
                  <p id="password-error" className="text-xs text-destructive">{passwordError}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="text-sm font-medium">
                  Confirmar Senha
                </label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita sua senha"
                    required
                    aria-invalid={!!confirmError}
                    aria-describedby={confirmError ? 'confirm-error' : undefined}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute inset-y-0 right-2 flex items-center text-muted-foreground hover:text-foreground"
                    aria-label={showConfirm ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {confirmError && (
                  <p id="confirm-error" className="text-xs text-destructive">{confirmError}</p>
                )}
              </div>

              {(error || authError) && (
                <div className="text-sm text-destructive text-center">
                  {error || authError?.message}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all"
                disabled={isAuthLoading || !isValidUsername || !isValidEmail || !isValidPassword || !isConfirmValid || !fullName.trim()}
                aria-disabled={isAuthLoading || !isValidUsername || !isValidEmail || !isValidPassword || !isConfirmValid || !fullName.trim()}
              >
                {isAuthLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Criar Conta
              </Button>

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Separator className="flex-1" />
                  <span className="text-xs text-muted-foreground">ou</span>
                  <Separator className="flex-1" />
                </div>
                <p className="text-sm text-center text-muted-foreground">
                  Já tem uma conta?{' '}
                  <Link href="/auth/login" className="text-primary hover:underline font-medium">
                    Fazer login
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
