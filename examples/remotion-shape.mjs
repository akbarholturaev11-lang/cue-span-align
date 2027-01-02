import {align} from "../src/index.mjs";
import {pathToFileURL} from "node:url";

// Match Remotion's documented Caption data shape. No renderer dependency.
// Shared spans are grouped, so the renderer is not asked to highlight words at invented times.
export function toCaptionShape(cues) {
  const groups = [];
  for (const cue of cues) {
    const prev = groups.at(-1);
    if (cue.sharedBy && prev?.sharedBy === cue.sharedBy &&
        prev.startMs === cue.startMs && prev.endMs === cue.endMs &&
        prev.count < cue.sharedBy) {
      prev.words.push(cue.text);
      prev.count++;
    } else {
      groups.push({words:[cue.text], startMs:cue.startMs, endMs:cue.endMs, sharedBy:cue.sharedBy, count:1});
    }
  }
  return groups.map(({words,startMs,endMs},i)=>({
    text:(i ? " " : "")+words.join(" "),startMs,endMs,timestampMs:null,confidence:null
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result=align({
    locale:"ru-RU", expected:["Это","то","же","самое"],
    recognized:[
      {text:"Это",startMs:0,endMs:150},
      {text:"тоже",startMs:170,endMs:380},
      {text:"самое",startMs:450,endMs:600}
    ]
  });
  if(!result.ok) throw new Error("Synthetic alignment failed");
  console.log(JSON.stringify(toCaptionShape(result.cues),null,2));
}
