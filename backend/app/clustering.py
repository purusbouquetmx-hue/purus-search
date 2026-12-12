"""Agrupación ligera por términos frecuentes (sin dependencias pesadas)."""
from __future__ import annotations

import re
import unicodedata
from collections import Counter

STOP = set(
    """de la el los las un una unos unas y o u en a al del con por para que se su sus es son
    como mas más pero sin sobre entre este esta estos estas ese esa eso lo le les ya muy
    the of and to in is for on with by an as at from or be are this that it www com org net
    http https html""".split()
)

MAX_CLUSTERS = 4


def _norm(s: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn"
    )


def tokens(text: str) -> set[str]:
    return {
        w
        for w in re.findall(r"[a-z0-9]{4,}", _norm(text))
        if w not in STOP and not w.isdigit()
    }


def cluster_items(items: list[dict], query: str) -> list[dict]:
    if not items:
        return []
    qtok = tokens(query)
    doc_tokens = [tokens(f"{it['title']} {it['snippet']}") - qtok for it in items]
    df = Counter(t for toks in doc_tokens for t in toks)

    # términos que agrupan al menos 2 documentos pero no a todos
    n = len(items)
    candidates = [t for t, c in df.most_common() if 2 <= c < n or (n <= 2 and c >= 1)]

    assigned: dict[int, str] = {}
    labels: list[str] = []
    for term in candidates:
        if len(labels) >= MAX_CLUSTERS:
            break
        members = [i for i, toks in enumerate(doc_tokens) if term in toks and i not in assigned]
        if len(members) >= 2:
            for i in members:
                assigned[i] = term
            labels.append(term)

    clusters = [
        {"title": lab.capitalize(), "items": [items[i] for i, t in assigned.items() if t == lab]}
        for lab in labels
    ]
    rest = [it for i, it in enumerate(items) if i not in assigned]
    if rest:
        clusters.append({"title": "Resultados" if not clusters else "Otros", "items": rest})
    return clusters
