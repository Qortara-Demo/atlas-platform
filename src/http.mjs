export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Accepts "application/json" with an optional UTF-8 charset, and nothing that only starts with it.
export function isJson(contentType) {
  return /^application\/json\s*(;\s*charset=("?)utf-8\2\s*)?$/i.test(String(contentType ?? '').trim());
}

export async function readJson(req, { limit = 16384 } = {}) {
  if (!isJson(req.headers['content-type'])) throw new HttpError(415, 'json required');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, 'body too large');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks));
  } catch {
    throw new HttpError(400, 'invalid json');
  }
}

export function sendJson(res, status, data) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  res.end(JSON.stringify(data));
}
