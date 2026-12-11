# Pip's Piano

A piano practice web app for a young beginner. It listens through the tablet microphone while you play along to sheet music or falling notes, and marks right and wrong notes and timing. It includes graded lessons ("worlds"), a note-reading game, a rhythm game, XP, daily missions, badges and a practice tracker.

- `index.html` is the whole app (built from `src/` with `src/build.sh`).
- Note detection: `src/detector.js` (spectral peaks, harmonic checks, onset detection) and `src/judge.js` (decides when the expected notes were played). Tests in `tests/` mix real sampled piano notes into simulated rooms.
- Songs are traditional or public-domain tunes in simple arrangements, plus original pieces.
- Nothing is recorded or uploaded. Progress is kept in the browser, with an optional backup to a private repo using a fine-grained token.
