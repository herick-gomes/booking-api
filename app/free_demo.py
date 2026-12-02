"""Single-origin portfolio showcase: compiled React + the existing FastAPI API."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.main import app as booking_api

app = FastAPI(openapi_url=None, docs_url=None, redoc_url=None)
app.mount("/api", booking_api)
app.mount(
    "/",
    StaticFiles(directory=Path(__file__).resolve().parent.parent / "web-dist", html=True),
    name="web",
)
