// Runs before the first picture. gl: the film may run; mv: other movement may run; dark: the night look.
// Night comes by itself with the setting of the device or between 19:00 and 07:00. Only when the visitor presses the button is that choice kept, in this browser and nowhere else.
(() => {
  const root = document.documentElement, dim = matchMedia('(prefers-color-scheme:dark)'); let own = null; try { own = localStorage.getItem('look'); } catch { }
  const auto = () => { const h = new Date().getHours(); return dim.matches || h >= 19 || h < 7; }, set = v => { root.classList.toggle('dark', v); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = v ? '#14181e' : '#eceef0'; for (const b of document.querySelectorAll('.look')) { b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? b.dataset.day : b.dataset.night); } };
  set(own ? own === 'dark' : auto()); dim.addEventListener('change', () => { if (!own) set(auto()); });
  addEventListener('DOMContentLoaded', () => { set(root.classList.contains('dark')); for (const b of document.querySelectorAll('.look')) { b.hidden = false; b.addEventListener('click', () => { own = root.classList.contains('dark') ? 'light' : 'dark'; try { localStorage.setItem('look', own); } catch { } set(own === 'dark'); }); } });
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window) root.classList.add('mv', ...('WebGL2RenderingContext' in window ? ['gl'] : []));
})();
