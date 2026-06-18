import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { prestadorAPI, pedidosAPI, carteiraAPI, GanhosMensal, Pedido, Servico, Transacao } from '@/services/api';
import { toast } from 'sonner';
import {
  Loader2, Check, DollarSign, Plus, Pencil, Trash2,
  Star, TrendingUp, Package, Clock, CheckCircle, XCircle,
  Wallet, ArrowUpCircle, ArrowDownCircle, List
} from 'lucide-react';
import { Layout } from '@/components/Layout';

const CATEGORIAS = [
  'Banho e Tosa',
  'Veterinário',
  'Adestramento',
  'Passeio',
  'Pet Sitter',
  'Hotel Pet',
  'Transporte',
  'Outros',
];

const statusLabel: Record<string, string> = {
  pendente: 'Pendente',
  aceito: 'Aceito',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

const statusColor: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-800',
  aceito: 'bg-blue-100 text-blue-800',
  concluido: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-800',
};

export default function DashboardPrestador() {
  const { usuario } = useAuth();

  // Dados gerais
  const [ganhos, setGanhos] = useState<GanhosMensal | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados de ação
  const [aceitandoPedido, setAceitandoPedido] = useState<string | null>(null);
  const [concluindoPedido, setConcluindoPedido] = useState<string | null>(null);
  const [removendoServico, setRemovendoServico] = useState<string | null>(null);

  // Dialog Resgatar Saldo
  const [dialogResgateOpen, setDialogResgateOpen] = useState(false);
  const [resgatandoSaldo, setResgatandoSaldo] = useState(false);
  const [chavePix, setChavePix] = useState('');
  const [valorResgate, setValorResgate] = useState('');

  // Dialog Novo/Editar Serviço
  const [dialogServicoOpen, setDialogServicoOpen] = useState(false);
  const [servicoEditando, setServicoEditando] = useState<Servico | null>(null);
  const [salvandoServico, setSalvandoServico] = useState(false);
  const [formServico, setFormServico] = useState({
    titulo: '',
    descricao: '',
    preco: '',
    categoria: '',
  });

  useEffect(() => {
    if (!usuario) return;
    carregarDados();
  }, [usuario]);

  const carregarDados = async () => {
    if (!usuario) return;
    setLoading(true);
    try {
      const [ganhosRes, pedidosRes, servicosRes, transacoesRes] = await Promise.all([
        prestadorAPI.getGanhosMensal(usuario.id),
        prestadorAPI.getPedidos(usuario.id),
        prestadorAPI.getServicos(usuario.id),
        carteiraAPI.getHistorico(usuario.id),
      ]);
      setGanhos(ganhosRes.data.data);
      setPedidos(pedidosRes.data.data || []);
      setServicos(servicosRes.data.data || []);
      setTransacoes(transacoesRes.data.data || []);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do painel');
    } finally {
      setLoading(false);
    }
  };

  // =============================================
  // Handlers de Pedidos
  // =============================================
  const handleAceitarPedido = async (pedidoId: string) => {
    setAceitandoPedido(pedidoId);
    try {
      const res = await pedidosAPI.aceitarPedido(pedidoId);
      toast.success(res.data.message || 'Pedido aceito com sucesso!');
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao aceitar pedido');
    } finally {
      setAceitandoPedido(null);
    }
  };

  const handleConcluirPedido = async (pedidoId: string) => {
    setConcluindoPedido(pedidoId);
    try {
      const res = await pedidosAPI.concluirPedido(pedidoId);
      toast.success(res.data.message || 'Pedido concluído! Pagamento liberado.');
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao concluir pedido');
    } finally {
      setConcluindoPedido(null);
    }
  };

  // =============================================
  // Handlers de Saque
  // =============================================
  const handleResgatarSaldo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valorResgate || parseFloat(valorResgate) <= 0) {
      toast.error('Digite um valor válido');
      return;
    }
    if (!chavePix.trim()) {
      toast.error('Digite uma chave PIX válida');
      return;
    }
    if (!usuario) return;

    setResgatandoSaldo(true);
    try {
      await carteiraAPI.resgatarSaldo(usuario.id, parseFloat(valorResgate), chavePix);
      toast.success('Solicitação de saque enviada! Aguarde aprovação do administrador.');
      setChavePix('');
      setValorResgate('');
      setDialogResgateOpen(false);
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao solicitar saque');
    } finally {
      setResgatandoSaldo(false);
    }
  };

  // =============================================
  // Handlers de Serviços
  // =============================================
  const abrirDialogNovoServico = () => {
    setServicoEditando(null);
    setFormServico({ titulo: '', descricao: '', preco: '', categoria: '' });
    setDialogServicoOpen(true);
  };

  const abrirDialogEditarServico = (servico: Servico) => {
    setServicoEditando(servico);
    setFormServico({
      titulo: servico.titulo,
      descricao: servico.descricao,
      preco: String(servico.preco),
      categoria: servico.categoria,
    });
    setDialogServicoOpen(true);
  };

  const handleSalvarServico = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formServico.titulo || !formServico.descricao || !formServico.preco || !formServico.categoria) {
      toast.error('Preencha todos os campos');
      return;
    }
    if (!usuario) return;

    setSalvandoServico(true);
    try {
      const dados = {
        titulo: formServico.titulo,
        descricao: formServico.descricao,
        preco: parseFloat(formServico.preco),
        categoria: formServico.categoria,
      };

      if (servicoEditando) {
        const res = await prestadorAPI.atualizarServico(usuario.id, servicoEditando.id, dados);
        toast.success(res.data.message || 'Serviço atualizado!');
      } else {
        const res = await prestadorAPI.criarServico(usuario.id, dados);
        toast.success(res.data.message || 'Serviço criado com sucesso!');
      }

      setDialogServicoOpen(false);
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao salvar serviço');
    } finally {
      setSalvandoServico(false);
    }
  };

  const handleToggleStatusServico = async (servico: Servico) => {
    if (!usuario) return;
    const novoStatus = servico.status === 'ativo' ? 'inativo' : 'ativo';
    try {
      await prestadorAPI.atualizarServico(usuario.id, servico.id, { status: novoStatus });
      toast.success(`Serviço ${novoStatus === 'ativo' ? 'ativado' : 'desativado'} com sucesso!`);
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao alterar status');
    }
  };

  const handleRemoverServico = async (servicoId: string) => {
    if (!usuario) return;
    setRemovendoServico(servicoId);
    try {
      const res = await prestadorAPI.removerServico(usuario.id, servicoId);
      toast.success(res.data.message || 'Serviço removido!');
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao remover serviço');
    } finally {
      setRemovendoServico(null);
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
      <div className="space-y-12">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2rem] border-2 border-gray-50 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#F28020] rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {usuario?.nome?.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#1A202C]">Painel do Prestador 👋</h1>
              <p className="text-gray-500">Gerencie seus serviços e acompanhe seus ganhos.</p>
            </div>
          </div>
          
          <Button onClick={abrirDialogNovoServico} className="bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-14 px-8 font-bold shadow-lg shadow-orange-200">
            <Plus className="w-5 h-5 mr-2" />
            NOVO SERVIÇO
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-2 border-gray-50 rounded-[2rem] p-6 bg-white shadow-sm">
            <div className="flex flex-col gap-4">
              <div className="bg-green-100 p-3 rounded-2xl w-fit text-green-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Ganhos do Mês</p>
                <p className="text-3xl font-black text-[#1A202C]">R$ {(ganhos?.totalGanhoMes ?? 0).toFixed(2)}</p>
              </div>
            </div>
          </Card>

          <Card className="border-2 border-gray-50 rounded-[2rem] p-6 bg-white shadow-sm">
            <div className="flex flex-col gap-4">
              <div className="bg-blue-100 p-3 rounded-2xl w-fit text-blue-600">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Saldo na Carteira</p>
                <p className="text-3xl font-black text-[#1A202C]">R$ {(ganhos?.saldoCarteira ?? 0).toFixed(2)}</p>
              </div>
            </div>
          </Card>

          <Card className="border-2 border-gray-50 rounded-[2rem] p-6 bg-white shadow-sm">
            <div className="flex flex-col gap-4">
              <div className="bg-yellow-100 p-3 rounded-2xl w-fit text-yellow-600">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Pedidos Pendentes</p>
                <p className="text-3xl font-black text-[#1A202C]">
                  {ganhos?.pedidosPendentes?.length ?? pedidos.filter(p => p.status === 'pendente').length}
                </p>
              </div>
            </div>
          </Card>

          <Card className="border-2 border-gray-50 rounded-[2rem] p-6 bg-white shadow-sm">
            <div className="flex flex-col gap-4">
              <div className="bg-purple-100 p-3 rounded-2xl w-fit text-purple-600">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Avaliação Média</p>
                <p className="text-3xl font-black text-[#1A202C]">
                  {ganhos?.mediaAvaliacoes?.toFixed(1) ?? '—'}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Botão Solicitar Saque */}
        <div className="flex justify-end">
          <Dialog open={dialogResgateOpen} onOpenChange={setDialogResgateOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-green-500 text-green-700 hover:bg-green-50">
                <DollarSign className="w-4 h-4 mr-2" />
                Solicitar Saque
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Solicitar Saque</DialogTitle>
                <DialogDescription>
                  Saldo disponível: <strong>R$ {(ganhos?.saldoCarteira ?? 0).toFixed(2)}</strong>.
                  A solicitação será analisada pelo administrador.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleResgatarSaldo} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="chave-pix" className="text-sm font-medium">Chave PIX</label>
                  <Input
                    id="chave-pix"
                    placeholder="seu@email.com ou CPF"
                    value={chavePix}
                    onChange={(e) => setChavePix(e.target.value)}
                    disabled={resgatandoSaldo}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="valor-resgate" className="text-sm font-medium">Valor a Sacar (R$)</label>
                  <Input
                    id="valor-resgate"
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    min="0.01"
                    max={ganhos?.saldoCarteira ?? undefined}
                    value={valorResgate}
                    onChange={(e) => setValorResgate(e.target.value)}
                    disabled={resgatandoSaldo}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={resgatandoSaldo}>
                  {resgatandoSaldo && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Solicitar Saque
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Abas Principais */}
        <Tabs defaultValue="pedidos" className="w-full">
          <TabsList className="flex justify-start gap-8 bg-transparent border-b border-gray-100 rounded-none h-auto p-0 mb-8">
            <TabsTrigger value="pedidos" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-[#F28020] rounded-none px-0 pb-4 text-gray-500 data-[state=active]:text-[#1A202C] font-bold text-lg">
              Pedidos ({pedidos.length})
            </TabsTrigger>
            <TabsTrigger value="servicos" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-[#F28020] rounded-none px-0 pb-4 text-gray-500 data-[state=active]:text-[#1A202C] font-bold text-lg">
              Meus Serviços ({servicos.length})
            </TabsTrigger>
            <TabsTrigger value="extrato" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-[#F28020] rounded-none px-0 pb-4 text-gray-500 data-[state=active]:text-[#1A202C] font-bold text-lg">
              Extrato Financeiro
            </TabsTrigger>
          </TabsList>

          {/* ABA: PEDIDOS */}
          <TabsContent value="pedidos" className="space-y-4 mt-4">
            {pedidos.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  Nenhum pedido recebido ainda.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {pedidos.map((pedido) => (
                  <Card key={pedido.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div>
                          <CardTitle className="text-lg">{pedido.servicoTitulo || `Pedido #${String(pedido.id).slice(0, 8)}`}</CardTitle>
                          <CardDescription>
                            Cliente: {pedido.clienteNome} &bull; {new Date(pedido.dataSolicitacao).toLocaleDateString('pt-BR')}
                          </CardDescription>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor[pedido.status] || 'bg-gray-100 text-gray-800'}`}>
                          {statusLabel[pedido.status] || pedido.status}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <p className="text-xl font-bold text-primary">
                          R$ {(pedido.valorTotal ?? pedido.valor ?? 0).toFixed(2)}
                        </p>
                        <div className="flex gap-2">
                          {pedido.status === 'pendente' && (
                            <Button
                              size="sm"
                              onClick={() => handleAceitarPedido(String(pedido.id))}
                              disabled={aceitandoPedido === String(pedido.id)}
                            >
                              {aceitandoPedido === String(pedido.id)
                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                : <Check className="w-4 h-4 mr-1" />}
                              Aceitar
                            </Button>
                          )}
                          {pedido.status === 'aceito' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-green-500 text-green-700"
                              onClick={() => handleConcluirPedido(String(pedido.id))}
                              disabled={concluindoPedido === String(pedido.id)}
                            >
                              {concluindoPedido === String(pedido.id)
                                ? <Loader2 className="w-4 h-4 animate-spin" />
                                : <CheckCircle className="w-4 h-4 mr-1" />}
                              Concluir
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ABA: MEUS SERVIÇOS */}
          <TabsContent value="servicos" className="space-y-4 mt-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">{servicos.filter(s => s.status === 'ativo').length} serviços ativos</p>
              <Button size="sm" onClick={abrirDialogNovoServico}>
                <Plus className="w-4 h-4 mr-1" />
                Adicionar Serviço
              </Button>
            </div>
            {servicos.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  Você ainda não cadastrou nenhum serviço.
                  <br />
                  <Button variant="link" onClick={abrirDialogNovoServico} className="mt-2">
                    Criar meu primeiro serviço
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {servicos.map((servico) => (
                  <Card key={servico.id} className={servico.status === 'inativo' ? 'opacity-60' : ''}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">{servico.titulo}</CardTitle>
                        <Badge variant={servico.status === 'ativo' ? 'default' : 'secondary'}>
                          {servico.status === 'ativo' ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </div>
                      <CardDescription className="text-xs">{servico.categoria}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{servico.descricao}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-bold text-primary">R$ {(servico.preco ?? 0).toFixed(2)}</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => abrirDialogEditarServico(servico)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleStatusServico(servico)}
                          >
                            {servico.status === 'ativo'
                              ? <XCircle className="w-4 h-4 text-orange-500" />
                              : <CheckCircle className="w-4 h-4 text-green-500" />}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoverServico(String(servico.id))}
                            disabled={removendoServico === String(servico.id)}
                          >
                            {removendoServico === String(servico.id)
                              ? <Loader2 className="w-4 h-4 animate-spin" />
                              : <Trash2 className="w-4 h-4 text-red-500" />}
                          </Button>
                        </div>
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

      {/* Dialog Criar/Editar Serviço */}
      <Dialog open={dialogServicoOpen} onOpenChange={setDialogServicoOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{servicoEditando ? 'Editar Serviço' : 'Novo Serviço'}</DialogTitle>
            <DialogDescription>
              {servicoEditando ? 'Atualize as informações do serviço.' : 'Preencha os dados para criar um novo serviço.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSalvarServico} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Título do Serviço</label>
              <Input
                placeholder="Ex: Banho e Tosa Completo"
                value={formServico.titulo}
                onChange={(e) => setFormServico({ ...formServico, titulo: e.target.value })}
                disabled={salvandoServico}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Descrição</label>
              <Textarea
                placeholder="Descreva o serviço oferecido..."
                value={formServico.descricao}
                onChange={(e) => setFormServico({ ...formServico, descricao: e.target.value })}
                disabled={salvandoServico}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Preço (R$)</label>
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  value={formServico.preco}
                  onChange={(e) => setFormServico({ ...formServico, preco: e.target.value })}
                  disabled={salvandoServico}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Categoria</label>
                <Select
                  value={formServico.categoria}
                  onValueChange={(v) => setFormServico({ ...formServico, categoria: v })}
                  disabled={salvandoServico}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIAS.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setDialogServicoOpen(false)} disabled={salvandoServico}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1" disabled={salvandoServico}>
                {salvandoServico && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {servicoEditando ? 'Salvar Alterações' : 'Criar Serviço'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
