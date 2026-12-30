/* LunaCeram – Mindermengen- und Frachtzuschlag unter einer vollen Palette
Regel (Inhaber, 22.11.2026): unter 1 Palette kostet der m² zusätzlich
(2 € Kommission + 350 € ÷ bestellte m² − 350 € ÷ Paletten-m²) × 1,19.
Gesamtzuschlag = (350 × (1 − Menge ÷ Palettenmenge) + 2 × m²) × 1,19.
Der Zuschlag kommt als eigene Position (Produkt "Mindermengen- und Frachtzuschlag",
1,00 € je Einheit) in den Warenkorb und wird bei jeder Warenkorbänderung neu abgeglichen. */
import { CartUpdateEvent } from '@theme/events';

const CFG = {
surchargeVariantId: 60125239837004,
palletEur: 350,
pickEurPerM2: 2,
vat: 1.19,
};

/* Paletten-m² je Hersteller und Format (Inhaber 22.11.2026). Erste passende Zeile gilt.
[Format, Suchmuster in Produkt- + Variantenname oder null, m² pro Palette oder null = unbekannt]
Reihenfolge der Suche: Hersteller -> 2-cm-Werte -> Navarti (Inhaber: "wo nichts steht, Navarti") -> AZUVI */
const T2 = /2\s?cm|20\s?mm|outdoor|hithick|extrem/i;
const RULES = {
azuvi: [
['60X120', T2, 23.04], ['60X120', /steingut/i, null], ['60X120', /oliert/i, 46.08], ['60X120', null, 51.84],
['120X120', /oliert/i, 51.84], ['120X120', null, 57.6],
['30X120', T2, 25.92], ['30X120', null, 72],
['60X60', T2, 21.6], ['60X60', null, 46.08],
['90X90', T2, 21.87], ['90X90', null, 48.6],
['30X60', /steingut/i, 97.2], ['30X60', null, 57.6],
['30X90', null, 85.05], ['40X120', null, 28.8], ['7,5X30', null, 59], ['15X15', null, 70.2],
['25X75', null, 62.88], ['22,5X90', null, 72.9], ['20X120', null, 54], ['23X120', null, 66.24],
['30X180', null, 64.8], ['120X280', null, 67.2], ['5X15', null, 61.56], ['10X60', null, 54],
['100X100', null, 54], ['44X66', null, 46.4],
],
navarti: [
['30X60', /pompeya/i, 69.12], ['30X60', /blancos/i, 86.4], ['30X60', null, 51.84],
['30X90', null, 85.05],
['60X60', /pompeya/i, 57.6], ['60X60', null, 43.2],
['60X120', /mylos/i, 23.76], ['60X120', /street/i, 23.24], ['60X120', /pompeya/i, 57.6], ['60X120', /contract/i, 51.84], ['60X120', null, 46.08],
['90X90', /\bura\b/i, 24.3], ['90X90', /grain\s?stone/i, 21.87], ['90X90', null, 51.84],
['100X100', null, 54], ['120X120', null, 51.84],
],
vitacer: [
['15X90', null, 58.32],
['23X120', /unrekt|presskante/i, 60.39], ['23X120', null, 58.59],
['30X60', null, 86.4], ['33,3X90', null, 59.94],
['60X60', T2, 25.49], ['60X60', null, 50.98],
['60X120', T2, 22.85], ['60X120', /oliert|polished|pulido/i, 50.55], ['60X120', null, 57.12],
['100X100', null, 38.42],
['120X120', /oliert|polished|pulido/i, 50.98], ['120X120', null, 51.84],
],
marcacorona: [
['30X30', null, 27], ['30X60', null, 50.4],
['60X60', T2, 21.6], ['60X60', null, 46.08],
['60X120', T2, 25.2], ['60X120', null, 50.4],
['80X80', T2, 26.88], ['80X80', null, 61.44],
['120X120', null, 57.6], ['120X278', null, 60.048],
],
crz64: [['15X15', null, 80], ['60X120', /lux/i, 42.3], ['60X120', null, 51.84], ['80,2X80,2', null, 46.44]],
energieker: [
['30X120', T2, 25.92], ['60X60', T2, 21.6], ['60X90', T2, 29.16], ['60X120', T2, 21.6], ['80X80', T2, 28.8], ['120X120', T2, 25.92],
],
ape: [['60X120', /impronta/i, 64.8]],
lafenice: [
['30X60', null, 46.08], ['35,7X71,5', null, 48.96], ['40X60', null, 57.6], ['60X60', null, 43.2],
['60X120', null, 50.4], ['71,5X71,5', null, 48.96], ['90X90', null, 72.9], ['120X120', null, 69.12],
],
lafaenza: [['30X60', null, 43.2], ['60X60', null, 43.2], ['60X120', null, 43.2]],
ats: [],
villaceramica: [],
/* 2-cm-Platten ohne eigene Herstellerangabe */
thick: [
['60X60', T2, 21.6], ['60X120', T2, 23.04], ['30X120', T2, 25.92], ['90X90', T2, 21.87],
['80X80', T2, 26.88], ['120X120', T2, 25.92], ['60X90', T2, 29.16],
],
};

function brandKey(vendor) {
const v = String(vendor || '').toLowerCase();
if (v.includes('azuvi')) return 'azuvi';
if (v.includes('navarti')) return 'navarti';
if (v.includes('vitacer')) return 'vitacer';
if (v.includes('marca corona')) return 'marcacorona';
if (v.includes('crz64')) return 'crz64';
if (v.includes('energieker')) return 'energieker';
if (v.includes('ape grupo')) return 'ape';
if (v.includes('la fenice')) return 'lafenice';
if (v.includes('la faenza')) return 'lafaenza';
if (v.includes('(ats)') || v === 'ats') return 'ats';
if (v.includes('villa ceramica')) return 'villaceramica';
return null;
}

function formatKey(title) {
const m = String(title || '').match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)/i);
if (!m) return null;
return { key: (m[1] + 'X' + m[2]).replace(/\./g, ','), a: parseFloat(m[1].replace(',', '.')), b: parseFloat(m[2].replace(',', '.')) };
}

/* Sucht in einer Regelliste: undefined = keine Zeile passt, null = bewusst unbekannt, Zahl = m² */
function lookup(list, key, text) {
for (const [fmt, re, m2] of list || []) {
if (fmt !== key) continue;
if (re && !re.test(text)) continue;
return m2;
}
return undefined;
}

/* Liefert { palletUnits, m2PerUnit, palletM2 } in Warenkorb-Einheiten oder null */
export function palletInfo(vendor, productTitle, variantTitle) {
const brand = brandKey(vendor);
if (!brand) return null;
const text = String(productTitle || '') + ' ' + String(variantTitle || '');
const f = formatKey(variantTitle) || formatKey(productTitle);
if (!f) return null;
const chain = brand === 'azuvi' ? ['azuvi'] : [brand, 'thick', 'navarti', 'azuvi'];
let m2;
for (const b of chain) {
let r = lookup(RULES[b], f.key, text);
if (b === 'azuvi' && brand !== 'azuvi' && r !== undefined) r = lookup(RULES.azuvi.filter((x) => !x[1]), f.key, text);
if (r !== undefined) { m2 = r; break; }
}
if (!m2) return null;
const slab = (f.a * f.b) / 10000;
const m2PerUnit = slab > 1.44 ? slab : 1;
return { palletUnits: Math.round((m2 / m2PerUnit) * 1000) / 1000, m2PerUnit, palletM2: m2 };
}

/* Zuschlag in Euro (brutto) für qty Warenkorb-Einheiten */
export function surchargeEur(qty, info) {
if (!info || !qty || qty <= 0 || qty >= info.palletUnits) return 0;
const m2 = qty * info.m2PerUnit;
const net = CFG.palletEur * (1 - qty / info.palletUnits) + CFG.pickEurPerM2 * m2;
return Math.round(net * CFG.vat * 100) / 100;
}

const fmtEur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const fmtNum = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });

/* ---------- Produktseite: Daten laden, Formular markieren, Rechner erweitern ---------- */
let product = null;

async function loadProduct() {
const m = location.pathname.match(/\/products\/([^/?#]+)/);
if (!m) return null;
try {
const r = await fetch('/products/' + m[1] + '.js');
if (!r.ok) return null;
return await r.json();
} catch (e) { return null; }
}

function productForm() {
return document.querySelector('product-form-component form, form[action*="/cart/add"]');
}

function currentVariant() {
if (!product) return null;
const f = productForm();
const id = f && f.querySelector('[name="id"]') ? String(f.querySelector('[name="id"]').value) : String(product.variants[0].id);
return product.variants.find((v) => String(v.id) === id) || null;
}

function currentInfo() {
const v = currentVariant();
if (!v || !v.price) return null;
return palletInfo(product.vendor, product.title, v.title || v.public_title || '');
}

function setHidden(form, name, value) {
let input = form.querySelector('input[name="' + name + '"]');
if (value == null) { if (input) input.remove(); return; }
if (!input) {
input = document.createElement('input');
input.type = 'hidden';
input.name = name;
form.appendChild(input);
}
input.value = String(value);
}

function markForm() {
const f = productForm();
if (!f || !product) return;
const info = currentInfo();
setHidden(f, 'properties[_lc_pal]', info ? info.palletUnits : null);
setHidden(f, 'properties[_lc_m2]', info ? info.m2PerUnit : null);
/* Express-Kasse (PayPal-Button) umgeht den Warenkorb und damit den Zuschlag: bei diesen Produkten ausblenden */
document.querySelectorAll('.accelerated-checkout-block, shopify-accelerated-checkout, [ref="acceleratedCheckoutButtonContainer"]').forEach((el) => {
el.style.display = info ? 'none' : '';
});
}

function patchCalculator(C) {
if (C.prototype.__lcZuschlag) return;
C.prototype.__lcZuschlag = true;
const base = C.prototype.update;
C.prototype.update = function () {
base.apply(this, arguments);
try { renderSurcharge(this); } catch (e) { /* Rechner läuft ohne Zuschlag weiter */ }
};
}

function renderSurcharge(calc) {
let box = calc.querySelector('.lc-calc__surcharge');
    const info = product ? currentInfo() : null;
    const qty = calc.purchaseQty ? calc.purchaseQty() : 0;
        if (!info || !qty || calc.result.hidden) { if (box) box.hidden = true; return; }
        if (!box) {
            box = document.createElement('div');
                box.className = 'lc-calc__surcharge';
                    box.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px dashed #ced4da;display:grid;gap:2px;font-size:14px';
                        calc.result.appendChild(box);
                            }
                            box.hidden = false;
                                const unitCents = (calc.prices && calc.prices[calc.variantId()]) || 0;
                                const goods = (unitCents * qty) / 100;
                                    const s = surchargeEur(qty, info);
                                    const m2 = qty * info.m2PerUnit;
                                        if (!s) {
                                            box.innerHTML = '<span>Ab einer vollen Palette (' + fmtNum.format(info.palletM2) + ' m²) fällt <strong>kein Mindermengen- und Frachtzuschlag</strong> an.</span>';
                                                return;
                                                }
                                                    const total = goods + Math.ceil(s);
                                                    box.innerHTML =
                                                        '<span>Mindermengen- und Frachtzuschlag (unter 1 Palette à ' + fmtNum.format(info.palletM2) + ' m²): <strong>' + fmtEur.format(Math.ceil(s)) + '</strong></span>' +
                                                            '<span><strong>Gesamt inkl. Zuschlag: <span class="lc-calc__total">' + fmtEur.format(total) + '</span></strong> (entspricht ' + fmtEur.format(total / m2) + ' je m²)</span>' +
                                                                '<small class="lc-calc__note">Der Zuschlag wird automatisch als eigene Position in den Warenkorb gelegt. Ab ' + fmtNum.format(info.palletM2) + ' m² entfällt er.</small>';
                                                                }

                                                                /* ---------- Warenkorb: Zuschlag-Positionen abgleichen ---------- */
                                                                let busy = false;
                                                                let again = false;

                                                                function sectionIds() {
                                                                    return Array.from(document.querySelectorAll('cart-items-component'))
                                                                        .map((el) => el.dataset && el.dataset.sectionId)
                                                                            .filter(Boolean)
                                                                                .join(',');
                                                                                }

                                                                                async function postJson(url, body) {
                                                                                const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
                                                                                    return r.json();
                                                                                    }

                                                                                    async function reconcile() {
                                                                                    if (busy) { again = true; return; }
                                                                                        busy = true;
                                                                                        try {
                                                                                            const cart = await (await fetch('/cart.js')).json();
                                                                                                const want = new Map();
                                                                                                    for (const item of cart.items) {
                                                                                                            if (item.variant_id === CFG.surchargeVariantId || !item.final_price) continue;
                                                                                                                const p = item.properties || {};
                                                                                                                        const pal = parseFloat(p._lc_pal);
                                                                                                                            if (!pal) continue;
                                                                                                                                    const key = String(item.variant_id);
                                                                                                                                        const w = want.get(key) || { qty: 0, info: { palletUnits: pal, m2PerUnit: parseFloat(p._lc_m2) || 1 }, title: item.product_title + (item.variant_title ? ' – ' + item.variant_title : '') };
                                                                                                                                                w.qty += item.quantity;
                                                                                                                                                    want.set(key, w);
                                                                                                                                                        }
                                                                                                                                                            const have = cart.items.filter((i) => i.variant_id === CFG.surchargeVariantId);
                                                                                                                                                                const ops = [];
                                                                                                                                                                    for (const line of have) {
                                                                                                                                                                            const key = String((line.properties || {})._lc_fuer || '');
                                                                                                                                                                                const w = want.get(key);
                                                                                                                                                                                        const units = w ? Math.ceil(surchargeEur(w.qty, w.info)) : 0;
                                                                                                                                                                                            if (line.quantity !== units) ops.push({ type: 'change', id: line.key, quantity: units });
                                                                                                                                                                                                    if (w) w.done = true;
                                                                                                                                                                                                        }
                                                                                                                                                                                                            for (const [key, w] of want) {
                                                                                                                                                                                                                if (w.done) continue;
                                                                                                                                                                                                                        const units = Math.ceil(surchargeEur(w.qty, w.info));
                                                                                                                                                                                                                            if (units > 0) ops.push({ type: 'add', items: [{ id: CFG.surchargeVariantId, quantity: units, properties: { 'Für': w.title, _lc_fuer: key } }] });
                                                                                                                                                                                                                                }
                                                                                                                                                                                                                                    if (!ops.length) return;
                                                                                                                                                                                                                                        let last = null;
                                                                                                                                                                                                                                            const sections = sectionIds();
                                                                                                                                                                                                                                                for (let i = 0; i < ops.length; i++) {
                                                                                                                                                                                                                                                        const op = ops[i];
                                                                                                                                                                                                                                                            const extra = i === ops.length - 1 && sections ? { sections } : {};
                                                                                                                                                                                                                                                                    if (op.type === 'change') last = await postJson('/cart/change.js', Object.assign({ id: op.id, quantity: op.quantity }, extra));
                                                                                                                                                                                                                                                                        else last = await postJson('/cart/add.js', Object.assign({ items: op.items }, extra));
                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                const fresh = await (await fetch('/cart.js')).json();
                                                                                                                                                                                                                                                                                    document.dispatchEvent(new CartUpdateEvent(fresh, 'lc-zuschlag', { source: 'lc-zuschlag', itemCount: fresh.item_count, sections: (last && last.sections) || undefined }));
                                                                                                                                                                                                                                                                                        if (/^\/cart\/?$/.test(location.pathname) && !(last && last.sections)) location.reload();
                                                                                                                                                                                                                                                                                            } catch (e) {
                                                                                                                                                                                                                                                                                                console.warn('[LC Zuschlag]', e);
                                                                                                                                                                                                                                                                                                } finally {
                                                                                                                                                                                                                                                                                                    busy = false;
                                                                                                                                                                                                                                                                                                        if (again) { again = false; reconcile(); }
                                                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                                            }

                                                                                                                                                                                                                                                                                                            document.addEventListener('cart:update', (e) => {
                                                                                                                                                                                                                                                                                                            const src = e.detail && e.detail.data && e.detail.data.source;
                                                                                                                                                                                                                                                                                                                if (src === 'lc-zuschlag') return;
                                                                                                                                                                                                                                                                                                                if (e.detail && e.detail.data && e.detail.data.didError) return;
                                                                                                                                                                                                                                                                                                                    setTimeout(reconcile, 50);
                                                                                                                                                                                                                                                                                                                    });

                                                                                                                                                                                                                                                                                                                    /* ---------- Start ---------- */
                                                                                                                                                                                                                                                                                                                    (async function init() {
                                                                                                                                                                                                                                                                                                                    reconcile();
                                                                                                                                                                                                                                                                                                                        if (!/\/products\//.test(location.pathname)) return;
                                                                                                                                                                                                                                                                                                                        product = await loadProduct();
                                                                                                                                                                                                                                                                                                                            if (!product) return;
                                                                                                                                                                                                                                                                                                                            markForm();
                                                                                                                                                                                                                                                                                                                                document.addEventListener('submit', (e) => {
                                                                                                                                                                                                                                                                                                                                    if (e.target && e.target.matches && e.target.matches('form[action*="/cart/add"]')) markForm();
                                                                                                                                                                                                                                                                                                                                    }, true);
                                                                                                                                                                                                                                                                                                                                        document.addEventListener('variant:update', () => setTimeout(() => {
                                                                                                                                                                                                                                                                                                                                            markForm();
                                                                                                                                                                                                                                                                                                                                                document.querySelectorAll('lc-m2-calculator').forEach((c) => { try { c.update(); } catch (e) {} });
                                                                                                                                                                                                                                                                                                                                                }, 50));
                                                                                                                                                                                                                                                                                                                                                    document.addEventListener('change', (e) => {
                                                                                                                                                                                                                                                                                                                                                        if (e.target && e.target.closest && e.target.closest('variant-picker, .variant-picker')) setTimeout(markForm, 350);
                                                                                                                                                                                                                                                                                                                                                        });
                                                                                                                                                                                                                                                                                                                                                            await customElements.whenDefined('lc-m2-calculator');
                                                                                                                                                                                                                                                                                                                                                            patchCalculator(customElements.get('lc-m2-calculator'));
                                                                                                                                                                                                                                                                                                                                                                document.querySelectorAll('lc-m2-calculator').forEach((c) => { try { c.update(); } catch (e) {} });
                                                                                                                                                                                                                                                                                                                                                                })();
                                                                                                                                                                                                                                                                                                                                                                