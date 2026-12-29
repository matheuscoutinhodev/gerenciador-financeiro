# Projeto 05 — Gerenciador Financeiro

Aplicação web responsiva para gerenciamento de receitas, despesas, categorias e limites mensais.

## Tecnologias

- React
- TypeScript estrito
- Vite
- Zustand
- Vitest
- ESLint
- CSS responsivo
- Fetch API
- localStorage

## Funcionalidades

### Transações
- Criar, editar e excluir receitas e despesas.
- Informar descrição, valor, data e categoria.
- Filtrar por período, tipo e categoria.

### Categorias
- Criar, editar e excluir categorias.
- Definir nome, tipo, cor e ícone.
- Verificar vínculos antes de excluir categorias.

### Dashboard
- Total de receitas.
- Total de despesas.
- Saldo do período.
- Comparação entre receitas e despesas.
- Distribuição de despesas por categoria.
- Indicadores sincronizados com os filtros.

### Metas e limites
- Limites mensais gerais.
- Limites mensais por categoria.
- Progresso de utilização.
- Alertas visuais a partir de 80%.
- Indicação de limite atingido a partir de 100%.

### Relatórios
- Exportação de transações filtradas em CSV.
- Relatório formatado para impressão.
- Geração de PDF pelo navegador.

## Pré-requisitos

- Node.js compatível com a versão instalada do Vite.
- npm.

Confira as versões

```bash
node --version
npm --version
```

## Instalação

Na pasta do projeto

```bash
npm install
```

Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Abra o endereço informado pelo Vite.

## Comandos disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento |
| `npm run build` | Verifica os tipos e gera o build |
| `npm run lint` | Executa o ESLint |
| `npm run preview` | Visualiza o build localmente |
| `npx vitest run` | Executa os testes uma vez |

## Estrutura do projeto

```text
src/
├── api/
│   ├── http.ts
│   ├── financeApi.ts
│   └── mock/
├── components/
│   ├── layout/
│   └── ui/
├── features/
│   ├── budgets/
│   ├── categories/
│   ├── dashboard/
│   ├── reports/
│   └── transactions/
├── stores/
├── types/
├── utils/
├── App.tsx
├── main.tsx
└── index.css
```

## Arquitetura

### API

A camada `src/api` centraliza o acesso aos dados.

A interface `FinanceApi` permite alternar entre o mock local e uma API HTTP.

### Estado global

As stores Zustand gerenciam

- Transações
- Categorias
- Limites
- Filtros
- Notificações

### Domínio

Os tipos TypeScript estão em `src/types`.

Valores monetários são representados em centavos inteiros.

Exemplo

- R$ 25,90 = 2590 centavos.

Datas de transações usam `YYYY-MM-DD`.

Meses de limites usam `YYYY-MM`.

### Cálculos

As funções em `src/utils` concentram os cálculos financeiros, filtros, formatação e geração de relatórios.

## Modo mock

Sem `VITE_API_URL`, a aplicação utiliza o mock local.

Os dados são persistidos no `localStorage` do navegador.

Chaves utilizadas

- `finance.transactions`
- `finance.categories`
- `finance.budgets`

O mock simula uma latência de 350 ms.

Os dados permanecem disponíveis após recarregar a página, no mesmo navegador e origem.

Os dados locais são validados ao serem lidos.

## Integração com backend

Crie um arquivo `.env.local` na raiz do projeto.

Exemplo

```dotenv
VITE_API_URL=http://localhost:3000
```

Reinicie o servidor de desenvolvimento após alterar a variável.

### Contrato HTTP

| Método | Endpoint | Operação |
|---|---|---|
| GET | `/transactions` | Listar transações |
| GET | `/transactions/:id` | Consultar transação |
| POST | `/transactions` | Criar transação |
| PATCH | `/transactions/:id` | Atualizar transação |
| DELETE | `/transactions/:id` | Excluir transação |
| GET | `/categories` | Listar categorias |
| GET | `/categories/:id` | Consultar categoria |
| POST | `/categories` | Criar categoria |
| PATCH | `/categories/:id` | Atualizar categoria |
| DELETE | `/categories/:id` | Excluir categoria |
| GET | `/budgets` | Listar limites |
| GET | `/budgets/:id` | Consultar limite |
| POST | `/budgets` | Criar limite |
| PATCH | `/budgets/:id` | Atualizar limite |
| DELETE | `/budgets/:id` | Excluir limite |

Listagens devem retornar arrays JSON.

Consultas, criações e atualizações devem retornar a entidade completa em JSON.

Exclusões podem retornar HTTP 204.

### Exemplo de transação

```json
{
  "id": "transaction-1",
  "description": "Supermercado",
  "amountInCents": 2590,
  "date": "2026-12-10",
  "type": "EXPENSE",
  "categoryId": "food"
}
```

### Exemplo de categoria

```json
{
  "id": "food",
  "name": "Alimentação",
  "type": "EXPENSE",
  "color": "#17634c",
  "icon": "🍔"
}
```

### Exemplo de limite

```json
{
  "id": "budget-1",
  "month": "2026-12",
  "limitInCents": 50000,
  "categoryId": "food"
}
```

Um limite geral utiliza `categoryId: null`.

## Testes

Execute

```bash
npx vitest run
```

A cobertura atual inclui

- Resumos financeiros.
- Filtros.
- Progresso de limites.
- Distribuição de despesas.
- Exportação CSV.
- API mock.
- Persistência local.
- Stores Zustand.

## Build de produção

```bash
npm run build
```

Os arquivos gerados ficam em `dist/`.

Para visualizar localmente

```bash
npm run preview
```

## Fluxo inicial de uso

1. Abra a aplicação.
2. Cadastre uma categoria de receita.
3. Cadastre uma categoria de despesa.
4. Registre movimentações.
5. Consulte o dashboard.
6. Configure um limite mensal.
7. Exporte um relatório.

## Limitações atuais

- O backend HTTP precisa ser fornecido separadamente.
- O mock utiliza armazenamento local do navegador.
- A impressão em PDF depende do navegador.
- A validação de datas verifica o formato, sem verificar todas as combinações do calendário.

## Próximas evoluções

- Testes de componentes React.
- Testes de ponta a ponta.
- Validação completa de datas.
- Integração com backend persistente.
- Paginação de transações.