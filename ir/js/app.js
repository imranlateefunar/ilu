/* Presentation controller: beats, camera flights, labels, panels, quizzes, notes. */
(function () {
  const $ = s => document.querySelector(s), cfg = WD_CONFIG, slides = WD_SLIDES;
  const steps = []; slides.forEach((s, si) => s.beats.forEach((b, bi) => steps.push({ si, bi })));
  const canvas = $("#gl"), gl = GLX.init(canvas);
  if (!gl) { fail("This computer's browser has WebGL turned off. Open in an up-to-date Chrome or Edge and enable hardware acceleration."); return; }
  try { Globe3D.init(); Stage.init(); } catch (e) { fail(e.message); return; }
  function fail(m) { const e = $("#error"); e.textContent = m; e.style.display = "block"; $("#start").style.display = "none"; }

  let cur = -1, st = {}, started = false;
  const view = { lat: 8, lon: -40, dist: 8 };
  let flight = null, sceneName = null, wantScene = null, mix = 0, globeOnly = false, scene = null;
  const user = { az: 0, el: 0, zoom: 1, lat: 0, lon: 0, dist: 1, last: 0 };
  let labels = [], t0 = performance.now(), prevT = 0, timer = null, speaker = null;
  const now = () => (performance.now() - t0) / 1000;

  /* ---------- state = all beats of the current slide folded together ---------- */
  function fold(i) {
    const { si, bi } = steps[i], s = slides[si];
    const o = { si, bi, s, items: [], scene: null, light: [], flags: [], pins: [], routes: [], view: [20,40,3] };
    for (let k = 0; k <= bi; k++) {
      const b = s.beats[k];
      ["view","light","flags","pins","routes"].forEach(p => { if (b[p]) o[p] = b[p]; });
      if ("scene" in b) o.scene = b.scene;
      if (b.head) o.items.push({ h: b.head, k });
      [b.add, b.add2].forEach(a => { if (a) o.items.push({ t: a, k }); });
    }
    o.b = s.beats[bi]; return o;
  }
  const codesOf = x => typeof x === "string" ? WD_GROUPS[x] : x;

  function go(i) {
    i = Math.max(0, Math.min(steps.length-1, i)); if (i === cur) return;
    const prevRoutes = JSON.stringify(st.routes || []);
    cur = i; st = fold(i); const b = st.b, s = st.s;
    globeOnly = false; user.az = user.el = user.lat = user.lon = 0; user.zoom = user.dist = 1;

    fly(st.view);
    Globe3D.setHighlight(st.light.map(l => ({ codes: codesOf(l[0]), color: l[1] })));
    if (JSON.stringify(st.routes) !== prevRoutes) Globe3D.setArcs(st.routes, now() + .3);
    Globe3D.setPulses(b.alerts || s.beats[0].alerts ? WD_ALERTS.map(a => [a[0], a[1], s.beats[0].alerts]) : []);
    wantScene = st.scene;

    renderPanel(); renderLabels(); renderModal(); renderTimeline(); loadPhoto(b.photo || null);
    document.body.classList.toggle("retro", !!b.retro);
    $("#dest").textContent = s.kicker;
    $("#count").textContent = "Slide " + (st.si+1) + "/" + slides.length + " · step " + (st.bi+1) + "/" + s.beats.length;
    [...$("#dots").children].forEach((d, k) => d.classList.toggle("on", k === st.si));
    renderNotes();
    try { history.replaceState(null, "", "#" + (st.si+1) + "." + (st.bi+1)); } catch (e) {}
  }
  function fly(v) {
    const to = M.geo(v[0], v[1]), from = M.geo(view.lat, view.lon);
    const ang = Math.acos(Math.max(-1, Math.min(1, M.dot(from, to))));
    if (ang < .01 && Math.abs(view.dist - v[2]) < .02) { flight = null; return; }
    flight = { from, to, d0: view.dist, d1: v[2], t: 0, dur: cur === 0 ? 6 : cfg.flightSeconds * (.55 + Math.min(.55, ang*.5)), arch: Math.min(1.5, ang*.9) };
  }

  function renderPanel() {
    const s = st.s, b = st.b, hero = $("#hero"), p = $("#panel");
    document.body.classList.toggle("is-hero", !!s.hero);
    if (s.hero) {
      p.innerHTML = "";
      const who = st.si === 0 ? "<p class='who'>" + esc([cfg.presenter, cfg.department, cfg.institution].join("  ·  ")) + "</p>" : "<p class='who'>" + esc(cfg.presenter) + "</p>";
      hero.innerHTML = "<p class='kick'>" + s.kicker + "</p><h1 class='" + (s.title.length > 30 ? "long" : "") + "'>" + s.title + "</h1><p class='sub'>" + s.sub + "</p>" + who;
      return;
    }
    hero.innerHTML = "";
    /* show the current sub-section; earlier sections stay as the title only */
    let from = 0; st.items.forEach((it, i) => { if (it.h) from = i; });
    const bul = st.items.slice(from);
    let h = "<p class='kick'>" + String(st.si+1).padStart(2,"0") + " · " + s.kicker + "</p><h2>" + s.title + "</h2>";
    h += bul.map(it => it.h ? "<h3>" + it.h + "</h3>" : "<div class='li" + (it.k === st.bi ? " new" : "") + "'>" + it.t + "</div>").join("");
    if (b.table) h += "<table>" + b.table.map((r, i) => "<tr>" + r.map(c => i ? "<td>" + c + "</td>" : "<th>" + c + "</th>").join("") + "</tr>").join("") + "</table>";
    if (b.quote) h = "<p class='kick'>Final message</p><blockquote>" + b.quote + "</blockquote>";
    p.innerHTML = h; p.scrollTop = p.scrollHeight;
  }
  const esc = t => String(t).replace(/[&<>]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;" }[c]));

  function renderModal() {
    const m = $("#modal"), b = st.b; m.className = ""; m.innerHTML = "";
    if (b.ask) { m.className = "show ask"; m.innerHTML = "<div><p class='kick'>Ask the class</p><h4>" + b.ask + "</h4><button data-close>Hide question</button></div>"; }
    if (b.quiz) {
      const q = b.quiz; m.className = "show";
      m.innerHTML = "<div><p class='kick'>Class challenge</p><h4>" + q.q + "</h4>" + q.options.map((o, i) => "<button class='opt' data-i='" + i + "'><b>" + "ABCD"[i] + "</b>" + o + "</button>").join("") + "<p class='why'></p><button data-close>Hide quiz</button></div>";
    }
  }
  $("#modal").addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return; t.blur();
    if (t.hasAttribute("data-close")) { $("#modal").className = ""; return; }
    const q = st.b.quiz, ok = +t.dataset.i === q.answer;
    t.classList.add(ok ? "right" : "wrong");
    $("#modal .why").textContent = ok ? "Correct! " + q.why : "Not quite. Try again.";
  });

  function renderTimeline() {
    const el = $("#timeline"), i = st.b.time;
    el.innerHTML = i === undefined ? "" : WD_TIMELINE.map((x, k) => { const p = x.split(" "); return "<div class='" + (k < i ? "past" : k === i ? "now" : "") + "'><b>" + p[0] + "</b>" + p.slice(1).join(" ") + "</div>"; }).join("");
  }
  function loadPhoto(name) {
    const fig = $("#photo"); fig.className = ""; fig.dataset.want = name || ""; if (!name) return;
    (function next(i) {
      const ext = ["jpg","jpeg","png","webp"][i]; if (!ext) return;
      const im = new Image(); im.onload = () => { if (fig.dataset.want === name) { fig.querySelector("img").src = im.src; fig.className = "show"; } };
      im.onerror = () => next(i+1); im.src = "assets/photos/" + name + "." + ext;
    })(0);
  }
  $("#photo").onclick = () => $("#photo").classList.toggle("big");

  /* ---------- floating flags, pins and 3D labels ---------- */
  function renderLabels() {
    const box = $("#labels"); box.innerHTML = ""; labels = [];
    const put = (cls, html, o) => { const d = document.createElement("div"); d.className = "lab " + cls; d.innerHTML = html; box.appendChild(d); labels.push(Object.assign({ el: d }, o)); return d; };
    st.pins.forEach(p => put("pin", "<span>" + p[2] + "</span><i></i>", { geo: M.geo(p[0], p[1], 1.01), pr: 0 }));
    const codes = codesOf(st.flags) || [];
    codes.forEach((c, i) => { const k = WD_COUNTRIES[c], f = WD_FLAGS[c]; if (!k || !f) return;
      const d = put("flag" + (codes.length > 12 ? " small" : ""), "<img src='" + f.src + "' alt=''><span>" + k[0] + "</span><i></i>", { geo: M.geo(k[1], k[2], 1.01), pr: 1 + i });
      d.style.animationDelay = (i*.08) + "s"; d.onclick = () => d.classList.toggle("open"); });
    if (st.scene) { const sc = WD_SCENES[st.scene](); (sc.labels || []).forEach(l => put("scene", "<span>" + l.text + "</span><i></i>", { local: l.p, scene: st.scene, pr: 0 })); }
  }
  function placeLabels(gvp, svp, eye) {
    const w = innerWidth, h = innerHeight, taken = [];
    const panel = $("#panel").innerHTML ? $("#panel").getBoundingClientRect() : null;
    labels.slice().sort((a, b) => a.pr - b.pr).forEach(L => {
      let p = null, vis = false;
      if (L.local) { if (svp && L.scene === sceneName && mix > .85) { p = M.project(svp, L.local); vis = p.w > 0; } }
      else if (gvp && mix < .15) { p = M.project(gvp, L.geo); vis = p.w > 0 && M.dot(M.norm(L.geo), M.norm(M.sub(eye, L.geo))) > .12; }
      if (vis) {
        const x = (p.x+1)/2*w, y = (1-p.y)/2*h;
        L.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
        const bw = L.el.firstChild.offsetWidth || 40, bh = L.el.offsetHeight || 40, r = [x-bw/2, y-bh, x+bw/2, y];
        if (x < 0 || x > w || y < 40 || y > h-50 || (panel && x > panel.left && x < panel.right && y-bh/2 > panel.top && y-bh/2 < panel.bottom)) vis = false;
        else if (!L.el.classList.contains("open") && taken.some(q => r[0] < q[2]-4 && r[2] > q[0]+4 && r[1] < q[3]-4 && r[3] > q[1]+4)) vis = false;
        if (vis) taken.push(r);
      }
      L.el.style.visibility = vis ? "visible" : "hidden";
    });
  }

  /* ---------- speaker notes ---------- */
  function noteHTML() {
    const nx = steps[cur+1], el = timer ? Math.floor((Date.now()-timer)/1000) : 0;
    return "<b>" + (st.si+1) + ". " + st.s.nav + "</b> <em>" + Math.floor(el/60) + ":" + String(el%60).padStart(2,"0") + "</em><p>" + (st.b.say || "") + "</p>" +
      (st.b.ask ? "<p>❓ " + st.b.ask + "</p>" : "") + "<small>Next: " + (nx ? slides[nx.si].nav + " — " + (slides[nx.si].beats[nx.bi].say || "").slice(0, 90) + "…" : "end") + "</small>";
  }
  function renderNotes() {
    if (cur < 0) return;
    $("#notes").innerHTML = noteHTML();
    if (speaker && !speaker.closed) speaker.document.body.innerHTML = noteHTML();
  }
  setInterval(renderNotes, 1000);
  function openSpeaker() {
    speaker = window.open("", "wd360notes", "width=640,height=460");
    if (!speaker) return;
    speaker.document.write("<title>Speaker notes</title><style>body{font:24px/1.5 system-ui;background:#07101f;color:#eef;padding:20px}em{float:right;color:#e9c46a}small{color:#8fb}</style><body></body>");
    speaker.document.onkeydown = onKey; renderNotes();
  }

  /* ---------- controls ---------- */
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
  function begin(full) { if (started) return; started = true; timer = Date.now(); $("#start").classList.add("gone"); if (full) fullscreen(); t0 = performance.now(); prevT = 0;
    const m = location.hash.match(/^#(\d+)(?:\.(\d+))?/); let i = 0;
    if (m) i = Math.max(0, steps.findIndex(s => s.si === m[1]-1 && s.bi === (m[2]||1)-1));
    cur = -1; go(i); }
  $("#begin").onclick = e => { e.target.blur(); begin(true); };
  const bind = (id, fn) => $(id).onclick = e => { e.currentTarget.blur(); fn(); };
  bind("#next", () => go(cur+1)); bind("#prev", () => go(cur-1)); bind("#fs", fullscreen);
  bind("#notesbtn", () => $("#notes").classList.toggle("show"));
  bind("#viewbtn", () => { globeOnly = !globeOnly; wantScene = globeOnly ? null : st.scene; });
  slides.forEach((s, k) => { const d = document.createElement("button"); d.title = (k+1) + ". " + s.nav; d.onclick = () => { d.blur(); go(steps.findIndex(x => x.si === k)); }; $("#dots").appendChild(d); });
  function onKey(e) {
    const k = e.key;
    if (!started) { if (k === "Enter" || k === " " || k === "ArrowRight" || k === "PageDown") { e.preventDefault(); begin(false); } return; }
    if (["ArrowRight","ArrowDown","PageDown"," ","Enter"].includes(k)) { e.preventDefault(); go(cur+1); }
    else if (["ArrowLeft","ArrowUp","PageUp","Backspace"].includes(k)) { e.preventDefault(); go(cur-1); }
    else if (k === "Home") go(0); else if (k === "End") go(steps.length-1);
    else if (k === "f" || k === "F") fullscreen();
    else if (k === "n" || k === "N") $("#notes").classList.toggle("show");
    else if (k === "s" || k === "S") openSpeaker();
    else if (k === "g" || k === "G") $("#viewbtn").click();
    else if (k === "b" || k === "B" || k === ".") $("#black").classList.toggle("show");
    else if (k === "Escape") $("#modal").className = "";
  }
  document.addEventListener("keydown", onKey);
  let drag = null;
  canvas.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointerup", () => drag = null);
  canvas.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX-drag[0], dy = e.clientY-drag[1]; drag = [e.clientX, e.clientY]; user.last = now();
    if (mix > .5) { user.az -= dx*.006; user.el += dy*.004; } else { user.lon -= dx*.22*view.dist/3; user.lat += dy*.18*view.dist/3; } });
  canvas.addEventListener("wheel", e => { e.preventDefault(); const f = Math.exp(e.deltaY*.001);
    if (mix > .5) user.zoom = Math.max(.5, Math.min(1.8, user.zoom*f)); else user.dist = Math.max(.6, Math.min(1.8, user.dist*f)); }, { passive: false });

  /* ---------- render loop ---------- */
  function frame() {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(.1, t - prevT); prevT = t;
    const px = Math.min(window.devicePixelRatio || 1, 1.75), w = Math.round(innerWidth*px), h = Math.round(innerHeight*px);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (flight) {
      flight.t = Math.min(1, flight.t + dt/flight.dur);
      const e = M.ease(flight.t), g = M.toGeo(M.slerp(flight.from, flight.to, e));
      view.lat = g[0]; view.lon = g[1]; view.dist = flight.d0 + (flight.d1-flight.d0)*e + Math.sin(Math.PI*e)*flight.arch;
      if (flight.t >= 1) flight = null;
    } else if (!started) view.lon += dt*4;
    else if (st.b && st.b.spin) view.lon += dt*3.5;
    else if (st.b && st.b.retro) view.lon -= dt*1.5;

    /* cross-fade between globe and ground scene, only after the flight has landed */
    const target = wantScene && !(flight && flight.t < .8) ? wantScene : null;
    if (target !== sceneName) { mix = Math.max(0, mix - dt*2.2); if (mix === 0) { sceneName = target; scene = Stage.show(target); } }
    else if (sceneName) mix = Math.min(1, mix + dt*1.6);
    const sky = $("#sky");
    if (scene) sky.style.background = "linear-gradient(" + scene.sky[0] + " 0%," + scene.sky[1] + " 72%)";
    sky.style.opacity = scene ? mix : 0;
    document.body.classList.toggle("in-scene", !!scene && mix > .5);
    $("#modelnote").style.opacity = scene ? mix : 0;

    const hero = st.s && st.s.hero, aspect = w/h, wide = aspect > 1.15;
    const shift = !started || !wide ? 0 : hero ? 0 : .34;
    view.shift = view.shift === undefined ? 0 : view.shift + (shift - view.shift)*Math.min(1, dt*2.5);
    let gvp = null, svp = null, eye = null;
    if (scene && mix > .5) svp = Stage.draw(t, dt, 1, aspect, view.shift, user);
    else {
      const lat = Math.max(-80, Math.min(80, view.lat + user.lat)), d = Math.max(1.28, view.dist*user.dist) * (wide ? 1 : 1.35);
      eye = M.geo(lat, view.lon + user.lon, d);
      const lift = hero ? -.5 : wide ? 0 : .25;
      gvp = M.mul(M.perspective(40, aspect, .05, 100, view.shift, lift), M.lookAt(eye, [0,0,0], [0,1,0]));
      Globe3D.draw({ dist: d }, gvp, eye, t, 1, px * h/px/900, dt);
    }
    canvas.style.opacity = scene ? Math.abs(mix - .5)*2 : 1;
    placeLabels(gvp, svp, eye);
  }
  $("#s-course").textContent = cfg.course + " · " + cfg.department;
  $("#s-who").textContent = cfg.presenter + " · " + cfg.institution;
  window.WD = { go, begin, steps };
  requestAnimationFrame(frame);
})();
