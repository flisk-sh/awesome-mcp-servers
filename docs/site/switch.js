// The light and dark switch. theme.js has set the choice before the page was drawn.
const theme = document.getElementById('theme');
if (theme) {
  const root = document.documentElement;
  const say = () => theme.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
  theme.hidden = false;
  theme.addEventListener('click', () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    try { localStorage.setItem('theme', root.dataset.theme ?? 'dark'); } catch { /* storage is off: it holds for this page */ }
    say();
  });
  say();
}
