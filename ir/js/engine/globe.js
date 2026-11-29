/* The continuous 3D Earth: textures, atmosphere, stars, flight arcs, markers. */
window.Globe3D = (function () {
  const W = 4096, H = 2048;
  let gl, sphere, atmo, stars, glow, nStars, nIdx;
  let baseCv, overCv, baseTex, overTex, satellite = null, borders = null;
  let arcs = [], pulses = [], highlight = [], overFade = 0;

  function init() {
    gl = GLX.gl;
    sphere = GLX.program(
      "attribute vec3 p; attribute vec2 uv; uniform mat4 m; varying vec2 v; varying vec3 n; void main(){v=uv;n=p;gl_Position=m*vec4(p,1.);}",
      "varying vec2 v; varying vec3 n; uniform sampler2D base,over; uniform vec3 eye,sun; uniform float fade,time,alpha;" +
      "void main(){vec3 N=normalize(n);vec3 c=texture2D(base,v).rgb;float d=dot(N,sun);float lit=.55+.6*smoothstep(-.45,.9,d);c*=lit;" +
      "vec4 o=texture2D(over,v);float pl=.82+.18*sin(time*2.2);c=mix(c,o.rgb,o.a*fade*pl);" +
      "float rim=pow(1.-max(dot(N,normalize(eye-n)),0.),2.6);c+=vec3(.18,.55,1.)*rim*.85;gl_FragColor=vec4(c*alpha,alpha);}");
    atmo = GLX.program(
      "attribute vec3 p; uniform mat4 m; varying vec3 n; void main(){n=p;gl_Position=m*vec4(p*1.16,1.);}",
      "varying vec3 n; uniform vec3 eye; uniform float alpha; void main(){vec3 P=n*1.16;vec3 r=normalize(P-eye);" +
      "float b=length(eye-r*dot(eye,r));float a=smoothstep(1.16,1.0,b)*step(.995,b);a=a*a*.8*alpha;gl_FragColor=vec4(vec3(.25,.62,1.)*a,a);}");
    glow = GLX.program(
      "attribute vec3 p; attribute vec4 col; attribute float size; uniform mat4 m; uniform float px; varying vec4 c; void main(){c=col;gl_Position=m*vec4(p,1.);gl_PointSize=size*px;}",
      "varying vec4 c; void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);a=pow(a,1.6)*c.a;gl_FragColor=vec4(c.rgb*a,a);}");

    const pos = [], uv = [], idx = [], LA = 90, LO = 180;
    for (let i = 0; i <= LA; i++) for (let j = 0; j <= LO; j++) {
      pos.push(...M.geo(90 - 180*i/LA, -180 + 360*j/LO)); uv.push(j/LO, i/LA);
    }
    for (let i = 0; i < LA; i++) for (let j = 0; j < LO; j++) {
      const a = i*(LO+1)+j, b = a+LO+1; idx.push(a, b, a+1, a+1, b, b+1);
    }
    nIdx = idx.length;
    sphere.pos = GLX.buffer(new Float32Array(pos)); sphere.uvb = GLX.buffer(new Float32Array(uv));
    sphere.idx = GLX.buffer(new Uint16Array(idx), true);

    const s = []; let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2200; i++) {
      const p = M.geo(Math.asin(rnd()*2-1)/M.D, rnd()*360, 40), b = .35 + rnd()*.65;
      s.push(...p, .75+rnd()*.25, .85, 1, b, rnd() < .04 ? 5 : 1.4+rnd()*1.6);
    }
    nStars = s.length/8; stars = GLX.buffer(new Float32Array(s));
    glow.dyn = gl.createBuffer();

    baseCv = canvas(); overCv = canvas();
    paintBase(); paintOver();
    if (window.WD_CONFIG.onlineMaps) loadOnline();
    if (window.WD_OFFLINE_BORDERS) useBorders(window.WD_OFFLINE_BORDERS);
    if (window.WD_OFFLINE_SATELLITE) loadSatellite([window.WD_OFFLINE_SATELLITE]);
  }
  function canvas() { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; }
  const X = lon => (lon+180)/360*W, Y = lat => (90-lat)/180*H;
  function ring(g, flat) { g.moveTo(X(flat[0]), Y(flat[1])); for (let i = 2; i < flat.length; i += 2) g.lineTo(X(flat[i]), Y(flat[i+1])); g.closePath(); }
  function geomPath(g, geom) {
    const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
    polys.forEach(poly => poly.forEach(r => { r.forEach((c, i) => i ? g.lineTo(X(c[0]), Y(c[1])) : g.moveTo(X(c[0]), Y(c[1]))); g.closePath(); }));
  }

  function paintBase() {
    const g = baseCv.getContext("2d");
    if (satellite) g.drawImage(satellite, 0, 0, W, H);
    else {
      const sea = g.createLinearGradient(0, 0, 0, H);
      sea.addColorStop(0, "#0a2748"); sea.addColorStop(.5, "#0f4a7c"); sea.addColorStop(1, "#0a2748");
      g.fillStyle = sea; g.fillRect(0, 0, W, H);
      g.beginPath();
      if (borders) borders.forEach(f => geomPath(g, f.geometry)); else WD_LAND.forEach(r => ring(g, r));
      const land = g.createLinearGradient(0, 0, 0, H);
      [[0,"#dfe8ea"],[.1,"#8fa88a"],[.22,"#3f7a4c"],[.34,"#9a9158"],[.42,"#4f8a4a"],[.5,"#2f7a45"],[.6,"#7f8a4c"],[.72,"#477a4e"],[.86,"#e8f0f4"],[1,"#fff"]]
        .forEach(s => land.addColorStop(s[0], s[1]));
      g.save(); g.shadowColor = "#4fd8ff"; g.shadowBlur = 14; g.fillStyle = land; g.fill(); g.restore();
      /* terrain speckle, clipped to land */
      g.save(); g.clip(); let seed = 3; const rnd = () => (seed = (seed*48271) % 2147483647) / 2147483647;
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = rnd() < .5 ? "rgba(20,50,25,.10)" : "rgba(235,215,150,.09)";
        g.beginPath(); g.arc(rnd()*W, rnd()*H, 3+rnd()*22, 0, 7); g.fill();
      }
      /* major deserts */
      [[10,23,300,90],[48,22,140,80],[62,32,80,50],[103,42,160,55],[133,-25,200,100],[20,-23,70,60],[-112,32,80,60],[-69,-22,25,90]].forEach(d => {
        const gr = g.createRadialGradient(0,0,0,0,0,1); gr.addColorStop(0,"rgba(214,180,112,.85)"); gr.addColorStop(1,"rgba(214,180,112,0)");
        g.save(); g.translate(X(d[0]), Y(d[1])); g.scale(d[2], d[3]); g.fillStyle = gr; g.fillRect(-1,-1,2,2); g.restore();
      });
      g.restore();
      if (!borders) { g.fillStyle = "#0f4672"; g.beginPath(); WD_LAKES.forEach(r => ring(g, r)); g.fill(); }
    }
    g.strokeStyle = "rgba(150,220,255,.10)"; g.lineWidth = 1.5; g.beginPath();
    for (let lo = -180; lo <= 180; lo += 20) { g.moveTo(X(lo), 0); g.lineTo(X(lo), H); }
    for (let la = -60; la <= 60; la += 20) { g.moveTo(0, Y(la)); g.lineTo(W, Y(la)); }
    g.stroke();
    if (borders && WD_CONFIG.showBorders) {
      g.strokeStyle = "rgba(235,245,255,.55)"; g.lineWidth = 1.6; g.beginPath(); borders.forEach(f => geomPath(g, f.geometry)); g.stroke();
    }
    baseTex = GLX.texture(baseCv, baseTex);
  }
  function iso(f) { const p = f.properties || {}; return [p.ISO_A2_EH, p.ISO_A2, p.iso_a2].find(c => c && c !== "-99"); }

  function paintOver() {
    const g = overCv.getContext("2d"); g.clearRect(0, 0, W, H);
    highlight.forEach(h => {
      h.codes.forEach(code => {
        const c = WD_COUNTRIES[code]; if (!c) return;
        const feats = borders ? borders.filter(f => iso(f) === code) : [];
        if (feats.length) {
          g.beginPath(); feats.forEach(f => geomPath(g, f.geometry));
          g.fillStyle = h.color + "b0"; g.fill("evenodd");
          if (WD_CONFIG.showBorders) { g.strokeStyle = "#ffffff"; g.lineWidth = 2.5; g.stroke(); }
        }
        if (!feats.length || c[3] < 1.3) {
          const rx = c[3]*W/360/Math.max(.35, Math.cos(c[1]*M.D)), ry = c[3]*H/180;
          const gr = g.createRadialGradient(0,0,0,0,0,1);
          gr.addColorStop(0, h.color + "f0"); gr.addColorStop(.6, h.color + "90"); gr.addColorStop(1, h.color + "00");
          g.save(); g.translate(X(c[2]), Y(c[1])); g.scale(rx*1.15, ry*1.15); g.fillStyle = gr;
          g.beginPath(); g.arc(0,0,1,0,7); g.fill(); g.restore();
        }
      });
    });
    overTex = GLX.texture(overCv, overTex);
  }

  function useBorders(json) { if (json && json.features) { borders = json.features; paintBase(); paintOver(); status(); } }
  function loadSatellite(urls) {
    if (!urls.length) return;
    const im = new Image(); im.crossOrigin = "anonymous";
    im.onload = () => { satellite = im; try { paintBase(); status(); } catch (e) { satellite = null; paintBase(); } };
    im.onerror = () => loadSatellite(urls.slice(1));
    im.src = urls[0];
  }
  function loadOnline() {
    if (!window.WD_OFFLINE_SATELLITE) loadSatellite([
      "https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg",
      "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"]);
    if (window.WD_OFFLINE_BORDERS) return;
    const urls = [
      "https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@master/geojson/ne_50m_admin_0_countries.geojson",
      "https://cdn.jsdelivr.net/gh/vasturiano/globe.gl/example/datasets/ne_110m_admin_0_countries.geojson"];
    (function next(i) {
      if (i >= urls.length) return;
      fetch(urls[i]).then(r => { if (!r.ok) throw 0; return r.json(); }).then(useBorders).catch(() => next(i+1));
    })(0);
  }
  function status() {
    const el = document.getElementById("mapstatus");
    if (el) el.textContent = (satellite ? "Satellite Earth" : "Illustrated Earth") + (borders ? " + country borders" : "");
  }

  function setHighlight(h) { highlight = h || []; overFade = 0; paintOver(); }
  /* arcs: [[latA,lonA,latB,lonB,color]] */
  function setArcs(list, now) {
    arcs = (list || []).map((a, i) => {
      const A = M.geo(a[0], a[1]), B = M.geo(a[2], a[3]), ang = Math.acos(Math.max(-1, Math.min(1, M.dot(A, B))));
      const n = Math.max(40, Math.floor(ang*150)), pts = [];
      for (let k = 0; k <= n; k++) { const t = k/n; pts.push(M.scale(M.slerp(A, B, t), 1.004 + Math.sin(Math.PI*t)*Math.min(.28, ang*.17))); }
      return { pts, color: a[4] || [1, .8, .3], start: now + i*.12 };
    });
  }
  /* pulses: [[lat,lon,[r,g,b]]] */
  function setPulses(list) { pulses = list || []; }

  function draw(view, vp, eye, t, alpha, px, dt) {
    overFade = Math.min(1, overFade + dt*.9);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    /* stars */
    gl.disable(gl.DEPTH_TEST);
    GLX.use(glow); gl.uniformMatrix4fv(glow.u.m, false, vp); gl.uniform1f(glow.u.px, px);
    GLX.attr(glow, "p", stars, 3, 8, 0); GLX.attr(glow, "col", stars, 4, 8, 3); GLX.attr(glow, "size", stars, 1, 8, 7);
    gl.drawArrays(gl.POINTS, 0, nStars);
    /* atmosphere */
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
    GLX.use(atmo); gl.uniformMatrix4fv(atmo.u.m, false, vp); gl.uniform3fv(atmo.u.eye, eye); gl.uniform1f(atmo.u.alpha, alpha);
    GLX.attr(atmo, "p", sphere.pos, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphere.idx);
    gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    /* earth */
    gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
    GLX.use(sphere); gl.uniformMatrix4fv(sphere.u.m, false, vp); gl.uniform3fv(sphere.u.eye, eye);
    const e = M.norm(eye), right = M.norm(M.cross([0,1,0], e));
    gl.uniform3fv(sphere.u.sun, M.norm(M.add(e, M.add(M.scale(right, -.75), [0, .45, 0]))));
    gl.uniform1f(sphere.u.fade, overFade); gl.uniform1f(sphere.u.time, t); gl.uniform1f(sphere.u.alpha, alpha);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, baseTex); gl.uniform1i(sphere.u.base, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, overTex); gl.uniform1i(sphere.u.over, 1);
    gl.activeTexture(gl.TEXTURE0);
    GLX.attr(sphere, "p", sphere.pos, 3); GLX.attr(sphere, "uv", sphere.uvb, 2);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphere.idx); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    /* arcs, travellers and pulses */
    const d = [], zoom = Math.min(1.2, Math.max(.45, (view.dist-1)/1.6));
    const put = (p, c, a, s) => d.push(p[0], p[1], p[2], c[0], c[1], c[2], a*alpha, s*zoom);
    arcs.forEach(a => {
      const prog = Math.max(0, Math.min(1, (t - a.start)/2.2)), n = Math.floor(prog*(a.pts.length-1));
      for (let k = 0; k <= n && prog > 0; k++) put(a.pts[k], a.color, .75, 6);
      if (prog > 0) {
        const h = prog < 1 ? n : Math.floor((((t - a.start)*.28) % 1)*(a.pts.length-1));
        put(a.pts[h], [1,1,1], 1, 22); put(a.pts[h], a.color, .8, 40);
      }
    });
    pulses.forEach((p, i) => {
      const q = M.geo(p[0], p[1], 1.008), w = (t*.7 + i*.19) % 1;
      put(q, p[2], .9, 26); put(q, p[2], .75*(1-w), 24 + w*110);
    });
    if (d.length) {
      gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      GLX.use(glow); gl.uniformMatrix4fv(glow.u.m, false, vp); gl.uniform1f(glow.u.px, px);
      gl.bindBuffer(gl.ARRAY_BUFFER, glow.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
      GLX.attr(glow, "p", glow.dyn, 3, 8, 0); GLX.attr(glow, "col", glow.dyn, 4, 8, 3); GLX.attr(glow, "size", glow.dyn, 1, 8, 7);
      gl.drawArrays(gl.POINTS, 0, d.length/8); gl.depthMask(true);
    }
  }
  return { init, draw, setHighlight, setArcs, setPulses };
})();
