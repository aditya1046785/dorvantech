import { test } from "node:test";
import assert from "node:assert/strict";
import { boundedJson, JsonBodyError } from "../src/lib/bounded-json";

test("JSON reads reject large declared bodies and streamed bodies without lengths", async () => {
  for (const headers of [
    {},
    { "content-length": "1000" },
    { "content-length": "1" },
  ]) {
    const request = new Request("https://example.test", {
      method: "POST",
      headers: new Headers(headers as Record<string, string>),
      body: '"' + "x".repeat(50) + '"',
    });
    await assert.rejects(
      boundedJson(request, 20),
      (e: unknown) => e instanceof JsonBodyError && e.status === 413,
    );
  }
});
test("valid JSON parses, malformed JSON returns a client error", async () => {
  assert.deepEqual(
    await boundedJson(
      new Request("https://example.test", {
        method: "POST",
        body: '{"ok":true}',
      }),
    ),
    { ok: true },
  );
  await assert.rejects(
    boundedJson(
      new Request("https://example.test", { method: "POST", body: "{" }),
    ),
    (e: unknown) => e instanceof JsonBodyError && e.status === 400,
  );
});
