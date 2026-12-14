if (!customElements.get('skilk-ingredient-list')) {
  customElements.define(
    'skilk-ingredient-list',
    class extends HTMLElement {
      connectedCallback() {
        this.controller?.abort();
        this.controller = new AbortController();

        const rowsContainer = this.querySelector('[data-ingredient-rows]');
        this.rows = rowsContainer ? Array.from(rowsContainer.querySelectorAll('.skilk-ing')) : [];
        this.toggle = this.querySelector('[data-ingredient-toggle]');
        this.more = this.querySelector('[data-ingredient-more]');
        this.less = this.querySelector('[data-ingredient-less]');
        const count = Number.parseInt(this.dataset.visibleCount, 10);
        this.visibleCount = Number.isFinite(count) && count >= 0 ? count : 4;

        this.rows.forEach((row) => { row.hidden = false; });
        if (this.toggle) this.toggle.hidden = true;
        if (this.more) this.more.hidden = false;
        if (this.less) this.less.hidden = true;
        if (!this.toggle || !this.more || !this.less || this.rows.length <= this.visibleCount) return;

        this.setExpanded(false);
        this.toggle.hidden = false;
        this.toggle.addEventListener('click', () => {
          this.setExpanded(this.toggle.getAttribute('aria-expanded') !== 'true');
        }, { signal: this.controller.signal });

        if (window.Shopify?.designMode) {
          document.addEventListener('shopify:block:select', (event) => {
            const target = event.target;
            if (!(target instanceof Element) || !this.contains(target)) return;
            const selectedRow = target.closest('.skilk-ing') || target.querySelector('.skilk-ing');
            if (selectedRow && this.rows.includes(selectedRow) && selectedRow.hidden) this.setExpanded(true);
          }, { signal: this.controller.signal });
        }
      }

      disconnectedCallback() {
        this.controller?.abort();
      }

      setExpanded(expanded) {
        this.rows.forEach((row, index) => {
          row.hidden = !expanded && index >= this.visibleCount;
        });
        this.toggle.setAttribute('aria-expanded', String(expanded));
        this.more.hidden = expanded;
        this.less.hidden = !expanded;
      }
    }
  );
}
