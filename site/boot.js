// Runs before the first picture. gl: the film may run; mv: other movement may run.
if (!matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window) document.documentElement.classList.add('mv', ...('WebGL2RenderingContext' in window ? ['gl'] : []));
