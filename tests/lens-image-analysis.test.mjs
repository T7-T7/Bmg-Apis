import test from "node:test";
import assert from "node:assert/strict";
import { createLensSignature, decodeLensImage } from "../services/lens-image-analysis.mjs";
import crypto from "node:crypto";

const jpeg = Buffer.from([0xff,0xd8,0xff,0xe0,0x00,0x10,0x4a,0x46,0x49,0x46,0x00,0x01,...Array(100).fill(0x11)]);
const png = Buffer.from([137,80,78,71,13,10,26,10,...Array(100).fill(0)]);
const webp = Buffer.from("RIFFxxxxWEBP" + "0".repeat(100));

test("Lens image decoder accepts supported image signatures", () => {
  for (const [buffer, contentType] of [[jpeg,"image/jpeg"],[png,"image/png"],[webp,"image/webp"]]) {
    const decoded = decodeLensImage(buffer.toString("base64"));
    assert.equal(decoded.contentType, contentType);
    assert.deepEqual(decoded.buffer, buffer);
  }
});

test("Lens image decoder accepts matching data URIs", () => {
  const decoded = decodeLensImage("data:image/jpeg;base64," + jpeg.toString("base64"));
  assert.equal(decoded.contentType, "image/jpeg");
});

test("Lens image decoder rejects malformed, empty, mismatched and unsupported payloads", () => {
  for (const value of ["not-base64".repeat(12), "data:image/png;base64," + jpeg.toString("base64"), Buffer.alloc(100, 1).toString("base64")]) {
    assert.throws(() => decodeLensImage(value));
  }
});

test("Lens HMAC signature matches SHA-256 contract", () => {
  const expected = crypto.createHmac("sha256", "test-secret").update("1700000000.DEVICE").digest("hex");
  assert.equal(createLensSignature("test-secret", "1700000000", "DEVICE"), expected);
  assert.throws(() => createLensSignature("", "1700000000", "DEVICE"), /not configured/i);
});
