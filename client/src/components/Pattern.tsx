import { memo } from 'react';
import { SHAPE_PATH, weave } from '@/utils/tiles';

/** Ground, then three thread colours. Named after dyes; used for illustration only. */
const DYES = [
  ['#1B2150', '#3D4FD8', '#EFE9DD', '#F0B23C'],
  ['#5A1420', '#FF4B3E', '#EFE9DD', '#F0B23C'],
  ['#0F3B36', '#5FB79A', '#EFE9DD', '#FF4B3E'],
  ['#E9D9B8', '#1B2150', '#FF4B3E', '#0F3B36'],
  ['#2A1838', '#F0B23C', '#EFE9DD', '#3D4FD8'],
] as const;

interface Props { seed: string; index?: number; cols?: number; rows?: number; className?: string; label?: string }
/** A generated cover used whenever a project or article has no uploaded image. */
export const Pattern = memo(function Pattern({ seed, index = 0, cols = 8, rows = 6, className, label }: Props) {
  const [ground, ...tones] = DYES[index % DYES.length]!;
  return (
    <svg className={className} viewBox={`0 0 ${cols * 4} ${rows * 4}`} preserveAspectRatio="xMidYMid slice" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect width="100%" height="100%" fill={ground} />
      {weave(seed, cols, rows).map((t, i) => t.shape !== 'none' && (
        <path key={i} d={SHAPE_PATH[t.shape]} fill={tones[t.tone]} stroke={tones[t.tone]} strokeWidth={0.07} transform={`translate(${(i % cols) * 4} ${Math.floor(i / cols) * 4}) rotate(${t.turn * 90} 2 2)`} />
      ))}
    </svg>
  );
});
