import assert from "node:assert/strict";
import test from "node:test";
import {align} from "../src/index.mjs";
import {toCaptionShape} from "../examples/remotion-shape.mjs";

test("Remotion-shaped example groups shared spans without making up midpoint or confidence",()=>{
  const r=align({locale:"ru-RU",expected:["Это","то","же","самое"],recognized:[
    {text:"Это",startMs:0,endMs:150},{text:"тоже",startMs:170,endMs:380},{text:"самое",startMs:450,endMs:600}
  ]});
  assert.equal(r.ok,true);
  assert.deepEqual(toCaptionShape(r.cues),[
    {text:"Это",startMs:0,endMs:150,timestampMs:null,confidence:null},
    {text:" то же",startMs:170,endMs:380,timestampMs:null,confidence:null},
    {text:" самое",startMs:450,endMs:600,timestampMs:null,confidence:null}
  ]);
});
