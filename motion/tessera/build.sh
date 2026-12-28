#!/bin/sh
# unisce tutto in un solo file HTML
{ printf '<!DOCTYPE html><html lang="it"><meta charset="utf-8"><title>Una sola tessera</title><style>html,body{margin:0;background:#00444B}canvas{display:block}</style><canvas id="c" width="1920" height="1080"></canvas><script>\n'; cat engine.js scene.js; printf '</script></html>'; } > index.html
