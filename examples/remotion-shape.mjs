import {align} from "../src/index.mjs";

// Output objects match the documented Caption shape; no Remotion dependency or renderer.
// Only exact observed spans are provided. Avoid claiming confidence or a point timestamp.
export function toCaptionShape(cues) {
  return cues.map(({text,startMs,endMs},i)=>({
    text:(i ? " " : "")+text,startMs,endMs,timestampMs:null,confidence:null
  }));
}
const result=align({
  locale:"tg-TJ", expected:["Ӯ","китоб","хонд"],
  recognized:[
    {text:"У",startMs:0,endMs:110},
    {text:"кит",startMs:180,endMs:270},
    {text:"об",startMs:280,endMs:370},
    {text:"хонд",startMs:430,endMs:650}
  ]
});
if(!result.ok) throw new Error("Synthetic alignment failed");
console.log(JSON.stringify(toCaptionShape(result.cues),null,2));
