# World Diplomacy 360°
A 13-slide interactive 3D presentation on international and regional organizations.

## Start in 3 steps
1. **Unzip** the folder (do not run it from inside the zip).
2. Open `js/config.js` in Notepad and type your name and university.
3. Double-click `index.html` (Chrome or Edge recommended), click **Begin mission**, press **F** for full screen.

No installation is needed.

## Controls
| Key | Action |
|---|---|
| → / Space / Page Down (clicker) | Next step |
| ← / Page Up | Back |
| F | Full screen |
| N | Speaker notes on screen (the class can see them) |
| S | Notes in a separate window (use "Extend display" and keep it on your laptop; allow pop-ups) |
| G | Switch between globe and 3D scene |
| B | Black screen |
| Mouse drag / wheel | Rotate / zoom |
| Dots at the bottom | Jump to a slide |

There are 57 steps. Rehearse once with a timer and delete steps in `js/data/slides.js` if you have a short time limit.

## Online and offline
| | Without internet | With internet |
|---|---|---|
| 3D scenes, flags, text, quizzes | Yes | Yes |
| Earth | Illustrated, simplified coastlines | Satellite image |
| Countries | Glowing highlights | Filled shapes and borders |

The online maps come from public servers (jsDelivr / unpkg: NASA "Blue Marble" image from the three-globe project, Natural Earth borders).
The bottom-right label on the globe shows what loaded.
To keep them offline, run once with internet: `python tools/download_offline_maps.py`

**Check borders before presenting.** Natural Earth draws its own view of disputed areas, including Jammu & Kashmir,
which differs from Pakistan's official map. If your university requires the official map, set `showBorders: false`
(country fills still follow that dataset) or `onlineMaps: false` in `js/config.js`
(if you already ran the download tool, also empty `js/data/offline_maps.js`).

## Editing
- Text, camera positions, questions: `js/data/slides.js`
- Colours and sizes: `css/style.css`
- Real photos: see `assets/photos/README.txt`
- After editing text, refresh the script: `node docs/make_script.js` (optional, needs Node.js)

## Honest notes
- The buildings and places are **stylised 3D models**, not satellite or street-level reproductions. Say so if asked.
- Flags on the African Union slide are a selection of the 55 members.
- Facts were written for late 2026. Pakistan's UN Security Council term ends 31 December 2026: if presenting in 2027, update slide 10.

## If something goes wrong
- Red error box or blank globe: update Chrome/Edge and turn on *Use graphics acceleration*.
- Slow animation: plug in the laptop charger and close other tabs.
- Test on the classroom computer or projector beforehand.
