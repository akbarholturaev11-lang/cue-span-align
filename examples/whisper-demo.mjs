import { alignWhisperWords } from "./whisper-words.mjs";
// Synthetic shape only; not a model response or evidence of recognition accuracy.
const words = [
  {word:" 3", start:1.0, end:1.15},
  {word:".5", start:1.15, end:1.3},
  {word:"%", start:1.3, end:1.4}
];
const result = alignWhisperWords(["3.5%"], words);
if (!result.ok) throw new Error("Synthetic alignment failed");
console.log(JSON.stringify(result,null,2));
