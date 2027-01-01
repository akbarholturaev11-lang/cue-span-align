# Cue Span Align

**Keep your subtitle script's spelling and its existing speech-recognition timing.** An offline JavaScript/TypeScript library and CLI for captions whose word boundaries differ from ASR (automatic speech recognition) output.

[npm package](https://www.npmjs.com/package/cue-span-align) · [Releases](https://github.com/akbarholturaev11-lang/cue-span-align/releases) · [CI](https://github.com/akbarholturaev11-lang/cue-span-align/actions/workflows/test.yml) · [MIT license](LICENSE)

```text
Reference word:                  китоб
Recognizer tokens:    кит [180–270]  об [280–370] ms
Aligned cue:           китоб [180──────────370] ms
```

Preserves the original reference text. Uses only the supplied time boundaries. Rejects unresolved mismatches rather than making up timings. Optional Tajik, Uzbek and Russian spelling comparisons. Zero runtime dependencies; Node.js 20+.

## Quick start: npm

Install once in your Node.js project:

```sh
npm install cue-span-align
```

Or try the published 0.2.0 CLI without installing it globally (POSIX shell):

```sh
printf '%s\n' '{"locale":"tg-TJ","expected":["китоб"],"recognized":[{"text":"кит","startMs":180,"endMs":270},{"text":"об","startMs":280,"endMs":370}]}' | npx --yes cue-span-align@0.2.0 -
```

Output:

```json
{
  "ok": true,
  "cues": [
    {
      "text": "китоб",
      "startMs": 180,
      "endMs": 370,
      "mergedParts": 2
    }
  ]
}
```

You can also save the input JSON above as `input.json` and run `npx --yes cue-span-align@0.2.0 input.json` (including on Windows). For an installed project use `npx cue-span-align input.json`; for standard input use `npx cue-span-align -`. Downloading via npm/npx requires a network connection; the installed tool runs offline.

## JavaScript API (ES modules)

```js
import { align } from "cue-span-align";

const result = align({
  locale: "ru-RU",
  expected: ["то", "же"],
  recognized: [{text: "тоже", startMs: 170, endMs: 380}]
});

console.log(result);
// {
//   ok: true,
//   cues: [
//     {text: "то", startMs: 170, endMs: 380, sharedBy: 2},
//     {text: "же", startMs: 170, endMs: 380, sharedBy: 2}
//   ]
// }
```

Both reference words share the same observed time interval. Display them as a group rather than assigning separate per-word timing.

A text mismatch is a normal result, not an exception:

```js
align({
  expected: ["red"],
  recognized: [{text: "blue", startMs: 0, endMs: 100}]
});
// {ok: false, failedAt: 0}
```

Invalid input throws a `TypeError` or `RangeError`; validate untrusted inputs or catch the error. Source version 0.2.1 adds declarations for `AlignInput`, `TimedWord`, `AlignedCue`, `AlignResult` and the low-level core. TypeScript users can narrow on `result.ok`; the runtime API is unchanged from 0.2.0.

## What this solves (and what it doesn't)

| Tool | Has audio? | Use when |
| --- | --- | --- |
| [Whisper](https://github.com/openai/whisper) | Yes | You need to recognize speech; it can also estimate word timing. |
| [WhisperX](https://github.com/m-bain/whisperX) | Yes | You want acoustic alignment of transcription to the recording. |
| **Cue Span Align** | No | You already have a reference script **and** timed recognizer words, and need to reconcile spelling or token boundaries. |
| [Remotion Captions](https://www.remotion.dev/docs/captions/caption) | Not required for its caption data type | You need to represent/render caption data, using the result of your timing pipeline. |

Cue Span Align is a post-processing check, not a transcription model, forced aligner, translation tool, editor or audio validator. It won't invent missing word times, correct a different word automatically, locate skipped paragraphs, or guarantee recognition accuracy. Its matcher is greedy and positional, joining/splitting at most three tokens on either side. Ambiguous tokenizations may need manual review. There is no model download, audio upload, API key or telemetry.

## Input and output contract

| Field | Contract |
| --- | --- |
| `expected` | Ordered non-empty, whitespace-free reference tokens. An empty array is allowed. Split the sentence into words before calling. |
| `recognized` | Ordered objects: `text`, `startMs`, `endMs`. Nonnegative safe integer milliseconds, strictly positive duration; starts and ends cannot go backwards. Observed overlaps are allowed. |
| `locale` | Optional. Defaults to `und` (Unicode NFC and lowercase comparison). |

Preprocess punctuation consistently if needed; the tool itself does not generally strip punctuation.

| Locale | Additional comparison |
| --- | --- |
| `ru-RU` | ё/е |
| `tg-TJ` | ӣ/и, ӯ/у |
| `uz-UZ` | Common apostrophe forms and combining acute/grave marks |
| `uz-translit` | Opt-in approximate Uzbek Cyrillic/Latin spelling folds; collisions are possible. Not a correctness or pronunciation test. |

On success `cues` keep reference spelling and observed intervals. `mergedParts` counts combined recognized words. `sharedBy` indicates shared timing for multiple reference words. A combined interval can include a pause between input tokens. On mismatch, `failedAt` is the zero-based first reference position the algorithm could not continue; when it equals `expected.length`, recognizer tokens remain. No partial transcript is returned on mismatch.

Limits: 20,000 tokens per array, 256 UTF-16 code units per token, 4 MiB CLI input. CLI exit codes: 0 aligned, 1 mismatch (JSON on stdout), 2 invalid input/usage (stderr). Use `--help` for the supported invocation syntax.

## Integration examples

### Whisper / WhisperX-shaped word records

When an existing tool has already produced word records such as `{word, start, end}` in seconds, convert the records to integer milliseconds and pass your tokenized reference.

```js
// Synthetic records shaped like a Whisper word list; no model was run here.
import { align } from "cue-span-align";
const words = [
  {word:" 3", start:1.0, end:1.15},
  {word:".5", start:1.15, end:1.3},
  {word:"%", start:1.3, end:1.4}
];
const recognized = words.map(({word, start, end}) => {
  if (typeof start !== "number" || typeof end !== "number" ||
      !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
    throw new Error("Missing or invalid timing");
  }
  return {text:word.trim(), startMs:Math.round(start*1000), endMs:Math.round(end*1000)};
});
console.log(align({expected:["3.5%"], recognized}));
// {ok:true, cues:[{text:"3.5%", startMs:1000, endMs:1400, mergedParts:3}]}
```

Do not filter out untimed words or guess their times. The source includes [a runnable adapter example](examples/whisper-demo.mjs) for this JSON shape and regression tests in the source repository. No Whisper or WhisperX model is installed or run by this package; only synthetic shapes are verified.

### Remotion caption data

`examples/remotion-shape.mjs` groups adjacent cues that explicitly share one time interval and maps them to the documented [Caption type](https://www.remotion.dev/docs/captions/caption). A shared interval for `то же` becomes one caption span. The example uses `timestampMs:null`, `confidence:null` instead of inferring information from the supplied data. It does not import Remotion or render a video. Existing overlapping independent intervals need the calling application's own display policy.

### Existing custom comparators

Applications that already validate timings and own their language policy can import `alignSpokenTokens` from `cue-span-align/core`. It accepts reference objects with `text`, timed recognizer objects, a deterministic boolean equality callback, and optional `maxMergeParts` (default 3). Returns `{aligned}` or `{failedAt}`. It preserves metadata from the recognized word or first word in a combined group and does **not** validate token bounds/callback behavior. Prefer the validated `align` API. Special Hanzi/pinyin and acoustic rules are outside scope.

## Reproducible examples, not accuracy claims

The [12 synthetic fixtures](examples/) cover all three locale modes:

| Language | Verified example behavior |
| --- | --- |
| Tajik | ӯ/у, ӣ/и and китоб split across two recognizer tokens |
| Russian | ё/е and то же sharing the time span of тоже |
| Uzbek | oʻqish/o’qish and bir oz with shifted word boundaries |

Each language includes a deliberately invalid case (missing, substituted or surplus speech). Run the evaluation locally:

```sh
node examples/evaluate.mjs
```

On the fixed set, the exact-word/equal-count baseline classifies 6/12 correctly. The alignment implementation matches all 12 explicit expected results (9 accepted; 3 rejected), using supplied boundaries for all 19 successful output intervals. This is a tiny hand-selected regression set with synthetic times, **not** a speech-recognition accuracy benchmark or evidence of real-world adoption.

From source:

```sh
git clone https://github.com/akbarholturaev11-lang/cue-span-align.git
cd cue-span-align
node bin/align.mjs examples/tajik.json
node examples/evaluate.mjs
node examples/whisper-demo.mjs
node examples/remotion-shape.mjs
node --test
```

No dependencies needed to run the JavaScript examples or runtime tests. The optional dev-only TypeScript checker is installed with `npm ci` and run using `npm run test:types`. CI tests Node.js 20, 22 and 24, validates npm file contents, and exercises the installed CLI/API/type declarations.

## Contributing and support

A useful issue includes your locale, a minimal synthetic input, what you expected, and the actual result. See [Contributing](CONTRIBUTING.md) and [Security](SECURITY.md). Do not share recordings, sensitive transcripts or credentials. Contributions should preserve observed timing boundaries and avoid made-up word times. [Changelog](CHANGELOG.md) · [Provenance](PROVENANCE.md) · [MIT license](LICENSE).
