import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { usuario, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const getDashboardLink = () => {
    if (!usuario) return '/';
    switch (usuario.tipo) {
      case 'cliente':
        return '/dashboard/cliente';
      case 'prestador':
        return '/dashboard/prestador';
      case 'admin':
        return '/dashboard/admin';
      default:
        return '/';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => setLocation('/')}
            className="text-xl font-bold text-primary hover:opacity-80 transition-opacity"
          >
            🐾 PetLink
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            {usuario && (
              <>
                <span className="text-sm text-muted-foreground">
                  {usuario.nome} ({usuario.tipo})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation(getDashboardLink())}
                >
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              </>
            )}
            {!usuario && (
              <Button
                variant="default"
                size="sm"
                onClick={() => setLocation('/login')}
              >
                Entrar
              </Button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-border bg-background p-4 space-y-2">
            {usuario && (
              <>
                <div className="text-sm text-muted-foreground px-2 py-2">
                  {usuario.nome} ({usuario.tipo})
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => {
                    setLocation(getDashboardLink());
                    setMenuOpen(false);
                  }}
                >
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </Button>
              </>
            )}
            {!usuario && (
              <Button
                variant="default"
                size="sm"
                className="w-full"
                onClick={() => {
                  setLocation('/login');
                  setMenuOpen(false);
                }}
              >
                Entrar
              </Button>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="container py-8">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/50 mt-12">
        <div className="container py-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2026 PetLink. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
