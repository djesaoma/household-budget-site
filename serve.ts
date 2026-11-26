// A dependency-free local server: node serve.ts --port 8123
import { createReadStream, realpathSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./app/', import.meta.url));
const rootPath = realpathSync(resolve(root));
const args = process.argv.slice(2);
const portArgument = args.indexOf('--port');
const port = portArgument < 0 ? 8080 : Number(args[portArgument + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port must be an integer from 1 to 65535.');
const types: Record<string, string> = {
 '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
 '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
 '.json': 'application/json; charset=utf-8', '.png': 'image/png',
 '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
};
const server = createServer((request, response) => {
 response.setHeader('X-Content-Type-Options', 'nosniff');
 response.setHeader('Referrer-Policy', 'no-referrer');
 const fail = (status: number, message: string) => {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(request.method === 'HEAD' ? undefined : message);
 };
 let pathname: string;
 try { pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname); }
 catch { fail(400, 'Malformed URL'); return; }
 if (pathname.includes('\0')) { fail(400, 'Malformed URL'); return; }
 if (request.method !== 'GET' && request.method !== 'HEAD') { response.setHeader('Allow', 'GET, HEAD'); fail(405, 'Use GET or HEAD to read local files.'); return; }
 if (pathname.endsWith('/')) pathname += 'index.html';
 const file = resolve(rootPath, `.${pathname}`);
 if (!file.startsWith(rootPath + sep)) { fail(403, 'Outside the site root'); return; }
 try {
  const actualFile = realpathSync(file);
  if (!actualFile.startsWith(rootPath + sep)) { fail(403, 'Outside the site root'); return; }
  const stat = statSync(actualFile);
  if (!stat.isFile()) throw new Error('Not a regular file');
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Length': stat.size, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  if (request.method === 'HEAD') { response.end(); return; }
  const stream = createReadStream(actualFile);
  stream.on('error', () => response.destroy());
  stream.pipe(response);
 } catch { fail(404, 'This local file was not found. Open / for the Hearth budget.'); }
});
server.on('error', error => {
 console.error(`The local server could not start: ${error.message}`);
 process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Hearth is ready at http://localhost:${port}`));
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => server.close(() => process.exit(0)));
