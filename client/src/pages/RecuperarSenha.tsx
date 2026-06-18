import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authAPI } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, ArrowLeft } from 'lucide-react';

export default function RecuperarSenha() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error('Por favor, preencha o email');
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.recuperarSenha(email);
      const responseData = response.data as any;
      
      setEnviado(true);
      toast.success('Link de recuperação enviado com sucesso!');
      
      // Se houver previewUrl (para testes com Ethereal), mostrar
      if (responseData.previewUrl) {
        console.log('Preview URL:', responseData.previewUrl);
        // Poderia abrir em nova aba: window.open(responseData.previewUrl, '_blank');
      }
    } catch (error: any) {
      console.error('Erro ao recuperar senha:', error);
      toast.error(error.response?.data?.message || 'Erro ao processar recuperação de senha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF7F2] p-6">
      <div className="w-full max-w-[500px] bg-white rounded-[3rem] p-12 shadow-2xl shadow-orange-100 border-2 border-orange-50">
        <div className="text-center space-y-4 mb-10">
          <div className="w-20 h-20 bg-[#F28020]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🔑</span>
          </div>
          <h1 className="text-4xl font-black text-[#1A202C]">Recuperar Senha</h1>
          <p className="text-gray-500 text-lg">
            Digite seu e-mail e enviaremos as instruções para você.
          </p>
        </div>

        {!enviado ? (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <label htmlFor="email" className="text-xs text-gray-400 font-bold uppercase tracking-widest ml-1">
                E-MAIL DE CADASTRO
              </label>
              <Input
                id="email"
                type="email"
                placeholder="exemplo@email.com"
                className="h-16 px-6 bg-gray-50 border-2 border-gray-100 rounded-2xl text-lg focus-visible:ring-[#F28020] focus-visible:border-[#F28020]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <Button type="submit" className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-16 text-xl font-black shadow-lg shadow-orange-200 uppercase tracking-widest" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              ENVIAR LINK
            </Button>
          </form>
        ) : (
          <div className="space-y-6 text-center py-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
              <span className="text-3xl font-bold">✓</span>
            </div>
            <div className="space-y-2">
              <p className="text-xl font-bold text-[#1A202C]">E-mail enviado!</p>
              <p className="text-gray-500">
                Se o email <strong>{email}</strong> estiver registrado, você receberá as instruções em instantes.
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
