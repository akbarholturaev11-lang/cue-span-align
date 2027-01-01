# Contributing

1. Clone the repository and run `node --test`.
2. Run `node examples/evaluate.mjs` to check the labeled synthetic language cases. For TypeScript changes use `npm ci --ignore-scripts --no-audit --no-fund` and `npm run test:types`.
3. If you change package contents, run `npm pack --dry-run --json` and update the audited file allowlist in `scripts/assert-pack.mjs`.

For an alignment bug, provide a minimal, synthetic input, locale, expected cue intervals, actual JSON/exception and your Node/package version. For a locale change, explain why the comparison is safe and include both a matching and a non-matching fixture. Preserve input timing bounds; do not interpolate missing word timestamps or weaken rejection without a documented counterexample.

We welcome small fixes, locale test cases and independently reusable adapters. Do not attach real transcripts, recordings, or third-party code without rights. Keep contributions compatible with MIT. A feature request should describe the need, not assume a proposed solution is required.

No provider credentials or real media are needed in CI. Please keep contributions focused on the documented script-to-timed-word scope.
