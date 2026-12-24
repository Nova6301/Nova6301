// Runs before the first picture: movement only when the visitor has not asked for less of it.
if (!matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window) document.documentElement.classList.add('mv');
