import http from 'node:http';
import type { AddressInfo } from 'node:net';

/** Synthetic responses only; this never proxies or imitates the real site's content. */
type Route = (req: http.IncomingMessage, res: http.ServerResponse) => void;

const page = (title: string, body: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title></head><body><h1>${title}</h1>${body}</body></html>`;

function send(res: http.ServerResponse, status: number, title: string, headers: Record<string, string> = {}) {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...headers });
  res.end(page(title, `<p>Mock response ${status}</p>`));
}

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: Buffer) => {
      data += chunk.toString();
      if (data.length > 10_000) req.destroy();
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

const routes: Record<string, Route> = {
  '/': (_, res) => send(res, 200, 'Mock home'),
  '/login': (_, res) => send(res, 200, 'Mock login'),
  '/waf/challenge': (_, res) => send(res, 202, 'Mock browser verification', { 'x-amzn-waf-action': 'challenge' }),
  '/waf/captcha': (_, res) => send(res, 405, 'Mock human verification', { 'x-amzn-waf-action': 'captcha' }),
  '/plain-202': (_, res) => send(res, 202, 'Accepted without WAF header'),
  '/session-expired': (_, res) => send(res, 401, 'Session expired'),
  '/forbidden': (_, res) => send(res, 403, 'Forbidden'),
  '/rate-limited': (_, res) => send(res, 429, 'Too many requests', { 'retry-after': '60' }),
  '/error/500': (_, res) => send(res, 500, 'Server error'),
  '/error/502': (_, res) => send(res, 502, 'Bad gateway'),
  '/error/503': (_, res) => send(res, 503, 'Service unavailable'),
  '/error/504': (_, res) => send(res, 504, 'Gateway timeout'),
  '/slow': (req, res) => {
    const ms = Math.min(Number(new URL(req.url ?? '/', 'http://x').searchParams.get('ms')) || 4000, 30000);
    const timer = setTimeout(() => send(res, 200, 'Slow page'), ms);
    req.on('close', () => clearTimeout(timer));
  },
  '/offline': (req) => req.socket.destroy(),
  '/booking/confirm': (req, res) => {
    if (req.method !== 'POST') return send(res, 405, 'Method not allowed');
    void readBody(req).then((raw) => {
      let reference: unknown;
      try {
        reference = (JSON.parse(raw) as { reference?: unknown }).reference;
      } catch {
        reference = undefined;
      }
      res.writeHead(typeof reference === 'string' && /^MOCK-\d{6}$/.test(reference) ? 200 : 400, {
        'content-type': 'application/json',
      });
      res.end(
        JSON.stringify(
          typeof reference === 'string' && /^MOCK-\d{6}$/.test(reference)
            ? { status: 'CONFIRMED_ON_MOCK', reference }
            : { status: 'INVALID', message: 'Booking reference not recognised' },
        ),
      );
    });
  },
};

export function createMockServer() {
  return http.createServer((req, res) => {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
    const route = routes[pathname];
    if (route) route(req, res);
    else send(res, 404, 'Not found');
  });
}

export async function startMockServer(port = 0): Promise<{ url: string; close(): Promise<void> }> {
  const server = createMockServer();
  await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
  const { port: actual } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${actual}`,
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
}
