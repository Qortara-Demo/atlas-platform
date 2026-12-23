import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIdempotencyStore } from '../src/idempotency.mjs';

test('the same request runs once, also when repeats arrive together', async () => {
  const store = createIdempotencyStore();
  let runs = 0;
  const work = async () => ({ run: ++runs });
  const answers = await Promise.all([1, 2, 3].map(() => store.run('order-1001', { totalCents: 3600 }, work)));
  assert.equal(runs, 1);
  assert.deepEqual(answers, [{ run: 1 }, { run: 1 }, { run: 1 }]);
});

test('a key cannot be reused for a different request', async () => {
  const store = createIdempotencyStore();
  await store.run('order-1002', { totalCents: 1250 }, async () => 'done');
  await assert.rejects(store.run('order-1002', { totalCents: 9999 }, async () => 'done'), /different request/);
  await assert.rejects(store.run('short', {}, async () => 'done'), /invalid idempotency key/);
});

test('a failed attempt can be tried again', async () => {
  const store = createIdempotencyStore();
  await assert.rejects(store.run('order-1003', {}, async () => { throw new Error('timeout'); }), /timeout/);
  assert.equal(await store.run('order-1003', {}, async () => 'done'), 'done');
});
