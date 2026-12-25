if (location.pathname.startsWith('/admin')) import('./admin/main').then((m) => m.start());
else import('./entry-client').then((m) => m.start());
export {};
