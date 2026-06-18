import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { authAPI } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [tipo, setTipo] = useState<'cliente' | 'prestador' | 'admin'>('cliente');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !senha) {
      toast.error('Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.login(email, senha, tipo);
      const responseData = response.data as any;
      const { token, usuario } = responseData.data || responseData;

      login(usuario, token);
      toast.success('Login realizado com sucesso!');

      // Redirecionar para o dashboard apropriado
      switch (usuario.tipo) {
        case 'cliente':
          setLocation('/dashboard/cliente');
          break;
        case 'prestador':
          setLocation('/dashboard/prestador');
          break;
        case 'admin':
          setLocation('/dashboard/admin');
          break;
        default:
          setLocation('/');
      }
    } catch (error: any) {
      console.error('Erro ao fazer login:', error);
      toast.error(error.response?.data?.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-4">🐾</div>
          <CardTitle className="text-2xl">PetLink</CardTitle>
          <CardDescription>
            Plataforma de serviços para pets
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={tipo} onValueChange={(v) => setTipo(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="cliente">Cliente</TabsTrigger>
              <TabsTrigger value="prestador">Prestador</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>

            {/* Aba Cliente */}
            <TabsContent value="cliente" className="space-y-4 mt-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email-cliente" className="text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="email-cliente"
                    type="email"
                    placeholder="ana.souza@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="senha-cliente" className="text-sm font-medium">
                    Senha
                  </label>
                  <Input
                    id="senha-cliente"
                    type="password"
                    placeholder="••••••••"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Entrar como Cliente
                </Button>
              </form>
              <div className="text-center">
                <Link href="/recuperar-senha" className="text-xs text-primary hover:underline">
                  Esqueci minha senha
                </Link>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Credencial de teste: ana.souza@email.com / senha123
              </p>
            </TabsContent>

            {/* Aba Prestador */}
            <TabsContent value="prestador" className="space-y-4 mt-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email-prestador" className="text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="email-prestador"
                    type="email"
                    placeholder="marcos.pet@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="senha-prestador" className="text-sm font-medium">
                    Senha
                  </label>
                  <Input
                    id="senha-prestador"
                    type="password"
                    placeholder="••••••••"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Entrar como Prestador
                </Button>
              </form>
              <div className="text-center">
                <Link href="/recuperar-senha" className="text-xs text-primary hover:underline">
                  Esqueci minha senha
                </Link>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Credencial de teste: marcos.pet@email.com / senha123
              </p>
            </TabsContent>

            {/* Aba Admin */}
            <TabsContent value="admin" className="space-y-4 mt-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="email-admin" className="text-sm font-medium">
                    Email
                  </label>
                  <Input
                    id="email-admin"
                    type="email"
                    placeholder="admin@petlink.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="senha-admin" className="text-sm font-medium">
                    Senha
                  </label>
                  <Input
                    id="senha-admin"
                    type="password"
                    placeholder="••••••••"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Entrar como Admin
                </Button>
              </form>
              <div className="text-center">
                <Link href="/recuperar-senha" className="text-xs text-primary hover:underline">
                  Esqueci minha senha
                </Link>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                Credencial de teste: admin@petlink.com / admin123
              </p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
