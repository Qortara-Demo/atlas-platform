import { createHash } from 'node:crypto';

// Runs work once per key. A repeat with the same request gets the first answer back.
// Memory only: a restart forgets every key.
export function createIdempotencyStore({ limit = 1000 } = {}) {
  const entries = new Map();
  return {
    async run(key, request, work) {
      if (typeof key !== 'string' || !/^[\w:.-]{8,100}$/.test(key)) throw new Error('invalid idempotency key');
      const fingerprint = createHash('sha256').update(JSON.stringify(request)).digest('hex');
      const known = entries.get(key);
      if (known) {
        if (known.fingerprint !== fingerprint) throw new Error('key was used for a different request');
        return known.result;
      }
      const result = Promise.resolve().then(work);
      entries.set(key, { fingerprint, result });
      if (entries.size > limit) entries.delete(entries.keys().next().value);
      // A failed attempt may be tried again.
      result.catch(() => entries.delete(key));
      return result;
    },
  };
}
