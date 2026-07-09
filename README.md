# Plataforma de Reservas Online — Docker

## Sobre o projeto
Este é um projeto **frontend estático** (HTML, CSS e JavaScript puro). Não possui backend/servidor de aplicação nem banco de dados — os dados de usuários, login e reservas são simulados no navegador usando `localStorage` e `sessionStorage`.

Por isso, o `docker-compose.yml` gerado apenas empacota os ficheiros num servidor **Nginx** (leve e ideal para servir conteúdo estático).

## Estrutura
```
.
├── app/                # Ficheiros da aplicação (html, css, js, imagens)
├── Dockerfile
├── nginx.conf
└── docker-compose.yml
```

## Como executar

```bash
docker compose up -d --build
```

A aplicação ficará disponível em:

**http://localhost:4002**

## Como parar

```bash
docker compose down
```

## Observações importantes
- Como os dados são guardados no `localStorage` do navegador, cada utilizador/computador terá os seus próprios dados — não há partilha de dados entre diferentes navegadores ou dispositivos.
- Se no futuro quiserem evoluir o projeto para ter um backend real (Node.js/Express, PHP, etc.) com banco de dados (ex: MySQL/PostgreSQL), o `docker-compose.yml` pode ser facilmente expandido com mais serviços (API + base de dados).
- A porta usada foi a **4002**, dentro do intervalo solicitado (4002–5000). Pode ser alterada facilmente no `docker-compose.yml`, na secção `ports`.
