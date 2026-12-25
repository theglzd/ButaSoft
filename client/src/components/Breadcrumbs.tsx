import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Crumb } from '@/app/head';

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const { t } = useTranslation();
  return (
    <nav className="crumbs" aria-label={t('common.breadcrumb')}>
      <ol>{items.map((c) => <li key={c.name}>{c.path ? <Link to={c.path} viewTransition>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
    </nav>
  );
}
