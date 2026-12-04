import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { createServer } from 'node:http';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderStorefront, renderHead, routes } from '../src/components/storefront.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, '.aeme-preview');
await mkdir(output, { recursive: true });
await cp(path.join(root,'public/assets'), path.join(output,'assets'), {recursive:true});
await cp(path.join(root,'public/favicon.svg'),path.join(output,'favicon.svg'));
await writeFile(path.join(output,'style.css'),(await readFile(path.join(root,'src/styles/global.css'),'utf8'))+'\n'+(await readFile(path.join(root,'src/styles/pages.css'),'utf8')));
for (const file of ['data/products.ts','data/presentation.ts','data/categories.ts','data/store.ts','components/storefront.ts','scripts/storefront.ts']) {
  const source = await readFile(path.join(root,'src',file),'utf8');
  const compiled = stripTypeScriptTypes(source).replace(/(from\s+['"]\.{1,2}\/[^'"]+)\.ts(['"])/g,'$1.js$2');
  const destination = path.join(output,'modules',file.replace(/\.ts$/,'.js'));
  await mkdir(path.dirname(destination),{recursive:true}); await writeFile(destination,compiled);
}
for(const [page,url]of Object.entries(routes)) {
  const directory=path.join(output,url);await mkdir(directory,{recursive:true});
  const html=`<!doctype html><html lang="en"><head>${renderHead(page)}<link rel="stylesheet" href="/style.css"></head><body data-theme="play"><a class="skip-link" href="#main">Skip to content</a>${renderStorefront(page)}<script type="module" src="/modules/scripts/storefront.js"></script></body></html>`;
  await writeFile(path.join(directory,'index.html'),html);
}
console.log('Local preview exported from the same homepage renderer, styles, and shopping script used by Astro.');
if (process.argv.includes('--build')) process.exit(0);
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.txt':'text/plain; charset=utf-8'};
const server = createServer(async (req,res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const resource=pathname.endsWith('/')?pathname+'index.html':path.extname(pathname)?pathname:pathname+'/index.html';
    const target = path.resolve(output,'.'+resource);
    if (!target.startsWith(output+path.sep)) { res.writeHead(403); res.end(); return; }
    const content = await readFile(target);
    res.writeHead(200,{'Content-Type':mime[path.extname(target)] || 'application/octet-stream','Cache-Control':'no-store'}); res.end(content);
  } catch { res.writeHead(404); res.end('Not found'); }
});
server.on('error', error => { console.error(error.code === 'EADDRINUSE' ? 'Port 4321 is in use. Open http://127.0.0.1:4321/ or stop the other server.' : error); process.exitCode=1; });
server.listen(4321,'127.0.0.1',()=>console.log('Aeme: http://127.0.0.1:4321/'));
