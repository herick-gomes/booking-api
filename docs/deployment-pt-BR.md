# Plano de publicação do Booking Full Stack

**Situação em 02/12/2026:** interface React, API FastAPI, PostgreSQL, Redis, worker e dispatcher estão integrados e testados localmente com Docker. **Não há serviço público persistente ainda.** A publicação exige decisões de custo e segurança listadas abaixo.

## Alternativa de custo zero

Agora há um [guia de demonstração gratuita com Render Free + Neon Free + Upstash Free](custo-zero-render.md), incluindo o Blueprint `render.yaml`. Essa alternativa **não** mantém worker RQ e dispatcher contínuos e pode ficar indisponível ao exceder a cota dos planos gratuitos. Ela ainda exige cadastro/ligação das contas e validação de segurança. Não foi colocada no ar.

## O que seria publicado

```text
Navegador (HTTPS)
    |
    v
Frontend React (site estático, Vercel ou similar)
    |
    | HTTPS /api
    v
FastAPI (serviço web)
    |            \
 PostgreSQL      Redis ---- Worker RQ
 (dados)         (fila)     |
                    ^       v
                    +---- Dispatcher / outbox
```

**Importante:** Vercel consegue hospedar o frontend, mas não substitui os processos persistentes do Redis, dispatcher e worker. Para apresentar **todo** o sistema de forma confiável, esses serviços devem estar executando.

## Opções de hospedagem verificadas em dezembro/2026

| Provedor | Preço publicado e limites | Adequação |
| --- | --- | --- |
| [Railway Free](https://docs.railway.com/pricing/free-plan) | US$ 1/mês em créditos de uso, até 3 serviços por projeto, serviços podem dormir e os recursos param quando os créditos acabam | Bom para experimentos, **não** uma demonstração Full Stack permanente com todos os processos |
| [Railway Hobby](https://railway.com/pricing) | US$ 5/mês de assinatura/créditos incluídos e cobrança adicional se ultrapassar o uso incluído | Possível para cinco componentes, com controle de gastos e orçamento |
| [Render Free](https://render.com/docs/free) | Web gratuito com limitações; [PostgreSQL grátis expira após 30 dias](https://render.com/docs/service-types); workers contínuos exigem recurso pago | Inadequado para um portfólio que precise funcionar continuamente sem manutenção |

São preços e políticas de provedores externos, **não uma estimativa garantida da fatura final**. A carga dos cinco processos, tráfego e armazenamento pode exigir recursos pagos adicionais.

**Recomendação prática:** manter o stack Docker como demonstração reproduzível no GitHub e contratar/ativar serviços públicos somente depois de aprovar um teto de gastos. Não criar uma vitrine que pare de funcionar por falta de Redis ou créditos.

## Checklist técnico obrigatório

- [ ] Escolher orçamento mensal, região e provedor para API, banco, Redis e jobs
- [ ] Criar **banco exclusivo** do Booking (nunca reutilizar o schema ou usuários do Efood)
- [ ] Criar Redis exclusivo da aplicação, com persistência e controle de acesso
- [ ] Gerar `JWT_SECRET` independente, com pelo menos 32 caracteres criptograficamente aleatórios
- [ ] Configurar `ENVIRONMENT=production`, `DATABASE_URL` e `REDIS_URL` apenas nos servidores
- [ ] Rodar migrações com função/usuário autorizado (`alembic upgrade head`) **antes** do deploy da API
- [ ] Publicar a API e um frontend no HTTPS; configurar `CORS_ORIGINS` só para URLs exatas aprovadas
- [ ] **Revisar rate limit atrás do proxy:** hoje `app/auth.py` usa o IP direto da conexão e não confia em headers arbitrários. Atrás de ingress compartilhado, vários clientes podem parecer um único IP e receber 429. Definir uma estratégia de proxy confiável e testá-la **antes** de liberar cadastro público
- [ ] Rodar worker RQ e dispatcher como processos persistentes com reinício automático
- [ ] Proteger cadastro público contra contas abusivas; controlar a criação/reset de dados fictícios
- [ ] Monitorar disponibilidade /ready, erros, crescimento da fila, entregas, memória e custos
- [ ] Fazer backup e testar restauração do banco, sem incluir credenciais em repositórios
- [ ] Validar fluxo real de navegador após deploy, em desktop e celular

## Variáveis por serviço

| Serviço | Variáveis de configuração |
| --- | --- |
| API | `ENVIRONMENT=production`, `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `CORS_ORIGINS` |
| Worker | `ENVIRONMENT=production`, `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET` |
| Dispatcher | `ENVIRONMENT=production`, `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET` |
| Frontend Vite | `VITE_BOOKING_API_URL=https://<api-host>` (endereço público, nunca segredo) |

`CORS_ORIGINS` é uma lista do Pydantic Settings; ao definir por variável de ambiente use JSON, por exemplo `["https://booking.exemplo.com"]`. Nunca colocar segredos em variáveis `VITE_`.

## Demonstração local sem cobrança

```powershell
docker compose --profile web up -d --build
docker compose exec api python -m scripts.seed_showcase
# Opcional: validar o fluxo de fila de espera e cancelamento separadamente
docker compose exec api python scripts/demo.py
```

Visite **http://127.0.0.1:5173**. O catálogo demonstrativo é fictício, e nenhuma mensagem ou pagamento real é enviado. O script de vitrine só é executado manualmente e recusa `ENVIRONMENT=production`.

## Próxima entrega de portfólio

Já estão disponíveis o [estudo de caso em português](portfolio-case-study-pt-BR.md), a [versão em inglês](portfolio-case-study-en.md), o [texto para portfólio do Upwork](upwork-portfolio-copy.md) e as capturas de testes reais nos artefatos do GitHub Actions (retenção temporária). Após uma eventual publicação pública, validar a URL e apresentar o projeto no Upwork como **projeto próprio**, nunca como sistema contratado ou serviço de produção.
