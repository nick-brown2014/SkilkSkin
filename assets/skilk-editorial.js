(() => {
  const initCases = (root) => {
    root.querySelectorAll('.skilk-cases').forEach((section) => {
      if (section.dataset.railReady) return;
      section.dataset.railReady = 'true';
      const rail = section.querySelector('.skilk-cases__rail');
      section.querySelectorAll('[data-rail]').forEach((button) => {
        button.addEventListener('click', () => {
          const width = rail.querySelector('.skilk-case')?.getBoundingClientRect().width || rail.clientWidth * .8;
          rail.scrollBy({ left: Number(button.dataset.rail) * (width + 10) * 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        });
      });
    });
  };
  initCases(document);
  document.addEventListener('shopify:section:load', (event) => initCases(event.target));
  document.addEventListener('click', (event) => {
    const link = event.target.closest('header-drawer a, menu-drawer a');
    if (!link) return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin || destination.pathname !== location.pathname || !destination.hash) return;
    const drawer = link.closest('header-drawer, menu-drawer');
    const summary = drawer.querySelector('summary');
    drawer.closeMenuDrawer(event, summary);
    summary.setAttribute('aria-expanded', 'false');
  });
  // Explicitly handle shopping anchors, including clicks when the hash is already set.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin || destination.pathname !== location.pathname || !['#choose', '#system'].includes(destination.hash)) return;
    const target = document.getElementById(destination.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    history.replaceState(null, '', destination.hash);
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  });
  if (!customElements.get('skilk-buybar')) customElements.define('skilk-buybar', class extends HTMLElement {
    connectedCallback() {
      this.controller = new AbortController();
      this.observe = () => {
        this.observer?.disconnect();
        this.heroVisible = true;
        this.footerVisible = false;
        this.packsVisible = false;
        this.observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.target.matches('.skilk-hero')) this.heroVisible = entry.isIntersecting;
            if (entry.target.matches('.footer')) this.footerVisible = entry.isIntersecting;
            if (entry.target.matches('.skilk-packs')) this.packsVisible = entry.isIntersecting;
          });
          this.hidden = this.heroVisible || this.footerVisible || this.packsVisible;
        });
        document.querySelectorAll('.skilk-hero,.footer,.skilk-packs').forEach((element) => this.observer.observe(element));
      };
      this.observe();
      document.addEventListener('shopify:section:load', this.observe, { signal: this.controller.signal });
    }
    disconnectedCallback() {
      this.observer?.disconnect();
      this.controller?.abort();
    }
  });
  if (customElements.get('skilk-media-rail')) return;
  customElements.define('skilk-media-rail', class extends HTMLElement {
    connectedCallback() {
      this.button = this.querySelector('[data-ticker-toggle]');
      this.videos = [...this.querySelectorAll('video')];
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)');
      this.controller = new AbortController();
      const options = { signal: this.controller.signal };
      this.paused = false;
      this.hovered = false;
      this.focused = false;
      this.visibleVideos = new Set();
      this.button?.addEventListener('click', () => {
        this.paused = !this.paused;
        this.button.setAttribute('aria-pressed', String(this.paused));
        this.button.textContent = this.paused ? this.button.dataset.play : this.button.dataset.pause;
        this.sync();
      }, options);
      this.querySelectorAll('[data-ticker-step]').forEach((button) => {
        button.addEventListener('click', () => {
          const track = this.querySelector('.skilk-media-ticker__track');
          const animation = track.getAnimations()[0];
          const item = track.querySelector('.skilk-media-ticker__item');
          if (animation && item) {
            const duration = Number(animation.effect.getTiming().duration);
            const distance = item.getBoundingClientRect().width + parseFloat(getComputedStyle(item.parentElement).gap || 0);
            const offset = Number(button.dataset.tickerStep) * duration * distance / (track.scrollWidth / 2);
            animation.currentTime = ((Number(animation.currentTime) + offset) % duration + duration) % duration;
          } else {
            this.querySelector('.skilk-media-ticker__viewport').scrollBy({ left: Number(button.dataset.tickerStep) * (item?.getBoundingClientRect().width || 210), behavior: this.reduced.matches ? 'instant' : 'smooth' });
          }
        }, options);
      });
      this.addEventListener('pointerenter', () => { this.hovered = this.dataset.pauseHover === 'true'; this.sync(); }, options);
      this.addEventListener('pointerleave', () => { this.hovered = false; this.sync(); }, options);
      this.addEventListener('focusin', (event) => { this.focused = event.target !== this.button; this.sync(); }, options);
      this.addEventListener('focusout', (event) => { this.focused = this.contains(event.relatedTarget) && event.relatedTarget !== this.button; this.sync(); }, options);
      document.addEventListener('visibilitychange', () => this.sync(), options);
      this.reduced.addEventListener('change', () => this.sync(), options);
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.isIntersecting ? this.visibleVideos.add(entry.target) : this.visibleVideos.delete(entry.target));
        this.sync();
      }, { threshold: .05 });
      this.videos.forEach((video) => this.observer.observe(video));
      this.sync();
    }
    sync() {
      const stopped = this.paused || this.hovered || this.focused || this.reduced.matches || document.hidden;
      this.classList.toggle('is-paused', stopped);
      this.classList.add('is-enhanced');
      this.videos.forEach((video) => {
        video.controls = this.reduced.matches;
        if (!stopped && this.visibleVideos.has(video)) video.play().catch(() => {});
        else video.pause();
      });
    }
    disconnectedCallback() {
      this.controller?.abort();
      this.observer?.disconnect();
      this.videos?.forEach((video) => video.pause());
    }
  });
})();
