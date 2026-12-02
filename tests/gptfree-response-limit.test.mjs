import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../app/api/v1/ai/gptfree/route.ts", import.meta.url), "utf8");

test("GPTFree upstream response is streamed with a strict byte limit", () => {
  assert.match(source, /MAX_UPSTREAM_RESPONSE_BYTES\s*=\s*4\s*\*\s*1024\s*\*\s*1024/);
  assert.match(source, /async function readBoundedUpstreamResponse\(response: Response\)/);
  assert.match(source, /totalBytes\s*>\s*MAX_UPSTREAM_RESPONSE_BYTES/);
  assert.match(source, /await reader\.cancel\(\)/);
  assert.match(source, /reader\.releaseLock\(\)/);
  assert.match(source, /readBoundedUpstreamResponse\(upstream\)/);
  assert.doesNotMatch(source, /const raw = await upstream\.text\(\)/);
});
