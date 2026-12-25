import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mark } from '@/components/Mark';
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
    setReady(true);

    const onScroll = () => {
      const vh = innerHeight, top = list.getBoundingClientRect().top;
      engine.setExplode((vh * 0.86 - top) / (vh * 0.62));
      // On narrow screens the canvas covers the top half, so the reading line sits lower.
      const line = vh * (innerWidth < 900 ? 0.72 : 0.5);
      let current = -1;
      list.querySelectorAll('li').forEach((li, i) => { if (li.getBoundingClientRect().top < line) current = i; });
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
    return () => { engine.destroy(); size.disconnect(); theme.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove); };
  }, []);

  return (
    <section className="loom">
      <div className="loom-hero">
        <h1 className="display">
          {t('hero.title').split(' ').map((w, i) => <span className="word" key={i}><span style={{ animationDelay: `${i * 55}ms` }}>{w}</span>{' '}</span>)}
        </h1>
        <p className="lead">{t('hero.lead')}</p>
        <div className="actions">
          <Button to={to('contact')}>{t('cta.talk')}</Button>
          <Button to={to('projects')} variant="line">{t('cta.work')}</Button>
        </div>
      </div>
      <div className="loom-stage" data-ready={ready || undefined} aria-hidden="true"><Mark className="loom-fallback" /><canvas ref={canvas} /></div>
      <div className="loom-layers" ref={layers}>
        <h2>{t('layers.title')}</h2>
        <p className="lead">{t('layers.lead')}</p>
        <ol>
          {LAYERS.map((l, i) => (
            <li key={l} data-active={active === i || undefined}><h3>{t(`layers.${l}.name`)}</h3><p>{t(`layers.${l}.text`)}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
