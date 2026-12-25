import { lookup } from "node:dns";
import { isIP, type LookupFunction } from "node:net";
import ipaddr from "ipaddr.js";
import { Agent, fetch as outboundFetch, type Response as OutboundResponse } from "undici";

export const APP_USER_AGENT =
  "RemotePoslovi/1.0 (+https://remoteposlovi.vercel.app; Serbia remote job hub; contact zoxknez@hotmail.com)";

const MAX_RESPONSE_BYTES = 4 * 1024 * 1024;
const MAX_REDIRECTS = 5;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

function isPublicAddress(address: string): boolean {
  if (!isIP(address)) return false;
  const parsed = ipaddr.process(address);
  if (parsed.range() !== "unicast") return false;
  // Restrict IPv6 to the global unicast block; reject translation/tunnel/local ranges.
  if (parsed.kind() === "ipv6") return (parsed as ipaddr.IPv6).match(ipaddr.IPv6.parse("2000::"), 3);
  return true;
}

function validatedUrl(input: string | URL): URL {
  const url = new URL(input);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!(url.protocol === "http:" || url.protocol === "https:") || url.username || url.password) {
    throw new HttpError("Unsafe external URL");
  }
  if (isIP(host) && !isPublicAddress(host)) {
    throw new HttpError("External URL resolves to a non-public address");
  }
  return url;
}

// Validate the actual DNS results used for socket creation. A separate preflight
// check followed by ordinary DNS resolution would permit a rebinding race.
export const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { all: true, verbatim: true }, (error, records) => {
    if (error) return callback(error, "");
    if (!records.length || records.some(({ address }) => !isPublicAddress(address))) {
      return callback(new Error("External hostname resolves to a non-public address"), "");
    }
    const candidates = options.family ? records.filter(({ family }) => family === options.family) : records;
    if (!candidates.length) return callback(new Error("No compatible public address"), "");
    if (options.all) return callback(null, candidates);
    return callback(null, candidates[0].address, candidates[0].family);
  });
};

async function readLimitedBody(response: OutboundResponse): Promise<string> {
  const length = Number(response.headers.get("content-length"));
  if (Number.isFinite(length) && length > MAX_RESPONSE_BYTES) {
    await response.body?.cancel();
    throw new HttpError("External response too large");
  }
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();
      bytes += value.byteLength;
      if (bytes > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new HttpError("External response too large");
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function fetchText(
  url: string,
  options: {
    timeoutMs?: number;
    headers?: Record<string, string>;
    method?: "GET" | "HEAD";
    redirect?: RequestRedirect;
  } = {},
): Promise<{
  ok: boolean;
  status: number;
  url: string;
  text: string;
  redirected: boolean;
  durationMs: number;
}> {
  let target = validatedUrl(url);
  const timeoutMs = options.timeoutMs ?? 12000;
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  // Undici uses the protected lookup for every socket, including new redirect origins.
  // Bypass Next's fetch caching/deduplication wrappers so they cannot discard the dispatcher.
  const dispatcher = new Agent({ connect: { lookup: publicLookup }, autoSelectFamily: true });
  const headers: Record<string, string> = {
    "User-Agent": APP_USER_AGENT,
    Accept: "application/json, text/html, */*",
    ...options.headers,
  };
  // Host is set by the underlying HTTP implementation, never by a caller.
  for (const name of Object.keys(headers)) {
    if (name.toLowerCase() === "host") delete headers[name];
  }
  let redirects = 0;
  try {
    while (true) {
      const response = await outboundFetch(target.href, {
        method: options.method ?? "GET",
        redirect: "manual",
        headers,
        signal: controller.signal,
        dispatcher,
      });
      const location = response.headers.get("location");
      if (REDIRECT_STATUSES.has(response.status) && location && options.redirect !== "manual") {
        await response.body?.cancel();
        if (options.redirect === "error" || redirects >= MAX_REDIRECTS) {
          throw new HttpError("External redirect not allowed or redirect limit exceeded");
        }
        const next = validatedUrl(new URL(location, target));
        if (next.origin !== target.origin) {
          for (const name of Object.keys(headers)) {
            if (["authorization", "cookie", "proxy-authorization"].includes(name.toLowerCase())) delete headers[name];
          }
        }
        target = next;
        redirects += 1;
        continue;
      }
      const text = options.method === "HEAD" ? "" : await readLimitedBody(response);
      return {
        ok: response.ok,
        status: response.status,
        url: response.url || target.href,
        text,
        redirected: redirects > 0,
        durationMs: Date.now() - started,
      };
    }
  } finally {
    clearTimeout(timer);
    await dispatcher.destroy();
  }
}

export async function fetchJson<T>(url: string, options?: Parameters<typeof fetchText>[1]): Promise<T> {
  const result = await fetchText(url, options);
  if (!result.ok) {
    throw new HttpError(`HTTP ${result.status} for ${url}`, result.status);
  }
  return JSON.parse(result.text) as T;
}

export async function mapPool<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}
