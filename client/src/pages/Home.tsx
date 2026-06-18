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
      <div className="space-y-16 -mt-8">
        {/* Hero Section */}
        <section className="bg-[#F28020] rounded-[2rem] overflow-hidden min-h-[500px] flex items-center relative">
          <div className="container grid grid-cols-1 md:grid-cols-2 gap-8 py-12 relative z-10">
            <div className="flex flex-col justify-center text-white space-y-6">
              <div className="bg-white/20 self-start px-4 py-1 rounded-full text-xs font-medium flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                +4.872 serviços realizados hoje
              </div>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                Seu pet merece o melhor cuidado
              </h1>
              <p className="text-lg text-white/90 max-w-md">
                Conectamos donos de pets a prestadores de confiança em segundos. <strong>Passeio, banho, hospedagem e adestramento.</strong>
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Button className="bg-white text-[#F28020] hover:bg-gray-100 rounded-full px-8 h-12 text-lg font-bold shadow-lg">
                  Contratar agora
                </Button>
                <Button variant="outline" className="border-white text-white hover:bg-white/10 rounded-full px-8 h-12 text-lg font-medium">
                  Ver os {servicos.length} serviços
                </Button>
              </div>
              <p className="text-sm text-white/80">
                Mais de <strong>12.459</strong> donos de pets já confiam na Petlink
              </p>
            </div>
            <div className="hidden md:flex justify-center items-center">
              <img 
                src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=2069&auto=format&fit=crop" 
                alt="Happy Dog" 
                className="w-full max-w-md h-auto rounded-3xl shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500"
              />
            </div>
          </div>
          {/* Abstract circles for design */}
          <div className="absolute top-[-10%] right-[-5%] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-[-10%] left-[20%] w-48 h-48 bg-orange-400/20 rounded-full blur-2xl"></div>
        </section>

        <div className="space-y-12">
          {/* Título da Seção */}
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-bold text-[#1A202C]">Apenas {servicos.length} serviços. Milhares de pets felizes.</h2>
            <p className="text-gray-500 text-lg">Escolha o que seu pet precisa e nós cuidamos do resto.</p>
          </div>

          {/* Barra de Busca e Filtros */}
        <div className="space-y-8 bg-white p-10 rounded-[3rem] shadow-xl shadow-gray-100 border-2 border-gray-50">
          <div className="relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-300" />
            <Input
              className="pl-16 h-16 text-lg border-2 border-gray-100 rounded-full focus-visible:ring-[#F28020] focus-visible:border-[#F28020] bg-gray-50/50"
              placeholder="O que seu pet precisa hoje?"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <div className="space-y-4">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest ml-4">Categorias Populares</p>
            <div className="flex flex-wrap gap-3">
              {CATEGORIAS_FILTRO.map((cat) => (
                <Button
                  key={cat}
                  variant="ghost"
                  onClick={() => setCategoriaFiltro(cat)}
                  className={`rounded-full px-8 h-12 text-sm font-bold transition-all ${
                    categoriaFiltro === cat 
                      ? 'bg-[#F28020] text-white hover:bg-[#D96D10] shadow-lg shadow-orange-100' 
                      : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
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
                className="flex flex-col border-2 border-gray-100 hover:border-[#F28020] rounded-[2rem] overflow-hidden transition-all duration-300 hover:shadow-xl group"
                onClick={() => setLocation(`/servicos/${servico.id}`)}
              >
                <div className="h-48 bg-gray-100 relative overflow-hidden">
                  <img 
                    src={`https://images.unsplash.com/photo-${servico.categoria === 'Banho e Tosa' ? '1516734212186-a967f81ad0d7' : servico.categoria === 'Passeio' ? '1534361960057-19889db9621e' : '1548199973-03cce0bbc87b'}?q=80&w=800&auto=format&fit=crop`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    alt={servico.titulo}
                  />
                  <Badge className="absolute top-4 left-4 bg-white text-[#F28020] hover:bg-white rounded-full">
                    {servico.categoria}
                  </Badge>
                </div>
                <CardHeader className="pt-6">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-xl font-bold text-[#1A202C]">
                      {servico.titulo || servico.nome}
                    </CardTitle>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-xs text-gray-400 ml-1">(24 avaliações)</span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-6">
                  <p className="text-gray-500 text-sm line-clamp-2">
                    {servico.descricao}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">A partir de</span>
                      <span className="text-2xl font-black text-[#F28020]">
                        R$ {(servico.preco ?? servico.valor ?? 0).toFixed(2)}
                      </span>
                    </div>
                    <Button
                      className="bg-[#F28020] hover:bg-[#D96D10] text-white rounded-full font-bold px-6 h-10 uppercase text-xs tracking-widest"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(`/servicos/${servico.id}`);
                      }}
                    >
                      CONTRATAR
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
      </div>
    </Layout>
  );
}
