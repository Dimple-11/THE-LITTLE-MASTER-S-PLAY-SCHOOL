// Run against an isolated deployment with the four school programs enabled.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:3000');
const checklist = await readFile(new URL('../../docs/architecture/Nextjs-route-checklist.csv', import.meta.url), 'utf8');
const routes = checklist.split(/\r?\n/).filter(line => line.includes('200 with public page')).map(line => line.split(',')[0]);
assert.equal(routes.length, 24, 'Check the route manifest');
const get = path => fetch(new URL(path, origin), { redirect: 'manual', signal: AbortSignal.timeout(30000) });
const failures = [];

async function check(name, test) {
  try {
    await test();
  } catch (error) {
    failures.push(name + ' — ' + error.message.slice(0, 180));
  }
}

for (const path of routes) {
  await check(path, async () => {
    const response = await get(path);
    assert.equal(response.status, 200);
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    assert.ok(html.includes('<main'), 'No server-rendered main element');
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical && new URL(canonical).pathname === path, 'Missing or incorrect canonical');
    assert.ok(!html.includes('Could not load school'), 'Data load failed');
    if (path === '/') {
      for (const id of ['our-programs', 'school-uniform']) assert.ok(html.includes('id="' + id + '"'), 'Missing #' + id);
    }
  });
}

for (const path of ['/unknown-school-page', '/academics/unknown-program']) {
  await check(path, async () => assert.equal((await get(path)).status, 404));
}
for (const suffix of ['', '/example?tab=gallery']) {
  await check('/admin' + suffix, async () => {
    const response = await get('/admin' + suffix);
    assert.equal(response.status, 307);
    const location = new URL(response.headers.get('location'), origin);
    assert.equal(location.pathname + location.search, '/little-masters-control' + suffix);
  });
}
await check('staff', async () => {
  const response = await get('/little-masters-control');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control') ?? '', /no-store/);
  assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/);
  assert.ok(!(await response.text()).includes('Sample parent'), 'Staff data leaked to a signed-out user');
});
await check('gallery', async () => {
  assert.equal((await get('/api/public/gallery?offset=-1')).status, 400);
  const result = await get('/api/public/gallery?offset=0');
  assert.equal(result.status, 200);
  assert.match(result.headers.get('cache-control') ?? '', /no-store/);
  const { items, hasMore } = await result.json();
  assert.ok(items.length <= 12 && items.every(item => item.is_published && !item.permission_reference));
  assert.equal(typeof hasMore, 'boolean');
});
await check('sitemap', async () => {
  const robots = await (await get('/robots.txt')).text();
  const xml = await (await get('/sitemap.xml')).text();
  const listed = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  assert.match(robots, /^Disallow: \//m);
  assert.deepEqual(listed.sort(), [...routes].sort());
});
assert.equal(failures.length, 0, failures.join('\n'));
console.log('Passed 24 public routes, both home anchors, 404s, redirects, staff headers, public gallery and sitemap checks.');
