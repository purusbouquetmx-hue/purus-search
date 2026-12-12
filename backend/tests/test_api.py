from fastapi.testclient import TestClient

from app.main import app

c = TestClient(app)


def test_health():
    assert c.get("/api/health").json()["status"] == "ok"


def test_suggest_prefix_and_typo():
    r = c.get("/api/suggest", params={"q": "thal"}).json()["suggestions"]
    assert r and r[0]["text"].startswith("thal")
    t = c.get("/api/suggest", params={"q": "thalasia"}).json()["suggestions"]
    assert any(s["type"] == "typo" for s in t)


def test_search_shape():
    r = c.get("/api/search", params={"q": "luz", "theme": "thalassia"}).json()
    assert r["clusters"] and r["synthesis"]
    it = r["clusters"][0]["items"][0]
    assert {"title", "snippet", "preview", "url"} <= it.keys()


def test_search_validation():
    assert c.get("/api/search", params={"q": ""}).status_code == 422
    assert c.get("/api/search", params={"q": "x", "theme": "nope"}).json()["theme"] == "material"
