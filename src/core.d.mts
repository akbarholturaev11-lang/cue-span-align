import type { TimedWord } from "./index.mjs";

export type CoreAlignedWord<T extends TimedWord> =
  Omit<T, keyof TimedWord | "sharedBy" | "mergedParts"> & TimedWord & {
    sharedBy?: number;
    mergedParts?: number;
  };

export function foldLocaleToken(text: unknown, locale?: string): string;
export function uzbekSpellingFold(text: unknown): string;

/** Low-level matcher; caller is responsible for validating token text and timestamps. */
export function alignSpokenTokens<T extends TimedWord>(
  expected: readonly {text: string}[],
  recognized: readonly T[],
  match: (expected: string, recognized: string) => boolean,
  options?: {maxMergeParts?: number}
): {aligned: CoreAlignedWord<T>[]} | {failedAt: number};
