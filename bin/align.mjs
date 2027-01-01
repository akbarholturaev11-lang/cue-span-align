#!/usr/bin/env node
// SPDX-License-Identifier: MIT
import {createReadStream} from "node:fs";
import {align} from "../src/index.mjs";
const args=process.argv.slice(2);
if (args.length === 1 && ["-h","--help"].includes(args[0])) {
  console.log("Usage: cue-span-align [file.json|-]  (default: stdin). Exit: 0 aligned, 1 mismatch, 2 invalid.");
} else {
  try {
    if (args.length > 1) throw new Error("Usage: cue-span-align [file.json|-]");
    const stream=args.length && args[0]!=="-" ? createReadStream(args[0]) : process.stdin;
    let size=0; const chunks=[];
    for await (const chunk of stream) {
      size+=chunk.length;
      if (size>4*1024*1024) throw new Error("Input exceeds 4 MiB");
      chunks.push(chunk);
    }
    const result=align(JSON.parse(Buffer.concat(chunks).toString("utf8")));
    console.log(JSON.stringify(result,null,2));
    process.exitCode=result.ok?0:1;
  } catch (e) {
    console.error(e instanceof SyntaxError ? "Invalid JSON input" : e.message);
    process.exitCode=2;
  }
}
