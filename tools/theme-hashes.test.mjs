import test from "node:test";
import assert from "node:assert/strict";
import { hashesIn, missingHashes } from "./theme-hashes.mjs";

const old = "_2w9TpQwxU7vcwaAbf3KGv_";
const current = "K8qCeOKfwRI-";
const gone = new Set([old, current]);
test("recognizes both generations and class fragments", () => {
  assert.deepEqual(hashesIn(`.${old} .${current}._9252NGp0Yxo-.gpfocus`), [old, current, "_9252NGp0Yxo-"]);
  assert.deepEqual(hashesIn('[class*="2w9TpQwxU7vcwaAbf3"]'), ["2w9TpQwxU7vcwaAbf3"]);
});
test("working fallbacks and negative conditions are not regressions", () => {
  assert.deepEqual(missingHashes(`:is(.${old}, [role="button"]:has(> img)).gpfocus`, gone), []);
  assert.deepEqual(missingHashes(`.Panel:not(:has(.${old}))`, gone), []);
  assert.deepEqual(missingHashes(`:is(.${old}, .${current})`, gone), [old, current]);
  assert.deepEqual(missingHashes(`.${current}:is(.${old}, .Panel)`, gone), [current]);
});
