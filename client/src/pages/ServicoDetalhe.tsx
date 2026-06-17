import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Botão Voltar */}
        <Button variant="ghost" onClick={() => setLocation('/home')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para Serviços
        </Button>

        {/* Detalhes do Serviço */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <CardTitle className="text-3xl">{servico.titulo}</CardTitle>
                <CardDescription className="text-base mt-2 flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  {servico.categoria}
                </CardDescription>
                {servico.prestadorNome && (
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {servico.prestadorNome}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-primary">
                  R$ {servico.preco.toFixed(2)}
                </p>
                {mediaAvaliacoes && (
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{mediaAvaliacoes}</span>
                    <span className="text-xs text-muted-foreground">({avaliacoes.length})</span>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Descrição */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Sobre o Serviço</h3>
              <p className="text-muted-foreground leading-relaxed">{servico.descricao}</p>
            </div>

            {/* Aviso de saldo insuficiente */}
            {saldoInsuficiente && (
              <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">Saldo insuficiente</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Seu saldo atual é <strong>R$ {saldo.toFixed(2)}</strong>. Você precisa de mais{' '}
                    <strong>R$ {(servico.preco - saldo).toFixed(2)}</strong> para contratar este serviço.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2 border-yellow-500 text-yellow-700"
                    onClick={() => setLocation('/dashboard/cliente')}
                  >
                    <Wallet className="w-4 h-4 mr-1" />
                    Adicionar Saldo
                  </Button>
                </div>
              </div>
            )}

            {/* Saldo disponível (para clientes) */}
            {usuario?.tipo === 'cliente' && !saldoInsuficiente && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <Wallet className="w-4 h-4 text-green-600" />
                <p className="text-sm text-green-700">
                  Seu saldo: <strong>R$ {saldo.toFixed(2)}</strong> — suficiente para contratar este serviço.
                </p>
              </div>
            )}

            {/* Avaliações */}
            <div>
              <h3 className="text-lg font-semibold mb-4">
                Avaliações {avaliacoes.length > 0 && `(${avaliacoes.length})`}
              </h3>
              {avaliacoes.length === 0 ? (
                <p className="text-muted-foreground text-sm">Nenhuma avaliação ainda. Seja o primeiro!</p>
              ) : (
                <div className="space-y-4">
                  {avaliacoes.map((av: any) => (
                    <Card key={av.id} className="bg-muted/50">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold text-sm">{av.clienteNome || 'Cliente'}</p>
                            <div className="flex gap-1 mt-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-3 h-3 ${star <= av.nota ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(av.dataAvaliacao || av.createdAt).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                        {av.comentario && (
                          <p className="text-sm text-muted-foreground">{av.comentario}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Botão Contratar */}
            {usuario && usuario.tipo === 'cliente' && (
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full" size="lg" disabled={saldoInsuficiente}>
                    <DollarSign className="w-5 h-5 mr-2" />
                    {saldoInsuficiente ? 'Saldo Insuficiente' : 'Contratar Serviço'}
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirmar Contratação</DialogTitle>
                    <DialogDescription>
                      Revise os detalhes antes de confirmar
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleContratar} className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="text-sm text-muted-foreground">Serviço</span>
                        <span className="text-sm font-medium">{servico.titulo}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="text-sm text-muted-foreground">Prestador</span>
                        <span className="text-sm font-medium">{servico.prestadorNome || '—'}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="text-sm text-muted-foreground">Valor</span>
                        <span className="text-sm font-bold text-primary">R$ {servico.preco.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="text-sm text-muted-foreground">Seu saldo atual</span>
                        <span className="text-sm font-medium">R$ {saldo.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded border border-primary/20">
                        <span className="text-sm text-muted-foreground">Saldo após contratação</span>
                        <span className="text-sm font-bold text-green-600">R$ {(saldo - servico.preco).toFixed(2)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground text-center">
                      O valor será debitado da sua carteira imediatamente. O pagamento ao prestador ocorre após a conclusão do serviço.
                    </p>
                    <div className="flex gap-3">
                      <Button type="button" variant="outline" className="flex-1" onClick={() => setDialogOpen(false)} disabled={contratando}>
                        Cancelar
                      </Button>
                      <Button type="submit" className="flex-1" disabled={contratando}>
                        {contratando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Confirmar
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            )}

            {!usuario && (
              <Button className="w-full" size="lg" onClick={() => setLocation('/login')}>
                Faça Login para Contratar
              </Button>
            )}

            {usuario && usuario.tipo !== 'cliente' && (
              <div className="p-4 bg-muted rounded text-center text-muted-foreground text-sm">
                Apenas clientes podem contratar serviços
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
