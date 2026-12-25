import { Fragment, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Weave } from '@/components/Weave';
import { Button } from '@/components/Button';
import { useSite } from '@/app/site';
import { WeaveEngine } from '@/features/weaveEngine';

/** Listed top to bottom; the canvas numbers its layers from the ground up. */
const LAYERS = ['interface', 'logic', 'integration', 'data', 'infrastructure'] as const;

/** Hero and the five-layer introduction. Both share one canvas that stays in view while the text scrolls. */
export function Loom() {
  const { t } = useTranslation();
  const { to } = useSite();
  const canvas = useRef<HTMLCanvasElement>(null);
  const layers = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = canvas.current!, list = layers.current!;
    const engine = new WeaveEngine(el, matchMedia('(prefers-reduced-motion: reduce)').matches);
    // The canvas replaces the markup once the last row is tied, or at once if the visitor is already scrolling.
    let live = true;
    const takeOver = () => { if (live) setReady(true); };
    Promise.allSettled(el.parentElement!.querySelector('.weave')!.getAnimations({ subtree: true }).map((a) => a.finished)).then(takeOver);

    const onScroll = () => {
      const vh = innerHeight, top = list.getBoundingClientRect().top;
      if (scrollY > 40) takeOver();
      engine.setExplode((vh * 0.8 - top) / (vh * 0.55));
      // On narrow screens the canvas covers the top half, so the reading line sits lower.
      const line = vh * (innerWidth < 900 ? 0.72 : 0.5);
      let current = -1;
      list.querySelectorAll('ol > li').forEach((li, i) => { if (li.getBoundingClientRect().top < line) current = i; });
      engine.setActive(current < 0 ? -1 : LAYERS.length - 1 - current);
      setActive(current);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      engine.setPointer(x, y, x >= 0 && y >= 0 && x <= b.width && y <= b.height);
    };
    const size = new ResizeObserver(() => { engine.resize(); onScroll(); });
    const theme = new MutationObserver(() => engine.readColours());
    size.observe(el);
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('pointermove', onMove, { passive: true });
    onScroll();
    return () => { live = false; engine.destroy(); size.disconnect(); theme.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove); };
  }, []);

  return (
    <section className="loom">
      <div className="loom-hero">
        <h1 className="display">
          {t('hero.title').split(' ').map((w, i) => <Fragment key={i}><span className="word"><span style={{ animationDelay: `${i * 55}ms` }}>{w}</span></span>{' '}</Fragment>)}
        </h1>
        <p className="lead">{t('hero.lead')}</p>
        <div className="actions">
          <Button to={to('contact')}>{t('cta.talk')}</Button>
          <Button to={to('projects')} variant="line">{t('cta.work')}</Button>
        </div>
        <div className="keep">
          <h2>{t('keep.title')}</h2>
          <ul>{['k1', 'k2', 'k3', 'k4'].map((k) => <li key={k}><strong>{t(`keep.${k}.title`)}</strong><span>{t(`keep.${k}.text`)}</span></li>)}</ul>
        </div>
      </div>
      <div className="loom-stage" data-ready={ready || undefined} aria-hidden="true"><span className="loom-warp" /><Weave /><canvas ref={canvas} /></div>
      <div className="loom-layers" ref={layers}>
        <h2>{t('layers.title')}</h2>
        <p className="lead">{t('layers.lead')}</p>
        <ol>
          {LAYERS.map((l, i) => (
            <li key={l} data-active={active === i || undefined}><h3>{t(`layers.${l}.name`)}</h3><p>{t(`layers.${l}.text`)}</p><ul className="tags">{t(`tech.${l}`).split(',').map((x) => <li key={x}>{x.trim()}</li>)}</ul></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
