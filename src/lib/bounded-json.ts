import { PayloadError, readBoundedBytes } from "@/logic/http";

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
  try {
    const buffer = await readBoundedBytes(request, limit);
    return JSON.parse(buffer.toString("utf8"));
  } catch (error) {
    if (error instanceof PayloadError) {
      throw new JsonBodyError(error.status);
    }
    throw new JsonBodyError(400);
  }
}
