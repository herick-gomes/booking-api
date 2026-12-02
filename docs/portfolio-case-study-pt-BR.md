# Booking Full Stack — estudo de caso

**Tipo:** Projeto autoral para portfólio, usando dados fictícios  
**Situação:** Funcional e testado localmente e em CI; [demonstração pública reduzida](https://booking-portfolio-demo-gsy8.onrender.com/); sem clientes reais  
**Repositório:** [Booking API / Full Stack](https://github.com/herick-gomes/booking-api)  
**Tecnologias:** React, TypeScript, Vite, Python, FastAPI, PostgreSQL, SQLAlchemy, Alembic, Redis, RQ, Docker, Nginx, Playwright, Pytest e GitHub Actions

## O problema

Agendar horários parece simples até duas pessoas tentarem reservar o mesmo período, um cliente cancelar a reserva e alguém entrar pela lista de espera. Há ainda notificações que não devem ser enviadas depois de uma remarcação.

Desenvolvi o Booking como um projeto autoral para demonstrar essas situações reais de engenharia — da interface responsiva ao controle de concorrência e ao processamento em segundo plano.

## A solução

**Área do cliente:** catálogo de estabelecimentos, profissionais e serviços fictícios; horários consultados no backend; cadastro/login; confirmação de agendamento; histórico e cancelamento.

**Painel Gestão:** cadastro de estabelecimentos e profissionais próprios; criação e edição de serviços/preços; ativação e desativação de serviços; configuração de expedientes, inclusive manhã e tarde; visualização da agenda privativa do profissional.

**Backend:** PostgreSQL com restrições contra reservas sobrepostas, bloqueios transacionais, controle de fusos e horário de verão, lista de espera com aceite explícito e fila Redis/RQ alimentada por outbox transacional. Sessões JWT revogáveis, senhas Argon2 e isolamento entre contas.

Os recursos de remarcação e lista de espera já existem na API, mas ainda não possuem todas as telas correspondentes no frontend.

## Arquitetura

```mermaid
flowchart LR
    Navegador --> React
    React --> Nginx
    Nginx --> FastAPI
    FastAPI --> PostgreSQL
    PostgreSQL --> Outbox
    Outbox --> Dispatcher
    Dispatcher --> Redis
    Redis --> Worker
    Worker --> PostgreSQL
```

**Decisão importante:** mostrar um horário não significa reservá-lo. O servidor revalida os horários dentro de uma transação, e as restrições no banco impedem duas reservas confirmadas simultaneamente.

## Evidências

A CI executa quatro grupos de verificações: Python e migrações, testes e build React, integração HTTP com Docker e testes reais no Chromium. Os testes verificam tanto o caminho do cliente quanto o gerenciamento de estabelecimentos, serviços e expedientes. A responsividade é verificada em larguras de 320 a 1920 pixels.

[Resultados atuais da CI](https://github.com/herick-gomes/booking-api/actions/workflows/ci.yml) · [Registro de validações](validation.md) · [Arquitetura detalhada](architecture.md)

**Não há métricas comerciais inventadas:** nenhum cliente pagante, faturamento gerado, pagamento real ou integração externa de mensagens foi alegado. As telas são capturas reais do sistema de teste com dados fictícios.

## Como executar

Com Docker Desktop aberto:

```powershell
git clone https://github.com/herick-gomes/booking-api.git
cd booking-api
docker compose --profile web up -d --build
docker compose exec api python -m scripts.seed_showcase
```

Interface: **http://127.0.0.1:5173**. Documentação da API: **http://127.0.0.1:8000/docs**.

Para encerrar sem apagar os dados locais:

```powershell
docker compose --profile web down
```

## Próximas melhorias antes de um uso comercial

Hospedagem HTTPS e proteção do proxy, controle de custos, backup/monitoramento, recuperação de conta, perfis de acesso de funcionários, notificações externas e telas de remarcação/lista de espera.

[Plano de hospedagem e segurança](deployment-pt-BR.md). A demonstração gratuita está hospedada, mas o fluxo completo com workers exige infraestrutura persistente. O código oferece interface em inglês, português e espanhol, com preferência de idioma persistida.

**Apresentação para o Upwork:** projeto pessoal de demonstração, que comprova desenvolvimento frontend, backend, banco de dados, autenticação, testes e arquitetura de agendamentos. Não é um trabalho contratado nem um produto em operação.
