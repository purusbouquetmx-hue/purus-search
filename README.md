# purus — buscador semántico

Frontend estático (GitHub Pages) + backend FastAPI en `backend/`.

## Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env        # opcional: SERPAPI_KEY
uvicorn app.main:app --reload
pytest
```

Endpoints (docs interactivas en `/docs`):

| Ruta | Descripción |
|------|-------------|
| `GET /api/health` | Estado y proveedor activo (`serpapi` o `mock`) |
| `GET /api/suggest?q=thal` | Autocompletado con tolerancia a typos |
| `GET /api/search?q=luz&theme=thalassia&deep=false` | Resultados agrupados en clusters + síntesis por tema |

Sin `SERPAPI_KEY` responde con datos de ejemplo; con clave consulta SerpAPI. Los resultados se agrupan por términos frecuentes (sin dependencias pesadas) y se cachean 5 min.

## Despliegue

GitHub Pages solo sirve archivos estáticos, así que el backend va en otro servicio (p. ej. Render con `render.yaml`, o cualquier host con el `Dockerfile`). Configura `ALLOWED_ORIGINS` con el dominio de Pages.

## Conectar el frontend

En `index.html`, antes de los scripts:

```html
<script>window.PURUS_API = 'https://TU-BACKEND.onrender.com';</script>
```

Si no se define, o el backend no responde, `app.js` usa los datos mock locales.
