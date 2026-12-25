import { useTranslation } from 'react-i18next';
import { SHAPE_PATH, type Shape } from '@/utils/tiles';
import { reveal } from '@/utils/reveal';

const ITEMS: [string, Shape][] = [['k1', 'square'], ['k2', 'leaf'], ['k3', 'quarter'], ['k4', 'knot']];
export function Keep() {
  const { t } = useTranslation();
  return (
    <section className="wrap keep">
      <div className="keep-head"><h2>{t('keep.title')}</h2><p className="lead">{t('keep.lead')}</p></div>
      <ul>
        {ITEMS.map(([k, shape]) => (
          <li key={k} ref={reveal} data-reveal><svg viewBox="0 0 4 4" aria-hidden="true"><path d={SHAPE_PATH[shape]} /></svg><h3>{t(`keep.${k}.title`)}</h3><p>{t(`keep.${k}.text`)}</p></li>
        ))}
      </ul>
    </section>
  );
}
