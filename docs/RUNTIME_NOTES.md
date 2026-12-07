# Runtime notes

O que foi conferido rodando de verdade, em 2026-12-06, no Docker Desktop 4.81 (Engine 29.6) de um
Mac, com MySQL 9.7.4, Node 26.14 e nginx 1.30.8.

## Subida

- OK: clone limpo, sem `.env`, `docker compose up --build`: banco, API e web saudáveis, nessa
  ordem (cada um espera o healthcheck do anterior).
- OK: a web em http://localhost:3000 e a API pelo nginx em `/api` e direto em
  http://localhost:8080.
- OK: migrations e seed ao subir; o clone novo mostra 9 produtos (5 abaixo do mínimo), 5
  categorias, 3 fornecedores e 3 responsáveis.
- OK: `docker compose down` e `up` mantêm os dados no volume `db-data` (o saldo de um produto
  movimentado pela tela continuou o mesmo).
- OK: `docker compose run --rm tests` no clone limpo sobe o banco descartável sozinho; 52 de 52.
- OK: os testes da web no clone limpo, com `npm ci` e `npm test` em `frontend/`; 59 de 59.
- OK: nenhum `.env`, `node_modules`, `dist` ou `coverage` versionado.

## Provas das regras

- Trava da saída: sem o `FOR UPDATE` no produto, o teste de cinco saídas ao mesmo tempo falhou 5
  de 5 vezes (mais saídas aceitas do que o saldo cobria); com ele, passou 3 de 3.
- Data: sem `dateStrings: ['DATE']`, a movimentação de `2026-12-01` voltou como `2026-11-30` no
  fuso de Brasília; com a opção, volta como foi gravada. O e2e fixa esse fuso.
- Responsável que não existe: sem a checagem no serviço, a movimentação com esse responsável
  recebeu 500; com ela, 404.
- Migrations: todas descem e sobem de novo no e2e, com o seed junto.
- TDD: cada commit `test:` falha antes da implementação, e cada `feat:` ou `chore:` passa em
  formatação, lint, tipos, testes e build, conferido commit a commit.

## Na tela, contra a API e o banco

- OK: lista de produtos com o saldo e o marcador de abaixo do mínimo, 5 por página; a contagem
  e a paginação ficam no rodapé.
- OK: saída maior que o saldo mostra "Saldo insuficiente" e não muda o saldo; uma saída válida
  atualiza o saldo e o histórico.
- OK: excluir produto com movimentação mostra "Produto com movimentações. Inative em vez de
  excluir.".
- OK: filtro por período no histórico.
- OK: entrada registrada com o responsável escolhido na lista; o saldo e o histórico mudam na hora.
- OK: excluir responsável com movimentações mostra "Responsável com movimentações".
- OK: as telas em 1440, 1280 e 375 px de largura.

## Falhas encontradas e corrigidas

- FAILED, depois OK: a API não conectava no MySQL 9 (`PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`). O MySQL
  9 só autentica com `caching_sha2_password` e o mysql2 3.26 recusa buscar a chave do servidor sem
  TLS. Corrigido com `allowPublicKeyRetrieval`, aceitável porque o banco só é alcançado dentro da
  rede do compose.

## Hipóteses rejeitadas

- `READ COMMITTED` na transação da movimentação não é necessário hoje: com o `REPEATABLE READ` do
  MySQL, o teste de corrida passou 3 de 3, porque a trava vem antes de qualquer leitura. Ficou
  mesmo assim, para uma leitura acrescentada antes da trava não ler um saldo velho.
