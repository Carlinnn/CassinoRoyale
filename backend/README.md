# Cassino Royale — Backend

API backend para o Cassino Royale, construída com Node.js, Express e Prisma ORM (SQLite).

## Principais Tecnologias
- Node.js
- Express.js
- Prisma ORM
- SQLite
- JWT (autenticação)

## Funcionalidades
- Cadastro e login de usuários
- Autenticação JWT
- Gerenciamento de saldo
- Endpoints para jogos: Dado H ou L e Caça-níqueis (Slots)
- Gateway de pagamento fictício

## Como rodar o backend
1. Instale as dependências:
   ```bash
   npm install
   ```
2. Gere o banco de dados SQLite:
   ```bash
   npx prisma migrate dev --name init
   ```
3. Inicie o servidor:
   ```bash
   npm run dev
   ```
4. API disponível em [http://localhost:4000](http://localhost:4000)

## Estrutura de pastas
- `src/` — Código-fonte da API
- `prisma/` — Esquema do banco de dados

## Observações
- O backend espera variáveis de ambiente em `.env` (exemplo: JWT_SECRET, PORT).
- O frontend consome a API via REST.
