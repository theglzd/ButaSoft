import { useTranslation } from 'react-i18next';
import { useSite } from '@/app/site';
import { Button } from '@/components/Button';
import { TileBoard } from '@/components/TileBoard';

/** The one place the accent colour fills the screen: the point where the visitor acts. */
export function Closing() {
  const { t } = useTranslation();
  const { to } = useSite();
  return (
    <section className="closing">
      <div className="wrap closing-grid">
        <div><h2>{t('final.title')}</h2><p className="lead">{t('final.text')}</p><Button to={to('contact')} className="btn-ink">{t('cta.talk')}</Button></div>
        <TileBoard seed="closing" size={6} />
      </div>
    </section>
  );
}
