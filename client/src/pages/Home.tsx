import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { servicosAPI, pedidosAPI, Servico } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, Plus } from 'lucide-react';
import { Layout } from '@/components/Layout';

export default function Home() {
  const { usuario } = useAuth();
  const [, setLocation] = useLocation();
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [loading, setLoading] = useState(true);
  const [contratandoServico, setContratandoServico] = useState<string | null>(null);
  const [descricao, setDescricao] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [servicoSelecionado, setServicoSelecionado] = useState<Servico | null>(null);

  useEffect(() => {
    carregarServicos();
  }, []);

  const carregarServicos = async () => {
    setLoading(true);
    try {
      const response = await servicosAPI.getServicos();
      setServicos(response.data);
    } catch (error: any) {
      console.error('Erro ao carregar serviços:', error);
      toast.error('Erro ao carregar serviços');
    } finally {
      setLoading(false);
    }
  };

  const handleContratar = async (servico: Servico) => {
    if (!usuario) {
      toast.error('Você precisa estar logado para contratar um serviço');
      setLocation('/login');
      return;
    }

    if (usuario.tipo !== 'cliente') {
      toast.error('Apenas clientes podem contratar serviços');
      return;
    }

    setServicoSelecionado(servico);
    setDialogOpen(true);
  };

  const handleConfirmarContratacao = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!usuario || !servicoSelecionado) return;

    setContratandoServico(servicoSelecionado.id);
    try {
      await pedidosAPI.criarPedido(usuario.id, servicoSelecionado.id, descricao);
      toast.success('Serviço contratado com sucesso!');
      setDescricao('');
      setDialogOpen(false);
      setServicoSelecionado(null);
      setLocation('/dashboard/cliente');
    } catch (error: any) {
      console.error('Erro ao contratar serviço:', error);
      toast.error('Erro ao contratar serviço');
    } finally {
      setContratandoServico(null);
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
          <h1 className="text-3xl font-bold">Serviços Disponíveis</h1>
          <p className="text-muted-foreground">
            Encontre o serviço perfeito para seu pet
          </p>
        </div>

        {/* Grid de Serviços */}
        {servicos.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                Nenhum serviço disponível no momento
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicos.map((servico) => (
              <Card key={servico.id} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{servico.nome}</CardTitle>
                      <CardDescription>{servico.categoria}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {servico.descricao}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-primary">
                      R$ {servico.valor.toFixed(2)}
                    </span>
                  </div>
                  <Dialog open={dialogOpen && servicoSelecionado?.id === servico.id} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        className="w-full"
                        onClick={() => handleContratar(servico)}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Contratar
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Contratar {servicoSelecionado?.nome}</DialogTitle>
                        <DialogDescription>
                          Preencha os detalhes do serviço
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleConfirmarContratacao} className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Serviço</label>
                          <Input
                            value={servicoSelecionado?.nome || ''}
                            disabled
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">Valor</label>
                          <Input
                            value={`R$ ${servicoSelecionado?.valor.toFixed(2) || '0,00'}`}
                            disabled
                          />
                        </div>

                        <div className="space-y-2">
                          <label htmlFor="descricao" className="text-sm font-medium">
                            Descrição (opcional)
                          </label>
                          <Textarea
                            id="descricao"
                            placeholder="Descreva detalhes do seu pet ou necessidades específicas..."
                            value={descricao}
                            onChange={(e) => setDescricao(e.target.value)}
                            disabled={contratandoServico === servicoSelecionado?.id}
                            rows={4}
                          />
                        </div>

                        <Button
                          type="submit"
                          className="w-full"
                          disabled={contratandoServico === servicoSelecionado?.id}
                        >
                          {contratandoServico === servicoSelecionado?.id && (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          )}
                          Confirmar Contratação
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
