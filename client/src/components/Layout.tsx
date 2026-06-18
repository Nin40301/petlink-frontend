import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, Link } from 'wouter';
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
    <div className="min-h-screen bg-[#FDF7F2]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-24">
          {/* Logo */}
          <button
            onClick={() => setLocation('/')}
            className="text-2xl font-bold flex items-center gap-1"
          >
            <span className="text-[#1A202C]">Pet</span>
            <span className="text-[#F28020]">Link</span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-[#F28020] font-medium">Início</Link>
            <Link href="/" className="text-[#1A202C] hover:text-[#F28020] transition-colors font-medium">Serviços</Link>
            <Link href="/prestadores" className="text-[#1A202C] hover:text-[#F28020] transition-colors font-medium">Para Prestadores</Link>
            <Link href="/como-funciona" className="text-[#1A202C] hover:text-[#F28020] transition-colors font-medium">Como funciona</Link>
            
            {usuario ? (
              <div className="flex items-center gap-4 ml-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full border-[#F28020] text-[#F28020] hover:bg-[#F28020] hover:text-white"
                  onClick={() => setLocation(getDashboardLink())}
                >
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-destructive hover:bg-destructive/10 rounded-full"
                >
                  Sair
                </Button>
              </div>
            ) : (
              <Button
                variant="default"
                className="bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full px-8"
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
      <main className="max-w-7xl mx-auto px-6 py-12">{children}</main>

      {/* Footer */}
      <footer className="bg-[#1A202C] text-white mt-12">
        <div className="container py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="text-2xl font-bold flex items-center gap-1 mb-4">
                <span className="text-white">Pet</span>
                <span className="text-[#F28020]">Link</span>
              </div>
              <p className="text-gray-400 max-w-sm">
                A maior plataforma de serviços para pets do Brasil. Cuidado, amor e confiança para o seu melhor amigo.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Plataforma</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={() => setLocation('/')}>Início</button></li>
                <li><button onClick={() => setLocation('/')}>Serviços</button></li>
                <li><button onClick={() => setLocation('/')}>Para Prestadores</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Suporte</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={() => setLocation('/')}>Ajuda</button></li>
                <li><button onClick={() => setLocation('/')}>Contato</button></li>
                <li><button onClick={() => setLocation('/')}>Privacidade</button></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
            <p>&copy; 2026 PetLink. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
