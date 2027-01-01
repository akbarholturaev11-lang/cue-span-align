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

Run `node --test`. A pull request should include a small synthetic example and expected spans; do not attach real user transcripts, recordings or credentials. CI tests Node 20, 22 and 24. This package is source-first; `private:true` prevents accidental npm publication. See [provenance](PROVENANCE.md) and [MIT terms](LICENSE).
