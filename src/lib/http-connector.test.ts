import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, it } from "vitest";
import { fetchText } from "./http";

it("blocks a hostname resolved to a private address before any socket reaches the protected service", async () => {
  let requests = 0;
  const server = createServer((_request, response) => {
    requests += 1;
    response.end("fixture only");
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  try {
    const { port } = server.address() as AddressInfo;
    const result = fetchText(`http://localhost:${port}/`, { timeoutMs: 2000 });
    await expect(result).rejects.toMatchObject({ cause: expect.objectContaining({ message: expect.stringMatching(/non-public/) }) });
    expect(requests).toBe(0);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
