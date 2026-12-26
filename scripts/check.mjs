import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import {renderSite} from '../components/site.js';
import {products} from '../data/site.js';
import {questions} from '../components/faq.js';
const html = await readFile('index.html', 'utf8');
assert(html.includes(renderSite()), 'Run npm run build to update static content');
assert.equal((html.match(/<h1>/g) || []).length, 1);
for (const product of products) assert(html.includes(`<h3>${product.title}</h3>`));
assert(html.includes('rel="canonical" href="https://www.alifgalleria.com/"'));
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
const graph = Object.fromEntries(schema['@graph'].map(node => [node['@type'], node]));
assert.equal(graph.WebSite.url, 'https://www.alifgalleria.com/');
assert.equal(graph.WebSite.publisher['@id'], 'https://www.alifgalleria.com/#business');
assert.equal(graph.WebPage.isPartOf['@id'], 'https://www.alifgalleria.com/#website');
const business = graph.Store;
assert.equal(business.url, 'https://www.alifgalleria.com/');
assert.equal(business.address.addressLocality, 'Shivamogga');
assert(business.sameAs[0].includes('google.com/maps/place/ALIF+GALLERIA'));
assert.deepEqual(
  graph.FAQPage.mainEntity.map(item => [item.name, item.acceptedAnswer.text]),
  questions
);
const sitemap = await readFile('sitemap.xml', 'utf8');
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]), [business.url]);
assert(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(sitemap));
const robots = await readFile('robots.txt', 'utf8');
assert(robots.includes(`Sitemap: ${business.url}sitemap.xml`));
for (const agent of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Bingbot']) {
  assert(robots.includes(`User-agent: ${agent}`), `robots.txt should allow ${agent}`);
}
const llms = await readFile('llms.txt', 'utf8');
assert(llms.includes('# Alif Galleria'));
assert(llms.includes('https://www.alifgalleria.com/'));
assert(llms.includes('google.com/maps/place/ALIF+GALLERIA'));
for (const match of html.matchAll(/(?:src|href|poster)="([^"#]+)"/g)) {
  const path = match[1].replace(/^\//, '');
  if (!/^(https?:|tel:|data:)/.test(path)) await access(path.split('?')[0]);
}
assert(!html.includes('{{SITE_CONTENT}}'));
console.log('Static content, asset paths, metadata, structured data and sitemap checks passed.');
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
for (const match of html.matchAll(/href="#([^"]+)"/g)) assert(ids.has(match[1]), `Missing anchor: ${match[1]}`);
assert.equal(business.geo.latitude, 13.910869);
assert.equal(business.geo.longitude, 75.578156);
assert(html.includes('google.com/maps/place/ALIF+GALLERIA'));
assert(html.includes('google.com/maps/embed?pb='));
assert(html.includes('role="dialog" aria-modal="true"'));
assert.equal((html.match(/<details>/g) || []).length, questions.length);
console.log('Navigation anchors, map destination, gallery accessibility and FAQ checks passed.');
