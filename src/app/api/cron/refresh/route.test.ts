import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";
const { revalidate, fx, health } = vi.hoisted(() => ({
  revalidate: vi.fn(), fx: vi.fn(async()=>({publishedOn:"01.01.2026"})), health: vi.fn(async()=>({items: []})),
}));
vi.mock("next/cache", () => ({revalidateTag: revalidate}));
vi.mock("@/lib/fx", () => ({getFxRates: fx}));
vi.mock("@/lib/health", () => ({getSourceHealth: health}));

function req(token?: string) {
  return new NextRequest("https://example.test/api/cron/refresh", {
    headers: token ? {authorization: `Bearer ${token}`} : {},
  });
}
beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllEnvs());
describe("scheduled refresh auth", () => {
  it("fails closed when the secret is missing", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const response = await GET(req());
    expect(response.status).toBe(503);
    expect(revalidate).not.toHaveBeenCalled();
    expect(fx).not.toHaveBeenCalled();
    expect(health).not.toHaveBeenCalled();
  });
  it("rejects a wrong token without side effects", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    expect((await GET(req("wrong"))).status).toBe(401);
    expect(revalidate).not.toHaveBeenCalled();
    expect(fx).not.toHaveBeenCalled();
  });
  it("refreshes for the configured token", async () => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    expect((await GET(req("test-secret"))).status).toBe(200);
    expect(revalidate).toHaveBeenCalledTimes(2);
    expect(fx).toHaveBeenCalledTimes(1);
    expect(health).toHaveBeenCalledTimes(1);
  });
});
