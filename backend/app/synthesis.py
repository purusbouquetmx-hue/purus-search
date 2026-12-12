"""Síntesis tipo AI Overview por tema (portada desde app.js)."""
from __future__ import annotations

import random

TEMPLATES = {
    "material": [
        'Según {n} fuentes del plano material, "{q}" se asocia principalmente a {c1} y {c2}. Los resultados se agrupan en {cl} categorías, destacando {top} con {ni} elementos.',
        'En el plano material, "{q}" aparece vinculado a {c1}, con conexiones hacia {c2}. Se identificaron {cl} agrupaciones temáticas, siendo {top} la más densa ({ni} elementos).',
    ],
    "onirico": [
        'En el plano onírico, "{q}" resuena con {c1} y se entrelaza con {c2}. {cl} constelaciones emergen del análisis, y {top} concentra {ni} símbolos.',
        'Soñar "{q}" abre {cl} rutas simbólicas: {c1}, {c2} y otras. La constelación {top} agrupa {ni} elementos oníricos.',
    ],
    "thalassia": [
        'Bajo las corrientes de Thalassia, "{q}" se manifiesta en {c1} y fluye hacia {c2}. {cl} corrientes temáticas se detectan, con {top} arrastrando {ni} fragmentos.',
        '"{q}" emerge desde las profundidades de Thalassia vinculado a {c1}. Se identifican {cl} corrientes, destacando {top} con {ni} elementos.',
    ],
    "umbraflora": [
        'Entre las sombras de Umbraflora, "{q}" germina en {c1} y se enreda con {c2}. {cl} raíces temáticas se reconocen, y {top} florece con {ni} elementos.',
        '"{q}" crece en la penumbra de Umbraflora, asociado a {c1}. {cl} raíces emergen, siendo {top} la más fértil ({ni} elementos).',
    ],
    "starfield": [
        'Entre las estrellas, "{q}" resuena en {c1} y se expande hacia {c2}. {cl} constelaciones de datos emergen, y {top} concentra {ni} señales.',
        'En la vastedad del campo estelar, "{q}" se ancla a {c1} y traza rutas hacia {c2}. {cl} agrupaciones estelares se detectan, con {top} brillando con {ni} elementos.',
    ],
}


def build_synthesis(query: str, clusters: list[dict], theme: str = "material") -> str:
    pool = TEMPLATES.get(theme, TEMPLATES["material"])
    tpl = random.choice(pool)
    total = sum(len(c["items"]) for c in clusters)
    c1 = clusters[0]["title"].lower() if len(clusters) > 0 else "lo general"
    c2 = clusters[1]["title"].lower() if len(clusters) > 1 else "lo particular"
    top = max(clusters, key=lambda c: len(c["items"])) if clusters else None
    return (
        tpl.replace("{q}", query)
        .replace("{n}", str(total))
        .replace("{cl}", str(len(clusters)))
        .replace("{c1}", c1)
        .replace("{c2}", c2)
        .replace("{top}", top["title"].lower() if top else "la primera categoría")
        .replace("{ni}", str(len(top["items"]) if top else 0))
    )
