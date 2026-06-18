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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-4">🔑</div>
          <CardTitle className="text-2xl">Recuperar Senha</CardTitle>
          <CardDescription>
            Digite seu email para receber um link de recuperação
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!enviado ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu.email@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Enviar Link
              </Button>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <div className="text-green-600 text-lg">✓</div>
              <p className="text-sm text-muted-foreground">
                Se o email <strong>{email}</strong> estiver registrado, você receberá um link de recuperação.
              </p>
              <p className="text-xs text-muted-foreground">
                Verifique sua caixa de entrada e a pasta de spam.
              </p>
            </div>
          )}

          <div className="mt-6 pt-6 border-t">
            <Link href="/login" className="flex items-center justify-center text-sm text-primary hover:underline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar para Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
