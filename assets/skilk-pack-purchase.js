if (!customElements.get('skilk-pack-purchase')) {
  customElements.define('skilk-pack-purchase', class extends HTMLElement {
    connectedCallback() {
      this.abortController?.abort();
      this.abortController = new AbortController();
      const select = this.querySelector('[data-plan-select]');
      const choices = this.querySelector('[data-purchase-choices]');
      if (!select || !choices) return;
      const card = this.closest('.skilk-pk');
      const radios = [...choices.querySelectorAll('input[type="radio"]')];
      const oneTimeOption = [...select.options].find((option) => option.value === '');
      const updatePrice = () => {
        const option = select.selectedOptions[0];
        if (!option) return;
        card.querySelector('[data-pack-price]').textContent = option.dataset.price;
        card.querySelector('[data-pack-unit]').textContent = option.dataset.unit;
        const was = card.querySelector('[data-pack-was]');
        if (was) was.hidden = Boolean(option.value);
        const bfNote = card.querySelector('[data-pack-note]');
        if (bfNote) bfNote.hidden = Boolean(option.value);
      };
      const updateChoice = () => {
        const isSubscription = radios.find((radio) => radio.checked)?.value === 'subscription';
        select.disabled = !isSubscription;
        if (isSubscription && !select.value) {
          const firstPlan = [...select.options].find((option) => option.value);
          if (firstPlan) select.value = firstPlan.value;
        }
        if (!isSubscription && oneTimeOption) select.value = '';
        updatePrice();
      };
      if (oneTimeOption) {
        oneTimeOption.hidden = true;
        oneTimeOption.disabled = true;
      }
      choices.querySelectorAll('[data-purchase-choice]').forEach((choice) => { choice.hidden = false; });
      const options = { signal: this.abortController.signal };
      radios.forEach((radio) => radio.addEventListener('change', updateChoice, options));
      select.addEventListener('change', () => {
        const choice = radios.find((radio) => radio.value === (select.value ? 'subscription' : 'one_time'));
        if (choice) choice.checked = true;
        updateChoice();
      }, options);
      window.addEventListener('pageshow', () => {
        window.requestAnimationFrame(() => {
          if (this.isConnected) updateChoice();
        });
      }, options);
      updateChoice();
    }

    disconnectedCallback() {
      this.abortController?.abort();
    }
  });
}
