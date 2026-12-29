/**
 * The grass for version 3: tall blades on true black that are only there where light finds
 * them. The pointer carries the light. Left alone, it drifts through the field by itself.
 */
import { runWhileVisible } from "@/lib/shared/loop";

const SEGMENTS = 9;
const VERTS = SEGMENTS * 2 + 1;
const MAX = 5200;

/** The camera sits low, down among the blades. */
const CAM = { focal: 1.15, height: 0.5, horizon: -0.46 };
const Z0 = 1.5;
const Z1 = 9;

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; // across -1..1, depth, height, phase
layout(location=1) in vec4 b; // facing, tone, lean x, curl
uniform float T, uAspect, uPx, uRise;
uniform vec3 uCam;
uniform vec4 uLight;   // position, strength
uniform vec3 uMoon;    // where the faint second light is, and how wide
out vec3 vCol; out vec3 vRim; out float vSide;

void main(){
  int id = gl_VertexID;
  float t = float(id/2) / float(${SEGMENTS});
  float side = id == ${VERTS - 1} ? 0. : float(id%2)*2.-1.;
  float z = a.y, h = a.z * uRise;
  vec3 root = vec3(a.x*uAspect*z/(2.*uCam.x), 0., z);

  float breath = sin(root.x*.55 - T*.42 + z*.3)*.5 + sin(root.x*.21 + T*.23 + 1.7)*.5;
  float sway = breath*.10 + sin(T*(.7+b.y*.6) + a.w)*.035;
  float ox = b.z + sway;
  float droop = b.w;                    // how far the tip bows over
  vec3 mid = vec3(ox*.25, .66, 0.) * h;
  vec3 tip = vec3(ox + sign(ox+.001)*droop*.35, 1.-droop*.42-ox*ox*.3, sin(a.w)*.16) * h;

  vec3 p = 2.*(1.-t)*t*mid + t*t*tip;
  vec3 tg = normalize(2.*(1.-t)*mid + 2.*t*(tip-mid) + vec3(0.,1e-4,0.));
  vec3 across = normalize(vec3(cos(b.x), 0., sin(b.x)));
  float w = a.z*.0155*(.7+b.y*.6)*(1.-t*t*.97)*smoothstep(-.35,.25,t);
  w = max(w, .55*uPx*z/uCam.x*(1.-t*.6));
  p += root + across*side*w/max(abs(across.x), .4);

  gl_Position = vec4(2.*uCam.x/uAspect*p.x, 2.*uCam.x*(p.y-uCam.y)+uCam.z*z, (z/${(Z1 * 1.3).toFixed(1)}*2.-1.)*z, z);

  // Lit per corner, not per pixel: a blade is a few pixels wide, so nobody can tell.
  vec3 N = normalize(normalize(cross(tg, across)) + vec3(side*.6, 0., 0.));
  if (N.z > 0.) N = -N;
  vec3 V = normalize(vec3(0., ${CAM.height.toFixed(2)}, 0.) - p);
  vec3 d = uLight.xyz - p;
  float r2 = dot(d, d);
  vec3 L = d / sqrt(r2 + .001);
  float fall = uLight.w / (1. + r2*1.05 + r2*r2*.34);

  float front = max(0., dot(N, L));
  float back  = max(0., dot(-N, L));                    // light coming through the leaf
  float sheen = pow(max(0., 1. - abs(dot(tg, normalize(L + V)))), 12.);

  vec3 leaf = mix(vec3(.04,.66,.14), vec3(.34,.90,.08), b.y);
  vec3 c = leaf * (front*1.1 + back*.9 + .10) * fall;
  c += vec3(.62,1.,.40) * sheen * fall * .5;
  vec3 rim = vec3(.55,1.,.42) * (back*.6 + front*.15) * fall;

  // Far-off light, only enough to draw the tips of things.
  float moon = exp(-pow((p.x - uMoon.x)/uMoon.y, 2.));
  c += vec3(.05,.24,.11) * moon * smoothstep(.2, 1., t) * .55 + vec3(.022,.115,.042) * smoothstep(.1, 1., t);
  rim += vec3(.10,.42,.20) * moon * smoothstep(.2, 1., t) * .6;

  float depth = mix(.16, 1., smoothstep(0., .6, t)) * (1. - smoothstep(4.5, ${Z1.toFixed(1)}, z)*.86);
  vCol = c * depth; vRim = rim * depth; vSide = side;
}`;

const FS = `#version 300 es
precision mediump float;
in vec3 vCol; in vec3 vRim; in float vSide;
out vec4 o;
void main(){
  vec3 c = vCol*(1. - .16*step(0., vSide)) + vRim*smoothstep(.5, 1., abs(vSide));
  c = c / (1. + c*.30);
  o = vec4(pow(c, vec3(.84)), 1.);
}`;

function program(gl: WebGL2RenderingContext) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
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

export function createNightGrass(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power" });
  if (!gl) return paintStill(canvas);

  let prog!: WebGLProgram;
  const at: Record<string, WebGLUniformLocation | null> = {};
  let w = 0;
  let h = 0;
  let total = 0;
  let count = 0;
  let dprCap = 2;
  let rise = 0.6;
  const hand = { on: false, x: 0, y: 0 };
  /** Where the light is, in the canvas: 0..1 across and up. It always moves smoothly. */
  const light = { x: 0.7, y: 0.6, power: 0 };

  const setup = () => {
    prog = program(gl);
    for (const n of ["T", "uAspect", "uPx", "uRise", "uCam", "uLight", "uMoon"]) at[n] = gl.getUniformLocation(prog, n);
    const buf = new Float32Array(MAX * 8);
    for (let i = 0; i < MAX; i++) {
      const z = Z0 * Math.pow(Z1 / Z0, Math.random());
      const tall = 0.7 + Math.random() * 0.56 + (Math.random() < 0.12 ? 0.36 : 0);
      buf.set(
        [
          (Math.random() * 2 - 1) * 1.12,
          z,
          tall,
          Math.random() * 6.283,
          (Math.random() - 0.5) * 2.5,
          Math.random(),
          (Math.random() - 0.5) * 0.62,
          Math.pow(Math.random(), 2) * 0.95,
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
    gl.useProgram(prog);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 1);
  };

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    total = Math.round(Math.min(MAX, Math.max(1100, (w / h) * 1250)));
    count = Math.min(count || total, total);
  };

  const draw = (time: number) => {
    if (!w || gl.isContextLost()) return;
    const aspect = w / h;
    // The light hangs a little way into the field, wherever it appears to be on screen.
    const z = 2.7 + Math.sin(time * 0.31) * 0.5;
    const lx = ((light.x * 2 - 1) * aspect * z) / (2 * CAM.focal);
    const ly = CAM.height + ((light.y * 2 - 1 - CAM.horizon) * z) / (2 * CAM.focal);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(at.T, time);
    gl.uniform1f(at.uAspect, aspect);
    gl.uniform1f(at.uPx, 1 / h);
    gl.uniform1f(at.uRise, rise);
    gl.uniform3f(at.uCam, CAM.focal, CAM.height, CAM.horizon);
    gl.uniform4f(at.uLight, lx, Math.max(0.16, ly), z, light.power);
    gl.uniform3f(at.uMoon, Math.sin(time * 0.07 + 2.4) * aspect * 1.6, 0.8 + aspect * 0.35, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, VERTS, count);
  };

  // If frames keep arriving late, draw less: first fewer pixels, then fewer blades.
  let slow = 0;
  let seen = 0;
  const tune = (dt: number) => {
    seen++;
    if (dt > 0.024) slow++;
    if (seen < 90) return;
    if (slow > 45) {
      if (dprCap > 1.25) {
        dprCap = dprCap > 1.5 ? 1.5 : 1.25;
        resize();
      } else if (count > total * 0.5) {
        count = Math.round(count * 0.75);
      }
    }
    seen = slow = 0;
  };

  const wander = (time: number) => ({
    x: 0.56 + Math.sin(time * 0.23 + 0.5) * 0.36,
    y: 0.52 + Math.sin(time * 0.37) * 0.14,
  });

  const frame = (time: number, dt: number) => {
    tune(dt);
    const goal = hand.on ? { x: hand.x / w, y: 1 - hand.y / h } : wander(time);
    const follow = 1 - Math.exp(-dt * (hand.on ? 7 : 1.4));
    light.x += (goal.x - light.x) * follow;
    light.y += (Math.min(1.1, goal.y) - light.y) * follow;
    light.power += ((hand.on ? 11.5 : 10) - light.power) * (1 - Math.exp(-dt * 1.6));
    rise += (1 - rise) * (1 - Math.exp(-dt * 1.8));
    draw(time + 4);
  };
  const still = () => {
    rise = 1;
    light.x = 0.66;
    light.y = 0.56;
    light.power = 10;
    draw(4);
  };

  const reach = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect();
    hand.x = x - r.left;
    hand.y = y - r.top;
    // The light answers from well above the field too, so it feels like yours all over the page.
    hand.on = hand.y > -r.height * 0.6 && hand.y < r.height;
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
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ro = new ResizeObserver(() => {
    resize();
    if (reduce.matches) still();
  });
  ro.observe(canvas);
  const onLost = (e: Event) => e.preventDefault();
  const onRestored = () => {
    setup();
    if (reduce.matches) still();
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
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = "round";
    for (let i = 0; i < w * 0.6; i++) {
      const x = Math.random() * w;
      const glow = Math.exp(-(((x - w * 0.66) / (w * 0.2)) ** 2));
      const len = h * (0.3 + Math.random() * 0.5);
      ctx.strokeStyle = `hsl(${105 + Math.random() * 20} 85% ${4 + glow * 42 * Math.random()}%)`;
      ctx.lineWidth = 1 + Math.random() * 3;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.quadraticCurveTo(x, h - len * 0.6, x + (Math.random() - 0.4) * len * 0.5, h - len);
      ctx.stroke();
    }
  };
  paint();
  const ro = new ResizeObserver(paint);
  ro.observe(canvas);
  return () => ro.disconnect();
}
