import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = 'http://localhost:3001/api';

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
      // Token expirado ou inválido
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Tipos de resposta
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
}

export interface Pedido {
  id: string;
  clienteId: string;
  prestadorId?: string;
  servicoId: string;
  status: 'pendente' | 'aceito' | 'concluido' | 'cancelado';
  valor: number;
  dataAgendamento: string;
  descricao?: string;
}

export interface Servico {
  id: string;
  nome: string;
  descricao: string;
  valor: number;
  categoria: string;
}

export interface GanhosMensal {
  mes: string;
  ganhos: number;
  pedidosCompletos: number;
}

export interface DashboardAdmin {
  totalUsuarios: number;
  totalClientes: number;
  totalPrestadores: number;
  totalPedidos: number;
  receita: number;
}

export interface Usuario {
  id: string;
  email: string;
  nome: string;
  tipo: 'cliente' | 'prestador' | 'admin';
  bloqueado: boolean;
  dataCriacao: string;
}

// Funções de autenticação
export const authAPI = {
  login: (email: string, senha: string, tipo: 'cliente' | 'prestador' | 'admin') =>
    api.post<LoginResponse>('/auth/login', { email, senha, tipo }),
};

// Funções de carteira
export const carteiraAPI = {
  getSaldo: (usuarioId: string) =>
    api.get<Carteira>(`/carteira/${usuarioId}`),
  adicionarSaldo: (usuarioId: string, valor: number, metodo: string) =>
    api.post('/carteira/adicionar', { usuarioId, valor, metodo }),
  resgatarSaldo: (usuarioId: string, valor: number, chave_pix: string) =>
    api.post('/carteira/resgatar', { usuarioId, valor, chave_pix }),
};

// Funções de pedidos
export const pedidosAPI = {
  getPedidosCliente: (clienteId: string) =>
    api.get<Pedido[]>('/pedidos', { params: { clienteId } }),
  getPedidosPrestador: (prestadorId: string) =>
    api.get<Pedido[]>('/pedidos', { params: { prestadorId } }),
  criarPedido: (clienteId: string, servicoId: string, descricao?: string) =>
    api.post('/pedidos', { clienteId, servicoId, descricao }),
  aceitarPedido: (pedidoId: string, prestadorId: string) =>
    api.put(`/pedidos/${pedidoId}/aceitar`, { prestadorId }),
};

// Funções de prestador
export const prestadorAPI = {
  getGanhosMensal: (prestadorId: string) =>
    api.get<GanhosMensal>(`/prestador/${prestadorId}/ganhos/mensal`),
};

// Funções de admin
export const adminAPI = {
  getDashboard: () =>
    api.get<DashboardAdmin>('/admin/dashboard'),
  getUsuarios: () =>
    api.get<Usuario[]>('/admin/usuarios'),
  bloquearDesbloquearUsuario: (usuarioId: string, bloqueado: boolean) =>
    api.put(`/admin/usuarios/${usuarioId}/bloquear`, { bloqueado }),
};

// Funções de serviços
export const servicosAPI = {
  getServicos: () =>
    api.get<Servico[]>('/servicos'),
};

export default api;
