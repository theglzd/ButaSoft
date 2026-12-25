let observer: IntersectionObserver | undefined;
/** Ref callback: marks an element once it scrolls into view. CSS does the rest. Without JS nothing is hidden. */
export const reveal = (el: HTMLElement | null) => {
  if (!el || el.dataset.in !== undefined) return;
  observer ??= new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    (e.target as HTMLElement).dataset.in = '';
    observer!.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  observer.observe(el);
  return () => observer!.unobserve(el);
};
