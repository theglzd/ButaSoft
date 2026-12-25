/**
 * The signature animation. The mark is sampled on a 40 x 60 grid, one knot per cell.
 *   weave   0..1  knots are tied row by row from the bottom, as on a loom
 *   explode 0..1  the finished weave tilts to an isometric view and separates into five layers
 * It draws only while something is changing; an idle canvas costs nothing.
 */
const COLS = 40, ROWS = 60, CELL = 0.2, LAYERS = 5;
const WEAVE_MS = 2300, KNOT_MS = 260;
type Dye = 'thread' | 'indigo' | 'kermes' | 'deep' | 'saffron';
interface Knot { x: number; y: number; layer: number; dye: Dye; at: number }

const inside = (x: number, y: number) =>
  (y < 4 && x >= 0 && x <= 4 && y >= 0 && (x - 4) ** 2 + y ** 2 >= 16) ||
  (y >= 4 && x >= 0 && (x <= 4 && y <= 8 || (x - 4) ** 2 + (y - 8) ** 2 <= 16));

function buildKnots(): Knot[] {
  const centre = (i: number) => (i + 0.5) * CELL;
  const outside: [number, number][] = [];
  for (let r = -1; r <= ROWS; r++) for (let c = -1; c <= COLS; c++) if (!inside(centre(c), centre(r))) outside.push([c, r]);
  const knots: Knot[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = centre(c), y = centre(r);
    if (!inside(x, y)) continue;
    let d = Infinity;
    for (const [oc, or] of outside) d = Math.min(d, (oc - c) ** 2 + (or - r) ** 2);
    d = Math.sqrt(d);
    const u = Math.abs(c - 19.5), v = Math.abs(r - 39.5), diamond = u + v;
    let layer: number, dye: Dye;
    if (diamond < 9.5) { layer = 4; dye = diamond < 3 ? 'kermes' : diamond < 5 ? 'indigo' : diamond > 8 ? 'saffron' : 'thread'; }
    else if (d < 2) { layer = 0; dye = y < 4 ? 'kermes' : 'thread'; }
    else if (d < 4.6) { layer = 1; dye = (c + r) % 6 === 0 ? 'saffron' : 'indigo'; }
    else if (d < 6) { layer = 2; dye = 'thread'; }
    else { layer = 3; dye = (u + v) % 6 === 0 ? 'thread' : (u + v) % 6 === 3 ? 'deep' : 'kermes'; }
    const fromBottom = ROWS - 1 - r;
    const along = (fromBottom % 2 ? COLS - c : c) / COLS;
    knots.push({ x: x - 4, y: y - 6, layer, dye, at: (fromBottom / ROWS) * 0.86 + along * 0.08 });
  }
  return knots.sort((a, b) => a.layer - b.layer || a.y - b.y);
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const shade = (hex: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

export class WeaveEngine {
  private ctx: CanvasRenderingContext2D;
  private knots = buildKnots();
  private dyes!: Record<Dye, string>;
  private sides!: Record<Dye, string>;
  private w = 0; private h = 0; private dpr = 1;
  private started = 0; private frame = 0;
  private explode = 0; private target = 0;
  private dim = new Array(LAYERS).fill(1); private active = -1;
  private pointer = { x: 0, y: 0, force: 0, want: 0 };

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.ctx = canvas.getContext('2d')!;
    this.started = performance.now();
    this.readColours();
    this.resize();
  }
  readColours() {
    const thread = getComputedStyle(this.canvas).getPropertyValue('--thread').trim() || '#EFE9DD';
    this.dyes = { thread, indigo: '#3D4FD8', kermes: '#FF4B3E', deep: '#B3261E', saffron: '#F0B23C' };
    this.sides = Object.fromEntries(Object.entries(this.dyes).map(([k, v]) => [k, shade(v, 0.42)])) as Record<Dye, string>;
    this.wake();
  }
  resize() {
    const { clientWidth, clientHeight } = this.canvas;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = clientWidth; this.h = clientHeight;
    this.canvas.width = Math.round(clientWidth * this.dpr);
    this.canvas.height = Math.round(clientHeight * this.dpr);
    this.wake();
  }
  setExplode(v: number) { this.target = clamp(v); if (this.still) this.explode = this.target; this.wake(); }
  setActive(layer: number) { if (layer !== this.active) { this.active = layer; this.wake(); } }
  setPointer(x: number, y: number, on: boolean) { if (this.still) return; Object.assign(this.pointer, on ? { x, y, want: 1 } : { want: 0 }); this.wake(); }
  destroy() { cancelAnimationFrame(this.frame); this.frame = -1; }

  private wake() { if (!this.frame) this.frame = requestAnimationFrame(this.tick); }
  private tick = (now: number) => {
    this.frame = 0;
    let busy = false;
    const approach = (from: number, to: number, k: number) => { if (Math.abs(to - from) < 0.002) return to; busy = true; return from + (to - from) * k; };
    const weave = this.still ? 1 : clamp((now - this.started) / WEAVE_MS);
    this.explode = approach(this.explode, this.target, 0.14);
    this.pointer.force = approach(this.pointer.force, this.pointer.want, 0.12);
    for (let i = 0; i < LAYERS; i++) this.dim[i] = approach(this.dim[i], this.active < 0 || this.active === i ? 1 : 0.28, this.still ? 1 : 0.16);
    this.draw(weave * (1 + KNOT_MS / WEAVE_MS));
    if (weave < 1 || busy) this.wake();
  };

  private draw(weave: number) {
    const { ctx, w, h, dpr } = this;
    const p = ease(this.explode);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!w || !h) return;

    const flat = Math.min((w * 0.78) / 8, (h * 0.76) / 12), iso = Math.min((w * 1.08) / 14.4, (h * 0.9) / 14.6);
    const s = flat + (iso - flat) * p;
    const turn = (-Math.PI / 4) * p, tilt = 1.0 * p;
    const cz = Math.cos(turn), sz = Math.sin(turn), cx = Math.cos(tilt), sx = Math.sin(tilt);
    // Screen axes of the weave's own x and y, shared by every knot.
    const ax = cz * s, ay = sz * cx * s, bx = -sz * s, by = cz * cx * s;
    const gap = 2.05 * sx * s;
    // The bowl is heavier than the tip, so the tilted figure is nudged back to its optical centre.
    const ox = w / 2 - 0.7 * s * p, oy = h / 2 + gap * 2 - 1.1 * s * p;

    // Warp threads, visible while the piece is on the loom.
    const warp = 0.34 * (1 - clamp(this.explode * 3));
    if (warp > 0.01) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = warp; ctx.strokeStyle = this.dyes.thread; ctx.lineWidth = 0.6; ctx.beginPath();
      for (let c = 0; c <= COLS; c += 2) { const x = ox + (c * CELL - 4) * s; ctx.moveTo(x, oy - 6.75 * s); ctx.lineTo(x, oy + 6.75 * s); }
      ctx.stroke();
    }

    const size = CELL * 0.84, thick = 0.34 * sx * s;
    const px = (this.pointer.x - ox) / s, py = (this.pointer.y - oy) / s;
    const force = this.pointer.force * (1 - clamp(this.explode * 4));
    const span = KNOT_MS / WEAVE_MS;
    let last = '', lastAlpha = -1;
    for (const k of this.knots) {
      const t = clamp((weave - k.at) / span);
      if (t <= 0) continue;
      let { x, y } = k, scale = 1 - (1 - t) ** 3;
      const drop = (1 - scale) * -0.9;
      if (force > 0.01) {
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
        if (d < 1.9 && d > 0) { const f = (1 - d / 1.9) ** 2 * force; x += (dx / d) * f * 0.55; y += (dy / d) * f * 0.55; scale *= 1 - f * 0.35; }
      }
      const sxp = ox + x * ax + y * bx, syp = oy + x * ay + y * by - k.layer * gap + drop * s;
      const alpha = this.dim[k.layer] * Math.min(1, t * 2), half = (-size / 2) * scale, side = size * scale;
      if (alpha !== lastAlpha) ctx.globalAlpha = lastAlpha = alpha;
      if (thick > 0.4) {
        if (last !== this.sides[k.dye]) ctx.fillStyle = last = this.sides[k.dye];
        ctx.setTransform(ax * dpr, ay * dpr, bx * dpr, by * dpr, sxp * dpr, (syp + thick) * dpr);
        ctx.fillRect(half, half, side, side);
      }
      if (last !== this.dyes[k.dye]) ctx.fillStyle = last = this.dyes[k.dye];
      ctx.setTransform(ax * dpr, ay * dpr, bx * dpr, by * dpr, sxp * dpr, syp * dpr);
      ctx.fillRect(half, half, side, side);
    }
    ctx.globalAlpha = 1;
  }
}
