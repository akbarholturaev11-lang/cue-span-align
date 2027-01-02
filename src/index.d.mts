export type Locale = "und" | "ru-RU" | "tg-TJ" | "uz-UZ" | "uz-translit";

export interface TimedWord {
  text: string;
  startMs: number;
  endMs: number;
}

export interface AlignInput {
  expected: readonly string[];
  recognized: readonly TimedWord[];
  locale?: Locale;
}

export interface AlignedCue extends TimedWord {
  /** Multiple recognized tokens contributed to this interval. */
  mergedParts?: number;
  /** Multiple reference tokens share one interval; do not subdivide it. */
  sharedBy?: number;
}

export type AlignResult =
  | {ok: true; cues: AlignedCue[]}
  | {ok: false; failedAt: number};

/** Throws TypeError or RangeError on invalid input. Mismatch is a normal result. */
export function align(input: AlignInput): AlignResult;
