/* Runs before first paint so a saved light theme never flashes dark. */
try {
  if (localStorage.getItem('bs_theme') === 'light') document.documentElement.dataset.theme = 'light';
} catch (e) { /* storage blocked: keep the default */ }
document.documentElement.classList.add('js');
