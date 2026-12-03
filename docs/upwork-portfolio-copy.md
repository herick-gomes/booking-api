# Booking — texto de apoio para portfólio / Upwork

> **Important:** This is an independent project using fictional data, **not** paid client work. The backend and frontend are tested locally. A [limited free showcase](https://booking-portfolio-demo-gsy8.onrender.com/) is available; it may take time to wake up and does not process background reminders. The full stack is validated locally and in CI.

## English — suggested portfolio listing

**Title:** Full-Stack Booking Platform | React, TypeScript & Python FastAPI

**Role:** Full-stack developer — independent portfolio project

**Short description:**

Built a responsive appointment-booking application with a React/TypeScript frontend and a Python FastAPI backend. Customers can discover services, view real availability returned by the API, create accounts, book appointments and manage cancellations.

The project also includes an owner dashboard for managing businesses, professionals, service prices, active/inactive offerings, weekly schedules and received bookings.

The backend uses PostgreSQL transaction locks and exclusion constraints to prevent overlapping bookings; Redis/RQ processes background reminder jobs through a transactional outbox. Authentication is implemented using Argon2 password hashing and revocable JWT sessions.

Validated with Pytest, React unit tests, GitHub Actions, Docker Compose and Playwright end-to-end browser scenarios across desktop and mobile widths.

**Technology tags:** React, TypeScript, Python, FastAPI, PostgreSQL, SQLAlchemy, Redis, Docker, REST API, Playwright

**Live demo:** https://booking-portfolio-demo-gsy8.onrender.com/

**Repository:** https://github.com/herick-gomes/booking-api

**Media to upload:** Real screenshots of (1) desktop booking flow, (2) mobile layout, (3) owner dashboard, (4) confirmed test booking. Screenshot source: GitHub Actions `booking-web-browser-captures` artifact; download before it expires. No real user data is shown.

**Avoid:** Claiming real business deployment, production uptime, client testimonials, payments, real SMS/email or actual paying customers.

## Português — apoio ao cadastro

**Título:** Sistema Full Stack de Agendamentos | React + FastAPI + PostgreSQL

**Descrição:**

Desenvolvi um sistema autoral de agendamentos com frontend responsivo em React/TypeScript e backend Python/FastAPI. O cliente pode consultar a disponibilidade do profissional, cadastrar-se, fazer reservas de demonstração e cancelar horários.

O painel de Gestão permite cadastrar estabelecimentos, profissionais e serviços, ajustar preços, controlar horários semanais e consultar agendamentos. No backend, o PostgreSQL evita reservas simultâneas conflitantes; Redis e RQ cuidam das notificações internas por meio de uma fila e outbox transacional.

Realizei testes automatizados com Pytest, Docker, GitHub Actions e Playwright em navegadores desktop e mobile.

O sistema é um projeto de portfólio com dados fictícios, com demonstração pública gratuita reduzida, sem processamento de lembretes em segundo plano.

**Link do projeto:** https://github.com/herick-gomes/booking-api
