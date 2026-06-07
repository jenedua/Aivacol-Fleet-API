# Aivacol Fleet Backend

Backend NestJS para a avaliacao tecnica Backend Pleno da Aivacol. A API gerencia uma frota com autenticacao JWT, CRUD de marcas, modelos e veiculos, TypeORM com SQL Server, cache Redis para consultas de veiculos, migrations, seeds, testes automatizados e Docker.

## Stack

- Node.js 18+
- NestJS 10+
- TypeScript
- TypeORM
- SQL Server
- JWT
- Redis
- Jest
- Docker e Docker Compose
- Swagger

## Pre-requisitos

- Node.js 18 ou superior
- npm
- Docker e Docker Compose
- SQL Server e Redis locais, caso nao use Docker

## Configuracao de ambiente

Copie `.env.example` para `.env` e ajuste os valores conforme o ambiente:

```bash
cp .env.example .env
```

Variaveis principais:

- `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `REDIS_HOST`, `REDIS_PORT`, `VEHICLES_CACHE_TTL`
- `APP_PORT`

Nao use `JWT_SECRET=change_me` em ambientes reais.

## Rodando com Docker

Suba os servicos:

```bash
docker compose up -d
```

O compose inclui um servico `sqlserver-init` que cria o database `aivacol_fleet` antes da app iniciar.

Para executar migrations e seed dentro de um ambiente local com dependencias instaladas:

```bash
npm run build
npm run migration:run
npm run seed
```

Se preferir rodar comandos dentro do container da app apos o build:

```bash
docker compose exec app npm run migration:run
docker compose exec app node dist/database/seeds/run-seed.js
```

## Rodando localmente

Instale dependencias:

```bash
npm install
```

Suba SQL Server e Redis com Docker ou configure instancias locais. Depois execute:

```bash
npm run build
npm run migration:run
npm run seed
npm run start:dev
```

A API ficara disponivel em:

```text
http://localhost:3000
```

## Migrations

Executar migrations:

```bash
npm run build
npm run migration:run
```

Reverter ultima migration:

```bash
npm run migration:revert
```

Gerar nova migration apos alterar entidades:

```bash
npm run migration:generate
```

O projeto nao usa `synchronize: true`; o schema final deve ser aplicado por migrations.

## Seed

Executar seed:

```bash
npm run seed
```

O seed cria:

- Usuario padrao
- Brands de exemplo
- Models de exemplo
- Vehicles a partir de `seed_vehicles.json`

Usuario padrao para login:

```text
email: aivacol@example.com
senha: Aivacol@2026!Fleet
nickname: aivacol
```

A senha e adequada apenas para avaliacao local e deve ser alterada em ambientes reais.

## Testes

Rodar testes:

```bash
npm run test
```

Rodar testes e2e:

```bash
npm run test:e2e
```

Cobertura:

```bash
npm run test:cov
```

## Swagger

Com a API rodando, acesse:

```text
http://localhost:3000/docs
```

O Swagger documenta endpoints, DTOs e autenticacao JWT por Bearer Token.

## Endpoints principais

Publicos:

- `POST /auth/login`
- `GET /health`

Protegidos por JWT:

- `GET /users/me`
- `POST /brands`
- `GET /brands`
- `GET /brands/:id`
- `PATCH /brands/:id`
- `DELETE /brands/:id`
- `POST /models`
- `GET /models`
- `GET /models/:id`
- `PATCH /models/:id`
- `DELETE /models/:id`
- `POST /vehicles`
- `GET /vehicles`
- `GET /vehicles/:id`
- `PATCH /vehicles/:id`
- `DELETE /vehicles/:id`

Exemplo de login:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"aivacol@example.com\",\"password\":\"Aivacol@2026!Fleet\"}"
```

Exemplo de rota protegida:

```bash
curl http://localhost:3000/vehicles \
  -H "Authorization: Bearer SEU_TOKEN"
```

## Redis Cache

As consultas de veiculos usam Redis:

- Listagem com filtros: `vehicles:list:<hash-dos-parametros>`
- Consulta por id: `vehicles:item:<id>`
- Registro de chaves: `vehicles:keys`

O TTL e configurado por `VEHICLES_CACHE_TTL`.

O cache e invalidado automaticamente ao criar, atualizar ou remover veiculos. Se o Redis estiver indisponivel, a API tenta responder pelo SQL Server e registra aviso no log.

## Arquitetura

O projeto separa responsabilidades por modulo:

- `controllers`: recebem requisicoes, validam DTOs e delegam para services.
- `services`: concentram regras de negocio.
- `repositories`: encapsulam acesso ao TypeORM.
- `dto`: contratos de entrada e saida.
- `entities`: mapeamento TypeORM.
- `config`: variaveis de ambiente, SQL Server, Redis e JWT.
- `database`: migrations, seeds e data source.
- `common`: decorators, filters, pipes, exceptions e utilitarios reutilizaveis.

Todas as rotas sao privadas por padrao via guard JWT global. Apenas `POST /auth/login` e `GET /health` usam o decorator `@Public()`.

## Decisoes tecnicas

- `synchronize` fica sempre `false`; migrations controlam o schema.
- `password` usa `select: false` na entidade `User` para evitar vazamento acidental.
- `created_by` referencia o usuario autenticado em brands, models e vehicles.
- O cache de vehicles evita `KEYS vehicles:*` e usa um set de chaves para invalidacao controlada.
- Tests unitarios usam mocks para nao depender de SQL Server ou Redis reais.
- MongoDB e RabbitMQ ficam no Docker Compose como bonus futuros, mas o fluxo principal nao depende deles.

## Melhorias futuras

- Implementar auditoria real em MongoDB usando o modulo `audit`.
- Publicar eventos de CRUD em RabbitMQ.
- Adicionar rate limit para login.
- Expandir testes e2e contra containers reais.
- Adicionar CI com build, lint, test e coverage.
