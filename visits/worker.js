// Only the edge-provided two-letter region is passed to storage. A new request
// keeps client headers, cookies and the original network address out of the log.
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowed = env.ALLOWED_ORIGINS.split(",").map(s => s.trim());
    if (!origin || !allowed.includes(origin)) return new Response(null, { status: 403 });

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Cache-Control": "no-store",
      "Vary": "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (new URL(request.url).pathname !== "/") return new Response(null, { status: 404, headers });
    if (!["POST", "GET"].includes(request.method)) return new Response(null, { status: 405, headers });

    const code = request.method === "POST" ? request.cf?.country : null;
    const region = code && /^[A-Z]{2}$/.test(code) && code !== "XX" ? code : "";
    const result = await env.VISITS.getByName("west-lake").fetch("https://visits.internal/" + region);
    return new Response(result.body, {
      status: result.status, headers: { ...headers, "Content-Type": "application/json" },
    });
  },
};

export class VisitLog {
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS views (code TEXT PRIMARY KEY, visits INTEGER NOT NULL)");
  }

  async fetch(request) {
    const code = new URL(request.url).pathname.slice(1);
    if (code) {
      this.sql.exec(
        "INSERT INTO views (code, visits) VALUES (?, 1) ON CONFLICT(code) DO UPDATE SET visits = visits + 1",
        code,
      );
    }
    return Response.json([...this.sql.exec("SELECT code, visits FROM views ORDER BY visits DESC, code")]);
  }
}
