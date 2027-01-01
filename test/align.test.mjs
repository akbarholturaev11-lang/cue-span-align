import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {align} from "../src/index.mjs";
const words=(list) => list.map((text,i)=>({text,startMs:i*100,endMs:i*100+80}));
const run=(expected,heard,locale)=>align({expected,recognized:words(heard),locale});
test("empty, exact and original spelling",()=>{
 assert.deepEqual(run([],[]),{ok:true,cues:[]});
 assert.deepEqual(run(["Hi"],["hi"]).cues,[{text:"Hi",startMs:0,endMs:80}]);
});
test("Tajik folds two vowel pairs only in selected mode",()=>{
 assert.equal(run(["Ӯ","чӣ"],["у","чи"],"tg-TJ").ok,true);
 assert.equal(run(["Ӯ"],["У"]).ok,false);
 assert.equal(run(["қанд"],["канд"],"tg-TJ").ok,false);
});
test("Russian and Uzbek comparisons are selectable",()=>{
 assert.equal(run(["Ёж"],["еж"],"ru-RU").ok,true);
 assert.equal(run(["oʻqish"],["o’qish"],"uz-UZ").ok,true);
 assert.equal(run(["китоб"],["kitob"],"uz-UZ").ok,false);
 assert.equal(run(["китоб"],["kitob"],"uz-translit").ok,true);
});
test("two or three heard pieces become their observed envelope",()=>{
 assert.deepEqual(run(["abc"],["a","b","c"]).cues,[{text:"abc",startMs:0,endMs:280,mergedParts:3}]);
});
test("one heard compound shares a span; does not subdivide",()=>{
 const c=run(["sun","rise"],["sunrise"]).cues;
 assert.deepEqual(c.map(x=>[x.startMs,x.endMs,x.sharedBy]),[[0,80,2],[0,80,2]]);
});
test("shifted word boundary on two words shares an envelope",()=>{
 const c=run(["ab","cd"],["a","bcd"]).cues;
 assert.equal(c.length,2); assert.ok(c.every(x=>x.sharedBy===2&&x.startMs===0&&x.endMs===180));
});
test("extra, missing, substituted or out-of-order words do not pass",()=>{
 assert.deepEqual(run(["a"],["a","b"]),{ok:false,failedAt:1});
 assert.deepEqual(run(["a","b"],["a"]),{ok:false,failedAt:1});
 assert.equal(run(["ab"],["ac"]).ok,false);
 assert.equal(run(["red","blue"],["blue","red"]).ok,false);
 assert.equal(run(["a","b","c","d"],["abcd"]).ok,false);
});
test("shape, limits and chronology are checked before matching",()=>{
 for (const x of [null,{}, {expected:[""],recognized:[]},{expected:["a b"],recognized:[]},{expected:[],recognized:[null]},
 {expected:["a"],recognized:[{text:"a",startMs:10,endMs:3}]},{expected:[],recognized:[{text:"x",startMs:0,endMs:1.5}]},
 {expected:["a".repeat(257)],recognized:[]},{expected:Array(20001).fill("a"),recognized:[]},
 {expected:["x"],recognized:[],locale:"invalid"},{expected:["—"],recognized:[],locale:"uz-translit"},
 {expected:[],recognized:[{text:"a",startMs:2,endMs:4},{text:"b",startMs:1,endMs:5}]}]) assert.throws(()=>align(x));
});
test("preserves overlapping observed spans and does not mutate caller objects",()=>{
 const input={expected:["a","b"],recognized:[{text:"a",startMs:0,endMs:5},{text:"b",startMs:2,endMs:8}]};
 const before=JSON.stringify(input);assert.deepEqual(align(input).cues,input.recognized);assert.equal(JSON.stringify(input),before);
});
const cli=fileURLToPath(new URL("../bin/align.mjs",import.meta.url));
const sample=fileURLToPath(new URL("../examples/tajik.json",import.meta.url));
const exec=(args,input)=>spawnSync(process.execPath,[cli,...args],{encoding:"utf8",input:input??""});
test("actual file CLI returns expected Tajik cues",()=>{
 const r=exec([sample]);assert.equal(r.status,0);assert.deepEqual(JSON.parse(r.stdout).cues[1],{text:"китоб",startMs:180,endMs:370,mergedParts:2});
});
test("stdin CLI distinguishes mismatch from bad input",()=>{
 const r=exec(["-"],JSON.stringify({expected:["a"],recognized:words(["b"])}));assert.equal(r.status,1);assert.equal(JSON.parse(r.stdout).failedAt,0);
 const bad=exec([],"not JSON");assert.equal(bad.status,2);assert.equal(bad.stdout,"");assert.match(bad.stderr,/Invalid JSON/);
});
test("CLI prints help and enforces byte limit",()=>{
 assert.match(exec(["--help"]).stdout,/Usage/);
 assert.equal(exec(["one","two"]).status,2);
 assert.equal(exec([], " ".repeat(4*1024*1024+1)).status,2);
});

test("the documented twelve synthetic multilingual cases match explicit gold outputs",()=>{
 const r=spawnSync(process.execPath,[fileURLToPath(new URL("../examples/evaluate.mjs",import.meta.url))],{encoding:"utf8"});
 assert.equal(r.status,0,r.stderr);
 const totals=JSON.parse(r.stdout.split("\n").find(x=>x.startsWith("TOTAL ")).slice(6));
 assert.deepEqual(totals,{cases:12,positive:9,negative:3,exactBaselineCorrect:6,candidateCorrect:12,exactBaselineAcceptedPositive:3,candidateAcceptedPositive:9,candidateRejectedNegative:3,observedEnvelopeChecks:19});
});
