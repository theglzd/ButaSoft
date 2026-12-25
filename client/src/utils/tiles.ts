/**
 * Çeşni tiles: the mark's own pieces as a small drawing alphabet.
 * Each tile lives in a 4 x 4 cell. `turn` is a number of clockwise quarter turns.
 */
export type Shape = 'square' | 'quarter' | 'leaf' | 'concave' | 'knot' | 'half' | 'none';
export interface Tile { shape: Shape; turn: number; tone: number }

export const SHAPE_PATH: Record<Shape, string> = {
  square: 'M0 0H4V4H0Z',
  quarter: 'M0 0A4 4 0 0 1 4 4H0Z',
  concave: 'M0 0A4 4 0 0 0 4 4H0Z',
  leaf: 'M0 0A4 4 0 0 1 4 4A4 4 0 0 1 0 0Z',
  knot: 'M2 .4L3.6 2L2 3.6L.4 2Z',
  half: 'M0 0H4L0 4Z',
  none: '',
};

/** Small deterministic generator: the same seed draws the same pattern on server and client. */
export function random(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353), (h = (h << 13) | (h >>> 19));
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Horizontal mirror of each shape, as a function of its turn. */
const flip = (t: Tile): Tile => ({ ...t, turn: ({ quarter: [3, 2, 1, 0], concave: [3, 2, 1, 0], half: [1, 0, 3, 2], leaf: [1, 0, 3, 2] } as Record<string, number[]>)[t.shape]?.[t.turn] ?? t.turn });
const flop = (t: Tile): Tile => ({ ...t, turn: ({ quarter: [1, 0, 3, 2], concave: [1, 0, 3, 2], half: [3, 2, 1, 0], leaf: [1, 0, 3, 2] } as Record<string, number[]>)[t.shape]?.[t.turn] ?? t.turn });

/** A woven field: one quarter is drawn from the seed and mirrored on both axes, as carpets are. */
export function weave(seed: string, cols: number, rows: number, density = 0.8): Tile[] {
  const r = random(seed);
  const shapes: Shape[] = ['quarter', 'quarter', 'concave', 'square', 'leaf', 'half', 'knot'];
  const hc = Math.ceil(cols / 2), hr = Math.ceil(rows / 2);
  const q = Array.from({ length: hr * hc }, (): Tile => ({ shape: r() > density ? 'none' : shapes[Math.floor(r() * shapes.length)]!, turn: Math.floor(r() * 4), tone: Math.floor(r() ** 1.5 * 3) }));
  return Array.from({ length: rows * cols }, (_, i) => {
    const x = i % cols, y = Math.floor(i / cols);
    let t = q[Math.min(y, rows - 1 - y) * hc + Math.min(x, cols - 1 - x)]!;
    if (x >= hc) t = flip(t);
    if (y >= hr) t = flop(t);
    return t;
  });
}
