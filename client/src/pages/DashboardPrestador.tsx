import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { prestadorAPI, pedidosAPI, carteiraAPI, GanhosMensal, Pedido } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, Check, DollarSign } from 'lucide-react';
import { Layout } from '@/components/Layout';

export default function DashboardPrestador() {
  const { usuario } = useAuth();
  const [ganhos, setGanhos] = useState<GanhosMensal | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [aceitandoPedido, setAceitandoPedido] = useState<string | null>(null);
  const [resgatandoSaldo, setResgatandoSaldo] = useState(false);
  const [chavePix, setChavePix] = useState('');
  const [valorResgate, setValorResgate] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    carregarDados();
  }, [usuario]);

  const carregarDados = async () => {
    if (!usuario) return;
    setLoading(true);
    try {
      const [ganhosRes, pedidosRes] = await Promise.all([
        prestadorAPI.getGanhosMensal(usuario.id),
        pedidosAPI.getPedidosPrestador(usuario.id),
      ]);
      setGanhos(ganhosRes.data);
      setPedidos(pedidosRes.data);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleAceitarPedido = async (pedidoId: string) => {
    if (!usuario) return;

    setAceitandoPedido(pedidoId);
    try {
      await pedidosAPI.aceitarPedido(pedidoId, usuario.id);
      toast.success('Pedido aceito com sucesso!');
      await carregarDados();
    } catch (error: any) {
      console.error('Erro ao aceitar pedido:', error);
      toast.error('Erro ao aceitar pedido');
    } finally {
      setAceitandoPedido(null);
    }
  };

  const handleResgatarSaldo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!valorResgate || parseFloat(valorResgate) <= 0) {
      toast.error('Digite um valor válido');
      return;
    }

    if (!chavePix) {
      toast.error('Digite uma chave PIX válida');
      return;
    }

    if (!usuario) return;

    setResgatandoSaldo(true);
    try {
      await carteiraAPI.resgatarSaldo(usuario.id, parseFloat(valorResgate), chavePix);
      toast.success('Saldo resgatado com sucesso!');
      setChavePix('');
      setValorResgate('');
      setDialogOpen(false);
      await carregarDados();
    } catch (error: any) {
      console.error('Erro ao resgatar saldo:', error);
      toast.error('Erro ao resgatar saldo');
    } finally {
      setResgatandoSaldo(false);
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
          <h1 className="text-3xl font-bold">Dashboard do Prestador</h1>
          <p className="text-muted-foreground">Bem-vindo, {usuario?.nome}!</p>
        </div>

        {/* Ganhos Mensais */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-green-900">Ganhos do Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                R$ {ganhos?.ganhos.toFixed(2) || '0,00'}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-blue-900">Serviços Completos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">
                {ganhos?.pedidosCompletos || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-purple-900">Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">
                {ganhos?.mes || 'N/A'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Botão Resgatar Saldo */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full md:w-auto">
              <DollarSign className="w-4 h-4 mr-2" />
              Resgatar Saldo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Resgatar Saldo</DialogTitle>
              <DialogDescription>
                Insira seus dados para resgatar o saldo para sua conta
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleResgatarSaldo} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="chave-pix" className="text-sm font-medium">
                  Chave PIX
                </label>
                <Input
                  id="chave-pix"
                  placeholder="seu@email.com ou CPF"
                  value={chavePix}
                  onChange={(e) => setChavePix(e.target.value)}
                  disabled={resgatandoSaldo}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="valor-resgate" className="text-sm font-medium">
                  Valor a Resgatar
                </label>
                <Input
                  id="valor-resgate"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  value={valorResgate}
                  onChange={(e) => setValorResgate(e.target.value)}
                  disabled={resgatandoSaldo}
                />
              </div>

              <Button type="submit" className="w-full" disabled={resgatandoSaldo}>
                {resgatandoSaldo && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Resgatar
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Pedidos Pendentes */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Pedidos Recebidos</h2>

          {pedidos.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  Nenhum pedido pendente no momento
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
                        <CardTitle className="text-lg">Pedido #{pedido.id.slice(0, 8)}</CardTitle>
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
                    <div className="space-y-4">
                      {pedido.descricao && (
                        <p className="text-sm text-muted-foreground">{pedido.descricao}</p>
                      )}
                      <p className="text-lg font-semibold text-primary">
                        R$ {pedido.valor.toFixed(2)}
                      </p>
                      {pedido.status === 'pendente' && (
                        <Button
                          onClick={() => handleAceitarPedido(pedido.id)}
                          disabled={aceitandoPedido === pedido.id}
                          className="w-full"
                        >
                          {aceitandoPedido === pedido.id && (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          )}
                          <Check className="w-4 h-4 mr-2" />
                          Aceitar Pedido
                        </Button>
                      )}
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
