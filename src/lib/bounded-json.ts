export class JsonBodyError extends Error {
  constructor(public readonly status: 400 | 413) {
    super("Invalid request body");
  }
}

/** Enforce the limit while streaming, including missing or dishonest lengths. */
export async function boundedJson(
  request: Request,
  limit = 16 * 1024,
): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > limit)
    throw new JsonBodyError(413);
  if (!request.body) throw new JsonBodyError(400);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new JsonBodyError(413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new JsonBodyError(400);
  }
}
