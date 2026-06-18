import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = '/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token nas requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// =============================================
// Tipos de resposta
// =============================================

export interface LoginResponse {
  token: string;
  usuario: {
    id: string;
    email: string;
    nome: string;
    tipo: 'cliente' | 'prestador' | 'admin';
  };
}

export interface Carteira {
  usuarioId: string;
  saldo: number;
  updatedAt?: string;
}

export interface Transacao {
  id: string;
  usuarioId: string;
  tipo: 'entrada' | 'saida';
  valor: number;
  descricao: string;
  pedidoId?: string;
  dataTransacao: string;
}

export interface Pedido {
  id: string;
  clienteId: string;
  clienteNome?: string;
  prestadorId?: string;
  prestadorNome?: string;
  servicoId: string;
  servicoTitulo?: string;
  status: 'pendente' | 'aceito' | 'concluido' | 'cancelado';
  valorTotal: number;
  valor?: number;
  dataSolicitacao: string;
  dataAgendamento?: string;
  descricao?: string;
}

export interface Servico {
  id: string;
  titulo: string;
  nome?: string;
  descricao: string;
  preco: number;
  valor?: number;
  categoria: string;
  prestadorId?: string;
  prestadorNome?: string;
  status?: 'ativo' | 'inativo';
  createdAt?: string;
}

export interface GanhosMensal {
  mes: string;
  totalGanhoMes: number;
  quantidadeServicos: number;
  mediaAvaliacoes: number;
  totalAvaliacoes: number;
  pedidosPendentes: any[];
  saldoCarteira: number;
  servicosAtivos: number;
}

export interface DashboardAdmin {
  totalUsuarios: number;
  totalClientes: number;
  totalPrestadores: number;
  totalPedidos: number;
  receita: number;
  lucroMes: number;
  faturamentoHoje: number;
  resgatesPendentes: number;
  pedidosPorStatus: { status: string; quantidade: number }[];
  ultimosPagamentos: any[];
}

export interface Usuario {
  id: string;
  email: string;
  nome: string;
  tipo: 'cliente' | 'prestador' | 'admin';
  ativo: number;
  bloqueado?: boolean;
  telefone?: string;
  createdAt?: string;
  dataCriacao?: string;
}

export interface Resgate {
  id: string;
  prestadorId: string;
  prestadorNome?: string;
  prestadorEmail?: string;
  valor: number;
  status: 'pendente' | 'aprovado' | 'rejeitado' | 'enviado';
  chavePixOuConta?: string;
  dataRequisicao: string;
  dataAprovacao?: string;
}

// =============================================
// Funções de autenticação
// =============================================
export const authAPI = {
  login: (email: string, senha: string, tipo?: 'cliente' | 'prestador' | 'admin') =>
    api.post<{ success: boolean; data: LoginResponse }>('/auth/login', { email, senha, tipo }),
  registro: (nome: string, email: string, senha: string, tipo: 'cliente' | 'prestador', telefone?: string) =>
    api.post('/usuarios', { nome, email, senha, tipo, telefone }),
  recuperarSenha: (email: string) =>
    api.post('/auth/recuperar-senha', { email }),
  redefinirSenha: (token: string, novaSenha: string) =>
    api.post('/auth/redefinir-senha', { token, novaSenha }),
};

// =============================================
// Funções de carteira
// =============================================
export const carteiraAPI = {
  getSaldo: (usuarioId: string) =>
    api.get<{ success: boolean; data: Carteira }>(`/carteira/${usuarioId}`),
  getHistorico: (usuarioId: string) =>
    api.get<{ success: boolean; data: Transacao[] }>(`/carteira/historico/${usuarioId}`),
  adicionarSaldo: (usuarioId: string, valor: number, metodo: string) =>
    api.post('/carteira/adicionar', { usuarioId, valor, metodo }),
  resgatarSaldo: (usuarioId: string, valor: number, chavePixOuConta: string) =>
    api.post('/carteira/resgatar', { usuarioId, valor, chavePixOuConta }),
};

// =============================================
// Funções de pedidos
// =============================================
export const pedidosAPI = {
  getPedidosCliente: (clienteId: string) =>
    api.get<{ success: boolean; data: Pedido[] }>('/pedidos', { params: { clienteId } }),
  getPedidosPrestador: (prestadorId: string) =>
    api.get<{ success: boolean; data: Pedido[] }>('/pedidos', { params: { prestadorId } }),
  criarPedido: (clienteId: string, servicoId: string) =>
    api.post<{ success: boolean; data: Pedido; message: string }>('/pedidos', { clienteId, servicoId }),
  aceitarPedido: (pedidoId: string) =>
    api.put<{ success: boolean; data: Pedido; message: string }>(`/pedidos/${pedidoId}/aceitar`),
  concluirPedido: (pedidoId: string) =>
    api.put<{ success: boolean; data: Pedido; message: string }>(`/pedidos/${pedidoId}/concluir`),
  cancelarPedido: (pedidoId: string) =>
    api.put<{ success: boolean; data: Pedido; message: string }>(`/pedidos/${pedidoId}/cancelar`),
};

// =============================================
// Funções de prestador
// =============================================
export const prestadorAPI = {
  getGanhosMensal: (prestadorId: string) =>
    api.get<{ success: boolean; data: GanhosMensal }>(`/prestador/${prestadorId}/ganhos/mensal`),
  getServicos: (prestadorId: string) =>
    api.get<{ success: boolean; data: Servico[] }>(`/prestador/${prestadorId}/servicos`),
  criarServico: (prestadorId: string, dados: { titulo: string; descricao: string; preco: number; categoria: string }) =>
    api.post<{ success: boolean; data: Servico; message: string }>(`/prestador/${prestadorId}/servicos`, dados),
  atualizarServico: (prestadorId: string, servicoId: string, dados: Partial<Servico>) =>
    api.put<{ success: boolean; data: Servico; message: string }>(`/prestador/${prestadorId}/servicos/${servicoId}`, dados),
  removerServico: (prestadorId: string, servicoId: string) =>
    api.delete<{ success: boolean; message: string }>(`/prestador/${prestadorId}/servicos/${servicoId}`),
  getPedidos: (prestadorId: string) =>
    api.get<{ success: boolean; data: Pedido[] }>(`/prestador/${prestadorId}/pedidos`),
  getResgates: (prestadorId: string) =>
    api.get<{ success: boolean; data: Resgate[] }>(`/prestador/${prestadorId}/resgates`),
};

// =============================================
// Funções de admin
// =============================================
export const adminAPI = {
  getDashboard: () =>
    api.get<{ success: boolean; data: DashboardAdmin }>('/admin/dashboard'),
  getUsuarios: () =>
    api.get<{ success: boolean; data: Usuario[] }>('/admin/usuarios'),
  bloquearUsuario: (usuarioId: string) =>
    api.put(`/admin/usuarios/${usuarioId}/bloquear`),
  desbloquearUsuario: (usuarioId: string) =>
    api.put(`/admin/usuarios/${usuarioId}/desbloquear`),
  getResgates: () =>
    api.get<{ success: boolean; data: Resgate[] }>('/admin/resgates'),
  aprovarResgate: (resgateId: string) =>
    api.put<{ success: boolean; data: Resgate; message: string }>(`/admin/resgates/${resgateId}/aprovar`),
  rejeitarResgate: (resgateId: string) =>
    api.put<{ success: boolean; data: Resgate; message: string }>(`/admin/resgates/${resgateId}/rejeitar`),
  getServicos: () =>
    api.get<{ success: boolean; data: Servico[] }>('/admin/servicos'),
  atualizarStatusServico: (servicoId: string, status: 'ativo' | 'inativo') =>
    api.put(`/admin/servicos/${servicoId}/status`, { status }),
  getPedidos: () =>
    api.get<{ success: boolean; data: Pedido[] }>('/admin/pedidos'),
};

// =============================================
// Funções de serviços
// =============================================
export const servicosAPI = {
  getServicos: (params?: { categoria?: string; prestadorId?: string }) =>
    api.get<{ success: boolean; data: Servico[] }>('/servicos', { params }),
  getServico: (id: string) =>
    api.get<{ success: boolean; data: Servico }>(`/servicos/${id}`),
};

// =============================================
// Funções de categorias
// =============================================
export const categoriasAPI = {
  getCategorias: () =>
    api.get<{ success: boolean; data: { id: string; nome: string; descricao: string; icone: string }[] }>('/categorias'),
};

// =============================================
// Funções de avaliações
// =============================================
export const avaliacoesAPI = {
  criarAvaliacao: (pedidoId: string, nota: number, comentario?: string) =>
    api.post('/avaliacoes', { pedidoId, nota, comentario }),
  getAvaliacoesPorServico: (servicoId: string) =>
    api.get(`/avaliacoes?servicoId=${servicoId}`),
};

export default api;
