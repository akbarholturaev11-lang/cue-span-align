import test from "node:test";
import assert from "node:assert/strict";
import {alignWhisperWords} from "../examples/whisper-words.mjs";

test("Whisper-shaped split punctuation maps to exact input interval",()=>{
  assert.deepEqual(alignWhisperWords(["3.5%"],[
    {word:" 3",start:1,end:1.15},{word:".5",start:1.15,end:1.3},{word:"%",start:1.3,end:1.4}
  ]),{ok:true,cues:[{text:"3.5%",startMs:1000,endMs:1400,mergedParts:3}]});
});
test("Whisper-shaped input keeps Tajik and Uzbek source spelling",()=>{
  assert.deepEqual(alignWhisperWords(["Ӯ"],[{word:" У",start:0,end:0.11}],"tg-TJ"),
    {ok:true,cues:[{text:"Ӯ",startMs:0,endMs:110}]});
  assert.equal(alignWhisperWords(["oʻqish"],[{word:" o’qish",start:0,end:0.3}],"uz-UZ").ok,true);
});
test("Missing, negative, zero or reversed timing is rejected, not filled",()=>{
  for (const w of [
    {word:"abc",start:0},{word:"abc",start:null,end:0.3},{word:"abc",start:-0.0003,end:0.2},
    {word:"abc",start:0.2,end:0.2},{word:"abc",start:1,end:0.2},{word:"abc",start:0,end:0.0002},
    {word:"abc",start:0,end:Infinity}
  ]) assert.throws(()=>alignWhisperWords(["abc"],[w]),RangeError);
});
test("Mismatching text, invalid order or whitespace inside token fails explicitly",()=>{
  assert.deepEqual(alignWhisperWords(["red"],[{word:" blue",start:0,end:0.1}]),{ok:false,failedAt:0});
  assert.throws(()=>alignWhisperWords(["a","b"],[{word:"a",start:0.2,end:0.3},{word:"b",start:0.1,end:0.2}]),RangeError);
  assert.throws(()=>alignWhisperWords(["a","b"],[{word:"a b",start:0,end:0.2}]),TypeError);
});
