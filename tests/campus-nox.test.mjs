import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";

const read = (path, encoding) => readFileSync(new URL("../" + path, import.meta.url), encoding);

test("Campus retains the exact original Nox V28 and its local idle animation", () => {
  const model = read("campus/mascot/nox-v28.glb");
  assert.equal(model.subarray(0,4).toString(), "glTF");
  assert.equal(model.readUInt32LE(4), 2);
  assert.equal(model.readUInt32LE(8), model.length);
  assert.equal(createHash("sha256").update(model).digest("hex"), "4d1061b9fb0d1fafd933f881898c68543ad0de3483500b9ab7e47832ed464924");
  const json = JSON.parse(model.subarray(20, 20 + model.readUInt32LE(12)).toString());
  assert.equal(json.animations.length, 8);
  assert.ok(json.animations.some(({name}) => name === "Repos"));
  assert.ok([...(json.buffers ?? []), ...(json.images ?? [])].every(({uri}) => !uri));
});

test("Campus keeps the mascot optional and includes only the approved GLB in the release", () => {
  const html = read("campus/index.html", "utf8");
  const loader = read("campus/mascot/nox.mjs", "utf8");
  const packaging = read("scripts/package-public-site.mjs", "utf8");
  assert.match(html, /aria-expanded="false" aria-controls="nox-panel"/);
  assert.match(html, /id="nox-panel"[^>]*hidden/);
  assert.match(html, /href="mascot\/nox-v28\.glb" download/);
  assert.doesNotMatch(html, /<model-viewer|rel="preload"[^>]*nox/i);
  assert.match(loader, /if \(opening && !setup\) setup = loadModel\(\)/);
  assert.match(packaging, /approvedBinaryAssets=new Set\(\["campus\/mascot\/nox-v28\.glb"\]\)/);
});
