import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { isJson, readJson, sendJson } from '../src/http.mjs';

test('only application/json is accepted', () => {
  for (const type of ['application/json', 'application/json; charset=utf-8', 'Application/JSON; charset="UTF-8"']) {
    assert.equal(isJson(type), true, type);
  }
  for (const type of ['application/jsonx', 'text/json', 'application/json; charset=latin1', '', undefined]) {
    assert.equal(isJson(type), false, String(type));
  }
});

test('requests get a clear answer over HTTP', async t => {
  const server = createServer(async (req, res) => {
    try {
      sendJson(res, 200, await readJson(req, { limit: 64 }));
    } catch (error) {
      sendJson(res, error.status ?? 500, { error: error.message });
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}`;
  const post = (body, type = 'application/json') => fetch(url, { method: 'POST', headers: { 'content-type': type }, body });

  const ok = await post('{"id":"atlas-mug"}');
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await ok.json(), { id: 'atlas-mug' });
  assert.equal((await post('{')).status, 400);
  assert.equal((await post('{}', 'application/jsonx')).status, 415);
  assert.equal((await post(JSON.stringify({ note: 'x'.repeat(100) }))).status, 413);
});
