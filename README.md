# Controle de estoque

Teste técnico full stack, proposta 2. O saldo de cada produto vem das movimentações de entrada,
saída e ajuste, e a lista destaca o que está abaixo do estoque mínimo.

## Grupo

Grupo **estoque**, proposta escolhida: **2, Controle de estoque**.

| Integrante | GitHub | Lidera |
| --- | --- | --- |
| Jean Fabio Gruber | [JeanFabioGruber](https://github.com/JeanFabioGruber) | API, banco de dados e modelagem, web, Docker e a maior parte dos testes |
| Lucas Eduardo | [lul-cas](https://github.com/lul-cas) | Diferenciais (valor do estoque, gráfico mensal e CSV), CI e documentação do grupo |
| Lucas Fagundes | [LucasFagundesWielewski](https://github.com/LucasFagundesWielewski) | Revisão da documentação, conferência do README contra o histórico do Git e apoio na modelagem do banco |
| Douglas Liebl | [DouglasLiebl](https://github.com/DouglasLiebl) | Revisão de código e merge dos Pull Requests dos diferenciais, validação das regras de negócio |
| Bruno Polaski | [BrunoPolaski](https://github.com/BrunoPolaski) | Levantamento dos requisitos da proposta e testes manuais das telas e dos dados de exemplo |

O problema: uma loja de peças perde vendas porque não sabe quanto tem de cada produto. Aqui o
saldo nunca é digitado: ele sai da soma das movimentações, e a API recusa a saída que deixaria o
estoque negativo.

## Como subir

Só precisa do Docker. Depois do `git clone`, na pasta do repositório:

```bash
docker compose up --build
```

| Serviço | Endereço |
| --- | --- |
| Web | http://localhost:3000 |
| API | http://localhost:8080 |

O banco sobe com as tabelas e uma loja de autopeças de exemplo: 5 categorias, 3 fornecedores, 3
responsáveis, 9 produtos e 21 movimentações. Os dados ficam no volume `db-data` e continuam depois
de reiniciar.

O compose funciona sem `.env`. Para trocar portas ou credenciais, copie o `.env.example` para
`.env` e ajuste.

A proposta 2 não pede login, então não há usuário de teste.

## Funcionalidades

- Produtos: cadastro com SKU, nome, categoria, preço de custo, preço de venda e estoque mínimo;
  lista com o saldo e o destaque de quem está abaixo do mínimo; edição, inativação e exclusão.
- Movimentações: entrada (com o fornecedor), saída e ajuste, com data, quantidade e o responsável,
  escolhido entre os cadastrados; histórico por produto com filtro por período.
- Relatórios: gráfico de entradas e saídas por mês, com a tabela dos mesmos números.
- Categorias, fornecedores e responsáveis: cadastro, edição e exclusão. O CNPJ é validado,
  inclusive no formato alfanumérico novo da Receita.
- Exportação em CSV: a lista de produtos com o saldo, pelo botão "Exportar CSV". O arquivo usa
  `;` e vírgula decimal, para abrir direto no Excel em português.
- As listas da web mostram 5 itens por página.
- Valor total do estoque: a soma de preço de custo × saldo de todos os produtos, no topo da
  lista de produtos.

## Regras de negócio

| Regra | Resposta da API |
| --- | --- |
| Saldo = entradas - saídas + ajustes (o ajuste leva o sinal) | calculado a cada leitura |
| Saída maior que o saldo | 422 |
| Ajuste negativo que deixaria o saldo abaixo de zero | 422 |
| Duas saídas ao mesmo tempo | a movimentação trava o produto até o fim; o saldo nunca fica negativo |
| SKU, nome de categoria ou nome de responsável repetido, sem diferenciar maiúsculas | 409 |
| CNPJ repetido | 409 |
| Excluir produto com movimentação (inativar continua possível) | 422 |
| Excluir categoria com produtos, ou fornecedor ou responsável com movimentações | 422 |
| Ajuste sem justificativa | 400 |
| Fornecedor em saída ou ajuste | 400 |
| Registro que não existe | 404 |

Dinheiro é guardado em centavos inteiros. O banco reforça as regras com chaves estrangeiras,
chaves únicas e `CHECK`.

## Tecnologias

- NestJS 12 e TypeORM 1.1: API REST com validação por DTO e migrations escritas à mão.
- MySQL 9.7, a versão LTS: relacional, com transação e trava de linha para o saldo.
- React 19 com Vite 8: o nginx serve o build e repassa `/api` para a API.
- Jest e Supertest na API; Vitest e Testing Library na web.

## Testes

```bash
docker compose run --rm tests
```

Roda os testes da API (unidade e ponta a ponta) contra um MySQL descartável, que fica só na
memória. Os testes da web rodam com Node 26.14 em `frontend/`, com `npm ci` e `npm test`.

## Endpoints

Listas aceitam `limit` (até 100, padrão 50) e `offset`, e respondem `{ items, total }`.

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/categories` | lista as categorias por nome |
| GET | `/categories/:id` | uma categoria |
| POST | `/categories` | cria `{ name }` |
| PUT | `/categories/:id` | renomeia `{ name }` |
| DELETE | `/categories/:id` | exclui |
| GET | `/suppliers` | lista os fornecedores por nome |
| GET | `/suppliers/:id` | um fornecedor |
| POST | `/suppliers` | cria `{ name, taxId? }` |
| PUT | `/suppliers/:id` | altera `{ name, taxId? }` |
| DELETE | `/suppliers/:id` | exclui |
| GET | `/employees` | lista os responsáveis por nome |
| GET | `/employees/:id` | um responsável |
| POST | `/employees` | cria `{ name }` |
| PUT | `/employees/:id` | renomeia `{ name }` |
| DELETE | `/employees/:id` | exclui |
| GET | `/products` | lista os produtos por nome, com `balance` e `belowMinimum` |
| GET | `/products/stock-value` | valor total do estoque em centavos, `{ totalCostCents }` |
| GET | `/products/:id` | um produto, com o saldo |
| POST | `/products` | cria `{ sku, name, categoryId, costPriceCents, salePriceCents, minStock }` |
| PUT | `/products/:id` | altera os mesmos campos e `active` |
| DELETE | `/products/:id` | exclui |
| GET | `/exports/products.csv` | todos os produtos com o saldo, em CSV |
| GET | `/products/:id/movements` | histórico, do mais novo ao mais antigo, com `from` e `to` (`AAAA-MM-DD`) |
| POST | `/products/:id/movements` | registra `{ type, quantity, occurredOn, responsibleId, reason?, supplierId? }` |
| GET | `/stock-movements/monthly` | entradas e saídas dos 12 meses mais recentes com movimentação, `[{ month, entries, exits }]` |

`type` é `IN`, `OUT` ou `ADJUSTMENT`. O erro vem como `{ statusCode, message, error }`.

## Arquitetura

```mermaid
flowchart LR
  browser["Navegador"] --> web["web: nginx com o build do React"]
  web -- "/api" --> api["api: NestJS"]
  api --> db[("db: MySQL 9.7")]
  tests["tests: Jest"] --> dbtest[("db-test: MySQL em memória")]
```

## Modelo de dados

```mermaid
erDiagram
  categories ||--o{ products : classifica
  products ||--o{ stock_movements : tem
  suppliers |o--o{ stock_movements : fornece
  employees ||--o{ stock_movements : responde
  categories {
    char id PK
    varchar name
  }
  suppliers {
    char id PK
    varchar name
    char tax_id
  }
  employees {
    char id PK
    varchar name
  }
  products {
    char id PK
    varchar sku
    varchar name
    char category_id FK
    int cost_price_cents
    int sale_price_cents
    int min_stock
    boolean active
  }
  stock_movements {
    char id PK
    char product_id FK
    enum type
    int quantity
    date occurred_on
    char responsible_id FK
    varchar reason
    char supplier_id FK
    datetime created_at
  }
```

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `backend/` | API, migrations, seed e testes |
| `frontend/` | web e testes |
| `docs/RUNTIME_NOTES.md` | o que foi conferido rodando de verdade |

## Divisão de tarefas

| Tarefa | Quem fez | Branch |
| --- | --- | --- |
| Estrutura da API, Docker Compose e healthchecks | Jean | `feature/infra` |
| Categorias, fornecedores (com CNPJ) e responsáveis, com as migrations | Jean | `feature/categories`, `feature/suppliers`, `feature/employees` |
| Produtos, movimentações e saldo, com as migrations | Jean | `feature/products`, `feature/stock-movements` |
| Telas da web | Jean | `feature/frontend` |
| Dados de exemplo (seed) e teste de reverter as migrations | Jean | `feature/sample-data` |
| README inicial e notas de execução | Jean | `feature/docs` |
| Valor total do estoque | Lucas Eduardo | `feature/stock-value` |
| Gráfico de entradas e saídas por mês | Lucas Eduardo | `feature/monthly-chart` |
| Exportação dos produtos em CSV | Lucas Eduardo | `feature/csv-export` |
| Testes da API e da web no GitHub Actions | Lucas Eduardo | direto na `main` |
| Grupo, divisão de tarefas e fluxo de trabalho no README | Lucas Eduardo | `docs/team-readme` |
| Ajuste da divisão de tarefas e do fluxo de trabalho ao histórico do Git | Lucas Fagundes | `docs/team-readme` |
| Revisão de código e merge dos Pull Requests #2, #3 e #4 | Douglas | `main` |
| Validação das regras de negócio (saldo, saída maior que o estoque, exclusões) | Douglas | sem branch |
| Apoio na modelagem do banco e revisão da documentação | Lucas Fagundes | sem branch |
| Levantamento dos requisitos e das regras da proposta 2 | Bruno | sem branch |
| Testes manuais das telas e dos dados de exemplo com `docker compose up --build` | Bruno | sem branch |
| Inclusão dos demais integrantes no README | Lucas Eduardo | direto na `main` |

## Fluxo de trabalho

Cada tarefa vira uma branch `feature/...` ou `docs/...`, que chega à `main` por Pull Request,
revisado antes do merge. As exceções foram o workflow do CI e a inclusão dos demais integrantes
no README, commitados direto na `main`.

| Branch | Para que serve |
| --- | --- |
| `main` | o que está entregue; recebe as tarefas por Pull Request |
| `release` | juntou as features da primeira entrega e entrou na `main` pelo Pull Request #1 |
| `staging` | fica no fork do Lucas Eduardo; junta as branches abertas para subir tudo com `docker compose up --build` e testar o conjunto antes do merge |
| `feature/...`, `docs/...` | uma tarefa cada |

Os commits seguem `feat:`, `fix:`, `test:`, `docs:` e `chore:`. Nas features, o teste entra em um
commit antes da implementação.
