# Changelog

## 0.2.1

- Clarify the published npm quick start, failure states, known limitations and package links.
- Add TypeScript declarations for the existing validated API and low-level core.
- Add a dependency-free example converting existing Whisper-style word timestamps from seconds to milliseconds; explicitly reject missing timing.
- Add release packaging and type-check smoke tests. No changes to the matching algorithm or runtime dependencies.

## 0.2.0

- npm source distribution with tested offline installation; optional low-level API export.
- Reproducible Uzbek, Tajik and Russian synthetic cases and a Remotion-compatible data-shape example.
- Contribution and security-reporting guidance.

## 0.1.0

- Initial MIT-licensed standalone CLI and JavaScript API.
- Exact and locale-aware positional matching of split/joined tokens, using observed intervals rather than estimating word timestamps.
