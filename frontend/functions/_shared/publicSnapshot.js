const redisTimeoutMs = 1500;

async function redis(env, command) {
  const endpoint = new URL(env.UPSTASH_REDIS_REST_URL);
  if (endpoint.protocol !== "https:" || endpoint.href !== endpoint.origin + "/") {
    throw new Error("Expected a Redis REST origin");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    redirect: "manual",
    signal: AbortSignal.timeout(redisTimeoutMs),
  });
  if (!response.ok) throw new Error("Redis request failed");
  const { result, error } = await response.json();
  if (error || result === undefined) throw new Error("Redis command failed");
  return result;
}

export async function serveSnapshot(context, { key, load, valid, headers, edgeSeconds, refreshAfterMs }) {
  const { env } = context;
  const unavailable = () => Response.json({ error: "Public catalog cache is unavailable." }, {
    status: 503,
    headers: { ...headers, "Cache-Control": "no-store" },
  });
  const send = (data, source) => Response.json(data, {
    headers: { ...headers, "Cache-Control": "public, max-age=30", "X-Catalog-Cache": source },
  });
  // Share one public response per route and data center. Ignore query strings and cookies.
  const edgeCache = globalThis.caches?.default;
  const edgeUrl = new URL(context.request.url);
  edgeUrl.search = "";
  const edgeKey = new Request(edgeUrl);
  if (edgeCache) {
    const cached = await edgeCache.match(edgeKey).catch(() => undefined);
    if (cached) {
      const browserHeaders = new Headers(cached.headers);
      browserHeaders.set("Cache-Control", "public, max-age=30");
      return new Response(cached.body, { status: cached.status, headers: browserHeaders });
    }
  }

  function edgeResponse(data, source, ttl) {
    const response = send(data, source);
    if (edgeCache) {
      const edgeHeaders = new Headers(response.headers);
      edgeHeaders.set("Cache-Control", `public, max-age=${ttl}`);
      edgeHeaders.set("X-Catalog-Cache", "edge");
      const copy = new Response(response.clone().body, { status: response.status, headers: edgeHeaders });
      context.waitUntil(edgeCache.put(edgeKey, copy).catch(() => {}));
    }
    return response;
  }

  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return unavailable();

  const revisionKey = key + ":revision";
  let snapshot;
  let revision;
  try {
    const [saved, currentRevision] = await redis(env, ["MGET", key, revisionKey]);
    revision = String(currentRevision ?? "0");
    snapshot = JSON.parse(saved);
  } catch {
    return unavailable();
  }

  async function refresh(timeoutMs) {
    const data = await load(AbortSignal.timeout(timeoutMs));
    if (!valid(data)) throw new Error("Unexpected catalog data");
    const updated = JSON.stringify({ savedAt: Date.now(), revision, data });
    // A change during the origin read must not overwrite the last good snapshot.
    await redis(env, [
      "EVAL",
      "if (redis.call('GET', KEYS[2]) or '0') == ARGV[1] then return redis.call('SET', KEYS[1], ARGV[2]) end",
      2, key, revisionKey, revision, updated,
    ]).catch(() => {});
    return data;
  }

  if (Number.isFinite(snapshot?.savedAt) && valid(snapshot.data)) {
    const remainingSeconds = Math.ceil((refreshAfterMs - (Date.now() - snapshot.savedAt)) / 1000);
    if ((snapshot.revision ?? "0") === revision && remainingSeconds > 0) {
      return edgeResponse(snapshot.data, "redis", Math.min(edgeSeconds, remainingSeconds));
    }

    context.waitUntil((async () => {
      // Throttle refresh attempts across requests, including during an origin outage.
      const ownsRefresh = await redis(env, ["SET", key + ":refresh", "1", "NX", "EX", 60]);
      if (ownsRefresh === "OK") await refresh(24000);
    })().catch(() => {}));
    return send(snapshot.data, "stale");
  }

  try {
    return send(await refresh(60000), "origin");
  } catch {
    return unavailable();
  }
}
