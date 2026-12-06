declare module 'node:module' { export function stripTypeScriptTypes(source: string): string; }
declare module 'node:http' { export function createServer(handler: (request: { url?: string }, response: { writeHead: (status: number, headers?: Record<string, string>) => { end: (body?: string) => void }; }) => void): { listen: (port: number, host: string, callback: () => void) => void }; }
declare module 'node:fs' { export function readFileSync(path: URL | string, encoding?: string): string; export function mkdirSync(path: URL | string, options?: { recursive?: boolean }): void; export function writeFileSync(path: URL | string, data: string): void; }
declare const process: { argv: string[] };
