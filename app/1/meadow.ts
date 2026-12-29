/**
 * The lawn for version 1: a real field in perspective, thousands of blades drawn by the
 * graphics chip in one call. Wind rolls across it, and the pointer (or a thumb) pushes the
 * grass aside; a coarse grid of springs remembers the push, so it swings back after you.
 */
import { runWhileVisible } from "@/lib/shared/loop";
import { keepPace } from "@/lib/shared/pace";

const SEGMENTS = 6;
const VERTS = SEGMENTS * 2 + 1;
const GX = 80;
const GZ = 22;
const DAISIES = 90;

/** Camera: a lens-shifted view, so the horizon can sit high without tilting the blades. */
const CAM = { focal: 1.25, height: 1.3, horizon: 0.5 };
const Z_NEAR = (2 * CAM.focal * CAM.height) / (1 + CAM.horizon);
const Z0 = Z_NEAR * 0.7;
const Z1 = 18;
const SPREAD = 1.08;

/** The hill. Written twice, because the springs need to know where the ground is too. */
const LAND = `float land(vec2 p){
  return smoothstep(3.5, 16., p.y) * (.86 + .4*sin(p.x*.15+.9) + .17*sin(p.x*.36+2.6));
}`;
const land = (x: number, z: number) => {
  const t = Math.max(0, Math.min(1, (z - 3.5) / 12.5));
  return t * t * (3 - 2 * t) * (0.86 + 0.4 * Math.sin(x * 0.15 + 0.9) + 0.17 * Math.sin(x * 0.36 + 2.6));
};

const BLADE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; // across -1..1, depth, height, phase
layout(location=1) in vec4 b; // facing, tone, lean x, lean z
uniform float T, uAspect, uPx;
uniform vec3 uCam;
uniform sampler2D uField;
out vec3 vCol;
out float vSide;

${LAND}

void main(){
  int id = gl_VertexID;
  float t = float(id/2) / float(${SEGMENTS});
  float side = id == ${VERTS - 1} ? 0. : float(id%2)*2.-1.;

  float z = a.y, h = a.z;
  float halfRow = uAspect*z/(2.*uCam.x);
  vec3 root = vec3(a.x*halfRow, land(vec2(a.x*halfRow, z)), z);

  vec2 uv = vec2(a.x/${SPREAD.toFixed(3)}*.5+.5, log(z/${Z0.toFixed(4)})/log(${(Z1 / Z0).toFixed(4)}));
  vec4 air = texture(uField, uv);   // push across, push away, gust, sunlight
  vec2 push = air.rg;
  float gust = air.b, sun = air.a;
  float parted = smoothstep(.06, .7, length(push));
  h *= 1. - parted*.22;
  float flutter = sin(T*(2.1+b.y*1.7) + a.w) * (.035 + gust*.07);

  vec2 off = vec2(.1 + gust*.62 + flutter, gust*.12) + b.zw + push;
  float len = length(off);
  if (len > .95) { off *= .95/len; len = .95; }
  vec3 up = vec3(off.x, sqrt(1.-len*len), off.y) * h;
  vec3 mid = vec3(off.x*.22, .62 - len*.12, off.y*.22) * h;

  vec3 p = root + 2.*(1.-t)*t*mid + t*t*up;
  vec3 tan_ = normalize(2.*(1.-t)*mid + 2.*t*(up-mid) + 1e-4);
  vec3 across = vec3(cos(b.x), 0., sin(b.x));

  float w = h*.034*(1.-t*t*.96)*(.75+b.y*.5);
  float minW = .62*uPx*z/uCam.x;              // never thinner than about a pixel
  w = max(w, minW*(1.-t*.55));
  p += across*side*w / max(abs(across.x), .35);

  gl_Position = vec4(2.*uCam.x/uAspect*p.x, 2.*uCam.x*(p.y-uCam.y) + uCam.z*z, 0., z);
  gl_Position.z = (z/${(Z1 * 1.2).toFixed(1)}*2.-1.)*z;

  vec3 n = normalize(cross(tan_, across));
  vec3 L = normalize(vec3(-.45,.72,.5));
  float lit = abs(dot(n, L));
  float thru = pow(max(0., dot(tan_, normalize(vec3(-.2,.9,.3)))), 2.);

  vec3 deep = vec3(.035,.20,.055);
  vec3 body = mix(vec3(.13,.47,.09), vec3(.27,.60,.08), b.y);
  vec3 tip  = mix(vec3(.50,.79,.16), vec3(.74,.89,.27), fract(b.y*7.3));
  vec3 c = mix(deep, body, smoothstep(0., .5, t));
  c = mix(c, tip, smoothstep(.35, 1., t)*(.45 + gust*.5));
  c *= .74 + lit*.38 + thru*.1;
  c += vec3(.16,.17,.02)*gust*t;
  c *= mix(vec3(.62,.74,.80), vec3(1.08,1.06,.98), sun);
  // Where the grass is parted you see down to its shaded roots, and the bent tips catch the sun.
  c *= mix(vec3(1.), vec3(.40,.50,.46), parted*(1. - t*.8));
  c += vec3(.15,.17,.04)*parted*t*t;
  float far = smoothstep(4., 17., z);
  c = mix(c, vec3(.56,.80,.30), far*.45);
  vCol = c;
  vSide = side;
}`;

const BLADE_FS = `#version 300 es
precision mediump float;
in vec3 vCol; in float vSide; out vec4 o;
void main(){ o = vec4(vCol*(1.+.09*sign(vSide)*smoothstep(0.,.25,abs(vSide))), 1.); }`;

/** The earth under the blades, so no sky shows through the gaps. */
const LAND_COLS = 48;
const LAND_ROWS = 14;
const GROUND_VS = `#version 300 es
precision highp float;
uniform float uAspect; uniform vec3 uCam; out float vZ;
${LAND}
void main(){
  // Two triangles per cell, worked out from the vertex number alone.
  int cell = gl_VertexID/6, k = gl_VertexID%6;
  vec2 c = vec2(cell%${LAND_COLS}, cell/${LAND_COLS}) + vec2(k==1||k==2||k==4 ? 1 : 0, k==2||k==4||k==5 ? 1 : 0);
  float z = ${(Z0 * 0.9).toFixed(3)} * pow(${(Z1 / (Z0 * 0.9)).toFixed(4)}, c.y/${LAND_ROWS}.);
  float x = (c.x/${LAND_COLS}.*2.-1.) * 1.1 * uAspect*z/(2.*uCam.x);
  float y = land(vec2(x,z)) - .02;
  gl_Position = vec4(2.*uCam.x/uAspect*x, 2.*uCam.x*(y-uCam.y)+uCam.z*z, (z/${(Z1 * 1.2).toFixed(1)}*2.-1.)*z, z);
  vZ = z;
}`;
const GROUND_FS = `#version 300 es
precision mediump float;
in float vZ; out vec4 o;
void main(){ o = vec4(mix(vec3(.04,.22,.06), vec3(.36,.62,.18), smoothstep(3.,17.,vZ)),1.); }`;

/** A few daisies, riding on the same wind as the blades around them. */
const DAISY_VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 a;
uniform float T, uAspect, uPx;
uniform vec3 uCam;
uniform sampler2D uField;
out vec2 vP; out float vSun; out float vTurn;
${LAND}
void main(){
  vec2 c = vec2(gl_VertexID%2, gl_VertexID/2)*2.-1.;
  float z = a.y, halfRow = uAspect*z/(2.*uCam.x), x = a.x*halfRow;
  vec2 uv = vec2(a.x/${SPREAD.toFixed(3)}*.5+.5, log(z/${Z0.toFixed(4)})/log(${(Z1 / Z0).toFixed(4)}));
  vec4 air = texture(uField, uv);
  vec2 off = vec2(.06 + air.b*.3 + sin(T*1.7+a.w)*.03, 0.) + air.rg*.8;
  float len = min(length(off), .9);
  off = len > .001 ? normalize(off)*len : off;
  vec3 p = vec3(x, land(vec2(x,z)), z) + vec3(off.x, sqrt(1.-len*len), off.y)*a.z;
  float r = max(.066, 2.2*uPx*z/uCam.x);
  p.xy += c*vec2(1., .72)*r;
  gl_Position = vec4(2.*uCam.x/uAspect*p.x, 2.*uCam.x*(p.y-uCam.y)+uCam.z*z, ((z-.4)/${(Z1 * 1.2).toFixed(1)}*2.-1.)*z, z); // drawn a touch nearer, so blades part around it
  vP = c; vSun = air.a; vTurn = a.w;
}`;
const DAISY_FS = `#version 300 es
precision mediump float;
in vec2 vP; in float vSun; in float vTurn; out vec4 o;
void main(){
  float r = length(vP), an = atan(vP.y, vP.x) + vTurn;
  float petal = .70 + .28*abs(cos(an*5.5));
  if (r > petal) discard;
  vec3 c = mix(vec3(.86,.90,.88), vec3(1.), smoothstep(.2,.8,r));
  c = mix(vec3(.98,.76,.10), c, smoothstep(.27,.33,r));
  o = vec4(c*mix(.8,1.,vSun), 1.);
}`;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getProgramInfoLog(p) ?? "shader failed");
  }
  return p;
}

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = (x - xi) * (x - xi) * (3 - 2 * (x - xi));
  const v = (y - yi) * (y - yi) * (3 - 2 * (y - yi));
  const top = hash(xi, yi) + (hash(xi + 1, yi) - hash(xi, yi)) * u;
  const low = hash(xi, yi + 1) + (hash(xi + 1, yi + 1) - hash(xi, yi + 1)) * u;
  return top + (low - top) * v;
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Springs. Each cell knows where it is on screen, so a push feels the same near and far. */
class PushField {
  /** Per cell: push across, push away, gust, sunlight. Sent to the graphics chip as is. */
  data = new Float32Array(GX * GZ * 4);
  private vel = new Float32Array(GX * GZ * 2);
  private pos = new Float32Array(GX * GZ * 2);
  private world = new Float32Array(GX * GZ * 2);
  private energy = 0;

  layout(w: number, h: number) {
    for (let j = 0; j < GZ; j++) {
      const z = Z0 * Math.pow(Z1 / Z0, j / (GZ - 1));
      for (let i = 0; i < GX; i++) {
        const k = (j * GX + i) * 2;
        const across = ((i / (GX - 1)) * 2 - 1) * SPREAD;
        const x = (across * (w / h) * z) / (2 * CAM.focal);
        const ndc = CAM.horizon + (2 * CAM.focal * (land(x, z) + 0.32 - CAM.height)) / z;
        this.world[k] = x;
        this.world[k + 1] = z;
        this.pos[k] = (across * 0.5 + 0.5) * w;
        this.pos[k + 1] = (0.5 - ndc * 0.5) * h;
      }
    }
  }

  /** Broad gusts and cloud shadows, both travelling across the field. */
  weather(time: number) {
    const { data, world } = this;
    for (let k = 0; k < GX * GZ; k++) {
      const x = world[k * 2];
      const z = world[k * 2 + 1];
      const n = noise(x * 0.2 - time * 0.42, z * 0.3 - time * 0.1) * 0.72 +
        noise(x * 0.56 - time * 1.05 + 9, z * 0.7) * 0.28;
      data[k * 4 + 2] = smooth(0.28, 0.86, n);
      data[k * 4 + 3] = smooth(0.24, 0.6, noise(x * 0.11 - time * 0.09 + 40, z * 0.24 + 7));
    }
  }

  springs(dt: number, hand: Hand, radius: number) {
    if (!hand.on && this.energy < 1e-4) return;
    let energy = 0;
    const { data, vel, pos } = this;
    for (let k = 0, m = 0; k < pos.length; k += 2, m += 4) {
      const dx = pos[k] - hand.x;
      const dy = (pos[k + 1] - hand.y) * 1.5;
      const d = Math.hypot(dx, dy);
      const near = hand.on && d < radius ? 1 - d / radius : 0;
      const f = near * near * (3 - 2 * near);
      const tx = f * ((dx / (d + 5)) * 1.15 + hand.vx * 0.8);
      const tz = f * ((-dy / (d + 5)) * 0.7 + 0.25 - hand.vy * 0.5);
      const stiff = f > 0.02 ? 150 : 46;
      const damp = f > 0.02 ? 17 : 3.6;
      vel[k] += ((tx - data[m]) * stiff - vel[k] * damp) * dt;
      vel[k + 1] += ((tz - data[m + 1]) * stiff - vel[k + 1] * damp) * dt;
      data[m] += vel[k] * dt;
      data[m + 1] += vel[k + 1] * dt;
      energy += Math.abs(data[m]) + Math.abs(vel[k]) * 0.1 + Math.abs(data[m + 1]);
    }
    this.energy = energy / pos.length;
  }
}

type Hand = { on: boolean; x: number; y: number; vx: number; vy: number };

export function createMeadow(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return paintStill(canvas);

  const field = new PushField();
  const hand: Hand = { on: false, x: 0, y: 0, vx: 0, vy: 0 };
  let blades!: WebGLProgram;
  let ground!: WebGLProgram;
  let daisies!: WebGLProgram;
  let daisyVao!: WebGLVertexArrayObject;
  const uniforms = new Map<WebGLProgram, Record<string, WebGLUniformLocation | null>>();
  let bladeVao!: WebGLVertexArrayObject;
  let emptyVao!: WebGLVertexArrayObject;
  let w = 0;
  let h = 0;
  let total = 0;
  let count = 0;
  let dprCap = 2;
  let stillTime = 7.5;

  const setup = () => {
    blades = program(gl, BLADE_VS, BLADE_FS);
    ground = program(gl, GROUND_VS, GROUND_FS);
    daisies = program(gl, DAISY_VS, DAISY_FS);
    for (const p of [blades, ground, daisies]) {
      uniforms.set(
        p,
        Object.fromEntries(["T", "uAspect", "uPx", "uCam"].map((n) => [n, gl.getUniformLocation(p, n)])),
      );
    }

    // Enough for a very wide screen; `count` decides how many of them are drawn. They are in
    // random order, so drawing fewer thins the whole field evenly.
    const max = 30000;
    const buf = new Float32Array(max * 8);
    for (let i = 0; i < max; i++) {
      const z = Z0 * Math.pow(Z1 / Z0, Math.random());
      buf.set(
        [
          (Math.random() * 2 - 1) * SPREAD,
          z,
          (0.42 + Math.random() * 0.34) * (Math.random() < 0.06 ? 1.3 : 1),
          Math.random() * 6.283,
          (Math.random() - 0.5) * 2.3,
          Math.random(),
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.4,
        ],
        i * 8,
      );
    }
    emptyVao = gl.createVertexArray();
    bladeVao = gl.createVertexArray();
    gl.bindVertexArray(bladeVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    for (const loc of [0, 1]) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 32, loc * 16);
      gl.vertexAttribDivisor(loc, 1);
    }
    daisyVao = gl.createVertexArray();
    gl.bindVertexArray(daisyVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const flowers = new Float32Array(DAISIES * 4);
    for (let i = 0; i < DAISIES; i++) {
      // They grow in loose patches, never evenly.
      const patch = (i % 5) / 5;
      const x = (patch * 2 - 0.8 + (Math.random() - 0.5) * 0.55) * SPREAD;
      const z = Z0 * 1.25 * Math.pow(8, Math.random() * 0.75 + (patch * 0.25));
      flowers.set([x, z, 0.66 + Math.random() * 0.26, Math.random() * 6.283], i * 4);
    }
    gl.bufferData(gl.ARRAY_BUFFER, flowers, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.vertexAttribDivisor(0, 1);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GX, GZ, 0, gl.RGBA, gl.FLOAT, field.data);
  };

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    total = Math.round(Math.min(30000, Math.max(5200, (w / h) * 5200)));
    count = Math.min(count || total, total);
    field.layout(w, h);
  };

  const aim = (p: WebGLProgram, time: number) => {
    gl.useProgram(p);
    const at = uniforms.get(p)!;
    gl.uniform1f(at.T, time);
    gl.uniform1f(at.uAspect, w / h);
    gl.uniform1f(at.uPx, 1 / h);
    gl.uniform3f(at.uCam, CAM.focal, CAM.height, CAM.horizon);
  };

  const draw = (time: number) => {
    if (!w || gl.isContextLost()) return;
    field.weather(time);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GX, GZ, gl.RGBA, gl.FLOAT, field.data);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    aim(blades, time);
    gl.bindVertexArray(bladeVao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, VERTS, count);
    aim(daisies, time);
    gl.bindVertexArray(daisyVao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(Math.min(DAISIES, 14 + (w / h) * 16)));
    aim(ground, time);
    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, LAND_COLS * LAND_ROWS * 6);
  };

  // If frames keep arriving late, draw less: first fewer pixels, then fewer blades.
  const sharpness = (cap: number) => () => {
    dprCap = cap;
    resize();
  };
  const thin = () => {
    count = Math.round(count * 0.72);
  };
  const onTime = keepPace([sharpness(1.5), sharpness(1.25), thin, thin]);

  let lastX = 0;
  let lastY = 0;
  const frame = (time: number, dt: number) => {
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    hand.vx += (clamp((hand.x - lastX) / dt / 900) - hand.vx) * 0.25;
    hand.vy += (clamp((hand.y - lastY) / dt / 900) - hand.vy) * 0.25;
    lastX = hand.x;
    lastY = hand.y;
    field.springs(dt, hand, Math.min(190, 92 + w * 0.07));
    stillTime = time + 7.5;
    draw(stillTime);
    return onTime();
  };

  const reach = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect();
    const px = x - r.left;
    const py = y - r.top;
    if (!hand.on) {
      lastX = px;
      lastY = py;
    }
    hand.x = px;
    hand.y = py;
    hand.on = py > 0 && py < r.height + 40;
  };
  const onMouse = (e: MouseEvent) => reach(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => e.touches[0] && reach(e.touches[0].clientX, e.touches[0].clientY);
  const letGo = () => {
    hand.on = false;
  };
  window.addEventListener("mousemove", onMouse, { passive: true });
  window.addEventListener("touchstart", onTouch, { passive: true });
  window.addEventListener("touchmove", onTouch, { passive: true });
  window.addEventListener("touchend", letGo, { passive: true });
  window.addEventListener("touchcancel", letGo, { passive: true });
  document.addEventListener("mouseleave", letGo);

  setup();
  resize();
  const still = () => draw(stillTime);
  const ro = new ResizeObserver(() => {
    resize();
    still();
  });
  ro.observe(canvas);
  const onLost = (e: Event) => e.preventDefault();
  const onRestored = () => {
    setup();
    still();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  const stop = runWhileVisible(canvas, { frame, still });

  return () => {
    stop();
    ro.disconnect();
    window.removeEventListener("mousemove", onMouse);
    window.removeEventListener("touchstart", onTouch);
    window.removeEventListener("touchmove", onTouch);
    window.removeEventListener("touchend", letGo);
    window.removeEventListener("touchcancel", letGo);
    document.removeEventListener("mouseleave", letGo);
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
  };
}

/** No WebGL 2: one hand-drawn, motionless lawn is better than an empty strip. */
function paintStill(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const paint = () => {
    const w = (canvas.width = canvas.clientWidth);
    const h = (canvas.height = canvas.clientHeight);
    // Earth-green underneath, so no sky shows between the blades.
    const under = ctx.createLinearGradient(0, h * 0.24, 0, h);
    under.addColorStop(0, "#6fae3a");
    under.addColorStop(1, "#1f5e16");
    ctx.fillStyle = under;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.29);
    ctx.lineTo(w, h * 0.29);
    ctx.lineTo(w, h);
    ctx.fill();
    const n = w * 4;
    for (let i = 0; i < n; i++) {
      const d = i / n;
      const x = Math.random() * w;
      const y = h * (0.29 + 0.81 * d * d);
      const len = 14 + d * d * h * 0.36;
      ctx.fillStyle = `hsl(${88 + Math.random() * 22} ${50 + d * 14}% ${54 - d * 24 + Math.random() * 10}%)`;
      ctx.beginPath();
      ctx.moveTo(x - 1 - d * 3, y);
      ctx.quadraticCurveTo(x, y - len * 0.6, x + len * 0.3, y - len);
      ctx.quadraticCurveTo(x + 3, y - len * 0.5, x + 1 + d * 3, y);
      ctx.fill();
    }
  };
  paint();
  const ro = new ResizeObserver(paint);
  ro.observe(canvas);
  return () => ro.disconnect();
}
