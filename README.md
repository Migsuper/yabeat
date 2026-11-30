# Kawaii Rhythm Beat · BEAT IT!

A playable, pastel rhythm arcade built with HTML, CSS, and vanilla JavaScript. The music is synthesized in the browser and the artwork uses inline SVG and a local mascot image. No dependencies, downloads, accounts, or backend are needed.

## Play

Open `index.html` in a modern browser. **Play Now** starts Strawberry Pop; **Song Selection** opens all five tracks, from Easy lo-fi to Expert chiptune. **How to Play** includes a four-note practice round.

- **On a phone or tablet:** tap the matching colored pad as the note reaches the line. Use two fingers for notes that arrive together. Portrait and landscape both work, and the whole lane is also tappable.
- **On a keyboard:** **D / F / J / K** hit the lanes from left to right.
- Hit as the note crosses its outlined target. Perfect, Great, and Good hits award 100, 75, and 50 base points.
- Streaks of 10, 25, and 50 hits unlock ×2, ×3, and ×4. Misses and empty taps break the streak.
- **Esc** or **P** pauses and resumes. The pause menu also offers Restart and Exit. Switching away from the tab pauses a song automatically.
- Settings offer Assist, Standard, and Challenge timing windows, plus separate volume and visual effect controls. The mascot hops on lane key presses and taps, whether or not you hit a note. Turn off Background animations to keep it still.

High scores, stars, and settings are stored in your browser. If your browser blocks storage when opening local files, use a localhost preview (e.g. `python -m http.server 8000 --bind 127.0.0.1` if Python is installed) or any static web host. Scores stay with the browser and address where they were earned.

To play on a separate device, serve these files from a static website or a local preview reachable from your phone. The `file:///` address on your PC is not accessible from your phone.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell and navigation |
| `styles.css` | Responsive arcade UI, notes, and animations |
| `art.js` | Original cover art, illustrations, and icons |
| `mascot.png` | The supplied bunny-eared mascot with its white backdrop removed |
| `tracks.js` | Five original tracks, shared beat grids, phrases, and lane charts |
| `rhythm.js` | Scoring, records, synthesis, and audio transport |
| `game.js` | Screens, input, rendering, tutorial, settings, and LocalStorage |
| `rhythm.test.js` | Dependency-free regression tests for scoring and timing |

Run `node --test rhythm.test.js` to verify chart onset alignment, scoring, combo thresholds, record updates, and pause/resume offsets.
