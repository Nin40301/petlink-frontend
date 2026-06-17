import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { servicosAPI, Servico } from '@/services/api';
import { toast } from 'sonner';
import { Loader2, Search, Tag, ArrowRight, Star } from 'lucide-react';
import { Layout } from '@/components/Layout';

const CATEGORIAS_FILTRO = ['Todas', 'Banho e Tosa', 'Veterinário', 'Adestramento', 'Passeio', 'Pet Sitter', 'Hotel Pet', 'Transporte', 'Outros'];

export default function Home() {
  const { usuario } = useAuth();
  const [, setLocation] = useLocation();
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');

  useEffect(() => {
    carregarServicos();
  }, []);

  const carregarServicos = async () => {
    setLoading(true);
    try {
      const response = await servicosAPI.getServicos();
      const data = (response.data as any)?.data || response.data || [];
      setServicos(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error('Erro ao carregar serviços:', error);
      toast.error('Erro ao carregar serviços');
    } finally {
      setLoading(false);
    }
  };

  const servicosFiltrados = servicos.filter((s) => {
    const matchBusca =
      !busca ||
      (s.titulo || s.nome || '').toLowerCase().includes(busca.toLowerCase()) ||
      (s.descricao || '').toLowerCase().includes(busca.toLowerCase()) ||
      (s.prestadorNome || '').toLowerCase().includes(busca.toLowerCase());

    const matchCategoria =
      categoriaFiltro === 'Todas' || s.categoria === categoriaFiltro;

    return matchBusca && matchCategoria && s.status !== 'inativo';
  });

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
          <h1 className="text-3xl font-bold">Serviços para o seu Pet</h1>
          <p className="text-muted-foreground">
            Encontre profissionais qualificados perto de você
          </p>
        </div>

        {/* Barra de Busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Buscar serviço, categoria ou prestador..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {/* Filtros de Categoria */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIAS_FILTRO.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={categoriaFiltro === cat ? 'default' : 'outline'}
              onClick={() => setCategoriaFiltro(cat)}
              className="rounded-full"
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Resultado */}
        <p className="text-sm text-muted-foreground">
          {servicosFiltrados.length} serviço{servicosFiltrados.length !== 1 ? 's' : ''} encontrado{servicosFiltrados.length !== 1 ? 's' : ''}
        </p>

        {/* Grid de Serviços */}
        {servicosFiltrados.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              {busca || categoriaFiltro !== 'Todas'
                ? 'Nenhum serviço encontrado com esses filtros.'
                : 'Nenhum serviço disponível no momento.'}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicosFiltrados.map((servico) => (
              <Card
                key={servico.id}
                className="flex flex-col hover:shadow-lg transition-shadow cursor-pointer group"
                onClick={() => setLocation(`/servicos/${servico.id}`)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base truncate group-hover:text-primary transition-colors">
                        {servico.titulo || servico.nome}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <Tag className="w-3 h-3" />
                        {servico.categoria}
                      </CardDescription>
                    </div>
                  </div>
                  {servico.prestadorNome && (
                    <p className="text-xs text-muted-foreground">por {servico.prestadorNome}</p>
                  )}
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {servico.descricao}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-primary">
                      R$ {(servico.preco ?? servico.valor ?? 0).toFixed(2)}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="group-hover:bg-primary group-hover:text-white transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(`/servicos/${servico.id}`);
                      }}
                    >
                      Ver detalhes
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* CTA para prestadores */}
        {usuario?.tipo === 'prestador' && (
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 mt-8">
            <CardContent className="pt-6 flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-semibold">Você é um prestador de serviços?</p>
                <p className="text-sm text-muted-foreground">Gerencie seus serviços e pedidos no seu painel.</p>
              </div>
              <Button onClick={() => setLocation('/dashboard/prestador')}>
                Ir para meu Painel
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
