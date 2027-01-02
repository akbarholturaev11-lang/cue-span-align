// Adapt already-timed Whisper/WhisperX-shaped word objects; no audio or model.
import { align } from "../src/index.mjs";

/**
 * Input: reference tokens and an array of {word,start,end} records, in seconds.
 * Take these from existing segments[].words (or an already flattened timed list).
 * Do not filter out records with missing timing: those need explicit review.
 */
export function alignWhisperWords(expected, words, locale = "und") {
  if (!Array.isArray(words)) throw new TypeError("Expected timed word records");
  const recognized = words.map((w, index) => {
    if (!w || typeof w.word !== "string" ||
        typeof w.start !== "number" || typeof w.end !== "number" ||
        !Number.isFinite(w.start) || !Number.isFinite(w.end) || w.start < 0 ||
        w.end <= w.start) throw new RangeError("Missing or invalid timing at recognized item " + index);
    return {text: w.word.trim(), startMs: Math.round(w.start * 1000), endMs: Math.round(w.end * 1000)};
  });
  return align({expected, recognized, locale});
}
