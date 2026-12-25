import { useTranslation } from 'react-i18next';
import { reveal } from '@/utils/reveal';

export function Technology() {
  const { t } = useTranslation();
  return (
    <section className="wrap tech">
      <div className="tech-head"><h2>{t('tech.title')}</h2><p className="lead">{t('tech.lead')}</p></div>
      <dl>
        {['interface', 'logic', 'integration', 'data', 'infrastructure'].map((l) => (
          <div key={l} ref={reveal} data-reveal><dt>{t(`layers.${l}.name`)}</dt><dd><ul>{t(`tech.${l}`).split(',').map((x) => <li key={x}>{x.trim()}</li>)}</ul></dd></div>
        ))}
      </dl>
    </section>
  );
}
