import { readFile } from 'node:fs/promises';

export async function loadCatalog(url = new URL('../contracts/services.json', import.meta.url)) {
  return checkCatalog(JSON.parse(await readFile(url, 'utf8')));
}

export function checkCatalog(catalog) {
  const services = catalog?.services;
  if (!Array.isArray(services) || !services.length) throw new Error('catalog has no services');
  const names = new Set();
  const ports = new Set();
  for (const { name, port } of services) {
    if (!/^atlas-[a-z-]+$/.test(name) || names.has(name)) throw new Error(`invalid or repeated name: ${name}`);
    if (!Number.isInteger(port) || port < 1024 || port > 65535 || ports.has(port)) throw new Error(`invalid or repeated port: ${name}`);
    names.add(name);
    ports.add(port);
  }
  for (const { name, needs } of services) {
    for (const need of needs) {
      if (!names.has(need.service)) throw new Error(`${name} needs unknown service ${need.service}`);
      if (!['live', 'planned'].includes(need.status)) throw new Error(`${name} has an unknown status for ${need.service}`);
      if (!Number.isInteger(need.timeoutMs) || need.timeoutMs < 100 || need.timeoutMs > 10000) throw new Error(`${name} needs a time limit for ${need.service}`);
    }
  }
  startOrder(catalog);
  return catalog;
}

// Providers first, so nothing starts before what it needs. Throws when services wait on each other.
export function startOrder({ services }) {
  const left = new Map(services.map(service => [service.name, service.needs.map(need => need.service)]));
  const order = [];
  while (left.size) {
    const ready = [...left].filter(([, needs]) => needs.every(name => !left.has(name))).map(([name]) => name).sort();
    if (!ready.length) throw new Error(`services wait on each other: ${[...left.keys()].join(', ')}`);
    for (const name of ready) left.delete(name);
    order.push(...ready);
  }
  return order;
}
