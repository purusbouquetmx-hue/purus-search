"""Autocompletado: semillas + consultas reales, con tolerancia a typos."""
from __future__ import annotations

from collections import Counter

SEEDS = [
    "material", "materialidad", "materialismo",
    "onírico", "onirismo", "onírico y real",
    "thalassia", "thalassia profunda", "thalassia y el mar",
    "umbraflora", "umbraflora y la sombra", "umbraflora nocturna",
    "constelaciones", "constelaciones de thalassia",
    "ecos", "ecos de umbraflora",
    "luz", "luz y sombra", "luz material",
    "sombra", "sombra onírica", "sombra profunda",
    "plano material", "plano onírico", "plano thalassia", "plano umbraflora",
    "buscador semántico", "buscador por planos",
    "clusters", "clustering semántico",
    "serpapi", "fastapi", "three.js", "starfield", "estrellas",
]

_popular: Counter[str] = Counter()


def record_query(q: str) -> None:
    q = q.strip().lower()
    if 1 < len(q) <= 80:
        _popular[q] += 1
        if len(_popular) > 5000:  # evita crecimiento sin límite
            for k, _ in _popular.most_common()[:-2500]:
                del _popular[k]


def levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def suggest(query: str, limit: int = 6) -> list[dict]:
    q = query.lower().strip()
    if not q:
        return []
    pool = list(dict.fromkeys(SEEDS + [k for k, _ in _popular.most_common(200)]))
    exact, fuzzy = [], []
    for s in pool:
        ls = s.lower()
        if ls.startswith(q):
            exact.append({"text": s, "type": "startsWith", "score": 0 - min(_popular[ls], 50) / 100})
        elif q in ls:
            exact.append({"text": s, "type": "includes", "score": 1})
        elif len(q) >= 4 and len(ls) >= 4:
            d = levenshtein(q, ls)
            if d <= (1 if len(q) <= 6 else 2):
                fuzzy.append({"text": s, "type": "typo", "score": 2 + d})
    exact.sort(key=lambda x: x["score"])
    fuzzy.sort(key=lambda x: x["score"])
    return (exact + fuzzy)[:limit]
