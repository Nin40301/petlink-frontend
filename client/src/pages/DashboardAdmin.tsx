import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { adminAPI, DashboardAdmin as DashboardAdminData, Usuario } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, Lock, Unlock } from 'lucide-react';
import { Layout } from '@/components/Layout';

export default function DashboardAdmin() {
  const { usuario } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardAdminData | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [bloqueandoUsuario, setBloqueandoUsuario] = useState<string | null>(null);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    setLoading(true);
    try {
      const [dashRes, usersRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsuarios(),
      ]);
      setDashboard(dashRes.data);
      setUsuarios(usersRes.data);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleBloqueDesbloquear = async (usuarioId: string, bloqueado: boolean) => {
    setBloqueandoUsuario(usuarioId);
    try {
      await adminAPI.bloquearDesbloquearUsuario(usuarioId, !bloqueado);
      toast.success(
        bloqueado ? 'Usuário desbloqueado com sucesso!' : 'Usuário bloqueado com sucesso!'
      );
      await carregarDados();
    } catch (error: any) {
      console.error('Erro ao bloquear/desbloquear usuário:', error);
      toast.error('Erro ao atualizar usuário');
    } finally {
      setBloqueandoUsuario(null);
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
          <h1 className="text-3xl font-bold">Dashboard Admin</h1>
          <p className="text-muted-foreground">Bem-vindo, {usuario?.nome}!</p>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Usuários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{dashboard?.totalUsuarios || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Clientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">{dashboard?.totalClientes || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Prestadores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">{dashboard?.totalPrestadores || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Pedidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">{dashboard?.totalPedidos || 0}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Receita
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-orange-600">
                R$ {dashboard?.receita.toFixed(2) || '0,00'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Lista de Usuários */}
        <Card>
          <CardHeader>
            <CardTitle>Gerenciar Usuários</CardTitle>
            <CardDescription>
              Visualize e gerencie todos os usuários da plataforma
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Data de Criação</TableHead>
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
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.tipo === 'cliente'
                            ? 'bg-blue-100 text-blue-800'
                            : user.tipo === 'prestador'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {user.tipo}
                        </span>
                      </TableCell>
                      <TableCell>
                        {new Date(user.dataCriacao).toLocaleDateString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.bloqueado
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {user.bloqueado ? 'Bloqueado' : 'Ativo'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant={user.bloqueado ? 'outline' : 'destructive'}
                          size="sm"
                          onClick={() => handleBloqueDesbloquear(user.id, user.bloqueado)}
                          disabled={bloqueandoUsuario === user.id}
                        >
                          {bloqueandoUsuario === user.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : user.bloqueado ? (
                            <>
                              <Unlock className="w-4 h-4 mr-1" />
                              Desbloquear
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4 mr-1" />
                              Bloquear
                            </>
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
