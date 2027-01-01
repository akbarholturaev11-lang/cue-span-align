// SPDX-License-Identifier: MIT
import { alignSpokenTokens, foldLocaleToken, uzbekSpellingFold } from "./core.mjs";

const modes = new Set(["und", "tg-TJ", "ru-RU", "uz-UZ", "uz-translit"]);
export function align(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("Expected an object");
  const { expected, recognized, locale = "und" } = input;
  if (!modes.has(locale)) throw new RangeError("Unsupported locale");
  for (const list of [expected, recognized]) {
    if (!Array.isArray(list) || list.length > 20000) throw new RangeError("Expected at most 20,000 tokens per list");
  }
  const normalized = (s) => locale === "uz-translit" ? uzbekSpellingFold(s.normalize("NFC")) : foldLocaleToken(s.normalize("NFC"), locale);
  const checkText = (s) => {
    if (typeof s !== "string" || s.length > 256 || !s.trim() || /\s/u.test(s) || !normalized(s).length) {
      throw new TypeError("Each token needs non-empty, whitespace-free text of at most 256 UTF-16 code units");
    }
    return s;
  };
  const script = Array.from(expected, (text) => ({text: checkText(text)}));
  let prevStart = -1, prevEnd = -1;
  const heard = Array.from(recognized, (item) => {
    if (!item || typeof item !== "object") throw new TypeError("Expected a recognized word object");
    const {text, startMs, endMs} = item;
    checkText(text);
    if (!Number.isSafeInteger(startMs) || !Number.isSafeInteger(endMs) || startMs < 0 ||
        endMs <= startMs || startMs < prevStart || endMs < prevEnd) throw new RangeError("Invalid or non-monotone millisecond span");
    prevStart = startMs; prevEnd = endMs;
    return {text, startMs, endMs};
  });
  const result = alignSpokenTokens(script, heard, (a, b) => normalized(a) === normalized(b));
  if ("failedAt" in result) return {ok:false, failedAt:result.failedAt};
  return {ok:true, cues: result.aligned.map(({startMs,endMs,sharedBy,mergedParts},i) => ({
    text:script[i].text, startMs, endMs, ...(sharedBy ? {sharedBy} : {}), ...(mergedParts ? {mergedParts} : {})
  }))};
}
