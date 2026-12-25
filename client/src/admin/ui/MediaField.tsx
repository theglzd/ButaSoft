import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Media } from '@/services/types';
import { useAdmin } from '../context';
import { Failed, Loading, Modal, Pager, State } from './bits';
import { Uploader } from './Uploader';

export type AdminMedia = Omit<Media, 'alt'> & { name: string; alt: Record<string, string>; size: number };
export const Thumb = ({ m }: { m: AdminMedia }) => (m.kind === 'video' ? <video src={m.url} muted preload="metadata" /> : <img src={m.variants[0]?.url ?? m.url} alt={m.alt?.az ?? ''} loading="lazy" />);

export function MediaPicker({ onPick, onClose }: { onPick: (m: AdminMedia) => void; onClose: () => void }) {
  const { t, api } = useAdmin();
  const [page, setPage] = useState(1), [q, setQ] = useState('');
  const { data, isError, refetch } = useQuery({ queryKey: ['media', 'pick', page, q], queryFn: () => api<AdminMedia[]>(`/media?limit=18&page=${page}&q=${encodeURIComponent(q)}`), placeholderData: keepPreviousData });
  return (
    <Modal title={t('chooseMedia')} onClose={onClose}>
      <div className="bar"><input type="search" className="i" placeholder={t('search')} aria-label={t('search')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /><Uploader onDone={(m) => { refetch(); if (m) onPick(m); }} /></div>
      {isError ? <Failed retry={refetch} /> : !data ? <Loading rows={3} /> : data.data.length === 0 ? <State title={t(q ? 'noMatch' : 'emptyTitle')} /> : <ul className="media-grid">{data.data.map((m) => <li key={m._id}><button type="button" onClick={() => onPick(m)}><Thumb m={m} /><span>{m.name}</span></button></li>)}</ul>}
      <Pager meta={data?.meta} onPage={setPage} />
    </Modal>
  );
}

export function MediaField({ value, multiple, onChange }: { value: AdminMedia[]; multiple?: boolean; onChange: (v: AdminMedia[]) => void }) {
  const { t } = useAdmin();
  const [open, setOpen] = useState(false);
  return (
    <div className="mediafield">
      {value.map((m) => <figure key={m._id}><Thumb m={m} /><figcaption><span>{m.name}</span><button type="button" className="b b-text" onClick={() => onChange(value.filter((x) => x._id !== m._id))}>{t('clear')}<span className="sr"> {m.name}</span></button></figcaption></figure>)}
      {(multiple || value.length === 0) && <button type="button" className="b" onClick={() => setOpen(true)}>{t('choose')}</button>}
      {open && <MediaPicker onClose={() => setOpen(false)} onPick={(m) => { setOpen(false); onChange(multiple ? [...value.filter((x) => x._id !== m._id), m] : [m]); }} />}
    </div>
  );
}
