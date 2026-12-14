if (!customElements.get('skilk-hero-media')) {
  customElements.define('skilk-hero-media', class extends HTMLElement {
    connectedCallback() {
      this.image = this.querySelector('img');
      const width = Number.parseInt(this.dataset.switchWidth, 10) || 760;
      this.media = window.matchMedia(`(max-width: ${width}px)`);
      this.update = () => {
        if (this.image) this.image.alt = this.media.matches ? this.dataset.mobileAlt || '' : this.dataset.desktopAlt || '';
      };
      this.media.addEventListener('change', this.update);
      this.update();
    }
    disconnectedCallback() {
      this.media?.removeEventListener('change', this.update);
    }
  });
}
