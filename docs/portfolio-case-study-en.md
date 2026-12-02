# Booking Full Stack — case study (English)

**Type:** Independent, fictional-data portfolio project  
**Status:** Functional, tested locally and in CI; [limited public demo](https://booking-portfolio-demo-gsy8.onrender.com/); no real customers  
**Code:** [GitHub — booking-api](https://github.com/herick-gomes/booking-api)  
**Technologies:** React, TypeScript, Vite, FastAPI, Python, PostgreSQL, SQLAlchemy, Alembic, Redis, RQ, Docker, Nginx, Playwright, Pytest, GitHub Actions

## The challenge

A scheduling UI is easy to sketch. The hard part is keeping appointments consistent when customers try to book the same time, when a cancellation releases a slot, or when a reminder is queued while a reservation is being changed.

I created a portfolio application to explore those problems end to end, combining an approachable customer booking experience with a business-owner dashboard and a resilient Python backend.

## What I built

**Customer experience (React + TypeScript):**

- Browse fictional businesses, professionals and available services.
- Select appointment dates and see availability returned by the actual API.
- Register, sign in, book a demo appointment, see personal bookings and cancel a future appointment.
- Responsive interface verified in a real browser across mobile and desktop widths.

**Owner experience:**

- Create business profiles and professionals using an authenticated account.
- Create services, edit prices/names, deactivate or reactivate a service.
- Manage weekly working windows, including split shifts, with validation for overlapping hours.
- View an owner-scoped professional appointment calendar.
- Authorized API endpoints keep another account's management data inaccessible.

**Backend engineering (FastAPI):**

- PostgreSQL exclusion constraints and transaction locks prevent overlapping confirmed bookings for a professional *and* a customer.
- Timezone-aware slot computation uses IANA zones, 15-minute increments and daylight-saving checks.
- An explicitly accepted, exact-slot waitlist can promote eligible users when a reserved time becomes available.
- A transactional outbox stores reminder intents with the reservation; a dispatcher, Redis/RQ queue and worker process them into an internal inbox with idempotency.
- Revocable JWT sessions, Argon2 password hashes, authorization checks and Redis-backed authentication throttling.

## System design

```mermaid
flowchart LR
  User[Customer or owner] --> UI[React / TypeScript]
  UI --> Proxy[Nginx reverse proxy]
  Proxy --> API[FastAPI]
  API --> PG[(PostgreSQL)]
  API --> Redis[(Redis)]
  PG --> Outbox[Transactional outbox]
  Outbox --> Dispatcher[Dispatcher]
  Dispatcher --> Redis
  Redis --> Worker[RQ worker]
  Worker --> PG
```

**Key engineering decision:** A slot displayed in the browser is not reserved. A booking transaction rechecks availability and database invariants under a lock. A conflicting request fails rather than generating two confirmations.

**Tradeoff:** The demonstration uses real PostgreSQL and Redis rather than simplifying tests with SQLite or simulated bookings. That increases local setup requirements but exercises the same classes of concurrency and queuing behavior.

## Evidence and quality

The GitHub Actions pipeline covers four independent checks:

1. Python unit/integration tests, lint, migration round trip and coverage threshold.
2. React unit tests, TypeScript compilation and production build.
3. Docker API smoke flow, including conflicting bookings, cancellation, waitlist promotion and private inbox delivery.
4. Playwright Chromium running against disposable PostgreSQL/Redis containers, with booking and owner-management flows, desktop/mobile captures and overflow checks for widths from **320 px to 1920 px**.

[View current CI runs](https://github.com/herick-gomes/booking-api/actions/workflows/ci.yml) · [Validation details](validation.md) · [Architecture notes](architecture.md)

Automated coverage and screenshots validate **the demonstrated scenarios**, not future commercial reliability. This project does **not** claim increased sales, external users, real money transactions or client outcomes.

## Reproduce the demonstration

The code supports a persistent English (default), Portuguese and Spanish interface with locale-aware dates and BRL formatting.

Requirements: Docker Desktop and Docker Compose.

```bash
git clone https://github.com/herick-gomes/booking-api.git
cd booking-api
docker compose --profile web up -d --build
docker compose exec api python -m scripts.seed_showcase
```

Open **http://127.0.0.1:5173** for the React app and **http://127.0.0.1:8000/docs** for interactive API documentation. The showcase seed inserts fictional businesses and is idempotent/local-only.

To stop the stack while preserving local data:

```bash
docker compose --profile web down
```

The repository includes additional end-to-end API examples. No real payment provider, message delivery service or production database is used.

## What I would improve for a paying client

- Host the services with isolated production secrets, HTTPS, restricted CORS, rate limiting that works behind a **trusted** proxy, database backups and monitoring.
- Add email confirmation/recovery, user roles for staff, audit logs and a private production dataset.
- Add customer-facing UI for existing API capabilities such as rescheduling, waitlist opt-in and reminders.
- Expand accessibility and browser coverage and monitor background-job retries and dead letters.

A [deployment/security checklist](deployment-pt-BR.md) describes the blockers before a publicly accessible service. The free public showcase is a reduced demonstration without background delivery, not a production deployment.

## Portfolio positioning

This project demonstrates more than CRUD: data integrity under concurrency, customer/owner authorization, asynchronous queue design, a real React frontend and infrastructure-level testing. It is an **independent portfolio project**, not commissioned work.
