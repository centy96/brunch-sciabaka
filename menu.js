/* Senza JavaScript i menù restano leggibili uno sotto l'altro. */
(() => {
  const selector = document.querySelector('.switch');
  const tabs = [...selector.querySelectorAll('a')];
  const panels = tabs.map(tab => document.querySelector(tab.hash));

  function select(index, updateLink = false) {
    selector.style.setProperty('--active', index);
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (updateLink) {
      history.replaceState(history.state, '', tabs[index].hash);
    }
  }

  selector.setAttribute('role','tablist');
  selector.style.setProperty('--count', tabs.length);
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role','tabpanel');
    panels[i].tabIndex = 0;
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      select(i, true);
    });
    tab.addEventListener('keydown', event => {
      const keys = {
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        Home: 0, End: tabs.length - 1
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const next = keys[event.key];
      select(next, true);
      tabs[next].focus({preventScroll:true});
    });
  });
  const linkedTab = () => tabs.findIndex(tab => tab.hash === location.hash);
  const initial = linkedTab();
  select(Math.max(0, initial));
  // Il focus automatico del link non deve incorniciare tutto il menù all'apertura.
  if (initial >= 0) {
    const panel = panels[initial];
    panel.classList.add('direct-link');
    const showFocus = () => panel.classList.remove('direct-link');
    panel.addEventListener('blur', showFocus, {once:true});
    document.addEventListener('keydown', showFocus, {once:true, capture:true});
  }
  window.addEventListener('hashchange', () => {
    const index = linkedTab();
    if (index >= 0) select(index);
  });

  // In assenza di dialog, i collegamenti portano agli elenchi nella pagina.
  const dialog = document.getElementById('varianti');
  if (!dialog.showModal) return;
  const title = dialog.querySelector('h2');
  const list = dialog.querySelector('.variant-list');
  const dismiss = dialog.querySelector('.dismiss');
  let opener;
  document.querySelectorAll('.variants').forEach(link => {
    const source = document.querySelector(link.hash);
    const fillings = source.querySelector('ul');
    source.hidden = true;
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.setAttribute('role', 'button');
    link.querySelector('.hint').textContent = fillings.children.length + ' varianti';
    link.addEventListener('keydown', event => {
      if (event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) link.click();
    });
    link.addEventListener('click', event => {
      event.preventDefault();
      opener = link;
      dialog.dataset.kind = link.dataset.kind;
      title.replaceChildren(link.querySelector('.item-name').cloneNode(true));
      list.replaceChildren(fillings.cloneNode(true));
      dialog.showModal();
      list.scrollTop = 0;
      list.tabIndex = list.scrollHeight > list.clientHeight ? 0 : -1;
      document.documentElement.classList.add('reading');
    });
  });
  dismiss.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('reading');
    opener?.focus({preventScroll:true});
  });
})();
