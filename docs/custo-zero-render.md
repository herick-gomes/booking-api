# Como preparar a vitrine pública do Booking por R$ 0

**Situação:** [vitrine publicada no Render Free](https://booking-portfolio-demo-gsy8.onrender.com/); a revisão de autenticação da imagem hospedada usa Redis local temporário. O objetivo é usar exclusivamente planos gratuitos; não contratar upgrades, workers ou serviços pagos.

## Infraestrutura gratuita proposta

Um único **Render Free Web Service** executa o React compilado e o FastAPI sob a mesma URL. O navegador usa `/api/*`; a API continua oferecendo seus endpoints originais em `/api/*` e a documentação em `/api/docs`.

- **Frontend + API:** Render Free (um web service, plano `free`, `render.yaml`).
- **PostgreSQL:** Neon Free, em **um novo projeto**. Nunca utilizar o projeto/banco do Efood ou dados de outros projetos.
- **Redis:** processo local na imagem Docker, restrito ao loopback, com 16 MB para os dados, sem persistência. Não é necessário serviço Upstash. Os contadores reiniciam quando o container reinicia.

**O que funciona quando o site está acordado:** catálogo, consultas de disponibilidade, cadastro/login, criação e cancelamento de reservas, painel Gestão e isolamento por proprietário — sujeitos à validação real do deploy e limites dos serviços gratuitos.

**O que não é oferecido na hospedagem gratuita:** worker RQ e dispatcher contínuos. **Lembretes automáticos e notificações de fila em segundo plano não serão processados** na vitrine pública. A API ainda pode gravar eventos de outbox; isso não significa que mensagens foram enviadas. Toda a arquitetura com os processos de fila continua disponível no Docker local e coberta pelos testes.

## Limitações e custo

- Render Free desliga o web service após **15 minutos de inatividade** e pode levar ~1 minuto para religar. Não há garantia de disponibilidade ininterrupta.
- Render Free tem **512 MB de RAM** e cota mensal de instância, build e transferência. Se a cota acabar, a demonstração pode ficar indisponível. **Sem forma de pagamento no Render**, determinadas cotas bloqueiam o serviço em vez de gerar cobrança, conforme as regras atuais do provedor.
- Neon Free limita recursos e pode suspender o compute ao exceder suas cotas; o Redis local também limita a memória de dados. Nunca ative upgrade automático ou insira cartão sem consentimento.
- O rate limiter da API usa o endereço IP da conexão direta. Atrás do proxy gratuito, visitantes diferentes podem compartilhar o mesmo IP percebido e encontrar **HTTP 429**. Antes de divulgar o site amplamente, precisamos configurar/validar o IP de cliente a partir de um proxy confiável, sem confiar em cabeçalhos enviados livremente por usuários.
- **Essa infraestrutura é para portfólio, não produção ou clientes reais.** Não há SLA, backups comerciais, nem envio de mensagens reais.

Referências oficiais: [Render Free](https://render.com/docs/free), [Neon Free](https://neon.com/docs/introduction/plans), [Upstash Redis](https://upstash.com/pricing/redis), [Render Blueprints](https://render.com/docs/blueprint-spec).

## Passo a passo (sem divulgar senhas)

1. Crie um **projeto Neon Free exclusivo para Booking**, em `https://console.neon.tech/`. Copie a URL de conexão **sem enviá-la em chats, prints ou commits**. O formato exigido por SQLAlchemy é `postgresql+psycopg://USUARIO:SENHA@HOST/BANCO?sslmode=require`. Use a URL exata gerada pelo Neon, adaptando o esquema `postgresql` para `postgresql+psycopg`, preservando os parâmetros TLS.
2. O Redis temporário já está incluído na imagem; nenhuma conta adicional é necessária.
3. No Render, conecte seu GitHub e escolha **Blueprint** apontando para `https://github.com/herick-gomes/booking-api`. Confirme que o único recurso listado por `render.yaml` é **`booking-portfolio-demo`**, tipo Web Service, plano **Free**. **Não selecione plano pago nem crie Postgres do Render**, que expira em 30 dias no Free.
4. Defina `DATABASE_URL` no campo secreto do Render. O Render gerará `JWT_SECRET` automaticamente. `ENVIRONMENT=production`, `CORS_ORIGINS=[]` e `ENABLE_PUBLIC_SHOWCASE=true` já estão no Blueprint.
5. Confirme que o Render mostra valor **US$ 0** antes de criar qualquer serviço. Se for solicitado pagamento, pare e revise o plano — **não coloque cartão para completar a configuração sem confirmar**.
6. Após o deploy, confira **`https://SEU-SERVICO.onrender.com/api/health`** e **`/api/ready`**. A segunda rota deve retornar 200 se Neon e Redis local estiverem acessíveis. Abra **`/`** e confirme que os três estabelecimentos fictícios estão no catálogo.
7. Faça testes com uma conta fictícia: cadastro, login, reserva, cancelamento e Gestão. Confira a página no celular. Verifique limites, conexões, SSL e eventual 429 da autenticação.
8. Documente a URL final em `README.md` somente depois de verificar que funciona. Se não for estável, mantenha o Docker como demonstração funcional do case.

## Como funciona a implantação

- `render.yaml` declara apenas um serviço `free`. Não cria banco ou worker pagos.
- `Dockerfile.free-demo` compila React e instala FastAPI em uma mesma imagem.
- `app/free_demo.py` monta a API em `/api` e serve os arquivos React em `/`; não precisa de CORS entre domínios.
- `scripts/render_free_start.sh` executa migração Alembic e aplica um catálogo fictício **idempotente** somente quando a variável de opt-in estiver habilitada.
- `scripts/seed_free_demo.py` exige ambiente `production` e opt-in. A senha do dono fictício é aleatória e não é exibida; nenhum dado pessoal real é cadastrado pelo script.
- O Docker Compose local e seus serviços persistentes de worker/dispatcher **não são alterados** por essa configuração.

## Sobre segurança

Nenhuma senha, URL de banco, Redis ou token deve ser enviada para o GitHub, para outras pessoas, ou colocada em variáveis públicas `VITE_*`. O painel Gestão é intencionalmente aberto a qualquer usuário que se cadastrar na demo, mas esse modelo não serve para um SaaS comercial sem políticas de verificação, proteção contra abuso e separação de papéis.

**Status:** vitrine pública limitada; a arquitetura integral com workers é validada separadamente no Docker e na CI. Verifique o deploy atual e os fluxos de autenticação antes de divulgar.
