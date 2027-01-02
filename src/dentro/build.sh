#!/bin/bash
# unisce tutto in un solo file HTML
cd "$(dirname "$0")"; node -e '
const fs=require("fs");const js=fs.readFileSync("scena.js","utf8").replace("__GLYPHS__",()=>fs.readFileSync("glyphs.json","utf8")).replace("__WORDS__",()=>fs.readFileSync("words.json","utf8"));
fs.writeFileSync("dentro.html","<!doctype html><meta charset=utf-8><style>body{margin:0;background:#0a0a0a}canvas{display:block}</style><canvas id=c width=1920 height=1080></canvas><script>\n"+js+"\n</script>")'
