import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { carteiraAPI } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, CreditCard, QrCode } from 'lucide-react';
import { Layout } from '@/components/Layout';

export default function Pagamento() {
  const { usuario } = useAuth();
  const [, setLocation] = useLocation();
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix');
  const [processando, setProcessando] = useState(false);
  const [valorPagamento, setValorPagamento] = useState('100');

  // Dados do cartão
  const [numeroCartao, setNumeroCartao] = useState('');
  const [validadeCartao, setValidadeCartao] = useState('');
  const [cvvCartao, setCvvCartao] = useState('');

  const handlePagamentoPIX = async () => {
    if (!usuario || !valorPagamento || parseFloat(valorPagamento) <= 0) {
      toast.error('Valor inválido');
      return;
    }

    setProcessando(true);
    try {
      // Simular processamento de PIX
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await carteiraAPI.adicionarSaldo(usuario.id, parseFloat(valorPagamento), 'pix');
      toast.success('Pagamento PIX realizado com sucesso!');
      setLocation('/dashboard/cliente');
    } catch (error: any) {
      console.error('Erro ao processar PIX:', error);
      toast.error('Erro ao processar pagamento');
    } finally {
      setProcessando(false);
    }
  };

  const handlePagamentoCartao = async () => {
    if (!usuario || !valorPagamento || parseFloat(valorPagamento) <= 0) {
      toast.error('Valor inválido');
      return;
    }

    if (!numeroCartao || !validadeCartao || !cvvCartao) {
      toast.error('Preencha todos os dados do cartão');
      return;
    }

    setProcessando(true);
    try {
      // Simular processamento de cartão
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await carteiraAPI.adicionarSaldo(usuario.id, parseFloat(valorPagamento), 'cartao');
      toast.success('Pagamento com cartão realizado com sucesso!');
      setLocation('/dashboard/cliente');
    } catch (error: any) {
      console.error('Erro ao processar cartão:', error);
      toast.error('Erro ao processar pagamento');
    } finally {
      setProcessando(false);
    }
  };

  if (!usuario) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Você precisa estar logado para fazer um pagamento</p>
          <Button onClick={() => setLocation('/login')}>Ir para Login</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-12 py-8">
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-black text-[#1A202C]">Finalizar Pagamento</h1>
          <p className="text-gray-500 text-lg">Adicione saldo à sua carteira de forma rápida e segura.</p>
        </div>

        <Card className="border-2 border-gray-100 rounded-[3rem] p-10 shadow-2xl shadow-gray-100 bg-white">
          <CardHeader className="px-0 pt-0 pb-8 border-b border-gray-100 mb-8">
            <CardTitle className="text-2xl font-bold text-[#1A202C]">Método de Pagamento</CardTitle>
            <CardDescription className="text-base">
              Escolha como deseja pagar para adicionar o saldo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Valor */}
            <div className="space-y-4 mb-10">
              <label htmlFor="valor" className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                VALOR PARA RECARGA (R$)
              </label>
              <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-bold text-[#F28020]">R$</span>
                <Input
                  id="valor"
                  type="number"
                  placeholder="0.00"
                  className="h-20 pl-16 text-4xl font-black text-[#1A202C] border-2 border-gray-100 rounded-[1.5rem] focus-visible:ring-[#F28020] focus-visible:border-[#F28020]"
                  value={valorPagamento}
                  onChange={(e) => setValorPagamento(e.target.value)}
                  disabled={processando}
                />
              </div>
            </div>

            {/* Métodos de Pagamento */}
            <Tabs value={metodo} onValueChange={(v) => setMetodo(v as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-2 gap-4 bg-gray-50 p-2 rounded-[1.5rem] h-20">
                <TabsTrigger value="pix" className="rounded-2xl data-[state=active]:bg-white data-[state=active]:text-[#F28020] data-[state=active]:shadow-sm font-bold text-lg">
                  <QrCode className="w-6 h-6 mr-2" />
                  PIX
                </TabsTrigger>
                <TabsTrigger value="cartao" className="rounded-2xl data-[state=active]:bg-white data-[state=active]:text-[#F28020] data-[state=active]:shadow-sm font-bold text-lg">
                  <CreditCard className="w-6 h-6 mr-2" />
                  CARTÃO
                </TabsTrigger>
              </TabsList>

              {/* PIX */}
              <TabsContent value="pix" className="space-y-4 mt-4">
                <div className="bg-muted p-8 rounded-lg text-center space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Escaneie o QR Code abaixo com seu app de banco
                  </p>
                  <div className="bg-white p-6 rounded inline-block">
                    <div className="w-48 h-48 bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center">
                      <div className="text-center">
                        <QrCode className="w-16 h-16 mx-auto mb-2 text-gray-600" />
                        <span className="text-xs text-gray-600">QR Code PIX</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Valor: R$ {parseFloat(valorPagamento || '0').toFixed(2)}
                  </p>
                </div>

                <Button
                  onClick={handlePagamentoPIX}
                  disabled={processando}
                  className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-16 text-xl font-black shadow-lg shadow-orange-200 uppercase tracking-widest mt-6"
                >
                  {processando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  CONFIRMAR PAGAMENTO
                </Button>
              </TabsContent>

              {/* Cartão */}
              <TabsContent value="cartao" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label htmlFor="numero-cartao" className="text-sm font-medium">
                    Número do Cartão
                  </label>
                  <Input
                    id="numero-cartao"
                    placeholder="1234 5678 9012 3456"
                    value={numeroCartao}
                    onChange={(e) => setNumeroCartao(e.target.value)}
                    disabled={processando}
                    maxLength={19}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="validade" className="text-sm font-medium">
                      Validade
                    </label>
                    <Input
                      id="validade"
                      placeholder="MM/YY"
                      value={validadeCartao}
                      onChange={(e) => setValidadeCartao(e.target.value)}
                      disabled={processando}
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="cvv" className="text-sm font-medium">
                      CVV
                    </label>
                    <Input
                      id="cvv"
                      placeholder="123"
                      type="password"
                      value={cvvCartao}
                      onChange={(e) => setCvvCartao(e.target.value)}
                      disabled={processando}
                      maxLength={4}
                    />
                  </div>
                </div>

                <Button
                  onClick={handlePagamentoCartao}
                  disabled={processando}
                  className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-16 text-xl font-black shadow-lg shadow-orange-200 uppercase tracking-widest mt-6"
                >
                  {processando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  CONFIRMAR PAGAMENTO
                </Button>
              </TabsContent>
            </Tabs>

            <Button
              variant="outline"
              onClick={() => setLocation('/dashboard/cliente')}
              className="w-full"
              disabled={processando}
            >
              Cancelar
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
