// Runs before the first picture: 3D world when the browser can draw it, otherwise the drawn landscape stays.
if ('WebGL2RenderingContext' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.documentElement.classList.add('gl');
