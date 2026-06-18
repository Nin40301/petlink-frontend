import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { carteiraAPI, pedidosAPI, avaliacoesAPI, Pedido, Transacao } from '@/services/api';
import { toast } from 'sonner';
import {
  Loader2, Plus, CreditCard, QrCode, XCircle,
  Star, Wallet, Package, ArrowUpCircle, ArrowDownCircle,
  AlertTriangle, CheckCircle
} from 'lucide-react';
import { Layout } from '@/components/Layout';

const statusLabel: Record<string, string> = {
  pendente: 'Pendente',
  aceito: 'Em andamento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

const statusColor: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-800',
  aceito: 'bg-blue-100 text-blue-800',
  concluido: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-800',
};

export default function DashboardCliente() {
  const { usuario } = useAuth();
  const [, setLocation] = useLocation();

  const [saldo, setSaldo] = useState<number>(0);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog Adicionar Saldo
  const [dialogSaldoOpen, setDialogSaldoOpen] = useState(false);
  const [adicionandoSaldo, setAdicionandoSaldo] = useState(false);
  const [valor, setValor] = useState('');
  const [metodo, setMetodo] = useState<'pix' | 'cartao'>('pix');

  // Dialog Cancelar Pedido
  const [pedidoCancelar, setPedidoCancelar] = useState<Pedido | null>(null);
  const [cancelando, setCancelando] = useState(false);

  // Dialog Avaliar Pedido
  const [pedidoAvaliar, setPedidoAvaliar] = useState<Pedido | null>(null);
  const [avaliando, setAvaliando] = useState(false);
  const [notaAvaliacao, setNotaAvaliacao] = useState(5);
  const [comentarioAvaliacao, setComentarioAvaliacao] = useState('');

  useEffect(() => {
    if (!usuario) return;
    carregarDados();
  }, [usuario]);

  const fetchSaldo = async () => {
    if (!usuario) return;
    try {
      const carteiraRes = await carteiraAPI.getSaldo(usuario.id);
      setSaldo(carteiraRes.data.data?.saldo ?? 0);
    } catch (error: any) {
      console.error('Erro ao carregar saldo:', error);
    }
  };

  const carregarDados = async () => {
    if (!usuario) return;
    setLoading(true);
    try {
      const [carteiraRes, pedidosRes, transacoesRes] = await Promise.all([
        carteiraAPI.getSaldo(usuario.id),
        pedidosAPI.getPedidosCliente(usuario.id),
        carteiraAPI.getHistorico(usuario.id),
      ]);
      setSaldo(carteiraRes.data.data?.saldo ?? 0);
      setPedidos(pedidosRes.data.data || []);
      setTransacoes(transacoesRes.data.data || []);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do painel');
    } finally {
      setLoading(false);
    }
  };

  // =============================================
  // Adicionar Saldo
  // =============================================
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
      setDialogSaldoOpen(false);
      // Atualizar apenas o saldo
      await fetchSaldo();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao adicionar saldo');
    } finally {
      setAdicionandoSaldo(false);
    }
  };

  // =============================================
  // Cancelar Pedido
  // =============================================
  const handleCancelarPedido = async () => {
    if (!pedidoCancelar) return;
    setCancelando(true);
    try {
      const res = await pedidosAPI.cancelarPedido(String(pedidoCancelar.id));
      toast.success(res.data.message || 'Pedido cancelado e valor estornado!');
      setPedidoCancelar(null);
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao cancelar pedido');
    } finally {
      setCancelando(false);
    }
  };

  // =============================================
  // Avaliar Pedido
  // =============================================
  const handleAvaliarPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pedidoAvaliar) return;
    setAvaliando(true);
    try {
      await avaliacoesAPI.criarAvaliacao(String(pedidoAvaliar.id), notaAvaliacao, comentarioAvaliacao);
      toast.success('Avaliação enviada! Obrigado pelo feedback.');
      setPedidoAvaliar(null);
      setNotaAvaliacao(5);
      setComentarioAvaliacao('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao enviar avaliação');
    } finally {
      setAvaliando(false);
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

  const pedidosAtivos = pedidos.filter(p => p.status !== 'cancelado' && p.status !== 'concluido');
  const pedidosConcluidos = pedidos.filter(p => p.status === 'concluido');

  return (
    <Layout>
      <div className="space-y-12">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2rem] border-2 border-gray-50 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#F28020] rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {usuario?.nome?.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#1A202C]">Olá, {usuario?.nome}! 👋</h1>
              <p className="text-gray-500">Que bom ter você e seu pet de volta.</p>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="bg-[#F28020]/10 p-4 rounded-2xl flex items-center gap-4 border border-[#F28020]/20">
              <div className="bg-[#F28020] p-2 rounded-xl text-white">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-[#F28020] font-bold uppercase tracking-wider">Saldo Disponível</p>
                <p className="text-2xl font-black text-[#1A202C]">R$ {saldo.toFixed(2)}</p>
              </div>
            </div>
            
            <Dialog open={dialogSaldoOpen} onOpenChange={setDialogSaldoOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-14 px-8 font-bold shadow-lg shadow-orange-200">
                  <Plus className="w-5 h-5 mr-2" />
                  ADICIONAR SALDO
                </Button>
              </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Adicionar Saldo</DialogTitle>
                    <DialogDescription>
                      Escolha o método de pagamento e o valor a depositar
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
                        <TabsContent value="pix" className="mt-4">
                          <div className="bg-muted p-4 rounded-lg text-center">
                            <p className="text-sm text-muted-foreground mb-2">QR Code PIX (Simulado)</p>
                            <div className="bg-white p-4 rounded inline-block">
                              <div className="w-32 h-32 bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center">
                                <QrCode className="w-12 h-12 text-gray-500" />
                              </div>
                            </div>
                          </div>
                        </TabsContent>
                        <TabsContent value="cartao" className="space-y-3 mt-4">
                          <Input placeholder="1234 5678 9012 3456" />
                          <div className="grid grid-cols-2 gap-3">
                            <Input placeholder="MM/YY" />
                            <Input placeholder="CVV" type="password" maxLength={4} />
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="valor" className="text-sm font-medium">Valor (R$)</label>
                      <Input
                        id="valor"
                        type="number"
                        placeholder="0.00"
                        step="0.01"
                        min="0.01"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        disabled={adicionandoSaldo}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={adicionandoSaldo}>
                      {adicionandoSaldo && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Confirmar Depósito
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
        </div>

        {/* Abas */}
        <Tabs defaultValue="ativos" className="w-full">
          <TabsList className="flex justify-start gap-8 bg-transparent border-b border-gray-100 rounded-none h-auto p-0 mb-8">
            <TabsTrigger value="ativos" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-[#F28020] rounded-none px-0 pb-4 text-gray-500 data-[state=active]:text-[#1A202C] font-bold text-lg">
              Pedidos Ativos ({pedidosAtivos.length})
            </TabsTrigger>
            <TabsTrigger value="historico" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-[#F28020] rounded-none px-0 pb-4 text-gray-500 data-[state=active]:text-[#1A202C] font-bold text-lg">
              Histórico ({pedidosConcluidos.length})
            </TabsTrigger>
            <TabsTrigger value="extrato" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-[#F28020] rounded-none px-0 pb-4 text-gray-500 data-[state=active]:text-[#1A202C] font-bold text-lg">
              Extrato Financeiro
            </TabsTrigger>
          </TabsList>

          {/* ABA: PEDIDOS ATIVOS */}
          <TabsContent value="ativos" className="space-y-4 mt-4">
            {pedidosAtivos.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  Nenhum serviço ativo no momento.
                  <br />
                  <Button variant="link" onClick={() => setLocation('/home')} className="mt-2">
                    Contratar um serviço
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {pedidosAtivos.map((pedido) => (
                  <Card key={pedido.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-base">{pedido.servicoTitulo || `Pedido #${String(pedido.id).slice(0, 8)}`}</CardTitle>
                          <CardDescription>
                            Prestador: {pedido.prestadorNome} &bull; {new Date(pedido.dataSolicitacao).toLocaleDateString('pt-BR')}
                          </CardDescription>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor[pedido.status]}`}>
                          {statusLabel[pedido.status]}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <p className="text-xl font-bold text-primary">
                          R$ {(pedido.valorTotal ?? pedido.valor ?? 0).toFixed(2)}
                        </p>
                        {(pedido.status === 'pendente' || pedido.status === 'aceito') && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-400 text-red-600 hover:bg-red-50"
                            onClick={() => setPedidoCancelar(pedido)}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Cancelar
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ABA: HISTÓRICO */}
          <TabsContent value="historico" className="space-y-4 mt-4">
            {pedidosConcluidos.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  Nenhum serviço concluído ainda.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {pedidosConcluidos.map((pedido) => (
                  <Card key={pedido.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-base">{pedido.servicoTitulo || `Pedido #${String(pedido.id).slice(0, 8)}`}</CardTitle>
                          <CardDescription>
                            Prestador: {pedido.prestadorNome} &bull; {new Date(pedido.dataSolicitacao).toLocaleDateString('pt-BR')}
                          </CardDescription>
                        </div>
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          Concluído
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <p className="text-xl font-bold text-primary">
                          R$ {(pedido.valorTotal ?? pedido.valor ?? 0).toFixed(2)}
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPedidoAvaliar(pedido)}
                        >
                          <Star className="w-4 h-4 mr-1 text-yellow-500" />
                          Avaliar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ABA: EXTRATO */}
          <TabsContent value="extrato" className="space-y-4 mt-4">
            {transacoes.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  Nenhuma transação registrada.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {transacoes.map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                    <div className="flex items-center gap-3">
                      {t.tipo === 'entrada'
                        ? <ArrowUpCircle className="w-5 h-5 text-green-500 shrink-0" />
                        : <ArrowDownCircle className="w-5 h-5 text-red-500 shrink-0" />}
                      <div>
                        <p className="text-sm font-medium">{t.descricao}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(t.dataTransacao).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <p className={`font-bold text-sm ${t.tipo === 'entrada' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.tipo === 'entrada' ? '+' : '-'} R$ {t.valor.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialog Confirmar Cancelamento */}
      <Dialog open={!!pedidoCancelar} onOpenChange={(open) => !open && setPedidoCancelar(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Cancelar Pedido
            </DialogTitle>
            <DialogDescription>
              Tem certeza que deseja cancelar o pedido de <strong>{pedidoCancelar?.servicoTitulo}</strong>?
              <br />
              O valor de <strong>R$ {(pedidoCancelar?.valorTotal ?? pedidoCancelar?.valor ?? 0).toFixed(2)}</strong> será estornado para sua carteira.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-2">
            <Button variant="outline" className="flex-1" onClick={() => setPedidoCancelar(null)} disabled={cancelando}>
              Voltar
            </Button>
            <Button variant="destructive" className="flex-1" onClick={handleCancelarPedido} disabled={cancelando}>
              {cancelando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Confirmar Cancelamento
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Avaliar Pedido */}
      <Dialog open={!!pedidoAvaliar} onOpenChange={(open) => !open && setPedidoAvaliar(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Avaliar Serviço</DialogTitle>
            <DialogDescription>
              Como foi sua experiência com <strong>{pedidoAvaliar?.servicoTitulo}</strong>?
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAvaliarPedido} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Nota</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNotaAvaliacao(n)}
                    className="p-1"
                  >
                    <Star
                      className={`w-8 h-8 ${n <= notaAvaliacao ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Comentário (opcional)</label>
              <Textarea
                placeholder="Conte sua experiência..."
                value={comentarioAvaliacao}
                onChange={(e) => setComentarioAvaliacao(e.target.value)}
                rows={3}
              />
            </div>
            <div className="flex gap-3">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setPedidoAvaliar(null)}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1" disabled={avaliando}>
                {avaliando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Enviar Avaliação
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
