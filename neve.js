/* La neve scorre ai bordi. Sul telefono bastano pochi fiocchi, senza ridisegnare un canvas a ogni fotogramma. */
(() => {
  const neve = document.getElementById('neve');
  const mobile = matchMedia('(max-width: 970px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function refresh() {
    neve.replaceChildren();
    if (reduce.matches) return;
    const count = mobile.matches ? 28 : 84;
    const flakes = document.createDocumentFragment();
    for (let i=0; i<count; i++) {
      const flake = document.createElement('span');
      const crystal = i % (mobile.matches ? 3 : 5) === 0;
      const depth = Math.random();
      const duration = 36 - 17*depth;
      const offset = (i + Math.random()) / count;
      const size = crystal ? 12 + depth*7 : 3 + depth*3;
      const drift = (mobile.matches ? 4 : 20) * (Math.random() > .5 ? 1 : -1);
      if (crystal) flake.className = 'cristallo';
      flake.style.setProperty('--size', size + 'px');
      flake.style.setProperty('--x', Math.random());
      flake.style.setProperty('--drift', drift + 'px');
      flake.style.setProperty('--time', duration + 's');
      flake.style.setProperty('--delay', -duration * offset + 's');
      flake.style.opacity = .3 + depth * .34;
      flakes.append(flake);
    }
    neve.append(flakes);
  }
  mobile.addEventListener('change', refresh);
  reduce.addEventListener('change', refresh);
  refresh();
})();
