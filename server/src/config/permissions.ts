export const RESOURCES = ['projects', 'services', 'posts', 'categories', 'testimonials', 'team', 'media', 'messages', 'navigation', 'pages', 'translations', 'settings', 'users', 'roles'] as const;
export type Resource = (typeof RESOURCES)[number];
export type Action = 'read' | 'write' | 'delete';
export type Permission = `${Resource}:${Action}` | 'content:publish';

const NO_DELETE: Resource[] = ['pages', 'settings', 'roles'];
export const PERMISSIONS: Permission[] = [
  ...RESOURCES.flatMap((r) => (NO_DELETE.includes(r) ? (['read', 'write'] as const) : (['read', 'write', 'delete'] as const)).map((a) => `${r}:${a}` as Permission)),
  'content:publish',
];

export const SUPER_ADMIN = 'super_admin';

const all = (rs: Resource[], as: Action[]) => rs.flatMap((r) => as.map((a) => `${r}:${a}` as Permission)).filter((p) => PERMISSIONS.includes(p));

/** Created on first run. Admin and Editor can then be adjusted by a Super Admin. */
export const DEFAULT_ROLES = [
  { key: SUPER_ADMIN, name: 'Super Admin', permissions: ['*'] },
  { key: 'admin', name: 'Admin', permissions: [...all(RESOURCES.filter((r) => r !== 'roles'), ['read', 'write', 'delete']), 'roles:read', 'content:publish'] },
  { key: 'editor', name: 'Editor', permissions: [...all(['projects', 'services', 'posts', 'categories', 'testimonials', 'team', 'media', 'translations'], ['read', 'write']), 'pages:read'] },
];

export const can = (granted: string[], needed: Permission) => granted.includes('*') || granted.includes(needed);
