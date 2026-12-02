import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../services/photoroom.mjs", import.meta.url), "utf8");

test("Star X Firebase anonymous authentication has a bounded timeout and disables caching", () => {
  const start = source.indexOf("async function getFirebaseToken()");
  const end = source.indexOf("\nasync function resolveInput", start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const implementation = source.slice(start, end);
  assert.match(implementation, /signal:\s*AbortSignal\.timeout\(10_000\)/);
  assert.match(implementation, /cache:\s*'no-store'/);
});

test("Star X image segmentation has a bounded timeout and disables caching", () => {
  const start = source.indexOf("export async function removeBg(");
  const end = source.indexOf("\nexport async function getMask", start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const implementation = source.slice(start, end);
  assert.match(implementation, /signal:\s*AbortSignal\.timeout\(45_000\)/);
  assert.match(implementation, /cache:\s*'no-store'/);
});

test("Star X AI stream requests disable caching and retain an abort timeout", () => {
  const start = source.indexOf("async function runAiTool(");
  const end = source.indexOf("\n// ============ باقي الدوال", start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const implementation = source.slice(start, end);
  assert.match(implementation, /cache:\s*'no-store'/);
  assert.match(implementation, /signal:\s*controller\.signal/);
  assert.match(implementation, /setTimeout\(\(\) => controller\.abort\(\), timeoutMs\)/);
});
