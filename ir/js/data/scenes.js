/* Stylised 3D models of the real places. Not to scale. Add or edit scenes here. */
window.WD_SCENES = (function () {
  const mk = () => new Kit.Mesh();
  const DAY = ["#2b6cb0", "#a9d3ee"], DUSK = ["#14244a", "#e8a875"], NIGHT = ["#030a1a", "#17335c"], ROOM = ["#0c1220", "#1b2538"];
  const ground = (m, col) => m.disc(0, 90, col || "#56764c", 4);
  const flagRow = (codes, x0, x1, z, h) => codes.map((c, i) => ({ code: c, x: x0 + (x1-x0)*i/Math.max(1, codes.length-1), z, h: h || 3 }));
  const flagArc = (codes, r, a0, a1, h) => codes.map((c, i) => { const a = a0 + (a1-a0)*i/Math.max(1, codes.length-1); return { code: c, x: Math.sin(a)*r, z: Math.cos(a)*r, h: h || 3 }; });
  const crowd = (m, n, x, z, w, d, seed) => { let s = seed||5; const r = () => (s = (s*16807) % 2147483647)/2147483647;
    for (let i = 0; i < n; i++) m.person(x+(r()-.5)*w, z+(r()-.5)*d, ["#1f3a5f","#7b2d3b","#e8e4da","#2e6b57","#444a58"][i%5]); };
  const car = col => { const m = mk(); m.box(0,.18,0,1.3,.35,.65,col); m.box(-.1,.53,0,.7,.3,.58,"#9fc7e0",1);
    [-.42,.42].forEach(x => [-.34,.34].forEach(z => m.box(x,0,z,.28,.28,.1,"#15171c"))); return m; };
  const drive = (col, z, speed, span, off) => ({ mesh: car(col), at: t => [((t*speed + (off||0)) % (span*2)) - span, .05, z, speed < 0 ? Math.PI : 0] });
  const boat = col => { const m = mk(); m.box(0,0,0,3.6,.6,1.1,"#8c2f2f"); m.box(1.3,.6,0,.7,.9,.9,"#eef1f4",1);
    ["#d9822b","#2b6cb0","#2f855a","#c53030"].forEach((c, i) => m.box(-1.3+i*.62,.6,0,.55,.45+(i%2)*.4,.95,c)); return m; };
  const sail = (z, speed, span, off) => ({ mesh: boat(), at: t => [((t*speed + off + span*10) % (span*2)) - span, .05, z, 0] });
  const L = (x, y, z, text) => ({ p: [x,y,z], text });

  return {
    unhq() {
      const m = mk(); m.disc(-.05, 90, "#1d5d86", 2); m.box(0,-.6,2,28,.62,17,"#7d8a78",4);
      m.box(-3,0,-1,6.2,11,1.5,"#4f9fb8",1); m.box(-6.2,0,-1,.35,11.2,1.65,"#e8e4da"); m.box(.2,0,-1,.35,11.2,1.65,"#e8e4da");
      m.box(4.6,0,1.2,6.4,1.5,3.6,"#e6e2d6"); m.box(4.6,1.5,1.2,5.6,.35,3,"#d2cdbf"); m.dome(4.6,1.85,1.2,1.25,.75,1.25,"#b9c0c4");
      m.box(-2.5,0,2.4,8,.8,1.6,"#cfd6da",1);
      m.skyline(-8, 38, 30, 21); for (let i = -9; i <= 9; i += 1.5) m.tree(i, 9.6, .75);
      crowd(m, 22, 0, 5.4, 14, 1.8);
      return { mesh: m, sky: DAY, cam: { target: [0,3.5,0], r: 21, el: .2, az: .15 },
        flags: flagRow(["AR","AU","BR","CA","CN","EG","FR","IN","JP","PK","RU","ZA","GB","US"], -8.6, 8.2, 7.4, 2.6),
        movers: [drive("#e8c547", 8.5, 2.2, 13, 0), drive("#f4f6f8", 8.9, -1.7, 13, 9), sail(13, .9, 20, 0)],
        labels: [L(-3,11.9,-1,"UN Secretariat Building"), L(4.6,3.3,1.2,"General Assembly Hall"), L(10,.6,13,"East River")] };
    },
    assembly() {
      const m = mk(); m.disc(0, 30, "#5a4630"); m.box(0,0,-9,22,9,.4,"#8a6a2f");
      for (let i = -10; i <= 10; i++) m.box(i*1.05,0,-8.7,.18,9,.2,"#caa24a");
      m.box(0,0,-7.2,7,.9,1.8,"#234a3a"); m.box(0,.9,-7.6,2.6,.8,.8,"#e9e2cf"); m.person(0,-8,"#1b2233",null,1.0);
      m.box(0,0,-5.6,1,1.2,.5,"#c9a227"); m.person(0,-6.1,"#7b2d3b",null,.4);
      [-6.4,6.4].forEach(x => m.box(x,3.4,-8.6,4.2,2.6,.2,"#3f8fd0",3));
      m.dome(0,5.6,-8.6,1.5,1.5,.15,"#e9c46a",3);
      for (let row = 0; row < 6; row++) { const r = 3.2 + row*1.35, n = 7 + row*3, y = row*.22;
        for (let i = 0; i < n; i++) { const a = -1.25 + 2.5*i/(n-1), x = Math.sin(a)*r, z = -6.8 + Math.cos(a)*r;
          m.box(x,0,z,.85,y+.38,.42,"#2f6b57",0,a); m.box(x,y+.38,z,.9,.05,.48,"#d8c9a3",0,a);
          m.person(x+Math.sin(a)*.5, z+Math.cos(a)*.5, ["#1f3a5f","#2b2f3a","#7b2d3b","#e8e4da"][(i+row)%4], null, y); } }
      return { mesh: m, sky: ROOM, cam: { target: [0,1.8,-3.5], r: 13.5, el: .36, swing: .3, inside: true },
        flags: [{ code: "PK", x: -3.8, z: -6.4, h: 3.2 }, { code: "US", x: 3.2, z: -6.4, h: 3.2 }],
        labels: [L(0,2.6,-7.6,"President of the General Assembly"), L(0,1.8,-5.6,"Speaker's podium"), L(5.5,1.8,0,"193 Member States, one vote each")] };
    },
    council(flags) {
      const m = mk(); m.disc(0, 30, "#243b63"); m.box(0,0,-8,20,7,.4,"#6c7f93"); m.box(0,1.6,-7.75,12,3.8,.1,"#b78d55");
      for (let i = 0; i < 15; i++) { const a = Math.PI*.2 + i/14*Math.PI*1.6 + Math.PI, x = Math.sin(a)*4.4, z = Math.cos(a)*4.4;
        m.box(x,0,z,1.35,.8,.7,"#8a5a32",0,a); m.box(x,.8,z,1.4,.08,.8,"#d9b98c",0,a);
        m.person(Math.sin(a)*5.15, Math.cos(a)*5.15, ["#1f3a5f","#2b2f3a","#7b2d3b","#35493f"][i%4], null, .15);
        m.box(Math.sin(a)*4.15,.88,Math.cos(a)*4.15,.5,.2,.08,"#f5f1e6",3,a); }
      m.box(0,0,0,2.6,.6,1.1,"#8a5a32"); m.person(-.7,.9,"#e8e4da"); m.person(.7,.9,"#444a58");
      return { mesh: m, sky: ROOM, cam: { target: [0,.8,0], r: 12.5, el: .55, swing: .8, inside: true },
        flags: flagArc(flags || ["CN","FR","RU","GB","US","PK"], 6.6, Math.PI*.7, Math.PI*1.3, 3.4),
        labels: [L(0,2.2,-4.6,"Horseshoe table: 15 seats"), L(0,1.2,0,"5 permanent + 10 elected members")] };
    },
    negotiation() { const s = this.council(["PK","CN","US","GB","FR","RU","IN","BR","ZA","SA"]); s.labels = [L(0,2.2,-4.6,"Negotiation table"), L(0,1.2,0,"Different interests, one conversation")]; return s; },
    wto() {
      const m = mk(); ground(m); m.box(0,-.02,11,70,.08,11,"#1e6a94",2);
      m.box(0,0,0,11,3,3.4,"#d9ceb4",1); m.box(0,3,0,11.4,.3,3.8,"#a89878"); m.box(0,3.3,0,9,.7,2.8,"#6e6256");
      m.box(0,0,1.9,3.4,3.4,.7,"#e6ddc6"); for (let i = -2; i <= 2; i++) m.cyl(i*.65,0,2.45,.14,.12,2.8,"#f1ead8",0,10); m.cyl(0,3.4,1.9,2.1,0,1,"#b9ab8c",0,3);
      for (let i = -8; i <= 8; i += 2) { m.tree(i, 4.4, .8); m.tree(i*1.1, -4, 1.1); }
      [[-22,-30,13,11],[-8,-36,15,15],[10,-33,13,12],[26,-28,12,9]].forEach(a => m.mountain(...a));
      ["#d9822b","#2b6cb0","#2f855a","#c53030","#805ad5","#d69e2e"].forEach((c, i) => { m.box(10.5+(i%2)*1.5,Math.floor(i/2)*.7,2.4,1.4,.68,.75,c); m.box(-11.5-(i%3)*1.5,Math.floor(i/3)*.7,2,1.4,.68,.75,c); });
      const jet = mk(); jet.cyl(0,0,0,.28,.03,7,"#eaf7ff",3,8); jet.dome(0,6.4,0,.5,.9,.5,"#f5fbff",3,10);
      crowd(m, 9, 0, 3.6, 6, 1);
      return { mesh: m, sky: DAY, cam: { target: [0,2.6,2], r: 22, el: .24, swing: .4 },
        movers: [sail(9, 1.2, 18, 0), sail(14, -.8, 20, 25), { mesh: jet, at: t => [9, Math.sin(t*3)*.12, 11, 0] }],
        flags: flagRow(["CH","PK","CN","US","BR","ZA"], -5, 5, 5.8),
        labels: [L(0,5,0,"WTO headquarters, Geneva"), L(9,7.8,11,"Jet d'Eau"), L(11,2.8,2.4,"Goods in trade")] };
    },
    imf() {
      const m = mk(); ground(m, "#6d756c"); m.box(-4.6,0,-1,3.4,6.5,4,"#9fb6c4",1); m.box(4.6,0,-1,3.4,6.5,4,"#9fb6c4",1);
      m.box(0,0,-2,6,5.8,2,"#c8d4da",1); m.box(0,6.5,-1,13,.3,4.4,"#ded8c8"); m.box(0,0,.6,2.4,1.4,1,"#32485c",1);
      m.skyline(-10, 26, 34, 44); for (let i = -9; i <= 9; i += 1.8) m.tree(i, 6, .75); crowd(m, 12, 0, 3.4, 8, 1.4);
      const movers = [];
      [[-8.4,"#35e0a1"],[8.4,"#ffd166"]].forEach(([x, col], s) => {
        m.box(x,1,2,3.8,3.2,.15,"#0b1f38",3);
        for (let i = 0; i < 6; i++) { const b = mk(); b.box(0,0,0,.38,2.4,.08,col,3);
          movers.push({ mesh: b, at: t => [x-1.45+i*.58, 1.2 - 2.1 + (Math.sin(t*1.4+i*1.1+s*2)*.5+.5)*1.9, 2.12, 0] }); }
        m.box(x,0,2.25,4,1.2,.3,"#26364a");
      });
      movers.push(drive("#f4f6f8", 7.6, 2.4, 14, 0), drive("#2b2f3a", 8.2, -2, 14, 7));
      return { mesh: m, sky: DAY, cam: { target: [0,2.8,0], r: 19, el: .2, swing: .35 }, movers, flags: flagRow(["US","PK","JP","CN","DE","GB"], -3.6, 3.6, 4.6),
        labels: [L(0,7.6,-1,"IMF headquarters, Washington D.C."), L(-8.4,4.8,2,"Exchange rates"), L(8.4,4.8,2,"Economic monitoring")] };
    },
    worldbank() {
      const m = mk(); ground(m, "#68894f"); m.box(0,-.01,2,70,.06,4.5,"#2377a0",2);
      for (let x = -5; x <= 5; x += 2.5) m.box(x,0,2,.45,1.3,3.6,"#b9b4a8");
      m.box(0,1.3,2,15,.25,1.8,"#5b5f66"); [-8.2,8.2].forEach((x, i) => m.box(x,.5,2,2,.9,1.8,"#8a8578"));
      for (let x = -7; x <= 7; x += .7) m.box(x,1.55,2.85,.06,.35,.06,"#e6e6e6");
      m.box(-6,0,-3.5,4,1.8,2.2,"#e8c07a",1); m.cyl(-6,1.8,-3.5,2.9,0,1.1,"#b5492f",0,4); crowd(m, 10, -6, -1.4, 3.5, .9, 3);
      m.box(5.5,0,-3.8,4.2,2.8,2.2,"#e9eef2",1); m.box(5.5,2.8,-3.8,.9,.9,.2,"#2f855a",3); m.box(5.5,3.175,-3.68,.55,.14,.05,"#ffffff",3); m.box(5.5,2.97,-3.68,.14,.55,.05,"#ffffff",3);
      m.box(0,0,-8,9,3,1,"#aeb4b8"); for (let x = -3; x <= 3; x += 2) m.box(x,0,-7.4,.7,2.4,.25,"#bfe8ff",2); m.box(0,2.5,-9.5,8.6,.1,2.4,"#1f6f9c",2);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -3+i*2, z = 6+j*1.2; m.cyl(x,0,z,.05,.05,.5,"#777777",0,5); m.quad([x-.8,.35,z+.4],[x+.8,.35,z+.4],[x+.8,.85,z-.35],[x-.8,.85,z-.35],"#1d3f73",1); }
      [[-16,-24,10,8],[2,-28,13,10],[18,-23,10,7]].forEach(a => m.mountain(a[0],a[1],a[2],a[3],"#5a6e52",false));
      for (let i = -12; i <= 12; i += 2.4) m.tree(i, -6.2 - (i%3)*.4, .8);
      const mv = (col, o, sp) => { const d = drive(col, 2, sp, 9, o); const f = d.at; d.at = t => { const q = f(t); q[1] = 1.55; return q; }; return d; };
      return { mesh: m, sky: DAY, cam: { target: [0,1.4,0], r: 20, el: .4, swing: .5 }, movers: [mv("#d9822b",0,1.8), mv("#2b6cb0",8,1.8)],
        labels: [L(-6,3.6,-3.5,"Schools"), L(5.5,4.6,-3.8,"Hospitals"), L(0,3,2,"Roads and bridges"), L(0,4,-8,"Water and energy"), L(0,1.4,7.6,"Solar power")] };
    },
    brussels() {
      const m = mk(); ground(m, "#70806a");
      [0, 2.09, 4.19].forEach(a => m.box(Math.sin(a+Math.PI/2*0)*2.6, 0, -3+Math.cos(a)*2.6, 1.9, 5, 5, "#8fb4c9", 1, a));
      m.cyl(0,0,-3,1.4,1.4,5.6,"#cfdbe2",1,12);
      m.skyline(-12, 24, 36, 9);
      m.box(0,0,5,60,.08,.14,"#444444"); m.box(0,0,5.8,60,.08,.14,"#444444"); for (let x = -24; x <= 24; x += .7) m.box(x,0,5.4,.2,.05,1.3,"#6b5238");
      [-7,0,7].forEach(x => { m.box(x,0,4.2,.2,2,.2,"#e9c46a"); });
      for (let i = -10; i <= 10; i += 2) m.tree(i, 2.6, .7); crowd(m, 14, 0, 1.4, 9, 1.4);
      const car2 = (head) => { const c = mk(); c.box(0,.15,0,3,.95,.9,"#1f4fa3"); c.box(0,.62,0,2.6,.32,.94,"#bfe3ff",1); c.box(0,1.1,0,3,.1,.8,"#e9c46a"); if (head) c.box(1.7,.15,0,.5,.65,.8,"#e9c46a"); return c; };
      const movers = [0,1,2,3].map(i => ({ mesh: car2(i === 0), at: t => [((t*3.2 + 40) % 40) - 20 - i*3.15, .08, 5.4, 0] }));
      return { mesh: m, sky: DAY, cam: { target: [0,2.4,0], r: 21, el: .25, swing: .4 }, movers,
        flags: flagArc(["EU","BE","FR","DE","IT","ES","NL","PL","EU"], 3.4, -1.2, 1.2, 3),
        labels: [L(0,7,-3,"European Commission, Brussels"), L(-7,2.4,4.2,"Belgium"), L(0,2.4,4.2,"→ border crossing →"), L(7,2.4,4.2,"Germany")] };
    },
    europarl() {
      const m = mk(); ground(m, "#5e7d56"); m.box(0,-.01,6,70,.06,4.5,"#236f8e",2);
      m.cyl(0,0,-3,3.2,3.2,5.2,"#7fa9bf",1,28); m.cyl(0,5.2,-3,3.35,3.35,.35,"#dfe6ea",0,28);
      for (let i = 0; i < 18; i++) { const a = Math.PI*(.15 + 1.2*i/17) + Math.PI; m.box(Math.cos(a)*3.1,5.5,-3+Math.sin(a)*3.1,.35,1.8*Math.min(1,.35+i/12),.35,"#b9c8d0"); }
      m.box(0,0,.9,10,2.6,1.8,"#a8c4d4",1); m.dome(0,2.6,.9,4.8,1,.9,"#d8dee2");
      for (let i = -10; i <= 10; i += 1.7) { m.tree(i, 2.8, .65); m.tree(i, -9, 1); } m.skyline(-12, 14, 34, 5); crowd(m, 12, 0, 3.4, 9, .8);
      return { mesh: m, sky: DUSK, cam: { target: [0,2.6,0], r: 19, el: .28, swing: .55 }, movers: [sail(6.4, .9, 17, 3)],
        flags: flagRow(["EU","AT","BE","DE","FR","IT","ES","PL","SE","EU"], -6, 6, 4, 2.6),
        labels: [L(0,8,-3,"European Parliament, Strasbourg"), L(0,4.1,.9,"Debating chamber"), L(8,.5,6,"River Ill")] };
    },
    kathmandu() {
      const m = mk(); ground(m, "#5f7a4a");
      [[-30,-28,13,12],[-17,-35,15,19],[-1,-38,14,16],[15,-34,16,20],[31,-27,13,13],[-38,-8,12,9],[38,-6,12,10]].forEach(a => m.mountain(...a));
      const x = -4.5; m.box(x,0,-1,6,.5,6,"#e9e4d8"); m.box(x,.5,-1,4.9,.5,4.9,"#f2eee4"); m.dome(x,1,-1,2.2,1.8,2.2,"#fbf9f2");
      m.box(x,2.7,-1,1.2,.9,1.2,"#e2b23c"); [[0,.63],[0,-.63]].forEach(o => { m.box(x-.25,3.1,-1+o[1],.24,.12,.04,"#17254a",3); m.box(x+.25,3.1,-1+o[1],.24,.12,.04,"#17254a",3); });
      for (let i = 0; i < 8; i++) m.cyl(x,3.6+i*.2,-1,.62-i*.062,.58-i*.062,.19,"#d9a520",0,4); m.cyl(x,5.2,-1,.3,0,.6,"#f1c232",3,8);
      const cols = ["#2b6cb0","#f4f4f4","#c53030","#2f855a","#d69e2e"];
      for (let s = 0; s < 6; s++) { const a = s/6*Math.PI*2; for (let i = 1; i < 14; i++) { const t = i/14; m.box(x+Math.cos(a)*t*6, 4.9*(1-t)+.5*t - Math.sin(t*Math.PI)*.6, -1+Math.sin(a)*t*6, .24,.2,.05, cols[i%5], 3, -a); } }
      m.box(5,0,-1.5,6,2.4,2.6,"#c98f6a",1); m.box(5,2.4,-1.5,6.8,.2,3.2,"#8a3b2a"); m.cyl(5,2.6,-1.5,4,0,1.3,"#a6452f",0,4);
      for (let i = 0; i < 16; i++) m.tree(-12 + i*1.6 + (i%3)*.3, -7 - (i%4), .9);
      crowd(m, 16, 0, 3.4, 12, 1.6, 8);
      return { mesh: m, sky: ["#2a64b0","#cfe4f2"], cam: { target: [0,2.8,-1], r: 20, el: .22, swing: .5 },
        flags: flagArc(["AF","BD","BT","IN","MV","NP","PK","LK"], 7, -1.05, 1.05, 2.8),
        labels: [L(-17,19,-35,"Himalayas"), L(5,4.8,-1.5,"SAARC Secretariat, Kathmandu"), L(-4.5,6.4,-1,"Stupa")] };
    },
    jakarta() {
      const m = mk(); ground(m, "#5c7a55");
      m.box(-2.5,0,-3,5,5.2,2.4,"#b8cdd6",1); m.box(-2.5,5.2,-3,5.5,.25,2.9,"#e8e4da"); m.box(2.6,0,-2.2,4,2.4,3,"#d8d0bb",1); m.cyl(2.6,2.4,-2.2,3,0,1.2,"#9c4a35",0,4);
      m.skyline(-12, 34, 36, 33);
      m.cyl(12,0,-4,.55,.28,8,"#e9e5da",0,10); m.cyl(12,8,-4,.9,1.1,.4,"#d9d3c4",0,10); m.cyl(12,8.4,-4,.45,0,1.3,"#f0b429",3,10);
      m.disc(.02, 3.8, "#cfc8b8", 4, 0, 3); m.disc(.04, 1.5, "#2a86b5", 2, 0, 3); crowd(m, 14, 0, 6.8, 10, 1.2, 15);
      for (let i = -11; i <= 11; i += 2.2) { m.cyl(i,0,-6,.14,.1,2.2,"#7a5a34",0,6); m.dome(i,2.1,-6,1,.45,1,"#2f7d3f",0,8); }
      const fl = ["BN","KH","ID","LA","MY","MM","PH","SG","TH","TL","VN"].map((c, i) => { const a = i/11*Math.PI*2; return { code: c, x: Math.sin(a)*3.4, z: 3+Math.cos(a)*3.4, h: 2.6, size: .6 }; });
      return { mesh: m, sky: DUSK, cam: { target: [0,2,0], r: 19, el: .42, swing: .6 }, flags: fl, movers: [drive("#2b6cb0", 9, 2.4, 14, 0)],
        labels: [L(-2.5,6.4,-3,"ASEAN Secretariat / Headquarters, Jakarta"), L(0,3.8,3,"11 member flags"), L(12,10.2,-4,"National Monument")] };
    },
    port() {
      const m = mk(); m.disc(0, 90, "#17618c", 2); m.box(0,0,-6,30,.7,9,"#8d9094",4);
      const cols = ["#d9822b","#2b6cb0","#2f855a","#c53030","#805ad5","#d69e2e"]; let s = 3; const r = () => (s = (s*16807) % 2147483647)/2147483647;
      for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const h = 1 + Math.floor(r()*4); for (let k = 0; k < h; k++) m.box(-11+i*2,.7+k*.6,-9+j*1.2,1.7,.56,.9,cols[Math.floor(r()*6)]); }
      [-9,-3,3,9].forEach(x => { [-1,1].forEach(o => { m.box(x+o,.7,-2.4,.25,5,.25,"#e0792b"); m.box(x+o,.7,-3.8,.25,5,.25,"#e0792b"); }); m.box(x,5.7,-3.1,2.6,.4,1.8,"#e0792b"); m.box(x,6,-.6,.4,.3,7,"#f2933e"); m.box(x,3.8,1.6,.05,2.2,.05,"#222222"); m.box(x,3.1,1.6,1.4,.7,.8,"#2b6cb0"); });
      m.skyline(-15, 30, 34, 71);
      return { mesh: m, sky: DAY, cam: { target: [0,2,0], r: 22, el: .34, swing: .6 }, movers: [sail(2.4, 1.1, 20, 0), sail(6, -1.5, 22, 12), sail(11, .8, 24, 30)],
        flags: [{ code: "SG", x: -13.5, z: -2.5, h: 4 }, { code: "MY", x: 13.5, z: -2.5, h: 4 }],
        labels: [L(3,7.2,-3,"Container cranes"), L(0,1.8,6,"Regional shipping routes"), L(-8,4,-7,"Exports and imports")] };
    },
    addis() {
      const m = mk(); ground(m, "#8a7a45");
      m.box(-3.5,0,-3,2.2,9.5,2,"#c9b58e",1); m.box(-3.5,9.5,-3,2.5,.4,2.3,"#e9c46a"); m.dome(2.5,0,-1.5,4.2,3.4,3,"#d9d3c3",0,28); m.cyl(2.5,0,-1.5,4.35,4.35,1,"#7f9bab",1,28);
      m.box(-1,0,-2,3.5,2.2,2,"#bda97f",1);
      [[-10,3],[-13,-3],[9,3],[12,-2],[-8,-8],[8,-8],[14,6],[-15,7]].forEach(a => m.acacia(...a));
      [[-24,-28,14,8],[0,-34,16,9],[24,-27,13,7]].forEach(a => m.mountain(a[0],a[1],a[2],a[3],"#6f6a45",false));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) m.cyl(8+i*.7,0,6+j*.6,.16,0,.5,"#9bbf45",0,5);
      crowd(m, 16, -1, 4, 10, 1.6, 22);
      return { mesh: m, sky: DUSK, cam: { target: [0,3,-1], r: 20, el: .22, swing: .5 }, movers: [drive("#f4f6f8", 8.8, 1.8, 14, 2)],
        flags: flagArc(["DZ","AO","CD","EG","ET","GH","KE","MA","NG","SN","SD","TZ","ZA"], 7.2, -1.2, 1.2, 2.7),
        labels: [L(-3.5,11,-3,"AU headquarters, Addis Ababa"), L(2.5,4.4,-1.5,"Conference centre"), L(10,1.4,7,"Agriculture")] };
    },
    islamabad() {
      const m = mk(); ground(m, "#4f7a45");
      [[-27,-24,15,9],[-8,-30,18,12],[13,-28,17,10],[31,-22,14,8]].forEach(a => m.mountain(a[0],a[1],a[2],a[3],"#2f5a3c",false));
      const x = -4, z = -2; m.box(x,0,z,9.5,.35,8,"#ded8c8",4);
      /* Faisal Mosque: tent-shaped roof and four slender minarets */
      const base = [[-2.6,-2.1],[2.6,-2.1],[2.6,2.1],[-2.6,2.1]].map(p => [x+p[0], .35, z+p[1]]), mid = [[-1.6,-1.3],[1.6,-1.3],[1.6,1.3],[-1.6,1.3]].map(p => [x+p[0], 2.7, z+p[1]]), apex = [x, 3.9, z];
      for (let i = 0; i < 4; i++) { const j = (i+1)%4; const e = M.scale(M.add(base[i], base[j]), .5); const em = [e[0]*.95+x*.05, 1.1, e[2]*.95+z*.05];
        m.tri(base[i], em, mid[i], i%2 ? "#f6f3ea" : "#e4dfd0", 0, [x,1,z]); m.tri(em, mid[j], mid[i], i%2 ? "#fffdf6" : "#efebdf", 0, [x,1,z]); m.tri(em, base[j], mid[j], i%2 ? "#ece7da" : "#dcd6c6", 0, [x,1,z]);
        m.tri(mid[i], mid[j], apex, i%2 ? "#f3efe4" : "#fffdf6", 0, [x,1,z]); }
      m.cyl(x,3.9,z,.07,.05,.7,"#d9a520",3,6);
      [[-3.9,-3.2],[3.9,-3.2],[3.9,3.2],[-3.9,3.2]].forEach(p => { m.box(x+p[0],.35,z+p[1],.42,4.6,.42,"#f7f4ec"); m.box(x+p[0],3.5,z+p[1],.62,.18,.62,"#d8d2c2"); m.cyl(x+p[0],4.95,z+p[1],.3,0,1.9,"#fffdf6",0,4); m.cyl(x+p[0],6.8,z+p[1],.04,.02,.45,"#d9a520",3,5); });
      /* Parliament House */
      m.box(7.5,0,-3,6,.5,3.6,"#d8d2c2"); m.box(7.5,.5,-3,5.4,2.6,2.8,"#f1eee5",1); m.box(7.5,3.1,-3,2.6,1.4,2.2,"#e9e5da",1); m.box(7.5,4.5,-3,3,.2,2.5,"#d8d2c2");
      for (let i = -4; i <= 4; i++) m.box(7.5+i*.6,.5,-1.5,.14,2.6,.2,"#ffffff");
      for (let i = -13; i <= 14; i += 1.7) { m.tree(i, 4.4, .7); m.tree(i+.5, -8, 1); } crowd(m, 18, 1, 3.2, 12, 1.2, 31);
      return { mesh: m, sky: DAY, cam: { target: [1,2.4,-1], r: 22, el: .3, swing: .5 }, movers: [drive("#2f855a", 7.4, 2, 15, 0), drive("#f4f6f8", 8, -1.6, 15, 11)],
        flags: flagRow(["PK","PK","PK","PK","PK"], -6, 7, 5.8, 3.2),
        labels: [L(-4,7.8,-2,"Faisal Mosque"), L(7.5,5.6,-3,"Parliament House"), L(-8,12,-30,"Margalla Hills")] };
    },
    peacekeepers() {
      const m = mk(); ground(m, "#a5895a"); const BLUE = "#5b92e5";
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) m.person(-3.2+i*.8, 1+r*.9, "#6a7a48", BLUE);
      [[-7,-3],[-2.5,-4.5],[2.5,-4.5],[7,-3]].forEach(p => { m.cyl(p[0],0,p[1],1.9,0,1.9,"#eceade",0,4); m.box(p[0],0,p[1]+1.05,.6,.8,.1,"#4a4a42"); });
      [-6.5,6.5].forEach(x => { m.box(x,.35,2.5,2.4,.8,1.2,"#f5f7f8"); m.box(x-.3,1.15,2.5,1.4,.65,1.15,"#f5f7f8",1); [-.8,.8].forEach(a => [-.62,.62].forEach(b => m.box(x+a,0,2.5+b,.55,.55,.18,"#1b1b1b"))); m.box(x+.35,.6,3.12,.8,.28,.03,"#17254a",3); });
      m.person(0,4.6,"#6a7a48",BLUE); m.person(.9,4.9,"#c26d3a"); m.person(1.5,4.7,"#e8e4da");
      [[-20,-26,12,6],[6,-30,15,8],[26,-22,11,5]].forEach(a => m.mountain(a[0],a[1],a[2],a[3],"#8c6f4d",false)); [[-11,4],[11,-1],[13,6],[-13,-6]].forEach(a => m.acacia(...a));
      return { mesh: m, sky: DUSK, cam: { target: [0,1,1], r: 15, el: .28, swing: .6 },
        flags: [{ code: "PK", x: -1.8, z: -.8, h: 3.6, size: 1 }, { code: "PK", x: 1.8, z: -.8, h: 3.6, size: 1 }],
        labels: [L(0,2,1.8,"“Blue Helmets” peacekeepers"), L(6.5,2.4,2.5,"UN vehicles"), L(.9,1.8,4.9,"Working with local people")] };
    },
    future() {
      const m = mk(); ground(m, "#1e4a44");
      let s = 9; const r = () => (s = (s*16807) % 2147483647)/2147483647;
      for (let i = 0; i < 26; i++) { const x = (r()-.5)*22, z = -3 - r()*9, h = 2 + r()*6; if (i%2) m.cyl(x,0,z,.9,.6,h,"#4fb3bf",1,14); else m.box(x,0,z,1.4,h,1.4,"#5f8fc9",1); m.box(x,h,z,.5,.1,.5,"#7dffd0",3); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = -11+i*1.8, z = 2+j*1.2; m.quad([x-.75,.3,z+.4],[x+.75,.3,z+.4],[x+.75,.8,z-.35],[x-.75,.8,z-.35],"#1d3f73",1); }
      m.box(0,1.1,.4,40,.15,.8,"#cfd8dc"); for (let x = -18; x <= 18; x += 3) m.box(x,0,.4,.25,1.1,.4,"#aab4b9");
      for (let i = -3; i <= 12; i += 1.5) m.tree(i, 6.5 - (i%2)*.6, .8); crowd(m, 14, 1, 4, 10, 2, 40);
      const movers = [];
      [[5,3],[8.5,1.8],[12,4]].forEach((p, k) => { m.cyl(p[0],0,p[1],.18,.08,5,"#f2f5f7",0,8);
        /* three rotating blades, approximated by orbiting segments */
        for (let b = 0; b < 3; b++) for (let q = 1; q <= 8; q++) { const bl = mk(); bl.box(0,-.12,0,.24-q*.018,.24,.08,"#ffffff",3);
          movers.push({ mesh: bl, at: t => { const a = t*1.6 + b*2.094 + k; return [p[0]+Math.cos(a)*q*.24, 5+Math.sin(a)*q*.24, p[1]+.2, 0]; } }); } });
      const tr = mk(); tr.box(0,0,0,4.5,.6,.7,"#e8f6ff"); tr.box(0,.25,0,4,.22,.74,"#35e0ff",3);
      movers.push({ mesh: tr, at: t => [((t*4.5) % 40) - 20, 1.27, .4, 0] });
      return { mesh: m, sky: NIGHT, cam: { target: [0,2.2,0], r: 22, el: .3, swing: .65 }, movers,
        flags: flagRow(["PK","CN","BR","ZA","FR","ID","US"], -5, 3, 8, 2.4),
        labels: [L(8.5,7.4,1.8,"Clean energy"), L(-7,1.6,3,"Solar power"), L(0,8,-8,"Smart cities"), L(-6,2,.4,"Connected transport")] };
    }
  };
})();
