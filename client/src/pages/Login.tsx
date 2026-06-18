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
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gray-100">
      {/* Background with blur effect like Figma */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[#F28020] opacity-90"></div>
        <img 
          src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=2069&auto=format&fit=crop" 
          className="w-full h-full object-cover blur-sm opacity-50"
          alt="Background"
        />
      </div>

      <Card className="w-full max-w-lg z-10 rounded-[2.5rem] shadow-2xl border-none p-8">
        <CardHeader className="relative p-0 mb-8">
          <button onClick={() => setLocation('/')} className="absolute right-0 top-0 text-gray-400 hover:text-gray-600 text-sm font-medium">Voltar</button>
          <CardTitle className="text-3xl font-bold text-[#F28020] mt-4">Entrar na Petlink</CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <Tabs value={tipo} onValueChange={(v) => setTipo(v as any)} className="w-full">
            <TabsList className="flex justify-start gap-6 bg-transparent border-b border-gray-100 rounded-none h-auto p-0 mb-8">
              <TabsTrigger value="cliente" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-[#F28020] rounded-none px-0 pb-2 text-gray-500 data-[state=active]:text-[#F28020] font-medium">Sou dono de pet</TabsTrigger>
              <TabsTrigger value="prestador" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-[#F28020] rounded-none px-0 pb-2 text-gray-500 data-[state=active]:text-[#F28020] font-medium">Sou prestador</TabsTrigger>
              <TabsTrigger value="admin" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-[#F28020] rounded-none px-0 pb-2 text-gray-500 data-[state=active]:text-[#F28020] font-medium">Sou gerente</TabsTrigger>
            </TabsList>

            {/* Aba Cliente */}
            <TabsContent value="cliente" className="space-y-6 mt-0">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="email-cliente" className="text-gray-700 font-bold ml-1">
                    E-mail
                  </label>
                  <Input
                    id="email-cliente"
                    type="email"
                    placeholder="alana@petlink.com"
                    className="rounded-full h-14 border-gray-200 focus:border-[#F28020] focus:ring-[#F28020]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="senha-cliente" className="text-gray-700 font-bold ml-1">
                    Senha
                  </label>
                  <Input
                    id="senha-cliente"
                    type="password"
                    placeholder="•••••"
                    className="rounded-full h-14 border-gray-200 focus:border-[#F28020] focus:ring-[#F28020]"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    disabled={loading}
                  />
                  <div className="flex justify-end">
                    <Link href="/recuperar-senha" className="text-xs text-[#F28020] font-medium hover:underline">
                      Esqueci a senha
                    </Link>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-14 text-lg font-bold mt-4" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Entrar
                </Button>
              </form>
              <p className="text-xs text-muted-foreground text-center">
                Credencial de teste: ana.souza@email.com / senha123
              </p>
            </TabsContent>

            {/* Aba Prestador */}
            <TabsContent value="prestador" className="space-y-6 mt-0">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="email-prestador" className="text-gray-700 font-bold ml-1">
                    E-mail
                  </label>
                  <Input
                    id="email-prestador"
                    type="email"
                    placeholder="marcos.pet@email.com"
                    className="rounded-full h-14 border-gray-200 focus:border-[#F28020] focus:ring-[#F28020]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="senha-prestador" className="text-gray-700 font-bold ml-1">
                    Senha
                  </label>
                  <Input
                    id="senha-prestador"
                    type="password"
                    placeholder="•••••"
                    className="rounded-full h-14 border-gray-200 focus:border-[#F28020] focus:ring-[#F28020]"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    disabled={loading}
                  />
                  <div className="flex justify-end">
                    <Link href="/recuperar-senha" className="text-xs text-[#F28020] font-medium hover:underline">
                      Esqueci a senha
                    </Link>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-14 text-lg font-bold mt-4" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Entrar
                </Button>
              </form>
              <p className="text-xs text-muted-foreground text-center">
                Credencial de teste: marcos.pet@email.com / senha123
              </p>
            </TabsContent>

            {/* Aba Admin */}
            <TabsContent value="admin" className="space-y-6 mt-0">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="email-admin" className="text-gray-700 font-bold ml-1">
                    E-mail
                  </label>
                  <Input
                    id="email-admin"
                    type="email"
                    placeholder="admin@petlink.com"
                    className="rounded-full h-14 border-gray-200 focus:border-[#F28020] focus:ring-[#F28020]"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="senha-admin" className="text-gray-700 font-bold ml-1">
                    Senha
                  </label>
                  <Input
                    id="senha-admin"
                    type="password"
                    placeholder="•••••"
                    className="rounded-full h-14 border-gray-200 focus:border-[#F28020] focus:ring-[#F28020]"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    disabled={loading}
                  />
                  <div className="flex justify-end">
                    <Link href="/recuperar-senha" className="text-xs text-[#F28020] font-medium hover:underline">
                      Esqueci a senha
                    </Link>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-14 text-lg font-bold mt-4" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Entrar
                </Button>
              </form>
              <p className="text-xs text-muted-foreground text-center">
                Credencial de teste: admin@petlink.com / admin123
              </p>
            </TabsContent>
          </Tabs>
          <div className="mt-8 text-center text-sm">
            <span className="text-gray-400">Não tem conta? </span>
            <button className="text-[#F28020] font-bold hover:underline">
              Cadastre-se grátis em 30 segundos
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
