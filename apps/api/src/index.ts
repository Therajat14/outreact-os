import http from "node:http";
import express, { type Request, type Response } from "express";
import cors from "cors";

const PORT = Number(process.env.PORT ?? 3000);

interface ServiceRoute {
  prefix: string;
  target: string;
}

const svc = (name: string, fallback: string): string =>
  process.env[`${name}_SERVICE_URL`] ?? fallback;

const SERVICES: ServiceRoute[] = [
  { prefix: "/api/v1/auth", target: svc("AUTH", "http://127.0.0.1:3101") },
  { prefix: "/api/v1/profile", target: svc("AUTH", "http://127.0.0.1:3101") },
  {
    prefix: "/api/v1/campaigns",
    target: svc("CAMPAIGNS", "http://127.0.0.1:3102"),
  },
  {
    prefix: "/api/v1/companies",
    target: svc("CAMPAIGNS", "http://127.0.0.1:3102"),
  },
  {
    prefix: "/api/v1/templates",
    target: svc("CAMPAIGNS", "http://127.0.0.1:3102"),
  },
  { prefix: "/api/v1/csv", target: svc("CAMPAIGNS", "http://127.0.0.1:3102") },
  { prefix: "/api/v1/emails", target: svc("EMAIL", "http://127.0.0.1:3103") },
  {
    prefix: "/api/v1/email-accounts",
    target: svc("EMAIL", "http://127.0.0.1:3103"),
  },
  { prefix: "/api/v1/track", target: svc("EMAIL", "http://127.0.0.1:3103") },
  {
    prefix: "/api/v1/ai-providers",
    target: svc("AI", "http://127.0.0.1:3104"),
  },
  { prefix: "/api/v1/ai-usage", target: svc("AI", "http://127.0.0.1:3104") },
  {
    prefix: "/api/v1/dashboard",
    target: svc("ANALYTICS", "http://127.0.0.1:3105"),
  },
  {
    prefix: "/api/v1/analytics",
    target: svc("ANALYTICS", "http://127.0.0.1:3105"),
  },
  {
    prefix: "/api/v1/queue",
    target: svc("ANALYTICS", "http://127.0.0.1:3105"),
  },
  {
    prefix: "/api/v1/notifications",
    target: svc("ANALYTICS", "http://127.0.0.1:3105"),
  },
];

const HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
]);

function pathOf(url: string): string {
  return url.split("?", 1)[0] ?? url;
}

function routeFor(url: string): ServiceRoute | undefined {
  const path = pathOf(url);
  return SERVICES.find(
    (s) => path === s.prefix || path.startsWith(`${s.prefix}/`),
  );
}

function proxy(service: ServiceRoute, req: Request, res: Response): void {
  const target = new URL(service.target);
  const headers: Record<string, string | string[] | undefined> = {
    ...req.headers,
    host: target.host,
  };
  for (const h of HOP_HEADERS) {
    delete headers[h];
  }
  if (!headers["content-length"]) delete headers["content-length"];

  const upstream = http.request(
    {
      protocol: target.protocol as "http:" | "https:",
      hostname: target.hostname,
      port: target.port || (target.protocol === "https:" ? 443 : 80),
      path: req.originalUrl,
      method: req.method,
      headers: headers as http.OutgoingHttpHeaders,
    },
    (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode ?? 502, upstreamRes.headers);
      upstreamRes.pipe(res);
    },
  );

  upstream.on("error", (err) => {
    res.status(503).json({
      data: null,
      error: `Service unavailable (${service.prefix} → ${service.target}): ${err.message}`,
    });
  });

  req.pipe(upstream);
}

const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: corsOrigin(), credentials: true }));

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: SERVICES.map((s) => s.prefix),
  });
});

app.use("/api/v1", (req, res) => {
  const route = routeFor(req.originalUrl);
  if (!route) {
    res.status(404).json({ data: null, error: "Unknown API route" });
    return;
  }
  proxy(route, req, res);
});

app.use((_req, res) => {
  res.status(404).json({ data: null, error: "Not found" });
});

function corsOrigin(): string[] | boolean {
  const raw = process.env.CORS_ORIGIN;
  if (!raw) return true;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

app.listen(PORT, () => {
  console.log(`API gateway listening on http://localhost:${PORT}`);
});
