import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createPreviewServer } from '../scripts/serve.mjs';

test('preview serves the workbench and all linked local resources', async t => {
  const server = createPreviewServer();
  t.after(() => new Promise(resolve => server.close(resolve)));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.equal(response.url, `${base}/workspace/`);
  const html = await response.text();
  assert.ok(html.includes('TasteCraft'));
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|#)/.test(href)||['/api/prototype','/api/export'].includes(href)) continue;
    const resource = await fetch(new URL(href, response.url));
    assert.equal(resource.status, 200, href);
  }
  for (const path of ['/workspace/app.mjs', '/workspace/demos.mjs', '/engine/core.mjs']) {
    const resource = await fetch(base + path);
    assert.match(resource.headers.get('content-type'), /^text\/javascript/);
  }
  const head = await fetch(`${base}/workspace/`, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  for (const path of ['/.git/config', '/package.json', '/%2e%2e%2f.git/config']) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
  assert.equal((await fetch(`${base}/%ZZ`)).status, 400);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
});
