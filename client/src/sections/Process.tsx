import { useTranslation } from 'react-i18next';
import { reveal } from '@/utils/reveal';

/** Five stages on one thread. Everything is visible at once: the order is the message. */
export function Process() {
  const { t } = useTranslation();
  return (
    <section className="wrap section">
      <div className="head-split"><h2>{t('process.title')}</h2><p className="lead">{t('process.lead')}</p></div>
      <ol className="stages">
        {['s1', 's2', 's3', 's4', 's5'].map((s) => (
          <li key={s} ref={reveal} data-reveal>
            <h3>{t(`process.${s}.title`)}</h3>
            <p>{t(`process.${s}.text`)}</p>
            <p className="stage-result"><span>{t('process.result')}</span>{t(`process.${s}.result`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
