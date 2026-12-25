import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchText, publicLookup } from "./http";

vi.mock("undici", async (importOriginal) => ({
  ...(await importOriginal<typeof import("undici")>()),
  fetch: (...args: Parameters<typeof fetch>) => globalThis.fetch(...args),
}));

afterEach(() => vi.unstubAllGlobals());

describe("safe external requests", () => {
  it.each(["http://127.0.0.1/", "http://2130706433/", "http://[::ffff:127.0.0.1]/", "http://169.254.169.254/", "http://100.64.0.1/", "http://[fc00::1]/", "http://user:pass@example.com/", "file:///etc/passwd"])(
    "rejects unsafe initial target %s before dispatch",
    async (url) => {
      const fetchMock = vi.fn().mockResolvedValue(new Response("private"));
      vi.stubGlobal("fetch", fetchMock);
      await expect(fetchText(url)).rejects.toThrow();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("rejects a public response redirect to a non-public IP", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, {
      status: 302, headers: { Location: "http://10.0.0.1/private" },
    }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchText("https://example.com")).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].redirect).toBe("manual");
  });

  it("returns a manual redirect without following it", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, {
      status: 302, headers: { Location: "http://10.0.0.1/private" },
    }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await fetchText("https://example.com", { redirect: "manual" });
    expect(result.status).toBe(302);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("follows public relative redirects", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 302, headers: { Location: "/next" } }))
      .mockResolvedValueOnce(new Response("ok"));
    vi.stubGlobal("fetch", fetchMock);
    const result = await fetchText("https://example.com");
    expect(result.redirected).toBe(true);
    expect(result.url).toBe("https://example.com/next");
    expect(result.text).toBe("ok");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("limits streamed decoded bytes even without Content-Length", async () => {
    const chunks = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(3 * 1024 * 1024));
        controller.enqueue(new Uint8Array(2 * 1024 * 1024));
        controller.close();
      },
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(chunks)));
    await expect(fetchText("https://example.com")).rejects.toThrow(/too large/i);
  });

  it("does not reject HEAD metadata for large resources", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, {headers: {"Content-Length": "99999999"}})));
    const result = await fetchText("https://example.com", { method: "HEAD" });
    expect(result.ok).toBe(true);
    expect(result.text).toBe("");
  });

  it("bounds redirect loops", async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(null, {status: 302, headers: {Location: "/loop"}})));
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchText("https://example.com")).rejects.toThrow(/redirect/i);
    expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(6);
  });

  it("rejects localhost addresses at the DNS connector itself", async () => {
    const result = await new Promise<Error | null>((resolve) => {
      publicLookup("localhost", { all: true }, (error) => resolve(error));
    });
    expect(result).toBeInstanceOf(Error);
    expect(result?.message).toMatch(/non-public/i);
  });

  it("drops credential headers before following a redirect to another origin", async () => {
    const snapshots: Record<string, string>[] = [];
    const fetchMock = vi.fn().mockImplementation((_url, init) => {
      snapshots.push({...init.headers});
      return Promise.resolve(snapshots.length === 1
        ? new Response(null, {status: 302, headers: {Location: "https://other.example/path"}})
        : new Response("ok"));
    });
    vi.stubGlobal("fetch", fetchMock);
    await fetchText("https://example.com", {headers: {Authorization: "test-only", Cookie: "test-only", "Proxy-Authorization": "test-only"}});
    expect(snapshots[0].Authorization).toBe("test-only");
    expect(snapshots[1]).not.toHaveProperty("Authorization");
    expect(snapshots[1]).not.toHaveProperty("Cookie");
    expect(snapshots[1]).not.toHaveProperty("Proxy-Authorization");
  });

  it("rejects oversized declared bodies before reading", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("small mock", {headers: {"Content-Length": "99999999"}})));
    await expect(fetchText("https://example.com")).rejects.toThrow(/too large/i);
  });

});
