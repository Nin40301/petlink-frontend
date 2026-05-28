import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { carteiraAPI, pedidosAPI, Carteira, Pedido } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, Plus, CreditCard, QrCode } from 'lucide-react';
import { Layout } from '@/components/Layout';

export default function DashboardCliente() {
  const { usuario } = useAuth();
  const [, setLocation] = useLocation();
  const [saldo, setSaldo] = useState<number | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [adicionandoSaldo, setAdicionandoSaldo] = useState(false);
  const [valor, setValor] = useState('');
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    carregarDados();
  }, [usuario]);

  const carregarDados = async () => {
    if (!usuario) return;
    setLoading(true);
    try {
      const [carteiraRes, pedidosRes] = await Promise.all([
        carteiraAPI.getSaldo(usuario.id),
        pedidosAPI.getPedidosCliente(usuario.id),
      ]);
      setSaldo(carteiraRes.data.saldo);
      setPedidos(pedidosRes.data);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleAdicionarSaldo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!valor || parseFloat(valor) <= 0) {
      toast.error('Digite um valor válido');
      return;
    }

    if (!usuario) return;

    setAdicionandoSaldo(true);
    try {
      await carteiraAPI.adicionarSaldo(usuario.id, parseFloat(valor), metodo);
      toast.success('Saldo adicionado com sucesso!');
      setValor('');
      setDialogOpen(false);
      await carregarDados();
    } catch (error: any) {
      console.error('Erro ao adicionar saldo:', error);
      toast.error('Erro ao adicionar saldo');
    } finally {
      setAdicionandoSaldo(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Cabeçalho */}
        <div>
          <h1 className="text-3xl font-bold">Dashboard do Cliente</h1>
          <p className="text-muted-foreground">Bem-vindo, {usuario?.nome}!</p>
        </div>

        {/* Saldo */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Saldo da Carteira</CardTitle>
            <CardDescription>Seu saldo disponível</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-4xl font-bold text-primary">
                  R$ {saldo?.toFixed(2) || '0,00'}
                </p>
              </div>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Saldo
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Adicionar Saldo</DialogTitle>
                    <DialogDescription>
                      Escolha o método de pagamento e o valor
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAdicionarSaldo} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Método de Pagamento</label>
                      <Tabs value={metodo} onValueChange={(v) => setMetodo(v as any)}>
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

                        <TabsContent value="pix" className="space-y-4 mt-4">
                          <div className="bg-muted p-4 rounded-lg text-center">
                            <p className="text-sm text-muted-foreground mb-2">
                              QR Code PIX (Simulado)
                            </p>
                            <div className="bg-white p-4 rounded inline-block">
                              <div className="w-32 h-32 bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center">
                                <span className="text-xs text-gray-600">QR Code</span>
                              </div>
                            </div>
                          </div>
                        </TabsContent>

                        <TabsContent value="cartao" className="space-y-4 mt-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Número do Cartão</label>
                            <Input placeholder="1234 5678 9012 3456" />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-sm font-medium">Validade</label>
                              <Input placeholder="MM/YY" />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-medium">CVV</label>
                              <Input placeholder="123" />
                            </div>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="valor" className="text-sm font-medium">
                        Valor
                      </label>
                      <Input
                        id="valor"
                        type="number"
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        disabled={adicionandoSaldo}
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={adicionandoSaldo}>
                      {adicionandoSaldo && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Adicionar Saldo
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Serviços Agendados */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Serviços Agendados</h2>
            <Button onClick={() => setLocation('/home')}>
              <Plus className="w-4 h-4 mr-2" />
              Novo Serviço
            </Button>
          </div>

          {pedidos.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  Você ainda não agendou nenhum serviço
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pedidos.map((pedido) => (
                <Card key={pedido.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">Serviço #{pedido.id.slice(0, 8)}</CardTitle>
                        <CardDescription>
                          Agendado para {new Date(pedido.dataAgendamento).toLocaleDateString('pt-BR')}
                        </CardDescription>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        pedido.status === 'pendente'
                          ? 'bg-yellow-100 text-yellow-800'
                          : pedido.status === 'aceito'
                          ? 'bg-blue-100 text-blue-800'
                          : pedido.status === 'concluido'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {pedido.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {pedido.descricao && (
                        <p className="text-sm text-muted-foreground">{pedido.descricao}</p>
                      )}
                      <p className="text-lg font-semibold text-primary">
                        R$ {pedido.valor.toFixed(2)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
