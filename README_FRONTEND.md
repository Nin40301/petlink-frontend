# PetLink Frontend

Frontend completo em React 19 + TypeScript + Vite + Tailwind CSS para a plataforma PetLink.

## 📋 Requisitos

- Node.js 18+
- npm ou pnpm
- Backend PetLink rodando em `http://localhost:3001`

## 🚀 Instalação e Execução

### 1. Instalar dependências

```bash
cd petlink-frontend
pnpm install
# ou
npm install
```

### 2. Configurar variáveis de ambiente

O frontend está configurado para conectar ao backend em `http://localhost:3001/api`. Se você precisar alterar a URL, edite o arquivo `client/src/services/api.ts`:

```typescript
const API_URL = 'http://localhost:3001/api'; // Altere aqui se necessário
```

### 3. Iniciar o servidor de desenvolvimento

```bash
pnpm run dev
# ou
npm run dev
```

O frontend estará disponível em `http://localhost:3000`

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

## 📁 Estrutura do Projeto

```
client/
├── src/
│   ├── services/
│   │   └── api.ts                 # Configuração do Axios e endpoints da API
│   ├── contexts/
│   │   └── AuthContext.tsx        # Contexto de autenticação
│   ├── components/
│   │   ├── Layout.tsx             # Layout principal com header e footer
│   │   ├── PrivateRoute.tsx       # Componente para proteger rotas
│   │   └── ui/                    # Componentes shadcn/ui
│   ├── pages/
│   │   ├── Login.tsx              # Página de login com 3 abas
│   │   ├── Home.tsx               # Listagem de serviços
│   │   ├── DashboardCliente.tsx   # Dashboard do cliente
│   │   ├── DashboardPrestador.tsx # Dashboard do prestador
│   │   ├── DashboardAdmin.tsx     # Dashboard do admin
│   │   └── NotFound.tsx           # Página 404
│   ├── App.tsx                    # Roteamento principal
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Estilos globais
├── public/                        # Arquivos estáticos
└── index.html                     # HTML template
```

## 🔧 Funcionalidades Implementadas

### 1. Autenticação
- ✅ Login com 3 tipos de usuário (Cliente, Prestador, Admin)
- ✅ Persistência de token e usuário no localStorage
- ✅ Interceptor de autenticação para requisições
- ✅ Redirecionamento automático ao fazer logout

### 2. Dashboard Cliente
- ✅ Exibição de saldo da carteira
- ✅ Modal para adicionar saldo (PIX e Cartão simulados)
- ✅ Listagem de serviços agendados
- ✅ Botão para contratar novo serviço

### 3. Dashboard Prestador
- ✅ Exibição de ganhos mensais
- ✅ Listagem de pedidos recebidos
- ✅ Botão para aceitar pedidos
- ✅ Modal para resgatar saldo

### 4. Dashboard Admin
- ✅ Estatísticas gerais (usuários, clientes, prestadores, pedidos, receita)
- ✅ Tabela com lista de usuários
- ✅ Botões para bloquear/desbloquear usuários

### 5. Home (Listagem de Serviços)
- ✅ Grid de serviços disponíveis
- ✅ Modal para contratar serviço
- ✅ Campo de descrição opcional

### 6. Layout e Navegação
- ✅ Header com navegação responsiva
- ✅ Menu mobile
- ✅ Footer
- ✅ Proteção de rotas privadas

## 🛠️ Comandos Disponíveis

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

## 🔌 Integração com Backend

O frontend se conecta ao backend através da API em `http://localhost:3001/api`. Os endpoints utilizados são:

### Autenticação
- `POST /api/auth/login` - Login do usuário

### Carteira
- `GET /api/carteira/:usuarioId` - Obter saldo
- `POST /api/carteira/adicionar` - Adicionar saldo
- `POST /api/carteira/resgatar` - Resgatar saldo

### Pedidos
- `GET /api/pedidos?clienteId=X` - Pedidos do cliente
- `GET /api/pedidos?prestadorId=X` - Pedidos do prestador
- `POST /api/pedidos` - Criar novo pedido
- `PUT /api/pedidos/:id/aceitar` - Aceitar pedido

### Prestador
- `GET /api/prestador/:id/ganhos/mensal` - Ganhos mensais

### Admin
- `GET /api/admin/dashboard` - Estatísticas
- `GET /api/admin/usuarios` - Lista de usuários
- `PUT /api/admin/usuarios/:id/bloquear` - Bloquear/desbloquear usuário

### Serviços
- `GET /api/servicos` - Listar serviços

## 🎨 Tecnologias Utilizadas

- **React 19** - Framework UI
- **TypeScript** - Tipagem estática
- **Vite** - Build tool
- **Tailwind CSS 4** - Estilização
- **shadcn/ui** - Componentes UI
- **Axios** - Cliente HTTP
- **Wouter** - Roteamento
- **Sonner** - Notificações
- **Lucide React** - Ícones

## 📝 Notas Importantes

1. **Token de Autenticação:** O token é armazenado no localStorage e enviado automaticamente em todas as requisições através do interceptor do Axios.

2. **Proteção de Rotas:** As rotas de dashboard são protegidas pelo componente `PrivateRoute`, que verifica se o usuário está autenticado e tem o tipo correto.

3. **Tratamento de Erros:** Erros de API são exibidos como notificações usando Sonner.

4. **Responsividade:** O layout é totalmente responsivo e funciona em dispositivos móveis.

## 🚀 Deploy

Para fazer deploy do frontend, execute:

```bash
pnpm run build
```

Isso criará uma pasta `dist/` com os arquivos otimizados para produção.

## 📞 Suporte

Para dúvidas ou problemas, consulte a documentação do backend em:
https://github.com/Nin40301/petlink-backend

## 📄 Licença

MIT
