#!/bin/sh
cd "$(dirname "$0")"
{ cat head.html; echo '<script>{'; cat detector.js judge.js data.js music.js app.js | grep -v "^if(typeof module" ; echo '}</script></body></html>'; } > index.html
wc -c index.html
