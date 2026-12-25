import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useAdmin } from '../context';
import type { AdminMedia } from './MediaField';

export function Uploader({ onDone }: { onDone: (last?: AdminMedia) => void }) {
  const { t, api, can, toast, fail } = useAdmin();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  if (!can('media:write')) return null;
  const send = async (files: File[]) => {
    setBusy(true);
    let last: AdminMedia | undefined;
    for (const f of files) {
      const form = new FormData();
      form.append('file', f);
      try { last = (await api<AdminMedia>('/media', 'POST', form)).data; toast(t('uploaded')); } catch (e) { fail(e); }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    onDone(files.length === 1 ? last : undefined);
  };
  return <><input ref={input} className="sr" tabIndex={-1} aria-hidden="true" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm" onChange={(e) => send([...(e.target.files ?? [])])} /><button type="button" className="b b-main" disabled={busy} onClick={() => input.current?.click()}><Upload size={16} aria-hidden="true" />{t(busy ? 'uploading' : 'upload')}</button></>;
}
