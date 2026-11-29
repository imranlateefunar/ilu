# File structure
```
World_Diplomacy_360/
├── index.html                  ← double-click to start
├── START_WINDOWS.bat           optional Windows launcher
├── README.md                   setup, controls, troubleshooting
├── css/
│   └── style.css               colours, panels, layout
├── js/
│   ├── config.js               ← your name, university, options
│   ├── app.js                  navigation, camera flights, labels, quizzes, notes
│   ├── data/
│   │   ├── slides.js           ← all 13 slides: text, script, quizzes, camera
│   │   ├── scenes.js           3D models of the places
│   │   ├── countries.js        country names, positions, groups
│   │   ├── flags.js            national flags (embedded)
│   │   ├── land.js             offline coastlines
│   │   └── offline_maps.js     filled by the download tool
│   └── engine/
│       ├── math.js             3D maths
│       ├── gl.js               WebGL helpers
│       ├── globe.js            Earth, atmosphere, stars, flight paths
│       ├── mesh.js             3D modelling kit
│       └── stage.js            ground scenes and waving flags
├── assets/
│   └── photos/README.txt       add your own real photos here
├── tools/
│   └── download_offline_maps.py
└── docs/
    ├── SPEAKER_SCRIPT.md       what to say at every step
    ├── FACT_SOURCES.md
    ├── FILE_STRUCTURE.md
    └── make_script.js
```
