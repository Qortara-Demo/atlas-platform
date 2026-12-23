import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCatalog, loadCatalog, startOrder } from '../src/catalog.mjs';

const service = (name, port, needs = []) => ({ name, port, needs: needs.map(n => ({ service: n, for: 'test', status: 'live', timeoutMs: 1000 })) });

test('the published catalog is valid and starts providers first', async () => {
  const catalog = await loadCatalog();
  assert.deepEqual(startOrder(catalog), ['atlas-commerce-api', 'atlas-payments', 'atlas-storefront', 'atlas-fulfillment']);
});

test('broken catalogs are refused', () => {
  assert.throws(() => checkCatalog({ services: [] }), /no services/);
  assert.throws(() => checkCatalog({ services: [service('atlas-a', 4100), service('atlas-a', 4200)] }), /name/);
  assert.throws(() => checkCatalog({ services: [service('atlas-a', 4100), service('atlas-b', 4100)] }), /port/);
  assert.throws(() => checkCatalog({ services: [service('atlas-a', 4100, ['atlas-z'])] }), /unknown service/);
  assert.throws(() => checkCatalog({ services: [service('atlas-a', 4100, ['atlas-b']), service('atlas-b', 4200, ['atlas-a'])] }), /wait on each other/);
});

test('every need has a time limit', () => {
  const catalog = { services: [service('atlas-a', 4100), service('atlas-b', 4200, ['atlas-a'])] };
  assert.equal(checkCatalog(catalog), catalog);
  for (const timeoutMs of [undefined, 0, 60000, 1.5]) {
    catalog.services[1].needs[0].timeoutMs = timeoutMs;
    assert.throws(() => checkCatalog(catalog), /time limit/);
  }
});
