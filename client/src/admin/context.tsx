import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ApiError, request } from '@/services/api';
import type { Paged } from '@/services/types';
import { S, type StringKey } from './strings';

export interface User { id: string; name: string; email: string; role: string; roleName: string; permissions: string[] }
interface Session { accessToken: string; user: User }
type Toast = { id: number; text: string; bad?: boolean };
interface Confirm { title: string; text: string; action: string; cancel?: string; danger?: boolean }
type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface Admin {
  user: User | null; ready: boolean;
  t: (k: StringKey, v?: Record<string, string | number>) => string; lang: 'az' | 'en'; setLang: (l: 'az' | 'en') => void;
  can: (p: string) => boolean;
  api: <T>(path: string, method?: Method, body?: unknown) => Promise<Paged<T>>;
  login: (email: string, password: string) => Promise<void>; logout: () => Promise<void>; changePassword: (current: string, next: string) => Promise<void>;
  toast: (text: string, bad?: boolean) => void; fail: (e: unknown) => void; errorText: (e: unknown) => string; fieldError: (code?: string) => string | undefined;
  confirm: (c: Confirm) => Promise<boolean>;
}
const Ctx = createContext<Admin | null>(null);
export const useAdmin = () => useContext(Ctx)!;

const post = (path: string, body?: unknown, token?: string) => request<Session>(path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: JSON.stringify(body ?? {}) });

export function AdminProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<'az' | 'en'>(() => { try { return localStorage.getItem('bs_admin_lang') === 'en' ? 'en' : 'az'; } catch { return 'az'; } });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ask, setAsk] = useState<(Confirm & { done: (ok: boolean) => void }) | null>(null);
  // The access token lives in memory only. A reload gets a new one through the httpOnly refresh cookie.
  const token = useRef('');
  const refreshing = useRef<Promise<void> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  // Reopened for every message, which puts it above any dialog in the browser's top layer.
  useEffect(() => { const el = tray.current; if (!el) return; if (el.matches(':popover-open')) el.hidePopover(); if (toasts.length) el.showPopover(); }, [toasts]);

  const accept = useCallback((s: Session) => { token.current = s.accessToken; setUser(s.user); }, []);
  const refresh = useCallback(() => (refreshing.current ??= post('/auth/refresh').then((r) => accept(r.data)).finally(() => { refreshing.current = null; })), [accept]);
  useEffect(() => { refresh().catch(() => {}).finally(() => setReady(true)); }, [refresh]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { if (ask) dialog.current?.showModal(); }, [ask]);

  const value = useMemo<Admin>(() => {
    const t: Admin['t'] = (k, v) => { let s: string = S[k]?.[lang === 'az' ? 0 : 1] ?? k; for (const [a, b] of Object.entries(v ?? {})) s = s.replace(`{${a}}`, String(b)); return s; };
    const toast: Admin['toast'] = (text, bad) => { const id = Date.now() + Math.random(); setToasts((x) => [...x.slice(-2), { id, text, bad }]); setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), bad ? 7000 : 3500); };
    const errorText: Admin['errorText'] = (e) => { const k = `e_${e instanceof ApiError ? e.code : 'internal'}`; return t((k in S ? k : 'e_internal') as StringKey); };
    return {
      user, ready, t, lang, toast, errorText,
      setLang: (l) => { setLangState(l); try { localStorage.setItem('bs_admin_lang', l); } catch { /* storage blocked */ } },
      can: (p) => !!user && (user.permissions.includes('*') || user.permissions.includes(p)),
      async api(path, method = 'GET', body) {
        const run = () => request<any>(`/admin${path}`, { method, headers: { Authorization: `Bearer ${token.current}`, ...(body !== undefined && !(body instanceof FormData) && { 'Content-Type': 'application/json' }) }, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) });
        try { return await run(); } catch (e) {
          if (!(e instanceof ApiError) || e.status !== 401) throw e;
          try { await refresh(); } catch (r) { if (r instanceof ApiError && r.status === 401) setUser(null); throw r; }
          return run();
        }
      },
      login: async (email, password) => accept((await post('/auth/login', { email, password })).data),
      logout: async () => { await post('/auth/logout').catch(() => {}); token.current = ''; setUser(null); },
      changePassword: async (current, next) => accept((await post('/auth/password', { current, next }, token.current)).data),
      fail: (e) => toast(errorText(e), true),
      fieldError: (code) => { if (!code) return undefined; const k = `f_${code}`; return t((k in S ? k : 'f_invalid') as StringKey); },
      confirm: (c) => new Promise((done) => setAsk({ ...c, done })),
    };
  }, [user, ready, lang, accept, refresh]);

  const answer = (ok: boolean) => { ask?.done(ok); setAsk(null); };
  return (
    <Ctx value={value}>
      {children}
      {ask && (
        <dialog ref={dialog} className="modal modal-small" aria-labelledby="ask" onCancel={(e) => { e.preventDefault(); answer(false); }}>
          <h2 id="ask">{ask.title}</h2><p>{ask.text}</p>
          <div className="modal-end"><button className="b" autoFocus onClick={() => answer(false)}>{ask.cancel ?? value.t('cancel')}</button><button className={`b ${ask.danger ? 'b-danger' : 'b-main'}`} onClick={() => answer(true)}>{ask.action}</button></div>
        </dialog>
      )}
      <div ref={tray} popover="manual" className="toasts" role="status" aria-live="polite">{toasts.map((x) => <p key={x.id} data-bad={x.bad || undefined}>{x.text}</p>)}</div>
    </Ctx>
  );
}
