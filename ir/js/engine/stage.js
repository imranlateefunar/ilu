/* Renders a ground-level 3D scene with an orbiting cinematic camera. */
window.Stage = (function () {
  let gl, solid, flagP, flagBuf, flagN, cache = {}, flagTex = {}, current = null, enter = 0;
  function init() {
    gl = GLX.gl;
    solid = GLX.program(
      "attribute vec3 p,n,c; attribute float k; uniform mat4 vp,mm; uniform float time; varying vec3 vn,vc,wp; varying float vk;" +
      "void main(){vec4 w=mm*vec4(p,1.);if(k>1.5&&k<2.5)w.y+=sin(w.x*1.7+time*1.8)*.03+sin(w.z*2.3+time*1.3)*.03;wp=w.xyz;vn=mat3(mm)*n;vc=c;vk=k;gl_Position=vp*w;}",
      "varying vec3 vn,vc,wp; varying float vk; uniform vec3 eye,fog; uniform float time,alpha;" +
      "void main(){vec3 N=normalize(vn);vec3 L=normalize(vec3(.5,.8,.6));vec3 c=vc;float d=max(dot(N,L),0.);" +
      "vec3 col=c*(.45+.65*d)+c*vec3(.05,.09,.18)*(1.-N.y);vec3 V=normalize(eye-wp);" +
      "if(vk>.5&&vk<1.5&&abs(N.y)<.5){float h=abs(N.x)>abs(N.z)?wp.z:wp.x;vec2 g=vec2(h*3.2,wp.y*3.);vec2 f=fract(g);" +
      "float win=step(.12,f.x)*step(.18,f.y);float r=fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5);" +
      "float sky=pow(1.-abs(dot(N,V)),2.);vec3 glass=col*(.8+.35*r)+vec3(.25,.4,.55)*sky;if(r>.88)glass=mix(glass,vec3(1.,.85,.5),.6);col=mix(col*1.25+.08,glass,win);}" +
      "else if(vk>1.5&&vk<2.5){float s=sin(wp.x*3.1+time*2.)*sin(wp.z*4.3-time*1.6);col=c*(.75+.18*s)+vec3(.8,.9,1.)*smoothstep(.75,1.,s)*.35;}" +
      "else if(vk>2.5&&vk<3.5){col=c*1.15;}" +
      "else if(vk>3.5){vec2 f=abs(fract(wp.xz*.5)-.5);col*=1.-.12*step(.47,max(f.x,f.y));}" +
      "float fg=smoothstep(30.,85.,length(eye-wp));col=mix(col,fog,fg);gl_FragColor=vec4(col*alpha,alpha);}");
    flagP = GLX.program(
      "attribute vec2 uv; uniform mat4 vp; uniform vec3 org; uniform vec2 sz; uniform float time; varying vec2 v; varying float sh;" +
      "void main(){v=uv;float w=sin(uv.x*7.-time*4.+org.x)*uv.x;sh=cos(uv.x*7.-time*4.+org.x)*uv.x;vec3 q=org+vec3(uv.x*sz.x,-uv.y*sz.y+w*.03,w*.13);gl_Position=vp*vec4(q,1.);}",
      "varying vec2 v; varying float sh; uniform sampler2D tex; uniform float alpha; void main(){vec3 c=texture2D(tex,v).rgb*(.92+.2*sh);gl_FragColor=vec4(c*alpha,alpha);}");
    const q = [], N = 16;
    for (let i = 0; i < N; i++) { const a = i/N, b = (i+1)/N; q.push(a,0, a,1, b,1, a,0, b,1, b,0); }
    flagBuf = GLX.buffer(new Float32Array(q)); flagN = q.length/2;
  }
  function tex(code) {
    if (code in flagTex) return flagTex[code];
    flagTex[code] = null;
    const f = WD_FLAGS[code]; if (!f) return null;
    const im = new Image(); im.onload = () => flagTex[code] = GLX.texture(im); im.src = f.src;
    return null;
  }
  function build(name) {
    if (cache[name]) return cache[name];
    const def = WD_SCENES[name](), s = Object.assign({ flags: [], labels: [], movers: [] }, def);
    s.buf = GLX.buffer(new Float32Array(s.mesh.v)); s.n = s.mesh.v.length/10;
    s.movers.forEach(m => { m.buf = GLX.buffer(new Float32Array(m.mesh.v)); m.n = m.mesh.v.length/10; });
    /* flag poles */
    const poles = new Kit.Mesh();
    s.flags.forEach(f => { tex(f.code); poles.cyl(f.x, 0, f.z, .045, .035, f.h, "#d9dde2", 0, 6); poles.dome(f.x, f.h, f.z, .08, .08, .08, "#e9c46a", 3, 8); });
    s.poles = GLX.buffer(new Float32Array(poles.v.length ? poles.v : [0,0,0,0,1,0,0,0,0,0])); s.np = poles.v.length/10;
    return cache[name] = s;
  }
  function show(name) { const s = name ? build(name) : null; if (s !== current) { current = s; enter = 0; } return s; }
  function mesh(buf, n, mm) {
    gl.uniformMatrix4fv(solid.u.mm, false, mm);
    ["p","n","c"].forEach((a, i) => GLX.attr(solid, a, buf, 3, 10, i*3)); GLX.attr(solid, "k", buf, 1, 10, 9);
    gl.drawArrays(gl.TRIANGLES, 0, n);
  }
  /* returns view-projection matrix so that 3D labels can be placed */
  function draw(t, dt, alpha, aspect, shift, user) {
    const s = current; if (!s) return null;
    enter = Math.min(1, enter + dt/3.5);
    const e = M.ease(enter), c = s.cam;
    const swing = c.swing === undefined ? .45 : c.swing;
    const az = (c.az||0) + Math.sin(t*.12)*swing + user.az - (1-e)*.9;
    const el = Math.max(.04, Math.min(1.4, c.el + user.el + (1-e)*(c.inside ? .15 : .75)));
    const narrow = Math.max(1, 1.45/aspect);
    const r = c.r * user.zoom * narrow * (1 + (1-e)*(c.inside ? .3 : 1.3));
    const tg = c.target;
    const eye = [tg[0] + Math.sin(az)*Math.cos(el)*r, tg[1] + Math.sin(el)*r, tg[2] + Math.cos(az)*Math.cos(el)*r];
    const vp = M.mul(M.perspective(42, aspect, .3, 220, shift), M.lookAt(eye, tg, [0,1,0]));
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(true);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    GLX.use(solid);
    gl.uniformMatrix4fv(solid.u.vp, false, vp); gl.uniform3fv(solid.u.eye, eye); gl.uniform3fv(solid.u.fog, Kit.hex(s.sky[1]));
    gl.uniform1f(solid.u.time, t); gl.uniform1f(solid.u.alpha, 1);
    gl.disable(gl.BLEND);
    mesh(s.buf, s.n, M.model(0,0,0,0));
    if (s.np) mesh(s.poles, s.np, M.model(0,0,0,0));
    s.movers.forEach(m => { const q = m.at(t); mesh(m.buf, m.n, M.model(q[0], q[1], q[2], q[3])); });
    GLX.use(flagP); gl.uniformMatrix4fv(flagP.u.vp, false, vp); gl.uniform1f(flagP.u.time, t); gl.uniform1f(flagP.u.alpha, 1);
    GLX.attr(flagP, "uv", flagBuf, 2);
    s.flags.forEach(f => {
      const x = tex(f.code); if (!x) return;
      const ar = WD_FLAGS[f.code].w / WD_FLAGS[f.code].h, h = f.size || .75;
      gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform3f(flagP.u.org, f.x+.04, f.h-.05, f.z); gl.uniform2f(flagP.u.sz, h*ar, h);
      gl.drawArrays(gl.TRIANGLES, 0, flagN);
    });
    return vp;
  }
  return { init, show, draw };
})();
