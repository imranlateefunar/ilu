/* Small vector / matrix helpers (column-major, WebGL style). */
window.M = (function () {
  const D = Math.PI / 180;
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const scale = (a, s) => [a[0]*s, a[1]*s, a[2]*s];
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const norm = a => { const l = Math.hypot(a[0],a[1],a[2]) || 1; return [a[0]/l,a[1]/l,a[2]/l]; };
  function perspective(fov, asp, n, f, shiftX, shiftY) {
    const t = 1 / Math.tan(fov * D / 2);
    return new Float32Array([t/asp,0,0,0, 0,t,0,0, -(shiftX||0),-(shiftY||0),(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]);
  }
  function lookAt(e, c, u) {
    const z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x);
    return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x,e),-dot(y,e),-dot(z,e),1]);
  }
  function mul(a, b) {
    const r = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++)
      r[c*4+w] = a[w]*b[c*4] + a[4+w]*b[c*4+1] + a[8+w]*b[c*4+2] + a[12+w]*b[c*4+3];
    return r;
  }
  function model(x, y, z, ry) {
    const c = Math.cos(ry||0), s = Math.sin(ry||0);
    return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, x,y,z,1]);
  }
  function project(m, p) {
    const x = m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12], y = m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],
          w = m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];
    return { x: x/w, y: y/w, w };
  }
  const geo = (lat, lon, r) => { r = r || 1; return [r*Math.cos(lat*D)*Math.sin(lon*D), r*Math.sin(lat*D), r*Math.cos(lat*D)*Math.cos(lon*D)]; };
  const toGeo = v => { const n = norm(v); return [Math.asin(n[1])/D, Math.atan2(n[0], n[2])/D]; };
  function slerp(a, b, t) {
    const d = Math.max(-1, Math.min(1, dot(a, b))), o = Math.acos(d);
    if (o < 1e-4) return b.slice();
    if (o > Math.PI - 1e-3) return norm(add(scale(a, 1-t), add(scale(b, t), [0, 0.01, 0.01])));
    const s = Math.sin(o);
    return add(scale(a, Math.sin((1-t)*o)/s), scale(b, Math.sin(t*o)/s));
  }
  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
  return { D, sub, add, scale, dot, cross, norm, perspective, lookAt, mul, model, project, geo, toGeo, slerp, ease };
})();
