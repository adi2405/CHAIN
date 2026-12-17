from dataclasses import dataclass
import httpx


@dataclass
class ResolvedWork:
    canonical_id: str | None
    title: str | None
    open_access_url: str | None
    resolved: bool


async def resolve_reference_openalex(query: str) -> ResolvedWork:
    """Resolve a reference title or DOI via OpenAlex open metadata API."""
    url = "https://api.openalex.org/works"
    params = {"search": query, "per-page": 1}
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            data = resp.json()
            results = data.get("results", [])
            if not results:
                return ResolvedWork(None, None, None, False)

            work = results[0]
            oa = work.get("open_access") or {}
            return ResolvedWork(
                canonical_id=work.get("doi") or work.get("id"),
                title=work.get("title"),
                open_access_url=oa.get("oa_url"),
                resolved=True,
            )
    except Exception:
        return ResolvedWork(None, None, None, False)
