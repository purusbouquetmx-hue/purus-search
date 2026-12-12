from __future__ import annotations

import time

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from .clustering import cluster_items
from .config import settings
from .providers import fetch_results
from .suggest import record_query, suggest
from .synthesis import build_synthesis

THEMES = {"material", "onirico", "thalassia", "umbraflora", "starfield"}

app = FastAPI(title="purus API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_methods=["GET"],
    allow_headers=["*"],
)

_cache: dict[tuple, tuple[float, dict]] = {}


@app.get("/")
def root():
    return {"name": "purus API", "docs": "/docs"}


@app.get("/api/health")
def health():
    return {"status": "ok", "provider": "serpapi" if settings.serpapi_key else "mock"}


@app.get("/api/suggest")
def api_suggest(q: str = Query("", max_length=80)):
    return {"query": q, "suggestions": suggest(q)}


@app.get("/api/search")
async def api_search(
    q: str = Query(..., min_length=1, max_length=200),
    theme: str = Query("material"),
    deep: bool = False,
):
    q = q.strip()
    theme = theme if theme in THEMES else "material"
    key = (q.lower(), deep)
    now = time.time()

    hit = _cache.get(key)
    if hit and now - hit[0] < settings.cache_ttl:
        data = hit[1]
    else:
        num = settings.deep_results if deep else settings.max_results
        items, provider = await fetch_results(q, num)
        data = {"provider": provider, "clusters": cluster_items(items, q)}
        if len(_cache) > 500:
            _cache.clear()
        _cache[key] = (now, data)

    record_query(q)
    clusters = data["clusters"]
    return {
        "query": q,
        "theme": theme,
        "deep": deep,
        "provider": data["provider"],
        "clusters": clusters,
        "synthesis": build_synthesis(q, clusters, theme),
    }
