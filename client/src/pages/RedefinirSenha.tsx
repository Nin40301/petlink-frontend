import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authAPI } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function RedefinirSenha() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [redefinido, setRedefinido] = useState(false);

  useEffect(() => {
    // Extrair token da URL
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      toast.error('Token não fornecido');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!novaSenha || !confirmarSenha) {
      toast.error('Por favor, preencha todos os campos');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      toast.error('As senhas não conferem');
      return;
    }

    if (novaSenha.length < 6) {
      toast.error('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await authAPI.redefinirSenha(token, novaSenha);
      setRedefinido(true);
      toast.success('Senha redefinida com sucesso!');
      
      // Redirecionar para login após 2 segundos
      setTimeout(() => {
        setLocation('/login');
      }, 2000);
    } catch (error: any) {
      console.error('Erro ao redefinir senha:', error);
      toast.error(error.response?.data?.message || 'Erro ao redefinir senha');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Erro</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Token não fornecido. Verifique o link de recuperação.
            </p>
            <Link href="/recuperar-senha" className="text-sm text-primary hover:underline">
              Solicitar novo link
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF7F2] p-6">
      <div className="w-full max-w-[500px] bg-white rounded-[3rem] p-12 shadow-2xl shadow-orange-100 border-2 border-orange-50">
        <div className="text-center space-y-4 mb-10">
          <div className="w-20 h-20 bg-[#F28020]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🔐</span>
          </div>
          <h1 className="text-4xl font-black text-[#1A202C]">Nova Senha</h1>
          <p className="text-gray-500 text-lg">
            Crie uma senha forte e segura para sua conta.
          </p>
        </div>

        {!redefinido ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <label htmlFor="nova-senha" className="text-xs text-gray-400 font-bold uppercase tracking-widest ml-1">
                NOVA SENHA
              </label>
              <div className="relative">
                <Input
                  id="nova-senha"
                  type={mostrarSenha ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="h-16 px-6 bg-gray-50 border-2 border-gray-100 rounded-2xl text-lg focus-visible:ring-[#F28020] focus-visible:border-[#F28020]"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#F28020]"
                >
                  {mostrarSenha ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <label htmlFor="confirmar-senha" className="text-xs text-gray-400 font-bold uppercase tracking-widest ml-1">
                CONFIRMAR NOVA SENHA
              </label>
              <Input
                id="confirmar-senha"
                type={mostrarSenha ? 'text' : 'password'}
                placeholder="••••••••"
                className="h-16 px-6 bg-gray-50 border-2 border-gray-100 rounded-2xl text-lg focus-visible:ring-[#F28020] focus-visible:border-[#F28020]"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                disabled={loading}
              />
            </div>

            <Button type="submit" className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-16 text-xl font-black shadow-lg shadow-orange-200 uppercase tracking-widest" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              REDEFINIR SENHA
            </Button>
          </form>
        ) : (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
              <span className="text-3xl font-bold">✓</span>
            </div>
            <div className="space-y-2">
              <p className="text-xl font-bold text-[#1A202C]">Senha alterada!</p>
              <p className="text-gray-500">
                Sua senha foi redefinida com sucesso. Redirecionando para o login...
              </p>
            </div>
          </div>
        )}

        <div className="mt-10 pt-10 border-t border-gray-100">
          <Link href="/login" className="flex items-center justify-center text-[#F28020] font-bold hover:underline">
            <ArrowLeft className="w-5 h-5 mr-2" />
            VOLTAR PARA LOGIN
          </Link>
        </div>
      </div>
    </div>
  );
}
