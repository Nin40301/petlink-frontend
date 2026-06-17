import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { adminAPI, DashboardAdmin as DashboardAdminData, Usuario, Resgate, Servico, Pedido } from '@/services/api';
import { toast } from 'sonner';
import {
  Loader2, Lock, Unlock, CheckCircle, XCircle,
  Users, DollarSign, Package, TrendingUp, Clock,
  AlertTriangle, List, ShoppingBag
} from 'lucide-react';
import { Layout } from '@/components/Layout';

const tipoColor: Record<string, string> = {
  cliente: 'bg-blue-100 text-blue-800',
  prestador: 'bg-green-100 text-green-800',
  admin: 'bg-purple-100 text-purple-800',
};

const statusResgateColor: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-800',
  enviado: 'bg-green-100 text-green-800',
  rejeitado: 'bg-red-100 text-red-800',
  aprovado: 'bg-blue-100 text-blue-800',
};

const statusPedidoColor: Record<string, string> = {
  pendente: 'bg-yellow-100 text-yellow-800',
  aceito: 'bg-blue-100 text-blue-800',
  concluido: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-800',
};

export default function DashboardAdmin() {
  const { usuario } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardAdminData | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [resgates, setResgates] = useState<Resgate[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);

  const [bloqueandoUsuario, setBloqueandoUsuario] = useState<string | null>(null);
  const [processandoResgate, setProcessandoResgate] = useState<string | null>(null);
  const [atualizandoServico, setAtualizandoServico] = useState<string | null>(null);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes, resgatesRes, servicosRes, pedidosRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsuarios(),
        adminAPI.getResgates(),
        adminAPI.getServicos(),
        adminAPI.getPedidos(),
      ]);
      setDashboard(dashRes.data.data);
      setUsuarios(usersRes.data.data || []);
      setResgates(resgatesRes.data.data || []);
      setServicos(servicosRes.data.data || []);
      setPedidos(pedidosRes.data.data || []);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do painel');
    } finally {
      setLoading(false);
    }
  };

  // =============================================
  // Bloquear / Desbloquear Usuário
  // =============================================
  const handleToggleUsuario = async (user: Usuario) => {
    setBloqueandoUsuario(user.id);
    try {
      if (user.ativo === 0) {
        await adminAPI.desbloquearUsuario(user.id);
        toast.success('Usuário desbloqueado com sucesso!');
      } else {
        await adminAPI.bloquearUsuario(user.id);
        toast.success('Usuário bloqueado com sucesso!');
      }
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar usuário');
    } finally {
      setBloqueandoUsuario(null);
    }
  };

  // =============================================
  // Aprovar / Rejeitar Resgate
  // =============================================
  const handleAprovarResgate = async (resgateId: string) => {
    setProcessandoResgate(resgateId);
    try {
      const res = await adminAPI.aprovarResgate(resgateId);
      toast.success(res.data.message || 'Resgate aprovado!');
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao aprovar resgate');
    } finally {
      setProcessandoResgate(null);
    }
  };

  const handleRejeitarResgate = async (resgateId: string) => {
    setProcessandoResgate(resgateId);
    try {
      const res = await adminAPI.rejeitarResgate(resgateId);
      toast.success(res.data.message || 'Resgate rejeitado.');
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao rejeitar resgate');
    } finally {
      setProcessandoResgate(null);
    }
  };

  // =============================================
  // Ativar / Inativar Serviço
  // =============================================
  const handleToggleServico = async (servico: Servico) => {
    setAtualizandoServico(String(servico.id));
    const novoStatus = servico.status === 'ativo' ? 'inativo' : 'ativo';
    try {
      await adminAPI.atualizarStatusServico(String(servico.id), novoStatus);
      toast.success(`Serviço ${novoStatus === 'ativo' ? 'ativado' : 'desativado'}!`);
      await carregarDados();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao atualizar serviço');
    } finally {
      setAtualizandoServico(null);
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

  const resgatesPendentes = resgates.filter(r => r.status === 'pendente');

  return (
    <Layout>
      <div className="space-y-6">
        {/* Cabeçalho */}
        <div>
          <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          <p className="text-muted-foreground">Bem-vindo, {usuario?.nome}!</p>
        </div>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Users className="w-3 h-3" /> Usuários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{dashboard?.totalUsuarios ?? 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Users className="w-3 h-3" /> Clientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-blue-600">{dashboard?.totalClientes ?? 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Users className="w-3 h-3" /> Prestadores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">{dashboard?.totalPrestadores ?? 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <ShoppingBag className="w-3 h-3" /> Pedidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-purple-600">{dashboard?.totalPedidos ?? 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> Receita Mês
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-orange-600">
                R$ {(dashboard?.lucroMes ?? dashboard?.receita ?? 0).toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card className={resgatesPendentes.length > 0 ? 'border-yellow-400' : ''}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> Saques Pendentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${resgatesPendentes.length > 0 ? 'text-yellow-600' : 'text-gray-600'}`}>
                {resgatesPendentes.length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Abas de Gestão */}
        <Tabs defaultValue="resgates">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="resgates">
              <DollarSign className="w-4 h-4 mr-1" />
              Saques
              {resgatesPendentes.length > 0 && (
                <Badge variant="destructive" className="ml-1 px-1 py-0 text-xs">
                  {resgatesPendentes.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="usuarios">
              <Users className="w-4 h-4 mr-1" />
              Usuários
            </TabsTrigger>
            <TabsTrigger value="servicos">
              <List className="w-4 h-4 mr-1" />
              Serviços
            </TabsTrigger>
            <TabsTrigger value="pedidos">
              <Package className="w-4 h-4 mr-1" />
              Pedidos
            </TabsTrigger>
          </TabsList>

          {/* ABA: SAQUES */}
          <TabsContent value="resgates" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Solicitações de Saque</CardTitle>
                <CardDescription>Aprove ou rejeite as solicitações de saque dos prestadores</CardDescription>
              </CardHeader>
              <CardContent>
                {resgates.length === 0 ? (
                  <p className="text-center text-muted-foreground py-6">Nenhuma solicitação de saque.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Prestador</TableHead>
                          <TableHead>Chave PIX</TableHead>
                          <TableHead>Valor</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {resgates.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{r.prestadorNome}</p>
                                <p className="text-xs text-muted-foreground">{r.prestadorEmail}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{r.chavePixOuConta || '—'}</TableCell>
                            <TableCell className="font-semibold">R$ {r.valor.toFixed(2)}</TableCell>
                            <TableCell className="text-sm">
                              {new Date(r.dataRequisicao).toLocaleDateString('pt-BR')}
                            </TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusResgateColor[r.status] || 'bg-gray-100 text-gray-800'}`}>
                                {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                              </span>
                            </TableCell>
                            <TableCell>
                              {r.status === 'pendente' ? (
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={() => handleAprovarResgate(String(r.id))}
                                    disabled={processandoResgate === String(r.id)}
                                  >
                                    {processandoResgate === String(r.id)
                                      ? <Loader2 className="w-3 h-3 animate-spin" />
                                      : <CheckCircle className="w-3 h-3 mr-1" />}
                                    Aprovar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleRejeitarResgate(String(r.id))}
                                    disabled={processandoResgate === String(r.id)}
                                  >
                                    {processandoResgate === String(r.id)
                                      ? <Loader2 className="w-3 h-3 animate-spin" />
                                      : <XCircle className="w-3 h-3 mr-1" />}
                                    Rejeitar
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  {r.dataAprovacao ? new Date(r.dataAprovacao).toLocaleDateString('pt-BR') : '—'}
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ABA: USUÁRIOS */}
          <TabsContent value="usuarios" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Usuários</CardTitle>
                <CardDescription>Visualize e gerencie todos os usuários da plataforma</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Cadastro</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {usuarios.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.nome}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${tipoColor[user.tipo] || 'bg-gray-100 text-gray-800'}`}>
                              {user.tipo.charAt(0).toUpperCase() + user.tipo.slice(1)}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm">
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('pt-BR') : '—'}
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.ativo === 0 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                              {user.ativo === 0 ? 'Bloqueado' : 'Ativo'}
                            </span>
                          </TableCell>
                          <TableCell>
                            {user.tipo !== 'admin' && (
                              <Button
                                variant={user.ativo === 0 ? 'outline' : 'destructive'}
                                size="sm"
                                onClick={() => handleToggleUsuario(user)}
                                disabled={bloqueandoUsuario === user.id}
                              >
                                {bloqueandoUsuario === user.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : user.ativo === 0 ? (
                                  <><Unlock className="w-4 h-4 mr-1" /> Desbloquear</>
                                ) : (
                                  <><Lock className="w-4 h-4 mr-1" /> Bloquear</>
                                )}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ABA: SERVIÇOS */}
          <TabsContent value="servicos" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Gerenciar Serviços</CardTitle>
                <CardDescription>Ative ou desative serviços cadastrados pelos prestadores</CardDescription>
              </CardHeader>
              <CardContent>
                {servicos.length === 0 ? (
                  <p className="text-center text-muted-foreground py-6">Nenhum serviço cadastrado.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Serviço</TableHead>
                          <TableHead>Prestador</TableHead>
                          <TableHead>Categoria</TableHead>
                          <TableHead>Preço</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {servicos.map((s) => (
                          <TableRow key={s.id}>
                            <TableCell className="font-medium">{s.titulo}</TableCell>
                            <TableCell>
                              <div>
                                <p className="text-sm">{s.prestadorNome}</p>
                                <p className="text-xs text-muted-foreground">{(s as any).prestadorEmail}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">{s.categoria}</TableCell>
                            <TableCell className="font-semibold">R$ {(s.preco ?? 0).toFixed(2)}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                {s.status === 'ativo' ? 'Ativo' : 'Inativo'}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant={s.status === 'ativo' ? 'destructive' : 'outline'}
                                onClick={() => handleToggleServico(s)}
                                disabled={atualizandoServico === String(s.id)}
                              >
                                {atualizandoServico === String(s.id)
                                  ? <Loader2 className="w-3 h-3 animate-spin" />
                                  : s.status === 'ativo'
                                    ? <><XCircle className="w-3 h-3 mr-1" /> Desativar</>
                                    : <><CheckCircle className="w-3 h-3 mr-1" /> Ativar</>}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ABA: PEDIDOS */}
          <TabsContent value="pedidos" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Todos os Pedidos</CardTitle>
                <CardDescription>Visão geral de todos os pedidos da plataforma</CardDescription>
              </CardHeader>
              <CardContent>
                {pedidos.length === 0 ? (
                  <p className="text-center text-muted-foreground py-6">Nenhum pedido registrado.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Serviço</TableHead>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Prestador</TableHead>
                          <TableHead>Valor</TableHead>
                          <TableHead>Data</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pedidos.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="font-medium">{p.servicoTitulo}</TableCell>
                            <TableCell>{p.clienteNome}</TableCell>
                            <TableCell>{p.prestadorNome}</TableCell>
                            <TableCell className="font-semibold">R$ {(p.valorTotal ?? p.valor ?? 0).toFixed(2)}</TableCell>
                            <TableCell className="text-sm">
                              {new Date(p.dataSolicitacao).toLocaleDateString('pt-BR')}
                            </TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusPedidoColor[p.status] || 'bg-gray-100 text-gray-800'}`}>
                                {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
