import { stripTypeScriptTypes } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { header, hero, about, projectsSection, skillsSection, contact } from './components/sections.ts';

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
const client = stripTypeScriptTypes(readFileSync(new URL('./client.ts', import.meta.url), 'utf8'));
const html = template.replace('<!-- content -->', () =>
  `${header()}<main id="main">${hero()}${projectsSection()}${about()}${skillsSection()}</main>${contact()}<script>${client}</script>`,
);

if (process.argv.includes('--serve')) {
  createServer((request, response) => {
    if (request.url === '/style.css') {
      response.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' }).end(css);
    } else if (request.url?.split('?')[0] === '/') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    } else {
      response.writeHead(404).end();
    }
  }).listen(5173, '127.0.0.1', () => console.log('http://127.0.0.1:5173'));
} else {
  const output = new URL('../dist/', import.meta.url);
  mkdirSync(output, { recursive: true });
  writeFileSync(new URL('index.html', output), html);
  writeFileSync(new URL('style.css', output), css);
}
