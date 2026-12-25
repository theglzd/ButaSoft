import type { Media } from '@/services/types';
import { Pattern } from './Pattern';

interface Props { media: Media | null; seed: string; index?: number; cols?: number; rows?: number; sizes?: string; priority?: boolean; className?: string }
/** Uploaded image with responsive sources, or a woven pattern when there is none. */
export function Cover({ media, seed, index, cols, rows, sizes = '(max-width: 900px) 100vw, 60vw', priority, className = '' }: Props) {
  if (media?.kind === 'video') return <div className={`cover ${className}`}><video src={media.url} muted playsInline controls preload="metadata" aria-label={media.alt || undefined} /></div>;
  return (
    <div className={`cover ${className}`}>
      {media
        ? <img src={media.url} srcSet={media.variants.map((v) => `${v.url} ${v.width}w`).join(', ')} sizes={sizes} width={media.width} height={media.height} alt={media.alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
        : <Pattern seed={seed} index={index} cols={cols} rows={rows} />}
    </div>
  );
}
