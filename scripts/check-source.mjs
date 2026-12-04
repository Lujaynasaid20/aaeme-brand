import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

// Dependency-free checks for a restricted environment; this does not replace an Astro build.
for (const file of ['src/data/products.ts', 'src/data/presentation.ts', 'src/data/categories.ts', 'src/data/store.ts', 'src/components/storefront.ts', 'src/scripts/storefront.ts', 'tests/storefront.spec.ts', 'playwright.config.ts']) {
  const source = await readFile(file, 'utf8');
  const javascript = stripTypeScriptTypes(source)
    .replace(/^import\s+.*?;\s*$/gm, '')
    .replace(/^export\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+default\s+/gm, '')
    .replace(/^export\s+/gm, '');
  new Script(javascript, { filename: file });
  console.log(`Syntax OK: ${file}`);
}

async function moduleFromSource(file) {
  const javascript = stripTypeScriptTypes(await readFile(file, 'utf8'));
  return import(`data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`);
}
const { products } = await moduleFromSource('src/data/products.ts');
const { moods } = await import('../src/data/presentation.ts');
const { renderStorefront, routes } = await import('../src/components/storefront.ts');
assert.equal(new Set(products.map(p => p.id)).size, products.length, 'Product IDs must be unique');
for (const category of ['clothing', 'jewelry', 'beauty']) assert(products.some(p => p.category === category), `Missing ${category}`);
for (const product of products) {
  assert(product.price > 0 && Number.isFinite(product.price));
  assert(product.sizes.length > 0);
}
for (const mood of Object.values(moods)) for (const id of mood.ids) assert(products.some(p => p.id === id), `Unknown mood product ${id}`);
for(const route of Object.keys(routes)) {
  const html=renderStorefront(route);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(ids.length,new Set(ids).size,`Static HTML IDs must be unique on ${route}`);
  assert(html.includes('id="main"'),`Main landmark required on ${route}`);
  assert(!html.includes('proto-picker'),'Prototype controls must not ship');
}
const script = await readFile('src/scripts/storefront.ts', 'utf8');
const css = await readFile('src/styles/global.css', 'utf8')+await readFile('src/styles/pages.css','utf8');
for (const match of css.matchAll(/url\(['"]?(\/assets\/[^'")]+)['"]?\)/g)) await readFile(`public${match[1]}`);
for (const source of [script, css]) assert(!source.includes('/prototypes/'), 'Production must not import the prototype surface');
JSON.parse(await readFile('package.json', 'utf8'));
JSON.parse(await readFile('.openai/hosting.json', 'utf8'));
console.log(`Catalog and DOM contracts OK: ${products.length} products across three collections.`);
