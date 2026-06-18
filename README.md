# PetLink - Frontend (N2-2)

Frontend completo da plataforma PetLink, desenvolvido em **React 19 + TypeScript + Vite + Tailwind CSS** para a disciplina de Desenvolvimento Web.

## 👨‍💻 Desenvolvedor

| Nome | Matrícula |
| :--- | :--- |
| Miguel Luis Ferreira de Paula | UC24102939 |

## 📋 Visão Geral

Este é o frontend da plataforma PetLink, um sistema de marketplace para serviços de pets. O projeto inclui autenticação, dashboards específicos para cada tipo de usuário (cliente, prestador, admin) e gerenciamento completo de serviços e pagamentos.

## 🛠️ Stack Tecnológico

- **React 19** - Framework UI moderno
- **TypeScript** - Tipagem estática
- **Vite** - Build tool rápido
- **Tailwind CSS 4** - Estilização utilitária
- **shadcn/ui** - Componentes UI prontos
- **Axios** - Cliente HTTP
- **Wouter** - Roteamento leve
- **Sonner** - Sistema de notificações
- **Lucide React** - Ícones SVG

## 📁 Estrutura do Projeto

```
client/
├── src/
│   ├── services/
│   │   └── api.ts                    # Configuração Axios + endpoints
│   ├── contexts/
│   │   └── AuthContext.tsx           # Gerenciamento de autenticação
│   ├── components/
│   │   ├── Layout.tsx                # Layout principal
│   │   ├── PrivateRoute.tsx          # Proteção de rotas
│   │   └── ui/                       # Componentes shadcn/ui
│   ├── pages/
│   │   ├── Login.tsx                 # Login com 3 abas
│   │   ├── Home.tsx                  # Listagem de serviços
│   │   ├── DashboardCliente.tsx      # Dashboard cliente
│   │   ├── DashboardPrestador.tsx    # Dashboard prestador
│   │   ├── DashboardAdmin.tsx        # Dashboard admin
│   │   ├── Pagamento.tsx             # Página de pagamento
│   │   ├── ServicoDetalhe.tsx        # Detalhes do serviço
│   │   └── NotFound.tsx              # Página 404
│   ├── App.tsx                       # Roteamento principal
│   ├── main.tsx                      # Entry point
│   └── index.css                     # Estilos globais
├── public/                           # Arquivos estáticos
└── index.html                        # HTML template
```

## 🚀 Como Executar

### Pré-requisitos

- Node.js 18+
- npm ou pnpm
- Backend PetLink rodando em `http://localhost:3001`

### Instalação

```bash
# Clone o repositório
git clone https://github.com/Nin40301/petlink-frontend.git
cd petlink-frontend

# Instale as dependências
pnpm install
# ou
npm install
```

### Desenvolvimento

```bash
# Inicie o servidor de desenvolvimento
pnpm run dev
# ou
npm run dev
```

O frontend estará disponível em `http://localhost:3000`

### Build para Produção

```bash
pnpm run build
# ou
npm run build
```

Os arquivos otimizados estarão em `dist/`

## 🔐 Credenciais de Teste

Use as seguintes credenciais para testar a plataforma:

### Cliente
- **Email:** ana.souza@email.com
- **Senha:** senha123

### Prestador
- **Email:** marcos.pet@email.com
- **Senha:** senha123

### Admin
- **Email:** admin@petlink.com
- **Senha:** admin123

## 📖 Funcionalidades Implementadas

### 1. Autenticação (Login.tsx)
- ✅ Login com 3 tipos de usuário (Cliente, Prestador, Admin)
- ✅ Campos de email e senha
- ✅ Integração com POST `/api/auth/login`
- ✅ Persistência de token e usuário no localStorage
- ✅ Redirecionamento automático por tipo de usuário
- ✅ Interceptor de autenticação para requisições

### 2. Dashboard Cliente (DashboardCliente.tsx)
- ✅ Exibição de saldo atual (GET `/api/carteira/{id}`)
- ✅ Listagem de serviços agendados (GET `/api/pedidos?clienteId={id}`)
- ✅ Modal para adicionar saldo com PIX e Cartão
- ✅ Integração com POST `/api/carteira/adicionar`
- ✅ Botão para contratar novo serviço

### 3. Dashboard Prestador (DashboardPrestador.tsx)
- ✅ Exibição de ganhos do mês (GET `/api/prestador/{id}/ganhos/mensal`)
- ✅ Listagem de pedidos recebidos
- ✅ Botão "Aceitar Pedido" (PUT `/api/pedidos/{id}/aceitar`)
- ✅ Modal para resgatar saldo (POST `/api/carteira/resgatar`)
- ✅ Estatísticas de serviços completos

### 4. Dashboard Admin (DashboardAdmin.tsx)
- ✅ Estatísticas gerais (GET `/api/admin/dashboard`)
  - Total de usuários
  - Total de clientes
  - Total de prestadores
  - Total de pedidos
  - Receita total
- ✅ Tabela com lista de usuários
- ✅ Botões para bloquear/desbloquear usuários (PUT `/api/admin/usuarios/{id}/bloquear`)

### 5. Home - Listagem de Serviços (Home.tsx)
- ✅ Grid de serviços disponíveis (GET `/api/servicos`)
- ✅ Modal para contratar serviço
- ✅ Campo de descrição opcional
- ✅ Integração com POST `/api/pedidos`

### 6. Página de Pagamento (Pagamento.tsx)
- ✅ Opção PIX com QR Code simulado
- ✅ Opção Cartão com campos: número, validade, CVV
- ✅ Integração com POST `/api/carteira/adicionar`
- ✅ Simulação de processamento de pagamento

### 7. Detalhes do Serviço (ServicoDetalhe.tsx)
- ✅ Exibição de informações do serviço
- ✅ Avaliações simuladas com estrelas
- ✅ Modal para contratar serviço
- ✅ Descrição do pet (campo opcional)

### 8. Layout e Navegação (Layout.tsx)
- ✅ Header responsivo com navegação
- ✅ Menu mobile
- ✅ Exibição de usuário logado
- ✅ Botão de logout
- ✅ Footer
- ✅ Proteção de rotas privadas

## 🔌 Integração com Backend

O frontend se conecta ao backend através da API em `http://localhost:3001/api`.

### Configuração da URL da API

Para alterar a URL do backend, edite o arquivo `client/src/services/api.ts`:

```typescript
const API_URL = 'http://localhost:3001/api'; // Altere aqui se necessário
```

### Endpoints Utilizados

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/auth/login` | Login do usuário |
| GET | `/api/carteira/:usuarioId` | Obter saldo |
| POST | `/api/carteira/adicionar` | Adicionar saldo |
| POST | `/api/carteira/resgatar` | Resgatar saldo |
| GET | `/api/pedidos?clienteId=X` | Pedidos do cliente |
| GET | `/api/pedidos?prestadorId=X` | Pedidos do prestador |
| POST | `/api/pedidos` | Criar novo pedido |
| PUT | `/api/pedidos/:id/aceitar` | Aceitar pedido |
| GET | `/api/prestador/:id/ganhos/mensal` | Ganhos mensais |
| GET | `/api/admin/dashboard` | Estatísticas |
| GET | `/api/admin/usuarios` | Lista de usuários |
| PUT | `/api/admin/usuarios/:id/bloquear` | Bloquear usuário |
| GET | `/api/servicos` | Listar serviços |

## 🎨 Design e Estilo

- **Tema:** Light (padrão)
- **Paleta de Cores:** Baseada em Tailwind CSS
- **Componentes:** shadcn/ui para consistência
- **Responsividade:** Mobile-first design
- **Ícones:** Lucide React

## 🔒 Segurança

- ✅ Token JWT armazenado no localStorage
- ✅ Interceptor de autenticação automático
- ✅ Proteção de rotas por tipo de usuário
- ✅ Redirecionamento em caso de token inválido
- ✅ Logout automático em erro 401

## 📝 Comandos Disponíveis

```bash
# Desenvolvimento
pnpm run dev

# Build para produção
pnpm run build

# Preview da build
pnpm run preview

# Verificar tipos TypeScript
pnpm run check

# Formatar código
pnpm run format
```

## 🐛 Troubleshooting

### Erro: "Network Error" ao carregar serviços
- **Causa:** Backend não está rodando em `http://localhost:3001`
- **Solução:** Inicie o backend conforme instruções no repositório `petlink-backend`

### Erro: "Token inválido" ao fazer login
- **Causa:** Token expirado ou credenciais incorretas
- **Solução:** Verifique as credenciais de teste fornecidas

### Erro: "Rota não encontrada"
- **Causa:** Tentativa de acessar rota protegida sem autenticação
- **Solução:** Faça login primeiro

## 📦 Dependências Principais

```json
{
  "react": "^19.2.1",
  "react-dom": "^19.2.1",
  "typescript": "5.6.3",
  "vite": "^7.1.7",
  "tailwindcss": "^4.1.14",
  "axios": "^1.12.0",
  "wouter": "^3.3.5",
  "sonner": "^2.0.7",
  "lucide-react": "^0.453.0"
}
```

## 📄 Licença

MIT

## 👨‍💻 Autor

Desenvolvido como projeto acadêmico (N2-2) para a disciplina de Desenvolvimento Web.

## 🔗 Repositórios Relacionados

- **Backend:** https://github.com/Nin40301/petlink-backend
- **Frontend:** https://github.com/Nin40301/petlink-frontend

## 📞 Suporte

Para dúvidas ou problemas, abra uma issue no repositório.

---

**Versão:** 1.0.0  
**Data:** Maio de 2026  
**Status:** ✅ Completo e Pronto para Produção
