"""Exercise the local, disposable free-showcase container started by CI."""

import json
import uuid
from datetime import datetime, timedelta
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

BASE = "http://127.0.0.1:18080/api"


def request(path, payload=None, token=None, method=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    data = None if payload is None else json.dumps(payload).encode()
    req = Request(BASE + path, data=data, headers=headers, method=method)
    with urlopen(req, timeout=20) as response:
        return json.load(response) if response.status != 204 else None


def main():
    assert request("/ready") == {"status": "ready"}
    businesses = request("/businesses")
    assert {item["name"] for item in businesses} == {
        "Ponto Movimento",
        "Ateliê das Ideias",
        "Espaço Saber",
    }
    credentials = {"username": "ci_" + uuid.uuid4().hex, "password": uuid.uuid4().hex}
    user = request("/auth/register", credentials)
    token = request("/auth/login", credentials)["access_token"]
    assert request("/auth/me", token=token)["id"] == user["id"]
    pro = request(f"/businesses/{businesses[0]['id']}/professionals")[0]
    service = request(f"/professionals/{pro['id']}/services")[0]
    day = datetime.now(ZoneInfo("America/Sao_Paulo")).date() + timedelta(days=3)
    slot = request(f"/services/{service['id']}/availability?first_day={day}&days=1")[0]
    booked = request("/bookings", {"service_id": service["id"], "starts_at": slot["starts_at"]}, token)
    assert booked["status"] == "confirmed"
    assert request("/bookings", token=token)[0]["id"] == booked["id"]
    assert request(f"/bookings/{booked['id']}/cancel", token=token, method="POST")["status"] == "cancelled"
    assert request("/owner/businesses", token=token) == []
    request("/auth/logout", token=token, method="POST")
    print("Free showcase: readiness, registration, login, availability, booking and cancellation passed.")


if __name__ == "__main__":
    main()
