/* LunaCeram – m²-Rechner: Aufrunden auf volle Pakete (data-pack = m² je Paket) */
(function () {
  function patch() {
    var C = customElements.get('lc-m2-calculator');
    if (!C) return false;
    if (C.prototype.__lcPack) return true;
    C.prototype.__lcPack = true;
    var baseUpdate = C.prototype.update;
    var basePurchaseQty = C.prototype.purchaseQty;
    C.prototype.packInfo = function () {
      var pack = parseFloat(String(this.dataset.pack || '').replace(',', '.')) || 0;
      if (!pack || this.slabArea()) return null;
      var a = parseFloat(String(this.area.value).replace(',', '.'));
      if (!a || a <= 0) return null;
      var w = parseFloat(this.waste.value) || 0;
      var raw = a * (1 + w / 100);
      var packs = Math.ceil(raw / pack - 1e-9);
      var covered = Math.round(packs * pack * 1000) / 1000;
      return { pack: pack, raw: raw, packs: packs, covered: covered, bill: Math.ceil(covered - 1e-9) };
    };
    C.prototype.update = function () {
      baseUpdate.call(this);
      var p = this.packInfo();
      if (!p) return;
      var cents = this.prices[this.variantId()] || 0;
      this.qtyLabelNode.textContent = 'Bestellmenge: ';
      this.qtyEl.textContent = p.packs;
      this.qtyUnitNode.textContent = ' Pakete (' + this.fmtArea(p.covered) + ' m²)';
      this.priceLabelNode.textContent = 'Warenpreis (ohne Lieferung): ';
      this.totalEl.textContent = this.fmt.format((cents * p.bill) / 100);
      this.detailEl.textContent = 'Benötigt inkl. Verschnitt: ' + this.fmtArea(p.raw) + ' m². Lieferung nur in vollen Paketen à ' + this.fmtArea(p.pack) + ' m²: ' + p.packs + ' Pakete = ' + this.fmtArea(p.covered) + ' m². In den Warenkorb kommen ' + p.bill + ' m².';
    };
    C.prototype.purchaseQty = function () {
      var p = this.packInfo();
      return p ? p.bill : basePurchaseQty.call(this);
    };
    return true;
  }
  if (!patch() && window.customElements) customElements.whenDefined('lc-m2-calculator').then(patch);
})();
