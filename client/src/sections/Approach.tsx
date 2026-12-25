import { useTranslation } from 'react-i18next';
import { reveal } from '@/utils/reveal';

export function Approach() {
  const { t } = useTranslation();
  const words = t('approach.statement').split(' ');
  return (
    <section className="flip approach">
      <div className="wrap">
        <h2 className="statement">{words.map((w, i) => <span key={i} style={{ '--from': `${15 + (i / words.length) * 38}%`, '--to': `${22 + (i / words.length) * 38}%` } as React.CSSProperties}>{w} </span>)}</h2>
        <div className="principles">
          {['p1', 'p2', 'p3'].map((p) => <div key={p} ref={reveal} data-reveal><h3>{t(`approach.${p}.title`)}</h3><p>{t(`approach.${p}.text`)}</p></div>)}
        </div>
      </div>
    </section>
  );
}
