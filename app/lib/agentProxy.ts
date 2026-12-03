// Cold starts on free hosting can take close to a minute, so allow for them.
const REQUEST_TIMEOUT_MS = 60_000;

const json = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-cache" } });

interface ProxyOptions {
  method?: "GET" | "POST";
  /** JSON body for POST requests. */
  body?: unknown;
  /** Query parameters. Values are encoded, so user input cannot add or override parameters. */
  query?: Record<string, string>;
  /**
   * For endpoints that answer with a redirect (the download endpoint redirects to a freshly
   * signed S3 URL): return that URL as `{ url }` instead of following it, so the browser can
   * open it itself. Errors from the agent still come back as JSON with their own status.
   */
  redirectAsUrl?: boolean;
}

/**
 * Forwards a request to the agent service and returns its response with the real status code,
 * so the browser can tell success from failure. Unreachable service, timeouts and non-JSON
 * replies become clean JSON errors instead of framework error pages.
 */
export async function proxyToAgent(path: string, options: ProxyOptions = {}): Promise<Response> {
  const baseUrl = process.env.AGENT_URL;
  if (!baseUrl) {
    return json({ error: "AGENT_URL is not configured" }, 500);
  }

  const url = new URL(`/api/resume/${path}`, baseUrl);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    url.searchParams.set(key, value);
  }

  try {
    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers: { "Content-Type": "application/json" },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
      redirect: options.redirectAsUrl ? "manual" : "follow",
    });

    const location = response.headers.get("location");
    if (options.redirectAsUrl && response.status >= 300 && response.status < 400 && location) {
      return json({ url: location }, 200);
    }

    let result: unknown;
    try {
      result = await response.json();
    } catch {
      return json({ error: "Unexpected response from the agent service" }, 502);
    }
    return json(result, response.status);
  } catch {
    return json({ error: "The agent service is unreachable or timed out" }, 504);
  }
}

/** Reads a JSON object from the request body, or returns null if it is missing or malformed. */
export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export const badRequest = (message: string) => json({ error: message }, 400);
