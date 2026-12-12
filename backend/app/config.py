import os


class Settings:
    serpapi_key: str = os.getenv("SERPAPI_KEY", "")
    allowed_origins: list[str] = [
        o.strip()
        for o in os.getenv(
            "ALLOWED_ORIGINS",
            "https://purusbouquetmx-hue.github.io,http://localhost:5500,http://127.0.0.1:5500,http://localhost:8080",
        ).split(",")
        if o.strip()
    ]
    cache_ttl: int = int(os.getenv("CACHE_TTL", "300"))
    max_results: int = int(os.getenv("MAX_RESULTS", "10"))
    deep_results: int = int(os.getenv("DEEP_RESULTS", "20"))


settings = Settings()
