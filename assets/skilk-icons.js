(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selector = '.skilk-ico[data-sk-icon-motion]';
  const information = ':is(.skilk-std, .skilk-proof, .skilk-stat)';
  let observer;
  let mutations;
  let timer;
  const observed = new Set();
  const pending = new Map();
  const sequence = new WeakMap();

  function cancel(icon) {
    clearTimeout(pending.get(icon));
    pending.delete(icon);
    sequence.set(icon, (sequence.get(icon) || 0) + 1);
  }

  function animate(icon, delay = 0) {
    cancel(icon);
    const current = sequence.get(icon);
    pending.set(icon, setTimeout(() => {
      pending.delete(icon);
      if (sequence.get(icon) !== current || !icon.isConnected || !icon.classList.contains('skilk-ico--visible') || motion.matches || document.body.dataset.skIconMotion !== 'true') return;
      icon.classList.remove('skilk-ico--arrive');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (sequence.get(icon) === current && icon.isConnected && icon.classList.contains('skilk-ico--visible') && !motion.matches && document.body.dataset.skIconMotion === 'true') icon.classList.add('skilk-ico--arrive');
        });
      });
    }, delay));
  }

  function iconsIn(root) {
    if (!(root instanceof Element || root instanceof Document)) return [];
    return [...(root.matches?.(selector) ? [root] : []), ...root.querySelectorAll(selector)];
  }

  function observe(root) {
    if (!observer) return;
    iconsIn(root).forEach((icon) => {
      if (observed.has(icon)) return;
      observed.add(icon);
      observer.observe(icon);
    });
  }

  function unobserve(root) {
    iconsIn(root).forEach((icon) => {
      observer?.unobserve(icon);
      observed.delete(icon);
      cancel(icon);
      icon.classList.remove('skilk-ico--visible', 'skilk-ico--arrive');
    });
  }

  function stop() {
    observer?.disconnect();
    mutations?.disconnect();
    clearInterval(timer);
    pending.forEach(clearTimeout);
    pending.clear();
    observed.forEach(cancel);
    observed.clear();
    observer = mutations = timer = undefined;
    document.querySelectorAll(selector).forEach((icon) => icon.classList.remove('skilk-ico--visible', 'skilk-ico--arrive'));
  }

  function start() {
    stop();
    if (document.hidden || document.body.dataset.skIconMotion !== 'true' || motion.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }, index) => {
        if (isIntersecting) {
          target.classList.add('skilk-ico--visible');
          animate(target, target.closest(information) ? (index % 6) * 160 : 0);
        } else {
          cancel(target);
          target.classList.remove('skilk-ico--visible', 'skilk-ico--arrive');
        }
      });
    }, { threshold: 0.2 });
    observe(document);
    mutations = new MutationObserver((records) => records.forEach((record) => {
      record.removedNodes.forEach(unobserve);
      record.addedNodes.forEach(observe);
    }));
    mutations.observe(document.body, { childList: true, subtree: true });
    timer = setInterval(() => document.querySelectorAll(`${information} ${selector}.skilk-ico--visible`).forEach((icon, index) => animate(icon, (index % 6) * 160)), 8000);
  }

  document.addEventListener('animationend', (event) => {
    if (event.animationName.startsWith('sk-icon-')) event.target.closest('.skilk-ico')?.classList.remove('skilk-ico--arrive');
  });
  document.addEventListener('shopify:section:load', (event) => observe(event.target));
  document.addEventListener('shopify:section:unload', (event) => unobserve(event.target));
  const controls = '.skilk-std, .skilk-proof, .skilk-stat, a, button, summary, [tabindex]:not([tabindex="-1"])';
  function interact(event) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest(controls);
    if (!control || (event.type === 'pointerover' && event.relatedTarget instanceof Node && control.contains(event.relatedTarget))) return;
    iconsIn(control).forEach((icon) => animate(icon));
  }
  document.addEventListener('pointerover', interact);
  document.addEventListener('focusin', interact);
  document.addEventListener('pointerdown', interact);
  document.addEventListener('toggle', (event) => {
    if (event.target instanceof HTMLDetailsElement) {
      const summary = event.target.querySelector(':scope > summary');
      if (summary) iconsIn(summary).forEach((icon) => animate(icon));
    }
  }, true);
  document.addEventListener('visibilitychange', start);
  motion.addEventListener('change', start);
  function init() {
    new MutationObserver(start).observe(document.body, { attributes: true, attributeFilter: ['data-sk-icon-motion'] });
    start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
