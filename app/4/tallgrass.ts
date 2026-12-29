/**
 * The grass for version 4: tall blades seen from down among them, with the sun behind. They
 * part like a curtain around the pointer or a thumb, swing back, and lean when the wind comes
 * through. A few daisies stand on the same stalks.
 */
import { runWhileVisible } from "@/lib/shared/loop";
import { keepPace } from "@/lib/shared/pace";

const SEGMENTS = 9;
const VERTS = SEGMENTS * 2 + 1;
const MAX = 5600;
/** The first few stalks in the buffer carry a flower. */
const DAISIES = 30;
/** Springs, side by side across the screen. */
const COLS = 72;
const SPREAD = 1.12;

const CAM = { focal: 1.15, height: 0.5, horizon: -0.46 };
const Z0 = 1.5;
const Z1 = 9;

/** How every stalk stands, sways and is pushed. Shared by the blades and the flowers. */
const STAND = `
layout(location=0) in vec4 a; // across -1..1, depth, height, phase
layout(location=1) in vec4 b; // facing, tone, lean, droop
uniform float T, uAspect, uPx, uRise;
uniform vec3 uCam;
uniform float uPush[${COLS}];
vec3 root, mid, tip; float push, gust;
void stand(){
  float z = a.y, h = a.z*uRise;
  root = vec3(a.x*uAspect*z/(2.*uCam.x), 0., z);
  float c = clamp(a.x/${SPREAD.toFixed(2)}*.5+.5, 0., 1.)*${(COLS - 1).toFixed(1)};
  int i = int(min(floor(c), ${(COLS - 2).toFixed(1)}));
  push = mix(uPush[i], uPush[i+1], c-float(i));
  // Wind: slow breathing, with broad gusts travelling through from the left.
  float wave = sin(root.x*.9 - T*1.15 + z*.35)*.5 + sin(root.x*.37 - T*.61 + 1.7)*.5;
  gust = smoothstep(-.1, 1., wave);
  float ox = b.z + .05 + gust*.24 + sin(T*(1.1+b.y*.9)+a.w)*(.03+gust*.035);
  ox = ox*(1.-min(1., abs(push))*.7) + push;
  ox = clamp(ox, -1.25, 1.25);
  mid = vec3(ox*.24, .66 - abs(push)*.10, 0.)*h;
  tip = vec3(ox + sign(ox+.001)*b.w*.35, 1. - b.w*.42 - ox*ox*.34, sin(a.w)*.16)*h;
}
vec4 place(vec3 p){
  return vec4(2.*uCam.x/uAspect*p.x, 2.*uCam.x*(p.y-uCam.y)+uCam.z*p.z, 0., p.z);
}`;

const BLADE_VS = `#version 300 es
precision highp float;
${STAND}
out vec3 vCol; out vec3 vRim; out float vSide;
void main(){
  stand();
  int id = gl_VertexID;
  float t = float(id/2) / float(${SEGMENTS});
  float side = id == ${VERTS - 1} ? 0. : float(id%2)*2.-1.;
  float z = a.y;
  bool stalk = gl_InstanceID < ${DAISIES};

  vec3 p = 2.*(1.-t)*t*mid + t*t*tip;
  vec3 tg = normalize(2.*(1.-t)*mid + 2.*t*(tip-mid) + vec3(0.,1e-4,0.));
  vec3 across = normalize(vec3(cos(b.x), 0., sin(b.x)));
  float w = a.z*.0165*(.7+b.y*.6)*(1.-t*t*.97)*smoothstep(-.35,.25,t);
  if (stalk) w = .006;
  w = max(w, .55*uPx*z/uCam.x*(1.-t*.6));
  p += root + across*side*w/max(abs(across.x), .4);
  gl_Position = place(p);
  gl_Position.z = (z/${(Z1 * 1.3).toFixed(1)}*2.-1.)*gl_Position.w;

  // Sun high on the right and behind the field, so the leaves glow more than they shine.
  vec3 N = normalize(normalize(cross(tg, across)) + vec3(side*.55, 0., 0.));
  vec3 L = normalize(vec3(.55, .62, .56));
  float facing = abs(dot(N, L));
  float shine = pow(max(0., 1. - abs(dot(tg, normalize(L + vec3(0.,.1,-1.))))), 9.);

  vec3 deep = vec3(.07,.30,.055);
  vec3 leaf = mix(vec3(.14,.50,.08), vec3(.34,.65,.08), b.y);
  vec3 lit  = mix(vec3(.44,.75,.12), vec3(.76,.90,.24), fract(b.y*7.3));
  vec3 c = mix(deep, leaf, smoothstep(.02, .55, t));
  c = mix(c, lit, smoothstep(.3, 1., t)*(.36 + facing*.5 + gust*.24));
  c += vec3(.42,.46,.16)*shine*t*.55;
  // Bent stalks turn their pale side up; the gap they leave shows the shade below.
  float bent = min(1., abs(push));
  c *= mix(1., .62 + t*.52, bent);
  // Cloud shadow drifting over, then the distance going soft and pale.
  float cloud = smoothstep(-.7, .5, sin(root.x*.33 - T*.16 + z*.25) + sin(root.x*.13 + T*.07)*.6);
  c *= mix(vec3(.70,.80,.84), vec3(1.06,1.04,.98), cloud);
  float far = smoothstep(2.6, ${Z1.toFixed(1)}, z);
  c = mix(c, vec3(.55,.78,.38), far*.62);
  vCol = c; vRim = vec3(.30,.34,.10)*(.25+facing)*t*(1.-far); vSide = side;
}`;

const BLADE_FS = `#version 300 es
precision mediump float;
in vec3 vCol; in vec3 vRim; in float vSide;
out vec4 o;
void main(){
  o = vec4(vCol*(1. - .13*step(0., vSide)) + vRim*smoothstep(.45, 1., abs(vSide)), 1.);
}`;

const DAISY_VS = `#version 300 es
precision highp float;
${STAND}
out vec2 vP; out float vTurn;
void main(){
  stand();
  vec2 c = vec2(gl_VertexID%2, gl_VertexID/2)*2.-1.;
  vec3 p = root + tip;
  float r = .058 + b.y*.02;
  p.xy += (c*vec2(1., .8))*r*uRise;
  gl_Position = place(p);
  gl_Position.z = ((a.y-.5)/${(Z1 * 1.3).toFixed(1)}*2.-1.)*gl_Position.w;
  vP = c; vTurn = a.w;
}`;

const DAISY_FS = `#version 300 es
precision mediump float;
in vec2 vP; in float vTurn; out vec4 o;
void main(){
  float r = length(vP), an = atan(vP.y, vP.x) + vTurn;
  float petal = .72 + .27*abs(cos(an*6.5));
  if (r > petal) discard;
  vec3 c = mix(vec3(.80,.86,.86), vec3(1.), smoothstep(.25,.8,r));
  c *= 1. - .10*smoothstep(.2, -.8, vP.y);
  vec3 eye = mix(vec3(1.,.80,.12), vec3(.90,.58,.05), smoothstep(.1,-.28,vP.y));
  o = vec4(mix(eye, c, smoothstep(.27,.33,r)), 1.);
}`;

const UNIFORMS = ["T", "uAspect", "uPx", "uRise", "uCam", "uPush"] as const;
type Prog = { p: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };

function program(gl: WebGL2RenderingContext, vs: string, fs: string): Prog {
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
  return { p, at: Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(p, n)])) };
}

export function createTallGrass(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return paintStill(canvas);

  let blades!: Prog;
  let daisies!: Prog;
  let w = 0;
  let h = 0;
  let total = 0;
  let count = 0;
  let dprCap = 2;
  let rise = 0.72;
  const hand = { on: false, x: 0, y: 0, v: 0, last: 0 };
  const push = new Float32Array(COLS);
  const speed = new Float32Array(COLS);

  const setup = () => {
    blades = program(gl, BLADE_VS, BLADE_FS);
    daisies = program(gl, DAISY_VS, DAISY_FS);
    const buf = new Float32Array(MAX * 8);
    for (let i = 0; i < MAX; i++) {
      const flower = i < DAISIES;
      const z = flower ? 2 + Math.pow(Math.random(), 1.4) * 4.6 : Z0 * Math.pow(Z1 / Z0, Math.random());
      const tall = flower
        ? 0.92 + Math.random() * 0.42
        : 0.68 + Math.random() * 0.54 + (Math.random() < 0.12 ? 0.34 : 0);
      // Flowers come in loose patches, never evenly.
      const patch = ((i % 6) / 6) * 2 - 0.85;
      buf.set(
        [
          flower ? patch + (Math.random() - 0.5) * 0.42 : (Math.random() * 2 - 1) * SPREAD,
          z,
          Math.min(tall, 0.4 + 0.58 * z), // the nearest ones must still fit the picture
          Math.random() * 6.283,
          (Math.random() - 0.5) * 2.5,
          Math.random(),
          (Math.random() - 0.5) * (flower ? 0.24 : 0.6),
          flower ? 0 : Math.pow(Math.random(), 2) * 0.95,
        ],
        i * 8,
      );
    }
    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    for (const loc of [0, 1]) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 32, loc * 16);
      gl.vertexAttribDivisor(loc, 1);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
  };

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    total = Math.round(Math.min(MAX, Math.max(1300, (w / h) * 1500)));
    count = Math.min(count || total, total);
  };

  const aim = ({ p, at }: Prog, time: number) => {
    gl.useProgram(p);
    gl.uniform1f(at.T, time);
    gl.uniform1f(at.uAspect, w / h);
    gl.uniform1f(at.uPx, 1 / h);
    gl.uniform1f(at.uRise, rise);
    gl.uniform3f(at.uCam, CAM.focal, CAM.height, CAM.horizon);
    gl.uniform1fv(at.uPush, push);
  };

  const draw = (time: number) => {
    if (!w || gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    aim(blades, time);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, VERTS, count);
    aim(daisies, time);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, w / h < 1.6 ? DAISIES / 2 : DAISIES);
  };

  /** Held aside while the hand is there; loose and a little bouncy once it has gone. */
  const springs = (dt: number) => {
    const raw = Math.max(-1, Math.min(1, (hand.x - hand.last) / dt / 1100));
    hand.v += (raw - hand.v) * 0.25;
    hand.last = hand.x;
    const radius = Math.min(230, 92 + w * 0.08);
    // Nothing happens until the hand is down among the tips.
    const depth = hand.on ? Math.max(0, Math.min(1, (hand.y / h - 0.12) / 0.3)) : 0;
    for (let i = 0; i < COLS; i++) {
      const dx = ((i / (COLS - 1)) * 2 - 1) * SPREAD * w * 0.5 + w * 0.5 - hand.x;
      const near = Math.max(0, 1 - Math.abs(dx) / radius);
      const f = near * near * (3 - 2 * near) * depth;
      const goal = f * ((dx / (Math.abs(dx) + 12)) * 1.05 + hand.v * 0.7);
      const held = f > 0.02;
      speed[i] += ((goal - push[i]) * (held ? 130 : 42) - speed[i] * (held ? 16 : 3.1)) * dt;
      push[i] += speed[i] * dt;
    }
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

  let clock = 5;
  const frame = (time: number, dt: number) => {
    springs(dt);
    rise += (1 - rise) * (1 - Math.exp(-dt * 2));
    clock = time + 5;
    draw(clock);
    return onTime();
  };
  const still = () => {
    rise = 1;
    push.fill(0);
    draw(clock);
  };

  const reach = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect();
    if (!hand.on) hand.last = x - r.left;
    hand.x = x - r.left;
    hand.y = y - r.top;
    hand.on = hand.y > 0 && hand.y < r.height;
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
  const ro = new ResizeObserver(() => {
    resize();
    draw(clock);
  });
  ro.observe(canvas);
  const onLost = (e: Event) => e.preventDefault();
  const onRestored = () => {
    setup();
    draw(clock);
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

/** No WebGL 2: one quiet, motionless drawing of the same thing. */
function paintStill(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const paint = () => {
    const w = (canvas.width = canvas.clientWidth);
    const h = (canvas.height = canvas.clientHeight);
    const n = w * 1.6;
    for (let i = 0; i < n; i++) {
      const d = i / n;
      const x = Math.random() * w;
      const foot = h * (0.82 + d * 0.24);
      const len = h * (0.24 + d * 0.3 + Math.random() * 0.2);
      const lean = (Math.random() - 0.4) * len * 0.45;
      const half = 1 + d * 3.4;
      ctx.fillStyle = `hsl(${88 + Math.random() * 26} ${52 + d * 14}% ${56 - d * 28 + Math.random() * 12}%)`;
      ctx.beginPath();
      ctx.moveTo(x - half, foot);
      ctx.quadraticCurveTo(x - half, foot - len * 0.6, x + lean, foot - len);
      ctx.quadraticCurveTo(x + half, foot - len * 0.55, x + half, foot);
      ctx.fill();
    }
  };
  paint();
  const ro = new ResizeObserver(paint);
  ro.observe(canvas);
  return () => ro.disconnect();
}
