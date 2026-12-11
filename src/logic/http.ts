export class PayloadError extends Error {
  constructor(
    public readonly status: 400 | 413,
    message: string,
  ) {
    super(message);
  }
}

export function isAllowedOrigin(originHeader: string | null): boolean {
  const allowed = new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ).origin;
  return originHeader === allowed;
}

async function readStreamChunks(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  maxBytes: number,
): Promise<Uint8Array[]> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new PayloadError(413, "Payload too large.");
    }
    chunks.push(part.value);
  }
  return chunks;
}

/** Stream-bounded body reader enforcing maxBytes regardless of Content-Length. */
export async function readBoundedBytes(
  request: Request,
  maxBytes: number,
): Promise<Buffer> {
  if (Number(request.headers.get("content-length")) > maxBytes) {
    throw new PayloadError(413, "Payload too large.");
  }
  if (!request.body) {
    throw new PayloadError(400, "Missing payload.");
  }
  const reader = request.body.getReader();
  try {
    const chunks = await readStreamChunks(reader, maxBytes);
    return Buffer.concat(chunks);
  } finally {
    reader.releaseLock();
  }
}

export async function readBoundedForm(
  request: Request,
  maxBytes: number,
): Promise<FormData> {
  const contentType = request.headers.get("content-type");
  if (!contentType?.startsWith("multipart/form-data;")) {
    throw new PayloadError(400, "Invalid upload format.");
  }
  const bytes = await readBoundedBytes(request, maxBytes);
  try {
    return await new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": contentType },
    }).formData();
  } catch {
    throw new PayloadError(400, "Unable to read the application upload.");
  }
}
