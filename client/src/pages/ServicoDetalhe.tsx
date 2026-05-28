import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { pedidosAPI, Servico } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, Star } from 'lucide-react';
import { Layout } from '@/components/Layout';

export default function ServicoDetalhe() {
  const { usuario } = useAuth();
  const [, setLocation] = useLocation();
  const [descricao, setDescricao] = useState('');
  const [contratando, setContratando] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Serviço exemplo (em produção, seria carregado da API)
  const servicoExemplo: Servico = {
    id: '1',
    nome: 'Banho e Tosa',
    descricao: 'Serviço completo de higiene para seu pet',
    valor: 150,
    categoria: 'Higiene',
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

    setContratando(true);
    try {
      await pedidosAPI.criarPedido(usuario.id, servicoExemplo.id, descricao);
      toast.success('Serviço contratado com sucesso!');
      setDescricao('');
      setDialogOpen(false);
      setLocation('/dashboard/cliente');
    } catch (error: any) {
      console.error('Erro ao contratar serviço:', error);
      toast.error('Erro ao contratar serviço');
    } finally {
      setContratando(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Botão Voltar */}
        <Button
          variant="ghost"
          onClick={() => setLocation('/home')}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        {/* Detalhes do Serviço */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl">{servicoExemplo.nome}</CardTitle>
                <CardDescription className="text-lg mt-2">
                  {servicoExemplo.categoria}
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-primary">
                  R$ {servicoExemplo.valor.toFixed(2)}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Descrição */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Sobre o Serviço</h3>
              <p className="text-muted-foreground leading-relaxed">
                {servicoExemplo.descricao}
              </p>
            </div>

            {/* Avaliações (exemplo) */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Avaliações</h3>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="bg-muted/50">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold">Cliente {i}</p>
                          <div className="flex gap-1 mt-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= 5 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">há 2 dias</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Excelente serviço! Meu pet ficou muito feliz e bem cuidado.
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Botão Contratar */}
            {usuario && usuario.tipo === 'cliente' && (
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full" size="lg">
                    Contratar Serviço
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Contratar {servicoExemplo.nome}</DialogTitle>
                    <DialogDescription>
                      Preencha os detalhes do seu pedido
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleContratar} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Serviço</label>
                      <div className="p-3 bg-muted rounded">
                        {servicoExemplo.nome}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Valor</label>
                      <div className="p-3 bg-muted rounded">
                        R$ {servicoExemplo.valor.toFixed(2)}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="descricao" className="text-sm font-medium">
                        Descrição do seu Pet / Necessidades Especiais
                      </label>
                      <Textarea
                        id="descricao"
                        placeholder="Descreva seu pet, raça, tamanho, comportamento, alergias, etc..."
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                        disabled={contratando}
                        rows={5}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={contratando}
                    >
                      {contratando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Confirmar Contratação
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}

            {!usuario && (
              <Button
                className="w-full"
                size="lg"
                onClick={() => setLocation('/login')}
              >
                Faça Login para Contratar
              </Button>
            )}

            {usuario && usuario.tipo !== 'cliente' && (
              <div className="p-4 bg-muted rounded text-center text-muted-foreground">
                Apenas clientes podem contratar serviços
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
