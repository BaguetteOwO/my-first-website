// Gold dust: raw WebGL (no library). Two layers on one transparent canvas:
//  1. ambient motes, animated entirely on the GPU (a few KB of shader, ~100 points)
//  2. sparks, small bursts simulated on the CPU (envelope seal, reveal, taps)
// Falls back to nothing if WebGL is missing; the page looks right without it.

const AMBIENT_VS = `
attribute vec4 a;               // x, y, depth, phase
uniform float uT, uScroll, uDpr;
uniform vec2 uPtr;
varying float vA;
void main(){
  float depth = a.z;
  float y = fract(a.y + uT * (.010 + .022 * depth) - uScroll * (.05 + .25 * depth));
  float x = fract(a.x + .018 * sin(uT * .25 + a.w * 6.2831) + uPtr.x * .03 * depth);
  gl_Position = vec4(x * 2. - 1., y * 2. - 1., 0., 1.);
  float tw = .5 + .5 * sin(uT * (.8 + a.w * 1.8) + a.w * 50.);
  vA = (.2 + .8 * tw) * smoothstep(0., .12, y) * smoothstep(1., .88, y) * (.35 + .65 * depth);
  gl_PointSize = uDpr * (1.8 + depth * 5.5) * (.7 + .3 * tw);
}`;

const SPARK_VS = `
attribute vec4 s;               // x px, y px, size px, alpha
uniform vec2 uRes;
uniform float uDpr;
varying float vA;
void main(){
  gl_Position = vec4(s.x / uRes.x * 2. - 1., 1. - s.y / uRes.y * 2., 0., 1.);
  gl_PointSize = s.z * uDpr;
  vA = s.w;
}`;

const FS = `
precision mediump float;
varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, 0., d);
  a *= a;
  vec3 c = mix(vec3(.90, .70, .36), vec3(1., .96, .82), a * a);
  gl_FragColor = vec4(c * a * vA, a * vA);
}`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}
function program(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

// 0 = static, 1 = weak device (fewer motes, 30 fps), 2 = normal
function qualityTier(reduced) {
  if (reduced) return 0;
  return document.documentElement.classList.contains('fx-low') ? 1 : 2;   // flag set by boot.js
}

export function createDust(canvas, { reduced = false } = {}) {
  const tier = qualityTier(reduced);
  let gl;
  try {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  } catch { gl = null; }
  if (!gl) return { burst() {}, destroy() {} };

  let ambientProg, sparkProg;
  try {
    ambientProg = program(gl, AMBIENT_VS, FS);
    sparkProg = program(gl, SPARK_VS, FS);
  } catch (err) {
    console.warn('dust disabled:', err.message);
    return { burst() {}, destroy() {} };
  }

  const small = Math.min(innerWidth, innerHeight) < 600;
  const N = tier === 1 ? 36 : small ? 70 : 130;
  const seeds = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    seeds[i * 4] = Math.random();
    seeds[i * 4 + 1] = Math.random();
    seeds[i * 4 + 2] = Math.pow(Math.random(), 1.6);
    seeds[i * 4 + 3] = Math.random();
  }
  const ambientBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ambientBuf);
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

  const MAX = 420;
  const sparkData = new Float32Array(MAX * 4);
  const sparkBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf);
  gl.bufferData(gl.ARRAY_BUFFER, sparkData.byteLength, gl.DYNAMIC_DRAW);
  const P = []; // {x,y,vx,vy,life,max,size,g}

  const u = (p, n) => gl.getUniformLocation(p, n);
  const uA = { t: u(ambientProg, 'uT'), scroll: u(ambientProg, 'uScroll'), dpr: u(ambientProg, 'uDpr'), ptr: u(ambientProg, 'uPtr') };
  const uS = { res: u(sparkProg, 'uRes'), dpr: u(sparkProg, 'uDpr') };
  const aLoc = gl.getAttribLocation(ambientProg, 'a');
  const sLoc = gl.getAttribLocation(sparkProg, 's');

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let dpr = 1, W = 0, H = 0;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, tier === 1 ? 1 : 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  addEventListener('resize', resize);

  const ptr = { x: 0, tx: 0 };
  const onMove = (e) => { ptr.tx = (e.clientX / innerWidth) * 2 - 1; };
  if (!reduced) addEventListener('pointermove', onMove, { passive: true });

  let raf = 0, last = performance.now(), t = 0, running = true;

  const minFrame = tier === 1 ? 1000 / 30 - 2 : 0;
  function frame(now) {
    if (minFrame && now - last < minFrame) { if (running && !reduced) raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!reduced) t += dt;
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 2.5);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // ambient
    gl.useProgram(ambientProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, ambientBuf);
    gl.enableVertexAttribArray(aLoc);
    gl.vertexAttribPointer(aLoc, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1f(uA.t, t);
    gl.uniform1f(uA.scroll, window.scrollY / Math.max(1, innerHeight));
    gl.uniform1f(uA.dpr, dpr);
    gl.uniform2f(uA.ptr, ptr.x, 0);
    gl.drawArrays(gl.POINTS, 0, N);

    // sparks
    let n = 0;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life -= dt;
      if (p.life <= 0) { P.splice(i, 1); continue; }
      p.vy += p.g * dt;
      p.vx *= 1 - 1.4 * dt; p.vy *= 1 - 1.1 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (const p of P) {
      const k = p.life / p.max;
      sparkData[n * 4] = p.x; sparkData[n * 4 + 1] = p.y;
      sparkData[n * 4 + 2] = p.size * (.5 + .5 * k);
      sparkData[n * 4 + 3] = Math.min(1, k * 1.6) * (.75 + .25 * Math.sin(p.life * 28 + p.x));
      n++;
    }
    if (n) {
      gl.useProgram(sparkProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkData.subarray(0, n * 4));
      gl.enableVertexAttribArray(sLoc);
      gl.vertexAttribPointer(sLoc, 4, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uS.res, W, H);
      gl.uniform1f(uS.dpr, dpr);
      gl.drawArrays(gl.POINTS, 0, n);
    }

    if (running && !reduced) raf = requestAnimationFrame(frame);
  }

  function start() { if (!raf && !reduced) raf = requestAnimationFrame(frame); }
  frame(performance.now()); // one static frame also covers reduced motion
  if (!reduced) { raf = 0; start(); }

  const onVis = () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else { last = performance.now(); start(); }
  };
  document.addEventListener('visibilitychange', onVis);

  function burst(x, y, { count = 30, speed = 160, size = 9, life = 1.4, gravity = 90, spread = 1, ring = 0 } = {}) {
    if (reduced) return;
    for (let i = 0; i < count && P.length < MAX; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (.35 + Math.random() * .75);
      const r = ring ? ring * (.85 + Math.random() * .3) : 0;
      P.push({
        x: x + Math.cos(a) * r, y: y + Math.sin(a) * r,
        vx: Math.cos(a) * v * spread, vy: Math.sin(a) * v * spread - speed * .25,
        life: life * (.55 + Math.random() * .6), max: life, size: size * (.5 + Math.random()), g: gravity,
      });
    }
    start();
  }

  return {
    burst,
    destroy() {
      running = false; cancelAnimationFrame(raf);
      removeEventListener('resize', resize); removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
    },
  };
}
