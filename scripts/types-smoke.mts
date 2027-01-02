import {align, type AlignInput, type AlignResult} from "cue-span-align";
import {alignSpokenTokens, foldLocaleToken, uzbekSpellingFold} from "cue-span-align/core";
const input: AlignInput = {
  locale: "tg-TJ",
  expected: ["Ӯ"] as const,
  recognized: [{text: "У", startMs: 0, endMs: 130}] as const
};
const result: AlignResult = align(input);
if (result.ok) {
  const cue = result.cues[0];
  const text: string = cue.text;
  const start: number = cue.startMs;
  const merged: number | undefined = cue.mergedParts;
  void [text, start, merged];
} else {
  const missed: number = result.failedAt;
  void missed;
}
const core = alignSpokenTokens([{text: "abc"}], [{text: "abc", startMs: 0, endMs: 100, sourceId: "x"}], (a,b)=>a === b);
if ("aligned" in core) {
  const marker: string = core.aligned[0].sourceId;
  void marker;
}
foldLocaleToken("Ё", "ru-RU");
uzbekSpellingFold("ў");
if (false) {
  // @ts-expect-error unsupported locale
  align({expected: [], recognized: [], locale: "cn"});
  // @ts-expect-error recognized timestamps must be supplied
  align({expected: ["x"], recognized: [{text: "x", startMs: 0}]});
}
