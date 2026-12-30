(function () {
  if (customElements.get('lc-seranit-pallet-calculator')) return;
  customElements.define('lc-seranit-pallet-calculator', class extends HTMLElement {
    connectedCallback() {
      this.areaInput = this.querySelector('[data-area]');
      this.wasteInput = this.querySelector('[data-waste]');
      this.result = this.querySelector('[data-result]');
      this.detail = this.querySelector('[data-detail]');
      this.tiles = this.querySelector('[data-tiles]');
      this.shipping = this.querySelector('[data-shipping]');
      this.total = this.querySelector('[data-total]');
      this.excess = this.querySelector('[data-excess]');
      this.button = this.querySelector('[data-apply]');
      this.currency = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
      this.number = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
      this.abortController = new AbortController();
      try {
        this.palletsByVariant = JSON.parse(this.querySelector('[data-pallet-variants]').textContent);
      } catch (e) {
        this.palletsByVariant = {};
      }
      const opts = { signal: this.abortController.signal };
      this.areaInput.addEventListener('input', () => this.update(), opts);
      this.wasteInput.addEventListener('change', () => this.update(), opts);
      this.button.addEventListener('click', () => this.applyQuantity(), opts);
      document.addEventListener('variant:update', () => requestAnimationFrame(() => this.update()), opts);
      document.addEventListener('change', (event) => {
        if (event.target.closest && event.target.closest('variant-picker')) {
          setTimeout(() => this.update(), 120);
        }
      }, opts);
      this.update();
    }
    disconnectedCallback() {
      this.abortController?.abort();
    }
    currentForm() {
      return document.querySelector('product-form-component form[action*="/cart/add"]') ||
        document.querySelector('product-form-component form') ||
        document.querySelector('form[action*="/cart/add"]');
    }
    chosenVariant() {
      const form = this.currentForm();
      const input = form && form.querySelector('input[name="id"]');
      const id = input && String(input.value);
      return (id && this.palletsByVariant[id]) || Object.values(this.palletsByVariant)[0];
    }
    update() {
      const area = Number(String(this.areaInput.value).replace(',', '.'));
      const data = this.chosenVariant();
      if (!(area > 0) || !data || !(data.area > 0)) {
        this.result.hidden = true;
        this.button.disabled = true;
        this.plannedQty = 0;
        return;
      }
      const percent = Number(this.wasteInput.value) || 0;
      const needed = area * (1 + percent / 100);
      const count = Math.max(1, Math.ceil((needed - 0.000001) / data.area));
      const sqm = count * data.area;
      const tilePrice = count * Number(data.price);
      const freight = count * 15000;
      this.plannedQty = count;
      this.detail.textContent =
        'Benötigt inklusive ' + percent + '% Verschnitt: ' + this.number.format(needed) +
        ' m². Bestellmenge: ' + count + ' volle Palette(n) à ' +
        this.number.format(data.area) + ' m² = ' + this.number.format(sqm) +
        ' m². Mehrmenge: ' + this.number.format(Math.max(0, sqm - needed)) + ' m².';
      this.tiles.textContent = this.currency.format(tilePrice / 100);
      this.shipping.textContent = this.currency.format(freight / 100);
      this.total.textContent = this.currency.format((tilePrice + freight) / 100);
      this.excess.textContent = count > 20 ?
        'Mehr als 20 Paletten: Bitte für ein individuelles Speditionsangebot Kontakt aufnehmen.' : '';
      this.button.disabled = count > 20;
      this.result.hidden = false;
    }
    applyQuantity() {
      if (!this.plannedQty || this.plannedQty > 20) return;
      const form = this.currentForm();
      const input = (form && form.querySelector('input[name="quantity"]')) ||
        document.querySelector('quantity-selector-component input[name="quantity"]');
      if (!input) return;
      input.value = String(this.plannedQty);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      this.button.textContent = 'Palettenmenge übernommen ✓';
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
})();
