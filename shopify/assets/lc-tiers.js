/* LunaCeram – Mengenstaffel im m²-Rechner (Navarti/AZUVI) */
(function () {
  var MIN_QTY = 10;

  function tiers(el) {
    return {
      t20: parseInt(el.dataset.tier20 || '0', 10) || 0,
      t30: parseInt(el.dataset.tier30 || '0', 10) || 0
    };
  }

  function patch(C) {
    if (C.prototype.lcTierPatched) return;
    C.prototype.lcTierPatched = true;

    var origUpdate = C.prototype.update;
    var origConnected = C.prototype.connectedCallback;

    C.prototype.lcRenderTiers = function () {
      var t = tiers(this);
      if (!t.t20 && !t.t30) return;
      var box = this.querySelector('.lc-calc__tiers');
      if (!box) {
        var row = this.querySelector('.lc-calc__row');
        if (!row) return;
        box = document.createElement('div');
        box.className = 'lc-calc__tiers';
        row.parentNode.insertBefore(box, row);
      }
      var cents = (this.prices && this.prices[this.variantId()]) || 0;
      if (!cents || this.slabArea()) { box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = '<strong>Mengenstaffel (je m², inkl. MwSt.)</strong>' +
        '<span>ab ' + MIN_QTY + ' m²: ' + this.fmt.format(cents / 100) + '</span>' +
        '<span>ab 20 m²: ' + this.fmt.format((cents - t.t20) / 100) + '</span>' +
        '<span>ab 30 m²: ' + this.fmt.format((cents - t.t30) / 100) + '</span>';
    };

    C.prototype.lcTierUpdate = function () {
      var t = tiers(this);
      if (!t.t20 && !t.t30) return;
      this.lcRenderTiers();
      if (this.slabArea()) return;
      var q = this.qty();
      if (!q) return;
      var cents = this.prices[this.variantId()] || 0;
      var disc = q >= 30 ? t.t30 : (q >= 20 ? t.t20 : 0);
      var unit = cents - disc;
      this.totalEl.textContent = this.fmt.format((unit * q) / 100);
      this.unitPriceEl.textContent = 'Einheitspreis bei ' + q + ' m²: ' + this.fmt.format(unit / 100) + ' je m² (Mengenstaffel inklusive).';
      this.detailEl.textContent = 'Preisberechnung auf m²-Basis inklusive Verschnitt und Mengenstaffel. Bei serienabhängiger Kartonabnahme kann die endgültige Liefermenge abweichen.';
      if (q < MIN_QTY) {
        this.estimateEl.textContent = 'Mindestbestellmenge: ' + MIN_QTY + ' m². Bitte Menge erhöhen oder uns kontaktieren.';
        this.apply.disabled = true;
      } else {
        this.estimateEl.textContent = '';
      }
    };

    C.prototype.update = function () {
      origUpdate.apply(this, arguments);
      try { this.lcTierUpdate(); } catch (e) {}
    };

    C.prototype.connectedCallback = function () {
      origConnected.apply(this, arguments);
      try { this.lcRenderTiers(); } catch (e) {}
    };
  }

  function renderExisting() {
    document.querySelectorAll('lc-m2-calculator').forEach(function (el) {
      try { if (el.lcRenderTiers && el.prices) el.lcRenderTiers(); } catch (e) {}
    });
  }

  customElements.whenDefined('lc-m2-calculator').then(function () {
    patch(customElements.get('lc-m2-calculator'));
    renderExisting();
  });
  document.addEventListener('shopify:section:load', renderExisting);
})();
