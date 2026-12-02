"""Idempotent fictional showcase catalog for LOCAL development only.

The existing functional smoke script creates temporary accounts with random
credentials. This creates additional public services for visual demonstrations.
It never touches production, never deletes rows and is safe to run twice.
"""

import secrets
from decimal import Decimal

from sqlalchemy import select

from app.auth import passwords
from app.config import get_settings
from app.db import SessionLocal
from app.models import Business, Hours, Professional, Service, User

SHOWCASE = (
    (
        "Ponto Movimento",
        "Camila Rocha",
        (
            ("Avaliação física", 60, "120.00"),
            ("Treino individual", 60, "90.00"),
            ("Aula de mobilidade", 45, "75.00"),
        ),
    ),
    (
        "Ateliê das Ideias",
        "Marina Alves",
        (
            ("Oficina de cerâmica", 90, "150.00"),
            ("Aula de desenho", 60, "85.00"),
        ),
    ),
    (
        "Espaço Saber",
        "Lucas Ferreira",
        (
            ("Aula de inglês", 60, "110.00"),
            ("Mentoria de estudos", 45, "95.00"),
        ),
    ),
)


def seed_catalog():
    """Create idempotent public catalog with random, inaccessible owner password."""
    created = 0
    with SessionLocal.begin() as db:
        username = "showcase_owner"
        owner = db.scalar(select(User).where(User.username == username))
        if owner is None:
            # Generated only in memory: no shared password or credential is committed.
            owner = User(
                username=username,
                password_hash=passwords.hash(secrets.token_urlsafe(32)),
            )
            db.add(owner)
            db.flush()

        for business_name, professional_name, service_data in SHOWCASE:
            existing = db.scalar(select(Business.id).where(Business.name == business_name).limit(1))
            if existing is not None:
                continue

            business = Business(
                owner_id=owner.id,
                name=business_name,
                timezone="America/Sao_Paulo",
            )
            db.add(business)
            db.flush()
            professional = Professional(business_id=business.id, name=professional_name)
            db.add(professional)
            db.flush()
            db.add_all(
                [
                    Service(
                        professional_id=professional.id,
                        name=service_name,
                        duration_minutes=minutes,
                        price=Decimal(price),
                    )
                    for service_name, minutes, price in service_data
                ]
            )
            db.add_all(
                [
                    Hours(
                        professional_id=professional.id,
                        weekday=weekday,
                        start_minute=540,
                        end_minute=1080,
                    )
                    for weekday in range(7)
                ]
            )
            created += 1

    print(f"Showcase seed finished: {created} fictional businesses created (idempotent).")


def main():
    if get_settings().environment != "local":
        raise RuntimeError("Fictional showcase data can only be seeded in ENVIRONMENT=local.")
    seed_catalog()


if __name__ == "__main__":
    main()
