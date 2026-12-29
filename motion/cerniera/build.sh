#!/bin/sh
# unisce tutto in un solo file HTML
{ printf '<!DOCTYPE html><html lang="it"><meta charset="utf-8"><title>Una sola cerniera</title><style>html,body{margin:0;background:#D9984F}canvas{display:block}</style><canvas id="c" width="1920" height="1080"></canvas><script>'; cat glyphs.js; printf '</script><script>\n'; cat engine.js scene.js; printf '</script></html>'; } > index.html
