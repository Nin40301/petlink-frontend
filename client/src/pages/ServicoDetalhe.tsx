import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { pedidosAPI, servicosAPI, carteiraAPI, avaliacoesAPI, Servico } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Star, Wallet, AlertTriangle, User, Tag, DollarSign } from 'lucide-react';
import { Layout } from '@/components/Layout';

export default function ServicoDetalhe() {
  const { usuario } = useAuth();
  const [, setLocation] = useLocation();
  const [, params] = useRoute('/servicos/:id');

  const [servico, setServico] = useState<Servico | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<any[]>([]);
  const [saldo, setSaldo] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [contratando, setContratando] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const servicoId = params?.id;

  useEffect(() => {
    if (!servicoId) return;
    carregarServico();
  }, [servicoId]);

  useEffect(() => {
    if (usuario?.tipo === 'cliente') {
      carteiraAPI.getSaldo(usuario.id)
        .then(res => setSaldo(res.data.data?.saldo ?? 0))
        .catch(() => setSaldo(0));
    }
  }, [usuario]);

  const carregarServico = async () => {
    setLoading(true);
    try {
      const res = await servicosAPI.getServico(servicoId!);
      setServico(res.data.data);

      // Carregar avaliações do serviço
      try {
        const avalRes = await avaliacoesAPI.getAvaliacoesPorServico(servicoId!);
        setAvaliacoes((avalRes.data as any)?.data || []);
      } catch {
        setAvaliacoes([]);
      }
    } catch (error: any) {
      toast.error('Serviço não encontrado');
      setLocation('/home');
    } finally {
      setLoading(false);
    }
  };

  const handleContratar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!usuario) {
      toast.error('Você precisa estar logado');
      setLocation('/login');
      return;
    }

    if (usuario.tipo !== 'cliente') {
      toast.error('Apenas clientes podem contratar serviços');
      return;
    }

    if (!servico) return;

    // Validar saldo antes de contratar
    if (saldo < servico.preco) {
      toast.error(
        `Saldo insuficiente. Você tem R$ ${saldo.toFixed(2)} mas o serviço custa R$ ${servico.preco.toFixed(2)}. Adicione saldo na sua carteira.`,
        { duration: 5000 }
      );
      setDialogOpen(false);
      setLocation('/dashboard/cliente');
      return;
    }

    setContratando(true);
    try {
      const res = await pedidosAPI.criarPedido(usuario.id, String(servico.id));
      toast.success(res.data.message || 'Serviço contratado com sucesso! O valor foi debitado da sua carteira.');
      setDialogOpen(false);
      setLocation('/dashboard/cliente');
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Erro ao contratar serviço';
      toast.error(msg);
    } finally {
      setContratando(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-[#F28020]" />
        </div>
      </Layout>
    );
  }

  if (!servico) return null;

  const saldoInsuficiente = usuario?.tipo === 'cliente' && saldo < servico.preco;
  const mediaAvaliacoes = avaliacoes.length > 0
    ? (avaliacoes.reduce((acc, a) => acc + a.nota, 0) / avaliacoes.length).toFixed(1)
    : null;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Breadcrumb / Voltar */}
        <Button variant="ghost" onClick={() => setLocation('/home')} className="text-[#F28020] hover:text-[#D96D10] hover:bg-[#F28020]/10 rounded-full">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Serviços
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Coluna Esquerda: Imagem e Descrição */}
          <div className="lg:col-span-2 space-y-8">
            <div className="aspect-video bg-gray-100 rounded-[2.5rem] overflow-hidden shadow-lg">
              <img 
                src={`https://images.unsplash.com/photo-${servico.categoria === 'Banho e Tosa' ? '1516734212186-a967f81ad0d7' : servico.categoria === 'Passeio' ? '1534361960057-19889db9621e' : '1548199973-03cce0bbc87b'}?q=80&w=1200&auto=format&fit=crop`}
                className="w-full h-full object-cover"
                alt={servico.titulo}
              />
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Badge className="bg-[#F28020]/10 text-[#F28020] hover:bg-[#F28020]/10 rounded-full px-4 py-1 border-none font-bold">
                  {servico.categoria}
                </Badge>
                {mediaAvaliacoes && (
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-bold text-[#1A202C]">{mediaAvaliacoes}</span>
                    <span className="text-xs text-gray-400">({avaliacoes.length} avaliações)</span>
                  </div>
                )}
              </div>

              <h1 className="text-5xl font-black text-[#1A202C]">{servico.titulo}</h1>
              
              <div className="flex items-center gap-3 pt-2">
                <div className="w-12 h-12 bg-[#F28020] rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {servico.prestadorNome?.charAt(0)}
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Prestador</p>
                  <p className="text-lg font-bold text-[#1A202C]">{servico.prestadorNome}</p>
                </div>
              </div>

              <div className="pt-8 border-t border-gray-100">
                <h3 className="text-2xl font-bold text-[#1A202C] mb-4">Sobre o serviço</h3>
                <p className="text-gray-500 text-lg leading-relaxed">{servico.descricao}</p>
              </div>

              {/* Avaliações */}
              <div className="pt-12">
                <h3 className="text-2xl font-bold text-[#1A202C] mb-8">
                  Avaliações dos clientes {avaliacoes.length > 0 && `(${avaliacoes.length})`}
                </h3>
                {avaliacoes.length === 0 ? (
                  <div className="bg-gray-50 p-8 rounded-[2rem] text-center">
                    <p className="text-gray-400">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>
                  </div>
                ) : (
                  <div className="grid gap-6">
                    {avaliacoes.map((av: any) => (
                      <Card key={av.id} className="border-2 border-gray-50 rounded-[2rem] p-6 shadow-sm">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-400">
                              {av.clienteNome?.charAt(0) || 'C'}
                            </div>
                            <div>
                              <p className="font-bold text-[#1A202C]">{av.clienteNome || 'Cliente'}</p>
                              <div className="flex gap-0.5 mt-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3 h-3 ${star <= av.nota ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-gray-400 font-medium">
                            {new Date(av.dataAvaliacao || av.createdAt).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                        {av.comentario && (
                          <p className="text-gray-500 leading-relaxed">{av.comentario}</p>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Coluna Direita: Card de Preço e Ação */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="border-2 border-gray-100 rounded-[2.5rem] p-8 shadow-xl shadow-gray-100 bg-white">
                <div className="space-y-8">
                  <div>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mb-1">Preço do serviço</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-[#1A202C]">R$</span>
                      <span className="text-5xl font-black text-[#F28020]">{servico.preco.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Aviso de saldo insuficiente */}
                  {saldoInsuficiente && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl space-y-3">
                      <div className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="w-5 h-5" />
                        <p className="font-bold text-sm">Saldo insuficiente</p>
                      </div>
                      <p className="text-xs text-red-500">
                        Seu saldo atual é <strong>R$ {saldo.toFixed(2)}</strong>. Adicione saldo para contratar.
                      </p>
                      <Button
                        variant="link"
                        className="p-0 h-auto text-[#F28020] font-bold text-xs"
                        onClick={() => setLocation('/dashboard/cliente')}
                      >
                        IR PARA CARTEIRA →
                      </Button>
                    </div>
                  )}

                  {/* Saldo disponível (para clientes) */}
                  {usuario?.tipo === 'cliente' && !saldoInsuficiente && (
                    <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-100 rounded-2xl">
                      <Wallet className="w-5 h-5 text-green-600" />
                      <p className="text-xs text-green-700 font-medium">
                        Saldo disponível: <strong>R$ {saldo.toFixed(2)}</strong>
                      </p>
                    </div>
                  )}

                  {/* Botão Contratar */}
                  {usuario && usuario.tipo === 'cliente' && (
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-16 text-xl font-black shadow-lg shadow-orange-200 uppercase tracking-widest" disabled={saldoInsuficiente}>
                          {saldoInsuficiente ? 'SALDO INSUFICIENTE' : 'CONTRATAR AGORA'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-[2.5rem] p-10 max-w-md border-none">
                        <DialogHeader className="space-y-4 text-center">
                          <DialogTitle className="text-3xl font-black text-[#1A202C]">Confirmar Pedido</DialogTitle>
                          <DialogDescription className="text-lg">
                            Revise os detalhes da contratação.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-8 space-y-4">
                          <div className="flex justify-between items-center py-4 border-b border-gray-100">
                            <span className="text-gray-400 font-bold uppercase tracking-widest text-xs">Serviço</span>
                            <span className="font-bold text-[#1A202C]">{servico.titulo}</span>
                          </div>
                          <div className="flex justify-between items-center py-4 border-b border-gray-100">
                            <span className="text-gray-400 font-bold uppercase tracking-widest text-xs">Valor</span>
                            <span className="font-black text-[#F28020] text-xl">R$ {servico.preco.toFixed(2)}</span>
                          </div>
                        </div>
                        <form onSubmit={handleContratar} className="space-y-6">
                          <p className="text-xs text-gray-400 text-center leading-relaxed">
                            Ao confirmar, o valor será debitado da sua carteira. O pagamento é garantido pelo PetLink.
                          </p>
                          <div className="flex flex-col gap-4">
                            <Button type="submit" className="w-full bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full h-14 font-black uppercase tracking-widest" disabled={contratando}>
                              {contratando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              CONFIRMAR E PAGAR
                            </Button>
                            <Button type="button" variant="ghost" className="w-full rounded-full h-14 font-bold text-gray-400" onClick={() => setDialogOpen(false)} disabled={contratando}>
                              CANCELAR
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}

                  {!usuario && (
                    <Button className="w-full bg-[#1A202C] hover:bg-black text-white rounded-full h-16 text-xl font-black shadow-lg uppercase tracking-widest" onClick={() => setLocation('/login')}>
                      FAZER LOGIN
                    </Button>
                  )}

                  {usuario && usuario.tipo !== 'cliente' && (
                    <div className="p-4 bg-gray-50 rounded-2xl text-center">
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                        Apenas clientes podem contratar
                      </p>
                    </div>
                  )}
                </div>
              </Card>
              
              <div className="bg-[#F28020]/5 p-6 rounded-[2rem] border-2 border-[#F28020]/10">
                <div className="flex items-center gap-3 mb-3 text-[#F28020]">
                  <CheckCircle className="w-5 h-5" />
                  <p className="font-bold text-sm">Garantia PetLink</p>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Seu dinheiro fica seguro conosco até que o serviço seja concluído e você esteja satisfeito.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function CheckCircle(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
