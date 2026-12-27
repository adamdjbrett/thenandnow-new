// Both hosts fetch the apex URL, so they share one cached copy and answer equally fast.
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const host = url.host;
    const apex = host.replace(/^www\./, "");
    url.host = apex;
    url.protocol = "https:";
    const response = await fetch(new Request(url, request), {
      redirect: "manual",
      // Deploys purge the cache; a missed purge heals within a day.
      cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": 86400, "300-399": 3600, "404": 60, "500-599": 0 } },
    });
    const location = response.headers.get("location");
    if (host === apex || !location) return response;
    const target = new URL(location, url);
    if (target.host !== apex) return response;
    target.host = host; // keep www visitors on www
    const headers = new Headers(response.headers);
    headers.set("location", target.href);
    return new Response(response.body, { status: response.status, headers });
  },
};
