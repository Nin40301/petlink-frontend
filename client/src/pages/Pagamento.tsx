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
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Pagamento</h1>
          <p className="text-muted-foreground">Adicione saldo à sua carteira</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Escolha o método de pagamento</CardTitle>
            <CardDescription>
              Selecione PIX ou Cartão de Crédito
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Valor */}
            <div className="space-y-2">
              <label htmlFor="valor" className="text-sm font-medium">
                Valor (R$)
              </label>
              <Input
                id="valor"
                type="number"
                placeholder="0.00"
                step="0.01"
                min="0"
                value={valorPagamento}
                onChange={(e) => setValorPagamento(e.target.value)}
                disabled={processando}
              />
            </div>

            {/* Métodos de Pagamento */}
            <Tabs value={metodo} onValueChange={(v) => setMetodo(v as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="pix">
                  <QrCode className="w-4 h-4 mr-2" />
                  PIX
                </TabsTrigger>
                <TabsTrigger value="cartao">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Cartão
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
                  className="w-full"
                  size="lg"
                >
                  {processando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Confirmar Pagamento PIX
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
                  className="w-full"
                  size="lg"
                >
                  {processando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Confirmar Pagamento com Cartão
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
