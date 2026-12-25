import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { BUDGETS } from '@butasoft/shared';
import { useBootstrap, useSite } from '@/app/site';
import { Button } from '@/components/Button';
import { ApiError, request } from '@/services/api';

const FIELDS = ['name', 'email', 'company', 'service', 'budget', 'message', 'consent'] as const;
type Field = (typeof FIELDS)[number];
type Errors = Partial<Record<Field, string>>;
interface Values { name: string; email: string; company: string; service: string; budget: string; message: string; consent: boolean }
const EMPTY: Values = { name: '', email: '', company: '', service: '', budget: '', message: '', consent: false };

/** Mirrors the server's rules so people hear about a problem before sending. The server still decides. */
const check = (v: Values): Errors => ({
  ...(v.name.trim().length < 2 && { name: 'required' }),
  ...(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()) && { email: 'email' }),
  ...(v.message.trim().length < 20 && { message: 'message_short' }), ...(v.message.trim().length > 5000 && { message: 'message_long' }),
  ...(!v.consent && { consent: 'consent' }),
});

export function ContactForm() {
  const { t, i18n } = useTranslation();
  const { lang, to } = useSite();
  const { services } = useBootstrap();
  const [params] = useSearchParams();
  const wanted = params.get('service') ?? '';
  const [v, setV] = useState<Values>({ ...EMPTY, service: services.some((s) => s._id === wanted) ? wanted : '' });
  const [errors, setErrors] = useState<Errors>({});
  const [trap, setTrap] = useState('');
  const shown = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  useEffect(() => { shown.current = performance.now(); }, []);

  const focusFirst = (e: Errors) => { const f = FIELDS.find((x) => e[x]); if (f) form.current?.querySelector<HTMLElement>(`[name="${f}"]`)?.focus(); };
  const send = useMutation<unknown, ApiError>({
    mutationFn: () => request('/public/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, lang, website: trap, elapsed: performance.now() - shown.current }) }),
    onError: (e) => { if (e.fields) { const next = Object.fromEntries(Object.entries(e.fields).filter(([k]) => (FIELDS as readonly string[]).includes(k))) as Errors; setErrors(next); focusFirst(next); } },
  });
  useEffect(() => { if (send.isSuccess) done.current?.focus(); }, [send.isSuccess]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check(v);
    setErrors(found);
    if (Object.keys(found).length) focusFirst(found); else send.mutate();
  };
  const set = <K extends Field>(k: K, value: Values[K]) => { setV({ ...v, [k]: value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); };
  const err = (k: string) => (i18n.exists(`contact.errors.${k}`) ? t(`contact.errors.${k}`) : t('contact.errors.invalid'));
  const aria = (k: Field) => ({ name: k, id: `f-${k}`, 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `e-${k}` : undefined });
  const field = (k: Field, input: ReactNode, optional = false) => (
    <div className={`field field-${k}`}>
      <label htmlFor={`f-${k}`}>{t(`contact.${k}`)}{optional && <span> ({t('contact.optional')})</span>}</label>
      {input}
      {errors[k] && <p className="field-error" id={`e-${k}`}>{err(errors[k])}</p>}
    </div>
  );

  if (send.isSuccess) return (
    <div className="contact-done"><h2 ref={done} tabIndex={-1}>{t('contact.successTitle')}</h2><p className="lead">{t('contact.successText', { email: v.email.trim() })}</p>
      <Button variant="line" onClick={() => { setV(EMPTY); shown.current = performance.now(); send.reset(); }}>{t('contact.again')}</Button></div>
  );
  const problem = send.error && !send.error.fields ? err(send.error.code === 'rate_limited' ? 'rate_limited' : 'network') : Object.values(errors).some(Boolean) ? err('summary') : '';
  return (
    <form ref={form} className="contact-form" onSubmit={submit} noValidate>
      {field('name', <input {...aria('name')} autoComplete="name" required value={v.name} onChange={(e) => set('name', e.target.value)} maxLength={120} />)}
      {field('email', <input {...aria('email')} type="email" autoComplete="email" inputMode="email" required value={v.email} onChange={(e) => set('email', e.target.value)} maxLength={200} />)}
      {field('company', <input {...aria('company')} autoComplete="organization" value={v.company} onChange={(e) => set('company', e.target.value)} maxLength={160} />, true)}
      {field('service', <select {...aria('service')} value={v.service} onChange={(e) => set('service', e.target.value)}><option value="">{t('contact.servicePlaceholder')}</option>{services.map((s) => <option key={s._id} value={s._id}>{s.title}</option>)}</select>)}
      <fieldset className="field field-budget"><legend>{t('contact.budget')}<span> ({t('contact.optional')})</span></legend>
        <div className="chips">{BUDGETS.map((b) => <label key={b}><input type="radio" name="budget" value={b} checked={v.budget === b} onChange={() => set('budget', b)} /><span>{t(`contact.budgets.${b}`)}</span></label>)}</div></fieldset>
      {field('message', <textarea {...aria('message')} rows={6} required placeholder={t('contact.messageHint')} value={v.message} onChange={(e) => set('message', e.target.value)} />)}
      <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label></div>
      <div className="field field-consent">
        <label><input {...aria('consent')} type="checkbox" required checked={v.consent} onChange={(e) => set('consent', e.target.checked)} /><span>{t('contact.consent')}</span></label>
        <Link to={to('privacy')} target="_blank">{t('contact.privacyLink')}<span className="sr"> ({t('common.newTab')})</span></Link>
        {errors.consent && <p className="field-error" id="e-consent">{err('consent')}</p>}
      </div>
      <div className="contact-send"><Button type="submit" disabled={send.isPending} aria-busy={send.isPending}>{t(send.isPending ? 'contact.sending' : 'contact.send')}</Button><p role="alert">{problem}</p></div>
    </form>
  );
}
