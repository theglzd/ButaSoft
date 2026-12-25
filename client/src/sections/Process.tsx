import { useTranslation } from 'react-i18next';
import { Accordion } from '@/components/Accordion';

export function Process() {
  const { t } = useTranslation();
  return (
    <section className="wrap process">
      <div className="process-head"><h2>{t('process.title')}</h2><p className="lead">{t('process.lead')}</p></div>
      <Accordion items={['s1', 's2', 's3', 's4', 's5'].map((s) => ({ title: t(`process.${s}.title`), body: <><p>{t(`process.${s}.text`)}</p><p className="process-result"><span>{t('process.result')}</span>{t(`process.${s}.result`)}</p></> }))} />
    </section>
  );
}
