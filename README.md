# Cue Span Align

A small, offline command-line tool and JavaScript library for subtitle editors and speech-to-text pipelines. Give it your script and a recognizer's timed words. It returns the script's original spelling with the recognizer's measured timing, or names the first unresolved script position. It does **not** transcribe sound, score pronunciation, or invent word times.

For example, the script says Tajik **китоб**, but a recognizer splits it into **кит** (180–270 ms) and **об** (280–370 ms). The resulting cue is **китоб** (180–370 ms). Conversely, if two written words were heard as one, they both get the same observed span. A downstream caption display can group them instead of pretending it knows an exact internal split.

## Try it in 20 seconds

Node.js 20+; no npm install, API key, audio, model or network required. From the project root:

```sh
node bin/align.mjs examples/tajik.json
node --test
```

The example is handwritten synthetic text. Its three output words are **Ӯ**, **китоб**, **хонд**; the second has `mergedParts: 2`. For stdin, use `node bin/align.mjs - < input.json`. Exit codes: **0** complete alignment, **1** mismatch (JSON on stdout), **2** input/usage error (stderr). For library usage:

```js
import { align } from "./src/index.mjs";
const result = align({
  expected: ["sun", "rise"],
  recognized: [{text: "sunrise", startMs: 120, endMs: 460}]
});
// Both output cues keep 120–460 ms, each with sharedBy: 2.
```

## Input and output contract

- `expected`: ordered array of reference **words**, not a sentence. `recognized`: ordered objects with `text`, `startMs`, `endMs`. Preserve the recognizer's time origin. Times must be nonnegative safe integers; end must exceed start. Start and end times must not go backwards. Observed overlaps are allowed. Preprocess punctuation consistently; punctuation is not generally stripped.
- Optional `locale`: `und` by default (Unicode NFC + lowercase comparison); `ru-RU` also compares ё/е, `tg-TJ` compares ӣ/и and ӯ/у, `uz-UZ` unifies common apostrophes after normalization. `uz-translit` explicitly enables approximate Uzbek Cyrillic/Latin spelling folds; different words can collide, so do not use it to certify correctness or pronunciation.
- `ok:true`: each cue has the corresponding original script word and an observed millisecond interval. `mergedParts` or `sharedBy` may explain grouping. `ok:false,failedAt:n`: zero-based first point the algorithm could not continue; `n === expected.length` means unconsumed recognizer words. Partial transcripts are never silently accepted.
- The generic matcher is positional, greedy, and combines at most three words on either side. A resegmented group receives the group's complete observed envelope; this can include an intervening pause. It does not globally optimize ambiguous splits, reorder, skip noise words, infer missing speech or translate. Matching is a spelling check, not an accuracy guarantee.
- Limits: 20,000 words per array, 256 UTF-16 code units per word, 4 MiB CLI input. No telemetry, runtime dependencies, file writes, child processes or network in the library.

## Development

Run `node --test`. A pull request should include a small synthetic example and expected spans; do not attach real user transcripts, recordings or credentials. CI tests Node 20, 22 and 24. This package is dependency-free and source-first. See [provenance](PROVENANCE.md) and [MIT terms](LICENSE).

## Reproducible language examples

Run `node examples/evaluate.mjs` to check twelve hand-labeled synthetic fixtures across Tajik, Russian and Uzbek. Nine cases should align; three contain missing, substituted or surplus speech and should fail. Six of twelve are classified correctly by the simple exact-word/equal-count baseline. This implementation matches all twelve expected results; it carries all 19 successful output intervals from observed input boundaries. These deliberately selected fixtures demonstrate behavior and regression coverage, not ASR accuracy, broad adoption or a representative benchmark.

Run `node examples/remotion-shape.mjs` for JSON shaped like a [Remotion Caption](https://www.remotion.dev/docs/captions/caption). It preserves the input bounds and marks point timestamp and confidence as unknown. This mapping is a shape example, not a verified Remotion renderer integration.

Advanced integrations can import `alignSpokenTokens` from `cue-span-align/core` (or `./src/core.mjs` from source). This lower-level API accepts reference objects with `text`, timed recognizer objects, a caller-defined deterministic equality callback and optional `maxMergeParts` (default 3). It returns `{aligned}` or `{failedAt}`. It preserves recognizer metadata and does **not** validate token bounds or callback behavior; application code must validate inputs first. It is designed for ordinary non-Han token comparisons (Chinese phrase/reading rules are outside scope). Prefer the validated `align` interface unless an existing pipeline supplies validation and locale policy.

## Distribution

The source archive is publish-ready; npm registry availability is a separate step. A maintainer can inspect the explicit npm allowlist with `npm pack --dry-run --json`, then build a tarball with `npm pack`. No package registry publication occurs during tests. Source checkouts keep working without installing dependencies.
