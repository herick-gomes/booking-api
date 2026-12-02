"""Explicitly enabled fictional catalogue bootstrap for the free hosted demo."""

import os

from app.config import get_settings
from scripts.seed_showcase import seed_catalog


def main():
    if get_settings().environment != "production":
        raise RuntimeError("The hosted showcase requires production-mode safeguards.")
    if os.environ.get("ENABLE_PUBLIC_SHOWCASE") != "true":
        raise RuntimeError("Public demo seeding is disabled.")
    seed_catalog()


if __name__ == "__main__":
    main()
