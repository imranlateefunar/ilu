/* Low-poly modelling kit. Vertex = position(3) normal(3) colour(3) material(1)
   materials: 0 solid, 1 glass facade, 2 water, 3 glowing, 4 paved ground */
window.Kit = (function () {
  const hex = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16)/255);
  function Mesh() { this.v = []; }
  Mesh.prototype.tri = function (a, b, c, col, mat, out) {
    let n = M.norm(M.cross(M.sub(b, a), M.sub(c, a)));
    if (out && M.dot(n, M.sub(M.scale(M.add(M.add(a, b), c), 1/3), out)) < 0) n = M.scale(n, -1);
    const k = hex(col);
    [a, b, c].forEach(p => this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], k[0], k[1], k[2], mat||0));
  };
  Mesh.prototype.quad = function (a, b, c, d, col, mat, out) { this.tri(a,b,c,col,mat,out); this.tri(a,c,d,col,mat,out); };
  /* box standing on y, centred on x,z */
  Mesh.prototype.box = function (x, y, z, w, h, d, col, mat, ry) {
    const c = Math.cos(ry||0), s = Math.sin(ry||0);
    const P = (i, j, k) => { const px = i*w/2, pz = k*d/2; return [x + px*c + pz*s, y + j*h, z - px*s + pz*c]; };
    const o = [x, y+h/2, z];
    [[[-1,0,1],[1,0,1],[1,1,1],[-1,1,1]], [[1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1]], [[1,0,1],[1,0,-1],[1,1,-1],[1,1,1]],
     [[-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1]], [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]], [[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]]]
      .forEach((f, i) => this.quad(...f.map(q => P(...q)), col, i > 3 && mat === 1 ? 0 : mat, o));
    return this;
  };
  /* cylinder / cone: radius r0 at bottom, r1 at top */
  Mesh.prototype.cyl = function (x, y, z, r0, r1, h, col, mat, seg) {
    seg = seg || 16; const o = [x, y+h/2, z];
    for (let i = 0; i < seg; i++) {
      const a = i/seg*Math.PI*2, b = (i+1)/seg*Math.PI*2;
      const p = (t, r, yy) => [x + Math.cos(t)*r, yy, z + Math.sin(t)*r];
      if (r1 > 0) { this.quad(p(a,r0,y), p(b,r0,y), p(b,r1,y+h), p(a,r1,y+h), col, mat, o); this.tri([x,y+h,z], p(a,r1,y+h), p(b,r1,y+h), col, mat === 1 ? 0 : mat, o); }
      else this.tri(p(a,r0,y), p(b,r0,y), [x,y+h,z], col, mat, o);
    }
    return this;
  };
  /* dome / ellipsoid half */
  Mesh.prototype.dome = function (x, y, z, rx, ry, rz, col, mat, seg) {
    seg = seg || 20; const rows = 8, o = [x, y, z];
    const p = (i, j) => { const a = i/seg*Math.PI*2, b = j/rows*Math.PI/2; return [x + Math.cos(a)*Math.cos(b)*rx, y + Math.sin(b)*ry, z + Math.sin(a)*Math.cos(b)*rz]; };
    for (let i = 0; i < seg; i++) for (let j = 0; j < rows; j++) {
      this.tri(p(i,j), p(i+1,j), p(i+1,j+1), col, mat, o);
      if (j < rows-1) this.tri(p(i,j), p(i+1,j+1), p(i,j+1), col, mat, o);
    }
    return this;
  };
  Mesh.prototype.disc = function (y, r, col, mat, x, z) {
    x = x||0; z = z||0;
    for (let i = 0; i < 48; i++) { const a = i/48*Math.PI*2, b = (i+1)/48*Math.PI*2;
      this.tri([x,y,z], [x+Math.cos(b)*r, y, z+Math.sin(b)*r], [x+Math.cos(a)*r, y, z+Math.sin(a)*r], col, mat, [x,y-1,z]); }
    return this;
  };
  /* ---------- reusable real-world objects ---------- */
  Mesh.prototype.tree = function (x, z, s) { s = s||1; this.cyl(x,0,z,.12*s,.1*s,.6*s,"#6b4a2b",0,6); this.cyl(x,.5*s,z,.7*s,0,1.1*s,"#2f6b3a",0,8); return this.cyl(x,1.1*s,z,.52*s,0,.9*s,"#3b8048",0,8); };
  Mesh.prototype.acacia = function (x, z) { this.cyl(x,0,z,.16,.1,1.6,"#6b4a2b",0,6); return this.dome(x,1.5,z,1.5,.55,1.5,"#5f7f2f",0,10); };
  Mesh.prototype.person = function (x, z, shirt, helmet, y) {
    y = y||0; this.box(x-.07,y,z,.1,.34,.12,"#252a36"); this.box(x+.07,y,z,.1,.34,.12,"#252a36");
    this.cyl(x,y+.34,z,.17,.13,.45,shirt,0,8); this.cyl(x,y+.8,z,.1,.1,.18,"#c99a73",0,8);
    return helmet ? this.dome(x,y+.94,z,.14,.13,.14,helmet,0,10) : this.dome(x,y+.96,z,.11,.09,.11,"#2a1d14",0,8);
  };
  Mesh.prototype.mountain = function (x, z, r, h, rock, snow) {
    this.cyl(x,-.2,z,r,0,h,rock||"#4f6070",0,9);
    if (snow !== false) this.cyl(x,-.2+h*.68,z,r*.335,0,h*.325,"#eef4fb",0,9);
    return this;
  };
  Mesh.prototype.skyline = function (cz, n, spread, seed) {
    let s = seed||11; const r = () => (s = (s*16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) this.box((r()-.5)*spread, 0, cz - r()*9, 1+r()*1.6, 2+r()*8, 1+r()*1.4, ["#5d7f9e","#8a99a8","#46647f","#9aa7b0"][i%4], 1);
    return this;
  };
  return { Mesh, hex };
})();
