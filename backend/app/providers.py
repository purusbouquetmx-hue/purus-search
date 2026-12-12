"""Proveedores de resultados. SerpAPI si hay clave; si no, datos de ejemplo."""
from __future__ import annotations

import httpx

from .config import settings

HUB = "https://purusbouquetmx-hue.github.io/hub/"


async def serpapi_search(query: str, num: int) -> list[dict]:
    async with httpx.AsyncClient(timeout=12) as client:
        r = await client.get(
            "https://serpapi.com/search.json",
            params={
                "q": query,
                "api_key": settings.serpapi_key,
                "hl": "es",
                "num": num,
            },
        )
        r.raise_for_status()
        data = r.json()
    out = []
    for it in data.get("organic_results", [])[:num]:
        link = it.get("link")
        if not link:
            continue
        snippet = it.get("snippet") or ""
        out.append(
            {
                "title": it.get("title") or link,
                "snippet": snippet[:160],
                "preview": snippet,
                "url": link,
            }
        )
    return out


def mock_search(query: str, num: int) -> list[dict]:
    base = [
        ("Definición general", "Una aproximación al término desde el plano material.",
         "El concepto se articula a partir de tres ejes: la materialidad tangible, la percepción sensorial y la relación con los planos superiores."),
        ("Etimología", "Origen y evolución del concepto.",
         "Rastreamos el término desde sus raíces latinas hasta las variantes contemporáneas."),
        ("Conceptos asociados", "Términos que aparecen junto a tu búsqueda.",
         "Los términos que co-ocurren con mayor frecuencia en el corpus analizado."),
        ("Fuentes consultadas", "Documentos y artículos relacionados.",
         "Selección curada de fuentes primarias y secundarias."),
    ]
    return [
        {"title": f"{t} · {query}", "snippet": s, "preview": p, "url": HUB}
        for t, s, p in base
    ][:num]


async def fetch_results(query: str, num: int) -> tuple[list[dict], str]:
    """Devuelve (resultados, nombre_del_proveedor)."""
    if settings.serpapi_key:
        try:
            return await serpapi_search(query, num), "serpapi"
        except httpx.HTTPError:
            pass  # cae a mock en lugar de romper la UI
    return mock_search(query, num), "mock"
