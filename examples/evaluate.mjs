import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { align } from "../src/index.mjs";

// A fixed-size labeled regression set, not a population sample or ASR accuracy dataset.
const modes=["tg-TJ","ru-RU","uz-UZ"];
const tally={cases:0, positive:0, negative:0, exactBaselineCorrect:0, candidateCorrect:0, exactBaselineAcceptedPositive:0, candidateAcceptedPositive:0, candidateRejectedNegative:0, observedEnvelopeChecks:0};
for (const locale of modes) {
  const {cases}=JSON.parse(readFileSync(new URL(locale+".fixture.json",import.meta.url)));
  let report={cases:0, exactBaselineCorrect:0,candidateCorrect:0, candidateAcceptedPositive:0,candidateRejectedNegative:0};
  for (const {name,expected,recognized,gold} of cases) {
    const input={locale,expected,recognized};
    const output=align(input);
    // Compare plain positional exact spelling/word-count acceptance, without grouping.
    const exact=expected.length===recognized.length && expected.every((w,i)=>w===recognized[i].text);
    const correct=exact===gold.ok;
    tally.cases++; report.cases++;
    if (gold.ok) {
      tally.positive++;
      if (exact) tally.exactBaselineAcceptedPositive++;
      if (output.ok) { tally.candidateAcceptedPositive++;report.candidateAcceptedPositive++; }
    } else {
      tally.negative++;
      if (!output.ok) { tally.candidateRejectedNegative++;report.candidateRejectedNegative++; }
    }
    if (correct) { tally.exactBaselineCorrect++;report.exactBaselineCorrect++; }
    assert.deepEqual(output,gold,name);
    tally.candidateCorrect++; report.candidateCorrect++;
    if(output.ok) for (const cue of output.cues) {
      assert.ok(recognized.some(x=>x.startMs===cue.startMs) && recognized.some(x=>x.endMs===cue.endMs),name);
      tally.observedEnvelopeChecks++;
    }
  }
  console.log(locale,JSON.stringify(report));
}
console.log("TOTAL",JSON.stringify(tally));
