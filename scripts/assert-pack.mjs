import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const allowed = [
 "CHANGELOG.md","CONTRIBUTING.md","LICENSE","PROVENANCE.md","README.md","SECURITY.md",
 "bin/align.mjs","examples/evaluate.mjs","examples/remotion-shape.mjs",
 "examples/ru-RU.fixture.json","examples/tajik.json","examples/tg-TJ.fixture.json",
 "examples/uz-UZ.fixture.json","examples/whisper-demo.mjs","examples/whisper-words.mjs","package.json","src/core.mjs","src/core.d.mts","src/index.mjs","src/index.d.mts"
];
const [manifest]=JSON.parse(readFileSync(process.argv[2],"utf8"));
assert.deepEqual(manifest.files.map(f=>f.path).sort(),allowed.sort());
console.log("Packed file allowlist passed:",allowed.length);
