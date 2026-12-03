# Ajustes no README do petlink-frontend

O README atual já é completo: visão geral, stack, estrutura, como executar, credenciais de teste, funcionalidades por página, integração com o backend e troubleshooting. Aplicar só os ajustes abaixo.

## 1. Corrigir a linha de status

No fim do arquivo, trocar:

```markdown
**Versão:** 1.0.0  
**Data:** Maio de 2026  
**Status:** ✅ Completo e Pronto para Produção
```

por:

```markdown
**Versão:** 1.0.0  
**Data:** Maio de 2026  
**Status:** Projeto acadêmico concluído (N2-2, Desenvolvimento Web)
```

Motivo: não existe deploy em produção; "Pronto para Produção" promete o que o projeto não tem.

## 2. Tirar os emojis dos títulos das seções

Trocar os títulos com emoji por títulos simples, por exemplo:

- `## 📋 Visão Geral` → `## Visão Geral`
- `## 🛠️ Stack Tecnológico` → `## Stack`
- `## 🚀 Como Executar` → `## Como Executar`
- `## 🔐 Credenciais de Teste` → `## Credenciais de Teste`
- `## 📖 Funcionalidades Implementadas` → `## Funcionalidades`
- `## 🔌 Integração com Backend` → `## Integração com o Backend`
- `## 🎨 Design e Estilo` → `## Design`
- `## 🔒 Segurança` → `## Segurança`
- `## 📝 Comandos Disponíveis` → `## Comandos`
- `## 🐛 Troubleshooting` → `## Problemas comuns`
- `## 📦 Dependências Principais` → `## Dependências`
- `## 📄 Licença` → `## Licença`
- `## 👨‍💻 Autor` → `## Autor`
- `## 🔗 Repositórios Relacionados` → `## Repositórios Relacionados`
- `## 📞 Suporte` → `## Suporte`

Motivo: deixa a leitura mais limpa num perfil profissional. O conteúdo das seções não muda.

## 3. Manter como está

- Visão geral, stack, estrutura de pastas, comandos, credenciais de teste (contas de demonstração criadas pelo seed do backend), endpoints e troubleshooting: não mexer, conferem com o código.
- As marcas de "simulado" (QR Code simulado, avaliações simuladas, simulação de pagamento) já estão no texto e devem ficar: descrevem o que o projeto realmente faz.
