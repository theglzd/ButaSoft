import type { Illustration } from '@butasoft/shared';
import { useTranslation } from 'react-i18next';
import { Mark } from './Mark';

/**
 * Interface drawings for the sample concepts. They are pictures made of markup: sized in `em` against the
 * container, translated like any other copy, and hidden from assistive tech because the project text says the same.
 */
type T = (key: string) => string;
const Bar = () => <div className="mk-bar"><Mark /><i /><i /><i /><b /></div>;

function Freight({ t }: { t: T }) {
  const rows: [string, string, string, number][] = [['c1', 'c3', 'late', 58], ['c2', 'c1', 'onway', 74], ['c1', 'c4', 'onway', 31], ['c3', 'c2', 'delivered', 100]];
  return (
    <div className="mk-win"><Bar />
      <div className="mk-freight">
        <div className="mk-list"><strong>{t('ship')}</strong>
          {rows.map(([a, b, s, w], i) => <div key={i} className="mk-row" data-on={i === 0 || undefined}><p>{t(a)}<span>→</span>{t(b)}</p><small data-s={s}>{t(s)}</small><u><i style={{ width: `${w}%` }} /></u></div>)}
        </div>
        <div className="mk-map">
          <svg viewBox="0 0 60 44" preserveAspectRatio="xMidYMid slice">
            <path className="land" d="M-2 12C8 6 14 12 22 8S38 2 46 6s10 0 18-3v44H-2Z" />
            <path className="road" d="M4 34C14 30 16 24 26 25S44 34 58 28M26 25C28 16 38 14 50 12M12 46C16 38 22 36 26 25" />
            <path className="route" d="M50 30C42 33 34 25.500 26 25S16 27 10 32" />
            <path className="rest" d="M10 32L4 34" />
            {[[50, 30], [26, 25], [4, 34], [50, 12]].map(([x, y], i) => <path key={i} className="stop" d={`M${x} ${y! - 1.6}l1.600 1.600l-1.600 1.600l-1.600-1.600Z`} />)}
            <circle cx="14" cy="28.800" r="3.400" className="halo" /><circle cx="14" cy="28.800" r="1.500" className="truck" />
          </svg>
          <div className="mk-card"><small>{t('eta')}</small><strong>14:30</strong><ol><li data-s="ok" /><li data-s="ok" /><li data-s="now" /><li /></ol></div>
        </div>
      </div>
    </div>
  );
}

function Clinic({ t }: { t: T }) {
  return (
    <div className="mk-phones">
      <div className="mk-phone"><strong>{t('pick')}</strong>
        <div className="mk-days">{[12, 13, 14, 15, 16].map((d) => <span key={d} data-on={d === 14 || undefined}>{d}</span>)}</div>
        <small>{t('free')}</small>
        <div className="mk-slots">{['09:00', '09:30', '10:30', '11:00', '12:00', '14:30', '15:00', '16:30', '17:00'].map((h, i) => <span key={h} data-on={h === '14:30' || undefined} data-off={[1, 4, 7].includes(i) || undefined}>{h}</span>)}</div>
        <b className="mk-btn">{t('confirm')}</b>
      </div>
      <div className="mk-phone mk-dark"><Mark />
        <em>14:30</em>
        <div className="mk-push"><i /><div><strong>{t('freed')}</strong><small>14:30</small></div></div>
        <b className="mk-btn">{t('confirm')}</b>
      </div>
    </div>
  );
}

function Orders({ t }: { t: T }) {
  const rows: [string, number, number][] = [['i1', 24, 312], ['i2', 40, 68], ['i3', 60, 54], ['i4', 18, 81]];
  return (
    <div className="mk-win"><Bar />
      <div className="mk-orders">
        <div><strong>{t('last')}</strong>
          {rows.map(([n, q, s]) => <div key={n} className="mk-item"><i data-k={n} /><p>{t(n)}</p><span><s>−</s>{q}<s>+</s></span><b>{s} ₼</b></div>)}
        </div>
        <aside><small>{t('total')}</small><strong>515 ₼</strong><small>{t('limit')}</small><u><i style={{ width: '42%' }} /></u><b className="mk-btn">{t('repeat')}</b></aside>
      </div>
    </div>
  );
}

function Documents({ t }: { t: T }) {
  return (
    <div className="mk-docs">
      <div className="mk-paper"><Mark /><strong>{t('contract')}</strong>{[92, 100, 84, 0, 96, 100, 70, 0, 88, 54].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</div>
      <ol className="mk-chain">
        <li data-s="ok"><p>{t('legal')}</p><small>{t('approved')}</small></li>
        <li data-s="now"><p>{t('finance')}</p><small>{t('waiting')}, {t('days')}</small><em>{t('now')}</em></li>
        <li><p>{t('director')}</p><small>{t('waiting')}</small></li>
      </ol>
    </div>
  );
}

const VIEWS = { freight: Freight, clinic: Clinic, orders: Orders, documents: Documents };
export function ProductMock({ kind }: { kind: Illustration }) {
  const { t } = useTranslation();
  const View = VIEWS[kind];
  return <div className="mock" data-kind={kind} aria-hidden="true"><div className="mock-in"><View t={(k) => t(`mock.${k}`)} /></div></div>;
}
