/** 8 x 12 unit construction: three convex quarter-arcs, one concave, one knot. See docs/CREATIVE_DIRECTION.md. */
export const Mark = ({ className, title }: { className?: string; title?: string }) => (
  <svg className={className} viewBox="0 0 8 12" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
    <path className="mark-tip" d="M0 0A4 4 0 0 0 4 4H0Z" />
    <path className="mark-body" fillRule="evenodd" d="M0 4H4A4 4 0 1 1 0 8ZM4 6.4L5.6 8L4 9.6L2.4 8Z" />
  </svg>
);
export const Logo = ({ name = 'ButaSoft' }: { name?: string }) => (
  <span className="logo"><Mark className="logo-mark" /><span className="logo-word">{name}</span></span>
);
