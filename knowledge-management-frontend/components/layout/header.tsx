'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { ThemeToggle } from '@/components/layout/theme-toggle';

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'Base de Conhecimento', href: '/knowledge-base' },
  { name: 'Chat IA', href: '/chat' },
  { name: 'Busca', href: '/search' },
  { name: 'Workflows', href: '/workflows' },
  { name: 'Dashboard', href: '/dashboard' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  // Adiciona sombra sutil ao rolar
  // e melhora legibilidade do header em todos dispositivos
  if (typeof window !== 'undefined') {
    // Evita múltiplos listeners em renders (leve e idempotente)
    window.onscroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      if (y > 2 && !scrolled) setScrolled(true);
      if (y <= 2 && scrolled) setScrolled(false);
    };
  }

  const closeOnEscape = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setMobileMenuOpen(false);
  };

  return (
    <header className={cn(
      'sticky top-0 z-50 w-full border-b backdrop-blur-md supports-[backdrop-filter]:bg-background/60',
      scrolled ? 'bg-background/85 shadow-sm' : 'bg-background/80'
    )}>
      {/* Top status/CTA bar */}
      <div className="hidden md:block bg-primary/10 text-foreground/90">
        <div className="container h-9 flex items-center justify-between text-xs">
          <span className="truncate">Versão 4.0.0 • Nova UI/UX moderna disponível</span>
          <Link href="/knowledge-base" className="underline hover:no-underline">
            Ver novidades
          </Link>
        </div>
      </div>
      {/* Skip link para acessibilidade */}
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] rounded-md bg-primary px-3 py-2 text-primary-foreground">
        Pular para o conteúdo
      </a>
      <nav className="container flex h-16 items-center justify-between" role="navigation" aria-label="Principal">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="rounded-lg bg-gradient-to-br from-primary to-primary/80 p-2 shadow-lg group-hover:shadow-xl transition-all duration-300">
              <span className="text-primary-foreground font-bold text-lg">KM</span>
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Hub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex gap-1">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover:bg-accent/50',
                  pathname === item.href
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground'
                )}
                aria-current={pathname === item.href ? 'page' : undefined}
              >
                {item.name}
                {pathname === item.href && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop Auth Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
          <Link href="/auth/login">
            <Button variant="ghost" className="font-medium">
              Login
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button className="font-medium shadow-lg hover:shadow-xl transition-all duration-300">
              Começar
            </Button>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="lg:hidden p-2 rounded-lg hover:bg-accent/50 transition-colors duration-200"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          title={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-controls="mobile-navigation"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden border-t bg-background/95 backdrop-blur-md"
          onKeyDown={closeOnEscape}
        >
          <div className="container py-6 space-y-4">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "block px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200",
                  pathname === item.href
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                )}
                aria-current={pathname === item.href ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-4 space-y-3 border-t">
              <div className="flex justify-end">
                <ThemeToggle />
              </div>
              <Link href="/auth/login" className="block">
                <Button variant="outline" className="w-full font-medium">
                  Login
                </Button>
              </Link>
              <Link href="/auth/register" className="block">
                <Button className="w-full font-medium shadow-lg">
                  Começar
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
