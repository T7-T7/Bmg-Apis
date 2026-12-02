import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../lib/server/chatgpt.ts", import.meta.url), "utf8");

test("ChatGPT stream transport failures never return partial content as success", () => {
  assert.match(source, /A transport failure invalidates the response, even if partial text was received\./);
  assert.match(source, /if \(controller\.signal\.aborted\)\s*\{\s*throw new Error\("ChatGPT request timed out after 260 seconds\."\);\s*\}/);
  assert.match(source, /A transport failure invalidates the response[\s\S]*?throw cause;\s*\} finally \{/);
  assert.doesNotMatch(source, /if \(!state\.text\.trim\(\)\)\s*\{\s*if \(controller\.signal\.aborted\)/);
});
