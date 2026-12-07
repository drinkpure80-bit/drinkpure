import { createServer, type IncomingMessage } from "node:http";
import { Readable } from "node:stream";

function toRequest(request: IncomingMessage) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (Array.isArray(value)) value.forEach((part) => headers.append(name, part));
    else if (value !== undefined) headers.set(name, value);
  }
  const method = request.method ?? "GET";
  const init: RequestInit & { duplex?: "half" } = { method, headers };
  if (method !== "GET" && method !== "HEAD") {
    init.body = Readable.toWeb(request) as ReadableStream<Uint8Array>;
    init.duplex = "half";
  }
  return new Request(new URL(request.url ?? "/", "http://localhost"), init);
}

export function createApiServer(app: (request: Request) => Promise<Response>) {
  return createServer(async (incoming, outgoing) => {
    try {
      const response = await app(toRequest(incoming));
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(await response.text());
    } catch {
      outgoing.writeHead(400);
      outgoing.end();
    }
  });
}
