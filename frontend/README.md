
# Cassino Royale — Frontend

Aplicação web desenvolvida em Next.js (React) para o cassino online Cassino Royale.

## Principais Tecnologias
- Next.js (App Router)
- React 19
- framer-motion (animações)
- HTML5 Audio (efeitos sonoros)
- CSS Modules

## Funcionalidades
- Login e cadastro de usuários
- Painel de controle com saldo em tempo real
- Jogos integrados: Dado H ou L e Caça-níqueis (Slots)
- Animações e efeitos sonoros nos jogos
- Integração com backend via REST API

## Como rodar o frontend
1. Instale as dependências:
	```bash
	npm install
	```
2. Inicie o servidor de desenvolvimento:
	```bash
	npm run dev
	```
3. Acesse em [http://localhost:3000](http://localhost:3000)

## Estrutura de pastas
- `app/` — Páginas, componentes e estilos
- `public/` — Assets estáticos (imagens, sons)

## Observações
- O arquivo de som do caça-níqueis deve ser colocado em `public/slot-spin.mp3`.
- O frontend espera que o backend esteja rodando em `http://localhost:4000`.