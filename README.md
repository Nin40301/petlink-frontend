# Petlink Frontend

Este é o repositório do frontend da aplicação Petlink, a interface do usuário para interagir com a plataforma de serviços para pets.

## Informações do Estudante

- **Nome:** Miguel Luis Ferreira de Paula
- **Matrícula:** UC24102939
- **Atribuição:** Todas as funcionalidades do projeto foram desenvolvidas por este estudante.

## Funcionalidades Principais

O frontend oferece as seguintes funcionalidades:

- **Autenticação e Autorização:** Interface de login para clientes, prestadores e administradores.
- **Dashboard do Cliente:** Visualização de serviços contratados, histórico de transações, saldo da carteira e opção de cancelamento de pedidos.
- **Dashboard do Prestador:** Gerenciamento de serviços (criação, edição, ativação/inativação), visualização de pedidos recebidos, solicitação de saques e extrato de ganhos.
- **Dashboard do Administrador:** Gestão de saques (aprovação/rejeição), moderação de serviços e visão geral de usuários e pedidos.
- **Listagem e Detalhes de Serviços:** Página inicial com busca e filtros de serviços, e página de detalhes com informações completas e opção de contratação.
- **Sistema de Pagamentos:** Interface para adicionar saldo à carteira.
- **Avaliações:** Sistema de avaliação por estrelas para serviços concluídos.

## Tecnologias Utilizadas

- **React 19:** Biblioteca JavaScript para construção de interfaces de usuário.
- **TypeScript:** Linguagem de programação para tipagem estática.
- **Vite:** Ferramenta de build rápida para projetos web.
- **Tailwind CSS 4:** Framework CSS utilitário para estilização rápida.
- **shadcn/ui:** Coleção de componentes de UI acessíveis e personalizáveis.
- **Wouter:** Biblioteca leve para roteamento no React.

## Como Executar o Projeto (Frontend)

Siga os passos abaixo para configurar e executar o frontend localmente:

### Pré-requisitos

Certifique-se de ter o Node.js (versão 18 ou superior) e o pnpm instalados em sua máquina. Além disso, o **backend deve estar rodando** em `http://localhost:3000` (ou a porta configurada no backend).

- [Node.js Download](https://nodejs.org/en/download/)
- [pnpm Installation](https://pnpm.io/installation/)

### 1. Clonar o Repositório

```bash
git clone https://github.com/Nin40301/petlink-frontend.git
cd petlink-frontend
```

### 2. Instalar Dependências

```bash
pnpm install
```

### 3. Iniciar o Servidor de Desenvolvimento

```bash
pnpm run dev
```

O frontend estará disponível em `http://localhost:5173` (ou a porta que o Vite indicar).

## Credenciais de Teste

Use as seguintes credenciais para testar a plataforma (assumindo que o backend foi populado com o script `seed`):

| Perfil    | Email                    | Senha    |
|-----------|--------------------------|----------|
| Admin     | admin@petlink.com        | admin123 |
| Cliente   | ana.souza@email.com      | senha123 |
| Prestador | marcos.pet@email.com     | senha123 |

## Submissão do Projeto

Ao compactar o projeto para submissão, **NÃO inclua a pasta `node_modules`** para evitar arquivos desnecessariamente grandes. A pasta `node_modules` será recriada ao executar `pnpm install`.
