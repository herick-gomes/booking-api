# Booking Web — React + TypeScript

Interface responsiva para demonstrar os agendamentos da [Booking API](https://github.com/herick-gomes/booking-api).

**Funcionalidades integradas aos endpoints reais:** visualizar estabelecimentos, profissionais e serviços; consultar disponibilidade de um dia; registrar ou acessar uma conta; confirmar agendamento; consultar e cancelar reservas próprias.

**Painel Gestão (proprietário):** cada conta autenticada pode listar apenas seus estabelecimentos, criar estabelecimentos e profissionais, cadastrar serviços, editar nome/preço, ativar ou desativar serviços, configurar mais de um período de expediente por dia e visualizar as reservas recebidas dos profissionais da própria conta. A API bloqueia mudanças de horários quando existem reservas futuras confirmadas, para não invalidar atendimentos. As telas não permitem apagar empresas ou registros de clientes; consultas exibem apenas o ID do cliente, sem nome ou e-mail.

As novas listas privadas usam `GET /owner/businesses` e `GET /owner/professionals/{id}/services`; profissionais, agenda e serviços continuam validados no servidor. O cadastro de estabelecimentos fica disponível a qualquer conta autenticada nesta **demonstração**, não é um modelo comercial de permissões de equipe. A disponibilidade e o preço são verificados pelo servidor, nunca inventados pelo navegador.

**Projeto de portfólio:** sem pagamentos, envios de e-mail, notificações reais ou atendimento comercial.

## Demonstração pública gratuita

[Abrir a demonstração](https://booking-portfolio-demo-gsy8.onrender.com/). O código na main oferece inglês (EN-US, padrão), português brasileiro (PT-BR) e espanhol (ES), com preferência persistida no navegador.

Há uma [configuração de publicação gratuita](../docs/custo-zero-render.md) para React e FastAPI no **mesmo serviço Render Free** com banco externo Neon e Redis local temporário para limitar tentativas de autenticação, sem cobrança contratada. O aviso da interface informa que os lembretes de segundo plano **não são processados** nessa hospedagem reduzida. A versão Docker abaixo continua sendo a demonstração completa e reproduzível.

## Abrir tudo com um comando (Docker)

A maneira mais simples de testar o fluxo completo é iniciar os serviços **API, PostgreSQL, Redis, worker, dispatcher e frontend** ao mesmo tempo:

    docker compose --profile web up -d --build

Abra **http://127.0.0.1:5173**. A interface é servida por Nginx, que encaminha /api/* para o container FastAPI sem expor CORS ao navegador.

Para preparar o catálogo visual da demonstração (três estabelecimentos fictícios, com horários e serviços):

    docker compose exec api python -m scripts.seed_showcase

Para validar separadamente o fluxo técnico de fila de espera, concorrência e notificações, o projeto também inclui:

    docker compose exec api python scripts/demo.py

O script `seed_showcase` é idempotente (pode ser repetido sem duplicar) e só permite execução em `ENVIRONMENT=local`. Ele nunca é executado automaticamente em produção.

Já o `scripts/demo.py` cria registros demonstrativos extras em cada execução; não o repita se não precisar de novos dados. Para encerrar sem apagar volumes e reservas: docker compose --profile web down.

**Importante:** a configuração é de desenvolvimento local e usa credenciais locais. Não publique este Compose diretamente na internet. Em produção, seria necessário tratar HTTPS, proxy confiável, rate limiting por cliente, JWT_SECRET, backups e monitoramento.

## Rodar no Windows

Abra o Docker Desktop e, na raiz do repositório, use o PowerShell:

    docker compose up -d --build

Depois de confirmar http://127.0.0.1:8000/ready, crie dados fictícios se o banco estiver vazio:

    docker compose exec api python scripts/demo.py

Em **outro terminal**, dentro do mesmo repositório:

    cd frontend
    npm install
    npm run dev

Abra **http://127.0.0.1:5173**. Recomendado: Node 22+ com npm 11.6 ou superior. Em máquinas com npm 10, execute npm install -g npm@11.19.1 uma vez antes de instalar dependências, pois certas versões do npm 10 falham ao resolver pacotes do Vitest. O Vite faz proxy de /api para 127.0.0.1:8000, então não é necessário ampliar o CORS do backend para testar localmente.

**Teste automatizado em navegador real:** a CI inicia o conjunto Docker, executa fluxos no Chromium em desktop e celular, cria e cancela uma reserva em conta fictícia e salva capturas temporárias como artefatos de teste (sem expor tokens nem senhas). Para reproduzir localmente com a stack Docker ativa, instale Playwright e o Chromium:

    cd frontend
    npm install
    npx playwright install chromium
    npm run test:e2e

**Testes e build:**

    npm test
    npm run build

## Segurança e dados

- A variável pública VITE_BOOKING_API_URL define somente a URL da API. Jamais insira JWT_SECRET, credenciais ou senhas nas variáveis VITE_.
- O token JWT fica somente na memória do React e não é salvo no localStorage. Atualizar a página ou encerrar a sessão remove o token. O backend não fornece refresh token: ao expirar, é preciso entrar novamente.
- Não há credenciais de acesso inventadas ou embutidas no frontend; registre uma conta fictícia.
- Os horários são retornados pela API com fuso definido. A escolha de horário é exibida no fuso IANA do estabelecimento e o intervalo consultado está limitado aos próximos 90 dias.
- A lista de reservas não fornece o fuso do estabelecimento no payload da API. Por isso, a seção "Meus horários" informa que exibe os horários no fuso do próprio dispositivo.
- Requisições de cadastro e login estão limitadas por Redis; tentativas em excesso são recusadas pelo servidor.
- Falhas de rede ou conflito de reservas exibem erros, sem fingir sucesso.
- O backend e o banco PostgreSQL continuam sendo a fonte de verdade para disponibilidade e reservas. Valores são fictícios, sem cobrança real.

## Escopo ainda pendente

O cliente web **já inclui painel administrativo de estabelecimentos** (Gestão). Ainda não possui telas de remarcação, entrada na lista de espera ou notificações em tempo real; algumas dessas regras existem no backend. Testes reais de navegador são automatizados no GitHub Actions.

**A demonstração pública é reduzida.** Para publicar o fluxo completo de produção, seriam necessários infraestrutura persistente, workers, configuração de segurança e monitoramento.
