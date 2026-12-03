# Booking Full Stack — Appointment Scheduling

[![Full Stack checks](https://github.com/herick-gomes/booking-api/actions/workflows/ci.yml/badge.svg)](https://github.com/herick-gomes/booking-api/actions/workflows/ci.yml)

An independent, fictional-data **full-stack appointment scheduling project** for personal trainers, tutors and small studios. The responsive **React + TypeScript** client is backed by **Python/FastAPI, PostgreSQL, SQLAlchemy, Redis and RQ**. Includes a business-owner management dashboard and real-browser integration tests.

An appointment looks simple until two people choose the same time. Then someone cancels, a customer on the waitlist has already booked elsewhere, and an old reminder is still in the queue. This project focuses on those situations.

**Portfolio status:** Customer and owner interfaces are implemented and validated with Docker and Playwright. This is a **personal project with fictional data**, not a service used by real businesses. A limited [public demo](https://booking-portfolio-demo-gsy8.onrender.com/) is available on Render Free; the first visit may be slow after inactivity.

**Case study:** [English](docs/portfolio-case-study-en.md) · [Português](docs/portfolio-case-study-pt-BR.md) · [Upwork-ready project text](docs/upwork-portfolio-copy.md)

**Explore the app locally:** `docker compose --profile web up -d --build`, then `docker compose exec api python -m scripts.seed_showcase`. Open [React UI](http://127.0.0.1:5173) or [API docs](http://127.0.0.1:8000/docs).

## What it does

- Businesses own professionals, services, weekly working hours and time-off blocks.
- Customers discover availability, book, reschedule and cancel appointments.
- PostgreSQL rejects overlapping bookings for both the professional **and the customer**, even when requests arrive concurrently.
- An opt-in, exact-slot waitlist fills vacancies in FIFO order, skipping customers who now have a conflicting appointment.
- Prices, names and durations are preserved when booking or joining the waitlist.
- A transactional outbox feeds background reminders to a private, database-backed inbox. No real email, SMS or WhatsApp messages are sent.
- JWT sessions can be revoked immediately. Owner operations, customer bookings and notifications are scoped to the authenticated user.
- API documentation is generated at `/docs` and `/redoc`.

## React + TypeScript booking interface

The interface supports English (EN-US), Brazilian Portuguese (PT-BR) and Spanish (ES), with a persistent language selector and localized date and BRL price formats. User-entered names and catalog data are preserved in their original language.

The responsive [web frontend](frontend/README.md) consumes this API's real business, professional, service, availability, authentication and booking endpoints. It supports booking and cancellation for a signed-in demo customer. The backend remains the source of truth, and the frontend has its own build/tests.

**Status:** customer interface and owner management dashboard are integrated on `main` after automated tests. The free public showcase is available; the three-language interface (English by default, Portuguese and Spanish) is integrated on `main` and tested in CI. Waitlist signup and rescheduling still have API support but not web forms.

The **Management (Gestão / Gestión)** tab lets signed-in users create their own establishments and professionals, register/edit/disable services, define weekly schedules, and view only bookings for professionals they own. The owner-only endpoints `GET /owner/businesses` and `GET /owner/professionals/{id}/services` protect the management lists.

## Try it locally

Requirements: Git and Docker Desktop with Docker Compose. On Windows, open Docker Desktop first.

```bash
git clone https://github.com/herick-gomes/booking-api.git
cd booking-api
docker compose --profile web up -d --build
docker compose exec api python -m scripts.seed_showcase
```

Open the React interface at **http://127.0.0.1:5173**. Confirm readiness with **http://127.0.0.1:8000/ready** and explore the interactive [FastAPI docs](http://127.0.0.1:8000/docs). The optional `web` profile starts Nginx and the built frontend on top of the API, PostgreSQL, Redis, worker and dispatcher.

Run a complete example without copying tokens manually:

```bash
docker compose exec api python scripts/demo.py
docker compose exec api python -m scripts.check_delivery
```

The first command creates three temporary demo accounts, a professional and a service. It books a slot, confirms that a second booking is rejected, joins the waitlist, cancels the first appointment and verifies automatic promotion. The second waits for the dispatcher and worker to deliver the confirmation. Each run adds fictional records; it does not overwrite existing data. The auth limit is shared by these requests, so wait a minute before repeating the demo.

```bash
docker compose logs -f api worker dispatcher
docker compose --profile web down
```

`down` preserves local records in Docker volumes. The example Compose configuration uses local-only credentials and exposes only the API, bound to `127.0.0.1`. It is not a production deployment configuration.

## A few deliberate choices

| Problem | Decision | Tradeoff |
| --- | --- | --- |
| Two bookings claim the same time | PostgreSQL GiST exclusion constraints plus a lock on the professional's calendar | PostgreSQL is required; SQLite cannot stand in for integration tests |
| A customer books two professionals at once | A second exclusion constraint covers the customer | A valid-looking slot can still return `409` for this customer |
| Redis fails during booking | Write a reminder intent in the booking's database transaction | Delivery is asynchronous and may be delayed |
| A worker retries the same reminder | Lock the booking and event; persist one notification per event | Idempotency covers the internal inbox, not external delivery providers |
| A service price changes | Store agreed terms on bookings and waitlist entries | Historical records deliberately keep the old price |
| A business changes working hours | Reject replacement while future confirmed bookings exist | Conservative, but avoids silently invalidating appointments |

Read [the architecture and transaction boundaries](docs/architecture.md), [the validation record](docs/validation.md), and [the Portuguese local setup guide](docs/local-setup-pt-BR.md).

## HTTP workflow

1. `POST /auth/register`, then `POST /auth/login`. Login returns a bearer token.
2. The owner creates `/businesses`, `/businesses/{id}/professionals` and `/professionals/{id}/services`.
3. Set weekly hours with `PUT /professionals/{id}/hours`. Monday is `0`; times use minutes after local midnight. `480` means 08:00.
4. Query `GET /services/{id}/availability?first_day=2026-12-01&days=1` using a date within the next 90 days.
5. The customer sends a timezone-aware timestamp to `POST /bookings`.
6. Manage `/bookings/{id}/reschedule`, `/bookings/{id}/cancel`, `/waitlist` and `/notifications`. Reminders and waitlist controls are available through the API even where the web UI does not yet expose them.

Use **Authorize** in Swagger UI and paste the token. Login accepts JSON, not an OAuth password form. Catalogues are public; calendars with customer data are owner-only. Collection endpoints use `offset` and `limit` (maximum 100).

A booking payload:

```json
{
  "service_id": 1,
  "starts_at": "2027-01-15T10:00:00-03:00"
}
```

The date above is only an example. Replace both values with an actual service and **currently available future time**. All prices use BRL decimals. Expected conflicts return `409`, invalid input `422`, missing authentication `401`, and inaccessible private records `404`.

## Development and tests

Python 3.12 is the CI target. Install the pinned dependencies in `requirements.txt`, configure `.env` from `.env.example`, then run:

```bash
alembic upgrade head
uvicorn app.main:app --reload --no-proxy-headers
```

Start Redis and PostgreSQL separately for this workflow. The database user running migrations needs permission to install `btree_gist`. A managed production setup should use a separate migration role.

Tests use a **dedicated disposable database named `booking_test`** and a dedicated Redis database. They truncate application tables and flush that Redis database. Never point them at real data.

```bash
# Linux/macOS; see docs/local-setup-pt-BR.md for PowerShell.
export ENVIRONMENT=test
export DATABASE_URL=postgresql+psycopg://booking:local-only@localhost:5432/booking_test
export REDIS_URL=redis://localhost:6379/15
alembic upgrade head
pytest --cov --cov-fail-under=90
ruff check .
ruff format --check .
```

The CI also checks migration upgrade/downgrade, schema drift, a Docker Compose HTTP flow, and delivery through the separate worker and dispatcher. Initial local validation: **50 tests passed, 97.96% statement coverage**. Coverage is not a claim that every concurrency or production failure has been proven safe.

## Cost-zero hosted showcase

A single-origin, sleeping **Render Free** demonstration can host the React build and FastAPI against a separate **Neon Free** PostgreSQL database and a small local, nonpersistent Redis process for authentication throttling. It does **not** include always-running RQ workers or outbound notifications. [Open the limited public demo](https://booking-portfolio-demo-gsy8.onrender.com/). The complete worker/dispatcher architecture remains a local Docker demonstration.

See the [cost-zero deployment checklist (Português)](docs/custo-zero-render.md) and the [full deployment/security notes](docs/deployment-pt-BR.md). No paid services have been provisioned.

## Hosting readiness

The [public-deployment checklist and December 2026 cost comparison](docs/deployment-pt-BR.md) explain why the complete API + database + Redis + queue workers is not yet on a permanent public URL. No paid service is provisioned by this repository.

## Scope and next steps

This version deliberately has one owner per business, fixed-duration services and one professional per appointment. It has no payments, recurring appointments, email verification, account recovery or real notification provider. Customer and basic owner web UIs are included. Existing/archived schedules may contain multiple daily windows; the owner editor preserves them and rejects overlaps before sending updates.

Before public deployment: configure a secret signing key, HTTPS, CORS, a trusted proxy/rate-limit strategy, managed PostgreSQL/Redis, backups and monitoring. `ENVIRONMENT=production` rejects the sample JWT key. The current rate limiter uses the direct peer address and fails closed when Redis is unavailable; behind a proxy, configure trusted client-IP handling before opening registration to the public.

Owner-dashboard end-to-end browser validation is implemented. The limited cost-zero showcase is available; before commercial deployment, the proxy/rate-limit strategy, database and worker processes require production review. Web forms for rescheduling and waitlists remain optional future work. See [the roadmap](docs/roadmap.md).
