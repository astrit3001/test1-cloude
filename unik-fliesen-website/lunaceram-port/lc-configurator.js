  if (!customElements.get('lc-configurator')) {
    const EUR = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    const EUR2 = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
    const NUM = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const clean = (t) => String(t).replace(/\s*[–-]\s*(Preis pro (m²|m2|Stück)|Preis auf Anfrage)\s*$/i, '');
    const short = (c) => String(c).split(' – ')[0].replace(/^Fliesen in /, '').replace('Beton- & Zementoptik', 'Betonoptik');
    const range = (a, b) => (a === b ? EUR.format(a) : EUR.format(a) + ' – ' + EUR.format(b));
    const r100 = (v) => Math.round(v / 100) * 100;
    const SAN_CATS = ['Waschtische', 'Badewannen', 'Duschwannen', 'WC', 'Badmöbel', 'Armaturen', 'Spiegel', 'Waschtischplatten', 'Heizkörper', 'Zubehör'];
    const SAN_TYPE = { Waschbecken: 'Waschtische', Aufsatzwaschbecken: 'Waschtische', Standwaschbecken: 'Waschtische', 'Sanitär': 'Waschtische', Badewanne: 'Badewannen', Badewannen: 'Badewannen', 'WC-Komplettset': 'WC', WC: 'WC', Bidets: 'Bidets', Urinale: 'Urinale', 'Badmöbel': 'Badmöbel', 'Badmöbel-Set': 'Badmöbel', Armaturen: 'Armaturen', Spiegel: 'Spiegel', Waschtischplatten: 'Waschtischplatten', 'Zubehör': 'Zubehör', Waschtische: 'Waschtische', Waschtisch: 'Waschtische', Waschtischkonsolen: 'Waschtische', Waschtischkonsole: 'Waschtische', Duschwannen: 'Duschwannen', Duschwanne: 'Duschwannen', Heizpaneele: 'Heizkörper', 'Heizkörper': 'Heizkörper', 'Badzubehör': 'Zubehör' };
    const LABELS = { projekt: 'Projekt', masse: 'Maße', ausstattung: 'Ausstattung', fliesen: 'Fliesen', sanitaer: 'Sanitär', arbeitsplatte: 'Arbeitsplatte', leistung: 'Leistung', anfrage: 'Übersicht' };
    const UNIT = { pauschal: '', m2_boden: '/m² Boden', m2_wand: '/m² Wand', m2_fliesen: '/m² Fliesenfläche', m2_rest: '/m² Wand ohne Fliesen', m2_decke: '/m² Decke' };
    const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
    // Nur geladen, wenn ein Sanitärprodukt ein 3D-Modell hat
    const GLTF_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm';
    let gltfLoad = null;
    // Farbe/Oberfläche aus Produkt- und Variantenname (spanische Herstellerbezeichnungen inklusive)
    const prodColor = (t) => {
      const c = [
        [/kupfer|copper|cobre|rouge|terracotta|terra|cotta|teja/i, 0xa8644a], [/altgold|gold|oro/i, 0xc8a04e], [/silber|silver|plata|chrom|edelstahl|inox|titan/i, 0xc9ccce],
        [/gun ?metal|lead|steel art/i, 0x5b5d60], [/cobalt|steel blue|blau|azul|blue/i, 0x3f5f86], [/sage|olivine|grün|verde|green|oliv/i, 0x8d9a7a],
        [/schwarz|negro|black|nero|night/i, 0x2b2a29], [/anthrazit|antracita|anthracite|graphit|grafito/i, 0x47484b],
        [/taupe|vis[oó]n|moka|mocha|tortora|emperador/i, 0x8f8172], [/beige|arena|sand|crema|cream|marfil|hueso|bone|botticino|natural/i, 0xd8cbb5],
        [/light grey|perla|pearl/i, 0xc4c3bf], [/grau|gris|grey|gray|grigio|cemento|cement|slate|pizarra/i, 0x8c8a87],
        [/eiche|roble|holz|nuss|nogal|walnut|teak|oak|wood/i, 0x8a6a48],
        [/weiß|weiss|blanco|blanca|white|bianco|statuario|marble|velvet|amani|carrara/i, 0xf7f6f3],
      ].find((e) => e[0].test(t));
      return c ? c[1] : null;
    };
    let threeLoad = null;

    // 3D-Raum (Puppenhaus-Ansicht): Wände zeigen nach innen und werden von außen ausgeblendet,
    // Fliesen werden als 2×2-Block (gespiegelt, gegen sichtbare Wiederholung) im echten Format gekachelt.
    // Sanitärobjekte hängen an einer Wand (wall + pos = Mitte entlang der Wand) und lassen sich verschieben.
    const ITEM_NAMES = { wc: 'WC', bidet: 'Bidet', urinal: 'Urinal', shower: 'Dusche', tub: 'Badewanne', vanity: 'Waschtisch', radiator: 'Handtuchheizkörper', fan: 'Lüfter', door: 'Tür', window: 'Fenster' };
    const WALL_NAMES = { back: 'Rückwand', front: 'Vorderwand', left: 'linke Wand', right: 'rechte Wand' };
    const CONN_COLORS = { KW: '#1f6fd1', WW: '#d12f2f', MW: '#8a3fd1', AW: '#555555', HZ: '#c2185b', E: '#e09a00' };
    const CONN_NAMES = { KW: 'Kaltwasser', WW: 'Warmwasser', MW: 'Mischwasser', AW: 'Abwasser', HZ: 'Heizung', E: 'Elektro' };
    const JOINT_TXT = { ok: 'Fugen laufen in den Boden durch', near: 'Fugen laufen fast durch (wenige mm Versatz)', no: 'Fugen laufen nicht durch', shift: 'Raster an Armatur ausgerichtet' };
    const fmtM = (v) => Math.max(0, v).toFixed(2).replace('.', ',') + ' m';
    const cm = (v) => Math.round(v * 1000) / 10;
    const cmT = (v) => String(cm(v)).replace('.', ',');
    const GROUT = 0.2; // Fugenbreite in cm
    const SOCKEL = 0.08; // Sockelhöhe in m
    const MODES = ['full', 'half', 'sockel', 'none'];
    const PATTERN_NAMES = { standard: 'normal (Raster)', halb: 'Halbverband', stack: 'Stripes senkrecht', fisch: 'Fischgrät 45°', fisch90: 'Fischgrät 90°' };
    const ZONE_NAMES = { vorwand: 'Vorwand WC (Front & Ablage)', dusche: 'Duschrückwand', 'dusche-seite': 'Dusch-Seitenwand', duschboden: 'Duschboden (bodengleich)', waschtisch: 'Wand hinter Waschtisch', wc: 'Wand hinter WC', back: 'ganze Rückwand', right: 'ganze rechte Wand', front: 'ganze Vorderwand', left: 'ganze linke Wand' };
    const MODE_NAMES = { full: 'raumhoch', half: 'halbhoch (1,20 m)', sockel: 'nur Sockel (8 cm)', none: 'ohne Fliesen' };
    // Bewegungsflächen & Abstände für die automatische Planung (Richtwerte; VDI 6000: 80 × 75 cm vor dem WC)
    const PLAN = { shower: { side: 0, front: 0.75 }, tub: { side: 0, front: 0.75 }, wc: { side: 0.2, front: 0.75 }, bidet: { side: 0.2, front: 0.75 }, urinal: { side: 0.2, front: 0.75 }, vanity: { side: 0.05, front: 0.75 }, radiator: { side: 0.05, front: 0 }, fan: { side: 0, front: 0 } };
    // Symmetrische Verlegung: Abstand der ersten Fuge vom Wandanfang, so dass beide Randstücke gleich und möglichst groß sind
    const tileStart = (len, t) => {
      const m = (v) => ((v % t) + t) % t;
      const a = m(len / 2), b = m(len / 2 - t / 2);
      return (a < 0.001 ? t : a) >= (b < 0.001 ? t : b) ? a : b;
    };
    // Deckenhöhe an Punkt (x, z): bei Dachschräge steigt sie vom Kniestock k über die Tiefe d bis zur Raumhöhe
    const ceilY = (s, x, z) => {
      const sl = s.slope;
      if (!sl) return s.h;
      const dist = { back: z, front: s.b - z, left: x, right: s.l - x }[sl.side];
      return Math.min(s.h, sl.k + ((s.h - sl.k) * dist) / Math.max(0.01, sl.d));
    };
    // Wände: [Länge, Mitte x, Mitte z, Drehung, Punkt entlang der Wand (u ab Wandmitte) -> [x, z]]; Normale zeigt in den Raum
    const wallDefs = (s) => [
      [s.l, s.l / 2, 0, 0, (u) => [s.l / 2 + u, 0], 'back'],
      [s.l, s.l / 2, s.b, Math.PI, (u) => [s.l / 2 - u, s.b], 'front'],
      [s.b, 0, s.b / 2, Math.PI / 2, (u) => [0, s.b / 2 - u], 'left'],
      [s.b, s.l, s.b / 2, -Math.PI / 2, (u) => [s.l, s.b / 2 + u], 'right'],
    ];
    // Geflieste Wandfläche bis Höhe wh, unter einer Dachschräge entsprechend weniger
    const wallArea = (s, wh) => wallDefs(s).reduce((sum, [len, , , , at]) => {
      const n = 60;
      let a = 0;
      for (let i = 0; i < n; i++) { const p = at(-len / 2 + ((i + 0.5) * len) / n); a += (Math.min(wh, ceilY(s, p[0], p[1])) * len) / n; }
      return sum + a;
    }, 0);
    class LcRoom3D {
      constructor(box) {
        this.box = box;
        this.stage = box.querySelector('[data-3d-stage]');
        this.hint = box.querySelector('[data-3d-hint]');
        this.moveBtn = box.querySelector('[data-3d-move]');
        this.tex = {};
        this.key = '';
        this.items = [];
        this.place = {};
        this.moveMode = false;
        this.showDims = true;
        this.active = null;
        this.view = { theta: -0.65, phi: 1.0, zoom: 1 };
        this.mode = '3d';
        const modeBtn = box.querySelector('[data-3d-mode]');
        modeBtn.addEventListener('click', () => {
          this.mode = this.mode === '3d' ? '2d' : '3d';
          modeBtn.textContent = this.mode === '3d' ? '2D-Grundriss' : '3D-Ansicht';
          this.box.classList.toggle('is-2d', this.mode === '2d');
          if (this.persp) this.camera = this.mode === '2d' ? this.ortho : this.persp;
          this.hint.hidden = false;
          this.hint.textContent = this.mode === '2d' ? (this.size && this.size.plain ? 'Grundriss von oben' : 'Grundriss von oben · Objekte ziehen zum Verschieben') : 'Ziehen zum Drehen';
          this.render();
        });
        this.extra = { door: true, window: false };
        this.snapOn = true;
        this.wallMode = {};
        this.tileOv = { back: {}, front: {}, left: {}, right: {} };
        this.editWalls = false;
        const wallsBtn = box.querySelector('[data-3d-walls]');
        wallsBtn.addEventListener('click', () => {
          this.editWalls = !this.editWalls;
          wallsBtn.setAttribute('aria-pressed', this.editWalls);
          this.hint.hidden = false;
          this.hint.textContent = this.editWalls ? 'Fliese anklicken: entfernen oder wieder einsetzen' : 'Ziehen zum Drehen';
        });
        this.showZones = false;
        const zonesBtn = box.querySelector('[data-3d-zones]');
        zonesBtn.addEventListener('click', () => {
          this.showZones = !this.showZones;
          zonesBtn.setAttribute('aria-pressed', this.showZones);
          if (this.state && this.T) { this.build(this.state); this.render(); }
        });
        box.querySelector('[data-3d-auto]').addEventListener('click', () => this.autoPlan());
        const snapBtn = box.querySelector('[data-3d-snap]');
        snapBtn.addEventListener('click', () => { this.snapOn = !this.snapOn; snapBtn.setAttribute('aria-pressed', this.snapOn); });
        box.querySelector('[data-3d-print]').addEventListener('click', () => this.print(this.meta ? this.meta() : { title: 'Badplanung', facts: [] }));
        box.querySelectorAll('[data-3d-extra]').forEach((b) => b.addEventListener('click', () => {
          const k = b.getAttribute('data-3d-extra');
          this.extra[k] = !this.extra[k];
          b.setAttribute('aria-pressed', this.extra[k]);
          if (this.state && this.T) { this.build(this.state); this.render(); }
          if (this.onLayout) this.onLayout();
        }));
        this.showCards = true;
        const cardsBtn = box.querySelector('[data-3d-cards]');
        cardsBtn.addEventListener('click', () => {
          this.showCards = !this.showCards;
          cardsBtn.setAttribute('aria-pressed', this.showCards);
          this.render();
        });
        const dimsBtn = box.querySelector('[data-3d-dims]');
        dimsBtn.addEventListener('click', () => {
          this.showDims = !this.showDims;
          dimsBtn.setAttribute('aria-pressed', this.showDims);
          if (this.dimsG) this.dimsG.visible = this.showDims;
          this.itemDims();
          this.render();
        });
        box.querySelectorAll('[data-3d-zoom]').forEach((b) => b.addEventListener('click', () => { this.view.zoom = Math.min(2.2, Math.max(0.6, this.view.zoom * (b.getAttribute('data-3d-zoom') === '1' ? 1.2 : 1 / 1.2))); this.render(); }));
        box.querySelector('[data-3d-reset]').addEventListener('click', () => {
          this.view = { theta: -0.65, phi: 1.0, zoom: 1 };
          this.place = {};
          this.active = null;
          this.autoNotes = null;
          this.wallMode = {};
          this.tileOv = { back: {}, front: {}, left: {}, right: {} };
          if (this.state) { this.build(this.state); if (this.onLayout) this.onLayout(); }
          this.render();
        });
        box.querySelector('[data-3d-save]').addEventListener('click', () => this.save());
        this.moveBtn.addEventListener('click', () => {
          this.moveMode = !this.moveMode;
          this.moveBtn.setAttribute('aria-pressed', this.moveMode);
          this.stage.classList.toggle('is-move', this.moveMode);
          this.hint.hidden = false;
          this.hint.textContent = this.moveMode ? 'Objekt antippen und an die gewünschte Wand ziehen' : 'Ziehen zum Drehen';
        });
      }
      init() {
        if (this.ready) return this.ready;
        this.ready = (threeLoad = threeLoad || import(THREE_URL)).then((T) => {
          this.T = T;
          const r = this.renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
          r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          r.outputColorSpace = T.SRGBColorSpace;
          r.toneMapping = T.ACESFilmicToneMapping;
          r.toneMappingExposure = 1.05;
          this.stage.appendChild(r.domElement);
          this.scene = new T.Scene();
          this.scene.background = new T.Color(0xf3efe8);
          this.scene.add(new T.HemisphereLight(0xffffff, 0xb9b1a4, 1.6));
          const sun = new T.DirectionalLight(0xffffff, 1.6);
          sun.position.set(-3, 6, 5);
          this.scene.add(sun);
          this.persp = this.camera = new T.PerspectiveCamera(42, 1, 0.05, 100);
          this.ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
          this.ray = new T.Raycaster();
          this.ray.params.Line.threshold = 0.02;
          this.bindPointer(r.domElement);
          new ResizeObserver(() => this.render()).observe(this.stage);
          this.hint.textContent = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ? 'Ziehen zum Drehen · Objekte antippen und ziehen zum Verschieben' : 'Ziehen zum Drehen · Objekte mit der Maus verschieben';
        }).catch(() => {
          this.hint.textContent = '3D-Vorschau ist in diesem Browser leider nicht verfügbar.';
          throw new Error('3d');
        });
        return this.ready;
      }
      ndc(e) {
        const rc = this.renderer.domElement.getBoundingClientRect();
        return new this.T.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      }
      pick(e) {
        if (!this.items.length) return null;
        this.ray.setFromCamera(this.ndc(e), this.camera);
        // Glas nur greifen, wenn dahinter nichts Festes liegt (sonst wäre das WC hinter der Duschwand nicht greifbar)
        const shown = (x) => { for (; x; x = x.parent) if (!x.visible) return false; return true; };
        const hits = this.ray.intersectObjects(this.items, true).filter((h) => shown(h.object));
        const hit = hits.find((h) => !h.object.material.transparent) || hits[0];
        let o = hit && hit.object;
        while (o && !o.userData.key) o = o.parent;
        return o || null;
      }
      floorPoint(e) {
        const T = this.T;
        this.ray.setFromCamera(this.ndc(e), this.camera);
        return this.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3());
      }
      bindPointer(el) {
        let last = null, drag = null;
        el.addEventListener('pointerdown', (e) => {
          this.hint.hidden = true;
          drag = !this.editWalls && (e.pointerType === 'mouse' || this.moveMode) ? this.pick(e) : null;
          if (drag) this.highlight(drag, true); else last = e;
          el.setPointerCapture(e.pointerId);
        });
        el.addEventListener('pointermove', (e) => {
          if (drag) {
            const p = this.floorPoint(e);
            if (!p) return;
            const s = this.size;
            const d = { back: p.z, front: s.b - p.z, left: p.x, right: s.l - p.x };
            const wall = Object.keys(d).reduce((a, k) => (d[k] < d[a] ? k : a), 'back');
            // Frei im Raum: Objektmitte folgt dem Zeiger, nahe der Wand (< 15 cm) rastet es an der Wand ein
            const dist = d[wall] - drag.userData.d / 2;
            let pos = wall === 'back' || wall === 'front' ? p.x : p.z;
            if (this.snapOn && this.joints && !drag.userData.wallOnly) pos = this.snapPos(drag, wall, pos);
            drag.userData.place = { wall, pos, dist: dist < 0.15 || drag.userData.wallOnly ? 0 : dist };
            this.put(drag);
            this.active = drag.userData.key;
            this.itemDims();
            this.render();
            return;
          }
          if (!last) {
            if (e.pointerType === 'mouse') el.style.cursor = this.pick(e) ? 'move' : '';
            return;
          }
          if (this.mode === '2d') return;
          this.view.theta -= (e.clientX - last.clientX) * 0.008;
          // Am Handy nur seitlich drehen, damit die Seite weiter scrollbar bleibt
          if (e.pointerType === 'mouse' || this.moveMode) this.view.phi = Math.min(1.45, Math.max(0.25, this.view.phi - (e.clientY - last.clientY) * 0.006));
          last = e;
          this.render();
        });
        let down = null;
        el.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; }, true);
        const up = (e) => {
          if (drag) {
            this.place[drag.userData.key] = Object.assign({}, drag.userData.place);
            this.highlight(drag, false);
            // Duschbereich wird raumhoch gefliest – Wände nach dem Verschieben der Dusche neu aufbauen
            if (drag.userData.key === 'shower') this.build(this.state);
            this.renderChecks();
            this.render();
            if (this.onLayout) this.onLayout();
          } else if (this.editWalls && down && e && e.type === 'pointerup' && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) {
            this.ray.setFromCamera(this.ndc(e), this.camera);
            const hit = this.ray.intersectObjects(this.wallMeshes || [], false)[0];
            if (hit) this.toggleTile(hit);
          }
          last = null; drag = null; down = null;
        };
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('wheel', (e) => { e.preventDefault(); this.view.zoom = Math.min(2.2, Math.max(0.6, this.view.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1))); this.render(); }, { passive: false });
      }
      highlight(o, on) {
        o.traverse((m) => {
          if (!m.material || !m.material.emissive) return;
          if (m.userData.em === undefined) m.userData.em = m.material.emissive.getHex();
          m.material.emissive.setHex(on ? 0x5a3d10 : m.userData.em);
        });
      }
      set(state) {
        const key = JSON.stringify(state);
        if (key === this.key) return;
        this.key = key;
        this.state = state;
        this.init().then(() => { this.build(state); this.render(); }, () => {});
      }
      // Fliesentextur: Block aus 4 × 4 (schmale Formate 4 × 8) Platten.
      // Mit gepflegten Plattenmotiven (Metafeld textur_3d): Motive gemischt wie beim Verlegen – jedes gleich oft,
      // nie dasselbe direkt nebeneinander, teils um 180° gedreht.
      // Ohne Motive: jede Platte ein anderer Ausschnitt des Fliesenbilds, zufällig gespiegelt, leicht variiert.
      // Raster = Fliese + 2-mm-Fuge, daher stimmen Fugenbild, Maße und Pläne weiterhin exakt.
      texture(t) {
        const id = t ? t.url + '|' + (t.motifs || []).join(',') + '|' + t.w + '|' + t.h + (t.outdoor ? '|o' : '') + (t.flat ? '|f' + t.rgb : '') : 'none';
        if (this.tex[id]) return this.tex[id];
        const T = this.T;
        const tw = t ? Math.max(t.w, t.h) : 60, th = t ? Math.min(t.w, t.h) : 60;
        const pw = tw + GROUT, ph = th + GROUT;
        const cols = 4, rows = tw / th >= 3 ? 8 : 4;
        const px = 384 / pw;
        const W = Math.round(pw * px), H = Math.round(ph * px);
        const cv = document.createElement('canvas');
        cv.width = W * cols; cv.height = H * rows;
        const ctx = cv.getContext('2d');
        // Terrasse: breitere, kontrastreiche Fuge (Außenplatten werden mit ca. 5 mm Fuge verlegt)
        const outd = !!(t && t.outdoor), grout = outd ? Math.max(3, 0.5 * px) : Math.max(2.5, GROUT * px, 0.012 * Math.min(W, H)); // innen min. 1,2 % der Plattenbreite, sonst verschwindet die Fuge in der verkleinerten 3D-Ansicht
        // Produktfotos mit weißem Rand (Fliese auf weißem Hintergrund): Rand abschneiden, sonst entstehen weiße Balken in 3D
        const trimWhite = (im) => {
          try {
            const s = 64, c = document.createElement('canvas'); c.width = s; c.height = s;
            const x = c.getContext('2d'); x.drawImage(im, 0, 0, s, s);
            const d = x.getImageData(0, 0, s, s).data;
            const wh = (X, Y) => { const i = (Y * s + X) * 4; return d[i] > 236 && d[i + 1] > 236 && d[i + 2] > 236; };
            const rowW = (Y) => { let n = 0; for (let X = 0; X < s; X++) if (wh(X, Y)) n++; return n / s > 0.9; };
            const colW = (X) => { let n = 0; for (let Y = 0; Y < s; Y++) if (wh(X, Y)) n++; return n / s > 0.9; };
            let y0 = 0, y1 = s - 1, x0 = 0, x1 = s - 1;
            while (y0 < y1 && rowW(y0)) y0++;
            while (y1 > y0 && rowW(y1)) y1--;
            while (x0 < x1 && colW(x0)) x0++;
            while (x1 > x0 && colW(x1)) x1--;
            if (y0 === 0 && x0 === 0 && y1 === s - 1 && x1 === s - 1) return im;
            if (x1 - x0 < s * 0.25 || y1 - y0 < s * 0.25) return im;
            const m = 1.5, sx = (x0 + m) / s * im.width, sy = (y0 + m) / s * im.height;
            const sw = (x1 - x0 + 1 - 2 * m) / s * im.width, sh = (y1 - y0 + 1 - 2 * m) / s * im.height;
            const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(sw)); o.height = Math.max(1, Math.round(sh));
            o.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, o.width, o.height);
            return o;
          } catch (e) { return im; }
        };
        const draw = (img, motifs) => {
          // fester Zufall je Fliese, damit die Wand bei jedem Neuaufbau gleich aussieht
          let seed = 7;
          for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) >>> 0;
          const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
          let lum = 0.85;
          ctx.fillStyle = '#ddd8d0';
          ctx.fillRect(0, 0, cv.width, cv.height);
          if (motifs && motifs.length) {
            ctx.drawImage(motifs[0], 0, 0, 1, 1);
            const px1 = ctx.getImageData(0, 0, 1, 1).data;
            lum = (0.3 * px1[0] + 0.59 * px1[1] + 0.11 * px1[2]) / 255;
            let deck = [];
            const grid = [];
            for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
              if (!deck.length) { deck = motifs.map((_, k) => k); for (let k = deck.length - 1; k > 0; k--) { const r = Math.floor(rnd() * (k + 1)); [deck[k], deck[r]] = [deck[r], deck[k]]; } }
              // Nachbarn links/oben und – weil sich der Block wiederholt – über die Blockkante rechts/unten
              const nb = [i ? grid[j * cols + i - 1] : -1, j ? grid[(j - 1) * cols + i] : -1, i === cols - 1 ? grid[j * cols] : -1, j === rows - 1 ? grid[i] : -1];
              const free = (k) => nb.slice(0, motifs.length < 3 ? 1 : 4).indexOf(k) < 0;
              let pick = deck.findIndex(free), m;
              if (pick > -1) m = deck.splice(pick, 1)[0];
              else { const alt = motifs.map((_, k) => k).filter(free); m = alt.length ? alt[Math.floor(rnd() * alt.length)] : deck.shift(); }
              grid.push(m);
              const im = motifs[m], ia = im.width / im.height, ta = W / H;
              const sw = ia > ta ? im.height * ta : im.width, sh = ia > ta ? im.height : im.width / ta;
              const rot = rnd() < 0.5;
              ctx.save();
              ctx.translate(i * W + (rot ? W : 0), j * H + (rot ? H : 0));
              ctx.scale(rot ? -1 : 1, rot ? -1 : 1);
              ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, W, H);
              ctx.restore();
            }
          } else if (t && t.flat) {
            // Einfarbig in der Farbe laut Farbname der Variante, je Platte leicht variiert (kein Foto nötig)
            const c = t.rgb;
            lum = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
            for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
              const f = 1 + (rnd() - 0.5) * 0.06;
              ctx.fillStyle = 'rgb(' + Math.min(255, Math.round(c[0] * f)) + ',' + Math.min(255, Math.round(c[1] * f)) + ',' + Math.min(255, Math.round(c[2] * f)) + ')';
              ctx.fillRect(i * W, j * H, W, H);
            }
          } else if (img) {
            img = trimWhite(img);
            // Mittlere Helligkeit des Fliesenbilds: helle Fliese -> dunklere Fuge und umgekehrt
            ctx.drawImage(img, 0, 0, 1, 1);
            const px1 = ctx.getImageData(0, 0, 1, 1).data;
            lum = (0.3 * px1[0] + 0.59 * px1[1] + 0.11 * px1[2]) / 255;
            const ia = img.width / img.height, ta = W / H;
            const cw = ia > ta ? img.height * ta : img.width, ch = ia > ta ? img.height : img.width / ta;
            for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
              const k = 0.55 + rnd() * 0.3, sw = cw * k, sh = ch * k;
              const sx = rnd() * (img.width - sw), sy = rnd() * (img.height - sh);
              const fx = rnd() < 0.5, fy = rnd() < 0.5;
              ctx.save();
              ctx.translate(i * W + (fx ? W : 0), j * H + (fy ? H : 0));
              ctx.scale(fx ? -1 : 1, fy ? -1 : 1);
              ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
              ctx.restore();
              const v = (rnd() - 0.5) * 0.08;
              ctx.fillStyle = v > 0 ? 'rgba(255,255,255,' + v + ')' : 'rgba(0,0,0,' + -v + ')';
              ctx.fillRect(i * W, j * H, W, H);
            }
          }
          // Innen: Fuge immer ca. 30 % heller bzw. dunkler als die Fliese, damit das Fugenbild bei jeder Helligkeit sichtbar bleibt
          const gv = Math.round(255 * Math.max(0, Math.min(1, lum > 0.5 ? Math.min(0.52, lum - 0.35) : lum + 0.3)));
          ctx.fillStyle = outd ? (lum > 0.35 ? 'rgba(105,99,91,.9)' : 'rgba(160,156,150,.9)') : 'rgba(' + Math.min(255, gv + 4) + ',' + gv + ',' + Math.max(0, gv - 6) + ',.9)';
          for (let i = 0; i < cols; i++) ctx.fillRect(i * W, 0, grout, cv.height);
          for (let j = 0; j < rows; j++) ctx.fillRect(0, j * H, cv.width, grout);
        };
        draw(null);
        const tex = new T.CanvasTexture(cv);
        tex.wrapS = tex.wrapT = T.RepeatWrapping;
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        const out = this.tex[id] = { tex, bw: (pw * cols) / 100, bh: (ph * rows) / 100, pw: pw / 100, ph: ph / 100, tw: tw / 100, th: th / 100, gloss: !!(t && t.gloss) };
        const load = (u) => new Promise((ok, fail) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => ok(img);
          img.onerror = fail;
          img.src = u.indexOf('//') === 0 ? 'https:' + u : u;
        });
        if (t && t.motifs && t.motifs.length) {
          Promise.all(t.motifs.map(load)).then((imgs) => { draw(null, imgs); tex.needsUpdate = true; this.render(); }, () => {});
        } else if (t && t.url) {
          load(t.url).then((img) => { draw(img); tex.needsUpdate = true; this.render(); }, () => {});
        }
        return out;
      }
      // Fläche bzw. Quader mit Fliesen im echten Maßstab (UVs in Metern / Größe des Plattenblocks)
      tiledMat(tex) { return new this.T.MeshStandardMaterial({ map: tex.tex, roughness: tex.gloss ? 0.18 : 0.55 }); }
      tiledPlane(w, h, tex, ox, oy) {
        const geo = new this.T.PlaneGeometry(w, h);
        const uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w - (ox || 0)) / tex.bw, (uv.getY(i) * h - (oy || 0)) / tex.bh);
        return new this.T.Mesh(geo, this.tiledMat(tex));
      }
      tiledBox(w, h, d, tex) {
        const geo = new this.T.BoxGeometry(w, h, d);
        const uv = geo.attributes.uv;
        const face = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
        for (let i = 0; i < uv.count; i++) { const f = face[Math.floor(i / 4)]; uv.setXY(i, (uv.getX(i) * f[0]) / tex.bw, (uv.getY(i) * f[1]) / tex.bh); }
        return new this.T.Mesh(geo, this.tiledMat(tex));
      }
      build(s) {
        const T = this.T;
        if (this.room) {
          this.scene.remove(this.room);
          this.room.traverse((o) => { if (o.isSprite && o.material.map && !o.userData.keep) o.material.map.dispose(); if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        }
        const g = this.room = new T.Group();
        this.size = s;
        this.kneeDim = null;
        // Maßketten des Raums: einmal gebaut, in render() an die zum Betrachter zeigenden Kanten gesetzt
        const V = T.Vector3;
        this.dimK = Math.hypot(s.l, s.b, s.h || 1) * 0.042;
        this.dimsG = new T.Group();
        this.dimsG.visible = this.showDims;
        this.rd = {
          len: this.dim(new V(0, 0, 0), new V(s.l, 0, 0), fmtM(s.l)),
          wid: this.dim(new V(0, 0, 0), new V(0, 0, s.b), fmtM(s.b)),
          hgt: s.h ? this.dim(new V(0, 0, 0), new V(0, s.h, 0), fmtM(s.h), new V(0.06, 0, 0)) : null,
        };
        Object.values(this.rd).forEach((d) => d && this.dimsG.add(d));
        g.add(this.dimsG);
        // Wandstärke als dunkle Kontur, nur im 2D-Grundriss sichtbar
        this.walls2d = new T.Group();
        const wm = new T.MeshBasicMaterial({ color: 0x2b2926 });
        const t2 = 0.1;
        [[s.l + 2 * t2, s.l / 2, -t2 / 2, t2], [s.l + 2 * t2, s.l / 2, s.b + t2 / 2, t2], [t2, -t2 / 2, s.b / 2, s.b], [t2, s.l + t2 / 2, s.b / 2, s.b]].forEach(([w, x, z, d]) => {
          const m = new T.Mesh(new T.BoxGeometry(w, 0.02, d), wm);
          m.position.set(x, 0.01, z);
          this.walls2d.add(m);
        });
        if (s.h) g.add(this.walls2d);
        const paint = new T.MeshStandardMaterial({ color: 0xf2efea, roughness: 0.95 });
        const ft = this.texture(s.ground && s.floor ? Object.assign({}, s.floor, { outdoor: true }) : s.floor);
        const floor = this.tiledPlane(s.l, s.b, ft, tileStart(s.l, ft.pw), tileStart(s.b, ft.ph));
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(s.l / 2, 0, s.b / 2);
        g.add(floor);
        if (s.ground) {
          const gr = new T.Mesh(new T.PlaneGeometry(s.l + 2.4, s.b + 2.4), new T.MeshStandardMaterial({ color: 0x9aa97f, roughness: 1 }));
          gr.rotation.x = -Math.PI / 2;
          gr.position.set(s.l / 2, -0.02, s.b / 2);
          g.add(gr);
        }
        this.wallTex = this.texture(s.wall || s.floor);
        // Küche & Terrasse: keine Objekte zum Verschieben – kurzer Hinweis
        if (s.plain) this.hint.textContent = this.mode === '2d' ? 'Grundriss von oben' : 'Ziehen zum Drehen';
        this.items = [];
        let backUsed = 0;
        const items = (s.items || []).concat(s.h && !s.plain ? ['door', 'window'].filter((k) => this.extra[k]).map((key) => ({ key })) : []);
        items.sort((a, b) => (b.key === 'shower') - (a.key === 'shower')).forEach((it) => {
          const o = this.makeItem(it, s);
          if (!o) return;
          o.userData.key = it.key;
          o.userData.place = Object.assign({}, this.place[it.key] || this.defaultPlace(it.key, o.userData.w, s, backUsed));
          if (!this.place[it.key] && it.type === 'free') o.userData.place.dist = 0.15;
          if (o.userData.place.wall === 'back' && !this.place[it.key]) backUsed += o.userData.w + 0.25;
          // Umriss mit Namen für den 2D-Grundriss
          const V = T.Vector3, w = o.userData.w, d = o.userData.d, fp = new T.Group();
          const ln = new T.LineLoop(new T.BufferGeometry().setFromPoints([new V(-w / 2, 0.03, 0), new V(w / 2, 0.03, 0), new V(w / 2, 0.03, d), new V(-w / 2, 0.03, d)]), new T.LineBasicMaterial({ color: 0x8a6a3a, depthTest: false }));
          ln.renderOrder = 9;
          fp.add(ln);
          const lb = this.label(ITEM_NAMES[it.key]);
          lb.scale.multiplyScalar(0.8);
          lb.position.set(0, 0.05, d / 2);
          fp.add(lb);
          if (it.key === 'door') {
            const arc = [];
            for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI / 2; arc.push(new V(-w / 2 + w * Math.cos(t), 0.03, w * Math.sin(t))); }
            arc.push(new V(-w / 2, 0.03, 0));
            const al = new T.Line(new T.BufferGeometry().setFromPoints(arc), new T.LineBasicMaterial({ color: 0x8a6a3a, depthTest: false }));
            al.renderOrder = 9;
            fp.add(al);
          }
          o.add(fp);
          o.userData.fp = fp;
          if (o.userData.prod) this.decorate(o);
          this.put(o);
          g.add(o);
          this.items.push(o);
        });
        // Wände erst jetzt: das Fugenraster richtet sich nach den Armaturen, der Duschbereich nach der Dusche
        this.computeSpans();
        this.computeJoints();
        if (s.h) {
          // Wandflächen als Umriss: oben begrenzt durch die Decke (ggf. Dachschräge), Fliesen bis wallH, darüber Putz
          this.wallMeshes = [];
          wallDefs(s).forEach(([len, x, z, ry, at, name]) => {
            // [u, Deckenhöhe, Fliesenhöhe]
            const top = this.wallProfile(name).map(([u, Y, Tt]) => [u - len / 2, Y, Tt]);
            const shape = (lo, hi) => {
              const sh = new T.Shape();
              top.forEach((e, i) => (i ? sh.lineTo(e[0], lo(e)) : sh.moveTo(e[0], lo(e))));
              for (let i = top.length - 1; i >= 0; i--) sh.lineTo(top[i][0], hi(top[i]));
              return new T.ShapeGeometry(sh);
            };
            const add = (geo, mat) => { const m = new T.Mesh(geo, mat); m.position.set(x, 0, z); m.rotation.y = ry; m.userData.wall = name; g.add(m); this.wallMeshes.push(m); };
            if (top.some((e) => e[2] > 0.001)) {
              const geo = shape(() => 0, (e) => e[2]);
              const uv = geo.attributes.uv;
              const ej = this.joints[name].eu;
              for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + len / 2 - ej) / this.wallTex.bw, uv.getY(i) / this.wallTex.bh);
              add(geo, this.tiledMat(this.wallTex));
            }
            if (top.some((e) => e[1] > e[2] + 0.001)) add(shape((e) => e[2], (e) => e[1]), paint);
          });
          this.tileOverlays(g, paint);
          if (s.slope) {
            // Schräge Dachfläche, durchscheinend, damit man von außen hineinsehen kann
            const sl = s.slope, along = sl.side === 'back' || sl.side === 'front' ? s.l : s.b;
            const room = sl.side === 'back' || sl.side === 'front' ? s.b : s.l;
            const de = Math.min(sl.d, room), ye = sl.k + ((s.h - sl.k) * de) / Math.max(0.01, sl.d);
            const w = (u, dist, y) => ({ back: new T.Vector3(u, y, dist), front: new T.Vector3(u, y, s.b - dist), left: new T.Vector3(dist, y, u), right: new T.Vector3(s.l - dist, y, u) })[sl.side];
            const a = w(0, 0, sl.k), b = w(along, 0, sl.k), c = w(along, de, ye), d = w(0, de, ye);
            const geo = new T.BufferGeometry().setFromPoints([a, b, c, a, c, d]);
            geo.computeVertexNormals();
            g.add(new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.9, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })));
            // Kniestock-Maß in der Mitte der Schrägwand und Linie im Grundriss, wo die volle Höhe beginnt
            const m0 = w(along / 2, 0.02, 0), m1 = w(along / 2, 0.02, sl.k);
            this.kneeDim = this.dim(m0, m1, 'Kniestock ' + fmtM(sl.k), sl.side === 'left' || sl.side === 'right' ? new T.Vector3(0, 0, 0.06) : new T.Vector3(0.06, 0, 0));
            this.dimsG.add(this.kneeDim);
            const l0 = w(0, de, 0.03), l1 = w(along, de, 0.03);
            const ln = new T.Line(new T.BufferGeometry().setFromPoints([l0, l1]), new T.LineBasicMaterial({ color: 0x8a6a3a, depthTest: false }));
            ln.renderOrder = 9;
            this.walls2d.add(ln);
            const lb = this.label('Dachschräge · Kniestock ' + fmtM(sl.k));
            lb.position.copy(w(along * 0.62, de / 2, 0.05));
            this.walls2d.add(lb);
          }
        }
        this.accentZones = this.computeAccentZones(s);
        this.accentMeshes(g);
        if (this.showZones) this.zoneMeshes(g);
        this.scene.add(g);
        this.itemDims();
        this.renderChecks();
        if (this.onAreas) this.onAreas();
      }
      // Maßlinie von a nach b mit Endstrichen und Beschriftung in der Mitte
      dim(a, b, text, tick) {
        const T = this.T;
        const g = new T.Group();
        const t = tick || new T.Vector3(0, 0.06, 0);
        const pts = [a, b, a.clone().add(t), a.clone().sub(t), b.clone().add(t), b.clone().sub(t)];
        const line = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x8a6a3a, depthTest: false, transparent: true }));
        line.renderOrder = 10;
        g.add(line);
        const sp = this.label(text);
        sp.position.copy(a).add(b).multiplyScalar(0.5);
        g.add(sp);
        return g;
      }
      // Gewähltes Sanitärprodukt: Produktfoto über dem Objekt und – wenn am Produkt hinterlegt – das echte 3D-Modell statt der Grundform
      decorate(o) {
        const T = this.T, pr = o.userData.prod;
        if (pr.img) {
          const card = new T.Sprite(new T.SpriteMaterial({ depthTest: false, transparent: true }));
          card.renderOrder = 12; card.visible = false; card.userData.keep = true;
          const top = Math.max.apply(null, (o.userData.elev || [[0, 0, 0, 0.8]]).map((e) => e[3]));
          card.position.set(0, Math.min(top + 0.35, (this.size.h || 2.5) - 0.1), (o.userData.d || 0.5) / 2);
          card.scale.set(0.44, 0.55, 1);
          o.add(card);
          o.userData.card = card;
          this.cardTex(pr).then((tex) => {
            if (!card.parent) return;
            card.material.map = tex; card.material.needsUpdate = true;
            card.visible = this.mode !== '2d' && this.showCards;
            this.render();
          });
        }
        if (pr.m3d && o.userData.body && o.userData.fit) this.loadModel(o, pr.m3d);
      }
      cardTex(pr) {
        this.cardCache = this.cardCache || {};
        const id = pr.img + '|' + pr.t + '|' + pr.vt;
        if (this.cardCache[id]) return this.cardCache[id];
        return (this.cardCache[id] = new Promise((res) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          const draw = (ok) => {
            const cv = document.createElement('canvas');
            cv.width = 320; cv.height = 400;
            const c = cv.getContext('2d');
            c.fillStyle = '#fff'; c.fillRect(0, 0, 320, 400);
            if (ok) { const r = Math.min(300 / img.width, 290 / img.height), w = img.width * r, h = img.height * r; c.drawImage(img, 10 + (300 - w) / 2, 10 + (290 - h) / 2, w, h); }
            c.fillStyle = '#b8955a'; c.fillRect(0, 394, 320, 6);
            c.fillStyle = '#111'; c.font = '600 21px sans-serif'; c.textBaseline = 'top';
            const words = (pr.t + (pr.vt ? ' · ' + pr.vt : '')).split(/\s+/), lines = [''];
            words.forEach((wd) => { const t = (lines[lines.length - 1] + ' ' + wd).trim(); if (c.measureText(t).width > 296 && lines[lines.length - 1]) lines.push(wd); else lines[lines.length - 1] = t; });
            lines.slice(0, 3).forEach((l, i) => c.fillText(i === 2 && lines.length > 3 ? l + ' …' : l, 12, 306 + i * 27));
            const tex = new this.T.CanvasTexture(cv);
            tex.colorSpace = this.T.SRGBColorSpace;
            res(tex);
          };
          img.onload = () => draw(true);
          img.onerror = () => draw(false);
          img.src = pr.img.indexOf('//') === 0 ? 'https:' + pr.img : pr.img;
        }));
      }
      // GLB-Modell laden, auf die Produktmaße bringen und an die Stelle der Grundform setzen
      loadModel(o, url) {
        const T = this.T;
        this.models = this.models || {};
        if (!this.models[url]) {
          this.models[url] = (gltfLoad = gltfLoad || import(GLTF_URL)).then((mod) => new Promise((res, rej) => {
            new mod.GLTFLoader().load(url.indexOf('//') === 0 ? 'https:' + url : url, (g) => res(g.scene), undefined, rej);
          }));
        }
        this.models[url].then((scene) => {
          if (!o.parent || o.userData.model) return;
          const f = o.userData.fit, mdl = scene.clone(true), holder = new T.Group();
          holder.add(mdl);
          let b = new T.Box3().setFromObject(holder), sz = b.getSize(new T.Vector3());
          // Modell liegt quer (lange Seite in der Tiefe) → um 90° drehen
          if ((sz.x - sz.z) * (f.w - f.d) < 0 && Math.abs(sz.x - sz.z) > 0.15 * Math.max(sz.x, sz.z)) {
            mdl.rotation.y = Math.PI / 2;
            holder.updateMatrixWorld(true);
            b = new T.Box3().setFromObject(holder); sz = b.getSize(new T.Vector3());
          }
          if (!(sz.x > 0)) return;
          const kx = f.w / sz.x, kz = f.stretch ? f.d / sz.z : kx, ky = f.stretch ? Math.min(kx, kz) : kx;
          holder.scale.set(kx, ky, kz);
          holder.updateMatrixWorld(true);
          b = new T.Box3().setFromObject(holder);
          const c = b.getCenter(new T.Vector3());
          holder.position.set(-c.x, f.top != null ? f.top - b.max.y : (f.y || 0) - b.min.y, f.z - b.min.z);
          holder.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } });
          if (o.userData.prod && o.userData.prod.col != null) this.tintModel(holder, o.userData.prod);
          o.userData.body.forEach((m) => { m.visible = false; });
          o.userData.model = holder;
          o.add(holder);
          this.render();
        }).catch(() => { /* ohne Modell bleibt die Grundform stehen */ });
      }
      // Modell in der Farbe der gewählten Variante: die größte nicht-metallische Oberfläche (Keramik, Front) wird umgefärbt,
      // Metallteile wie Ablauf oder Armatur bleiben. Materialien werden kopiert, damit das zwischengespeicherte Modell unverändert bleibt.
      tintModel(holder, pr) {
        const T = this.T, area = new Map();
        // Metall nur, wenn fest als Metall angelegt (ohne eigene Metall-Textur): Ablauf, Armatur, Griffe
        const metal = (mt) => (mt.metalness || 0) >= 0.5 && !mt.metalnessMap;
        holder.traverse((m) => {
          if (!m.isMesh) return;
          const s = new T.Box3().setFromObject(m).getSize(new T.Vector3());
          (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt) => {
            if (mt && mt.color) area.set(mt, (area.get(mt) || 0) + s.x * s.y + s.y * s.z + s.x * s.z);
          });
        });
        let best = null, max = 0;
        area.forEach((v, mt) => { if (!metal(mt) && v > max) { max = v; best = mt; } });
        // Alles als Metall angelegt (häufiger Exportfehler): größte Fläche nehmen und als Keramik behandeln
        const fix = !best;
        if (fix) area.forEach((v, mt) => { if (v > max) { max = v; best = mt; } });
        if (!best) return;
        const tinted = best.clone();
        tinted.color.setHex(pr.col);
        tinted.map = null;
        if (fix || (tinted.metalness >= 0.5 && tinted.metalnessMap)) { tinted.metalness = 0; tinted.metalnessMap = null; }
        if (pr.gloss === 0) tinted.roughness = Math.max(tinted.roughness == null ? 0.6 : tinted.roughness, 0.6);
        else if (pr.gloss === 1) tinted.roughness = Math.min(tinted.roughness == null ? 0.15 : tinted.roughness, 0.15);
        tinted.needsUpdate = true;
        holder.traverse((m) => {
          if (!m.isMesh) return;
          if (Array.isArray(m.material)) m.material = m.material.map((x) => (x === best ? tinted : x));
          else if (m.material === best) m.material = tinted;
        });
      }
      label(text) {
        const T = this.T;
        const cv = document.createElement('canvas');
        const ctx = cv.getContext('2d');
        const font = '600 44px sans-serif';
        ctx.font = font;
        const w = Math.ceil(ctx.measureText(text).width) + 28;
        cv.width = w; cv.height = 64;
        ctx.font = font;
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.fillRect(0, 0, w, 64);
        ctx.fillStyle = '#b8955a';
        ctx.fillRect(0, 60, w, 4);
        ctx.fillStyle = '#111';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 14, 33);
        const tex = new T.CanvasTexture(cv);
        tex.colorSpace = T.SRGBColorSpace;
        const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false }));
        sp.renderOrder = 11;
        sp.scale.set((this.dimK * w) / 64, this.dimK, 1);
        return sp;
      }
      // Abstände des zuletzt verschobenen Objekts entlang seiner Wand: Wand – Objekt – Wand
      itemDims() {
        if (this.idims) {
          this.scene.remove(this.idims);
          this.idims.traverse((o) => { if (o.isSprite) o.material.map.dispose(); if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
          this.idims = null;
        }
        const o = this.showDims && this.items.find((i) => i.userData.key === this.active);
        if (!o) return;
        const T = this.T, s = this.size, p = o.userData.place, w = o.userData.w;
        const len = p.wall === 'back' || p.wall === 'front' ? s.l : s.b;
        const off = 0.04;
        const at = (t) => { const c = { back: [t, off], front: [t, s.b - off], left: [off, t], right: [s.l - off, t] }[p.wall]; return new T.Vector3(c[0], 0.02, c[1]); };
        const a = p.pos - w / 2, e = p.pos + w / 2;
        this.idims = new T.Group();
        [[0, a, fmtM(a)], [a, e, ITEM_NAMES[o.userData.key] + ' ' + fmtM(w)], [e, len, fmtM(len - e)]].forEach(([t0, t1, txt]) => {
          if (t1 - t0 > 0.04) this.idims.add(this.dim(at(t0), at(t1), txt));
        });
        // Abstand von der Wand, wenn das Objekt frei im Raum steht
        if (p.dist > 0.04) {
          const w0 = at(p.pos), n = { back: [0, 1], front: [0, -1], left: [1, 0], right: [-1, 0] }[p.wall];
          const w1 = new T.Vector3(w0.x + n[0] * (p.dist - off), 0.02, w0.z + n[1] * (p.dist - off));
          this.idims.add(this.dim(w0, w1, fmtM(p.dist) + ' zur Wand'));
        }
        this.scene.add(this.idims);
      }
      defaultPlace(key, w, s, backUsed) {
        if (key === 'shower') return { wall: 'back', pos: s.l - w / 2 };
        if (key === 'wc' || key === 'bidet') {
          const pos = s.l - backUsed - 0.1 - w / 2;
          return pos - w / 2 > 0.05 ? { wall: 'back', pos } : { wall: 'right', pos: s.b - 0.5 };
        }
        if (key === 'vanity') return { wall: 'left', pos: 0.75 + w / 2 };
        if (key === 'tub') return { wall: 'front', pos: w / 2 + 0.05 };
        if (key === 'radiator') return { wall: 'left', pos: s.b - 0.4 };
        if (key === 'urinal') return { wall: 'front', pos: s.l - 0.4 };
        if (key === 'door') return { wall: 'right', pos: s.b - w / 2 - 0.1 };
        if (key === 'window') return { wall: 'right', pos: Math.min(0.9, s.b / 2) };
        return { wall: 'front', pos: s.l - 0.3 };
      }
      // Objekt an seine Wand setzen: lokales x = entlang der Wand, lokales z = in den Raum
      put(o) {
        const s = this.size, p = o.userData.place, half = o.userData.w / 2;
        const len = p.wall === 'back' || p.wall === 'front' ? s.l : s.b;
        p.pos = len < half * 2 ? len / 2 : Math.min(len - half, Math.max(half, p.pos));
        const depth = p.wall === 'back' || p.wall === 'front' ? s.b : s.l;
        const k = p.dist = Math.max(0, Math.min(depth - o.userData.d, p.dist || 0));
        const t = { back: [p.pos, k, 0], front: [p.pos, s.b - k, Math.PI], left: [k, p.pos, Math.PI / 2], right: [s.l - k, p.pos, -Math.PI / 2] }[p.wall];
        o.position.set(t[0], 0, t[1]);
        o.rotation.y = t[2];
        // Glaswand der Dusche auf die offene Seite (mehr Platz zum Raum)
        if (o.userData.sides) {
          const plus = p.wall === 'back' || p.wall === 'right' ? len - p.pos - half : p.pos - half;
          const minus = len - 2 * half - plus;
          o.userData.sides.plus.visible = plus > minus;
          o.userData.sides.minus.visible = plus <= minus;
        }
      }
      makeItem(it, s) {
        const T = this.T;
        const o = new T.Group();
        const m = (opt) => new T.MeshStandardMaterial(opt);
        const pr = it.prod || {};
        const ceramic = () => m({ color: pr.col != null && pr.col !== 0x8a6a48 ? pr.col : 0xfafaf8, roughness: pr.gloss === 0 ? 0.6 : 0.12 });
        const chrome = () => m({ color: 0xd4d6d8, metalness: 0.6, roughness: 0.25 });
        const box = (w, h, d, mt, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mt); b.position.set(x, y, z); o.add(b); return b; };
        const cyl = (r, h, mt, x, y, z) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 32), mt); c.position.set(x, y, z); o.add(c); return c; };
        const H = s.h || 2.5;
        if (it.key === 'wc') {
          // Wand-WC: Vorsatzschale 15 cm (Unterputz-Spülkasten), gefliest; Fliesen der Front mittig zur Drückerplatte
          const vw = 0.9, vh = 1.2, vd = it.stand ? 0 : 0.15;
          const b0 = o.children.length;
          if (it.stand) { box(0.37, 0.2, 0.62, ceramic(), 0, 0.32, 0.31); box(0.22, 0.24, 0.3, ceramic(), 0, 0.12, 0.3); box(0.42, 0.38, 0.18, ceramic(), 0, 0.65, 0.09); }
          else {
            const vb = this.tiledBox(vw, vh, vd, this.wallTex);
            const uv = vb.geometry.attributes.uv;
            for (let i = 16; i < 20; i++) uv.setX(i, uv.getX(i) - vw / 2 / this.wallTex.bw);
            vb.position.set(0, vh / 2, vd / 2);
            o.add(vb);
            o.userData.body = [box(0.37, 0.2, 0.54, ceramic(), 0, 0.32, vd + 0.27)];
            box(0.25, 0.16, 0.01, chrome(), 0, 1.05, vd + 0.005);
            o.userData.vorwand = { w: vw, h: vh, d: vd };
            o.userData.tileArea = vw * vh + vw * vd + 2 * vd * vh;
          }
          const seat = box(0.38, 0.025, 0.5, ceramic(), 0, 0.435, vd + 0.27);
          o.userData.body = it.stand ? o.children.slice(b0) : o.userData.body.concat(seat);
          o.userData.fit = it.stand ? { w: 0.38, d: 0.65, z: 0, y: 0 } : { w: 0.38, d: 0.55, z: vd, top: 0.45 };
          o.userData.w = it.stand ? 0.45 : vw; o.userData.d = it.stand ? 0.65 : vd + 0.55;
          o.userData.elev = it.stand ? [[-0.19, 0.19, 0, 0.42], [-0.21, 0.21, 0.46, 0.84]] : [[-vw / 2, vw / 2, 0, vh], [-0.19, 0.19, 0.2, 0.44], [-0.125, 0.125, 0.97, 1.13]];
          o.userData.conn = it.stand
            ? [{ x: 0, y: 0.18, t: 'AW', n: 'Abwasser DN 100 (waagerecht)' }, { x: -0.2, y: 0.15, t: 'KW', n: 'Eckventil Spülkasten' }]
            : [{ x: 0, y: 0.23, t: 'AW', n: 'Abwasser DN 100' }, { x: 0, y: 1.0, t: 'KW', n: 'Zulauf Spülkasten im Vorwandelement' }];
          if (it.dusch) o.userData.conn.push({ x: 0.3, y: 0.3, t: 'E', n: 'Steckdose Dusch-WC' });
          o.userData.arm = 0; o.userData.armY = it.stand ? undefined : 1.05; o.userData.armName = it.stand ? '' : 'Drückerplatte';
        } else if (it.key === 'bidet') {
          box(0.36, 0.22, 0.52, ceramic(), 0, 0.31, 0.26);
          cyl(0.015, 0.1, chrome(), 0, 0.47, 0.06);
          o.userData.w = 0.42; o.userData.d = 0.52;
          o.userData.elev = [[-0.18, 0.18, 0.2, 0.42]];
          o.userData.conn = [{ x: 0, y: 0.2, t: 'AW', n: 'Abwasser DN 50' }, { x: -0.08, y: 0.4, t: 'WW', n: 'Warmwasser' }, { x: 0.08, y: 0.4, t: 'KW', n: 'Kaltwasser' }];
          o.userData.arm = 0;
        } else if (it.key === 'urinal') {
          box(0.34, 0.55, 0.3, ceramic(), 0, 0.85, 0.15);
          o.userData.w = 0.4; o.userData.d = 0.3;
          o.userData.elev = [[-0.17, 0.17, 0.57, 1.12]];
          o.userData.conn = [{ x: 0, y: 0.5, t: 'AW', n: 'Abwasser DN 50 (lt. Hersteller)' }, { x: 0, y: 1.2, t: 'KW', n: 'Zulauf (lt. Hersteller)' }];
          o.userData.arm = 0;
        } else if (it.key === 'vanity') {
          const vw = it.w || (it.double ? 1.4 : 0.8);
          const basins = it.double ? [-vw / 4, vw / 4] : [0];
          const front = m({ color: pr.col != null && it.form === 'cabinet' ? pr.col : { wood: 0x8a6a48, white: 0xf2f1ee, black: 0x2a2826, grey: 0x8d8b88 }[it.color || 'wood'], roughness: it.color === 'white' ? 0.35 : 0.6 });
          const form = it.form || 'cabinet';
          if (form === 'cabinet') {
            if (it.stand) { box(vw, 0.7, 0.46, front, 0, 0.43, 0.23); box(vw - 0.04, 0.08, 0.42, m({ color: 0x3a3632, roughness: 0.8 }), 0, 0.04, 0.21); }
            else box(vw, 0.45, 0.46, front, 0, 0.55, 0.23);
            [0.36, 0.58].forEach((y) => { if (it.stand || y > 0.4) box(vw - 0.02, 0.004, 0.005, m({ color: 0x555049 }), 0, y + (it.stand ? 0 : 0.02), 0.462); });
            box(vw + 0.02, 0.05, 0.48, ceramic(), 0, 0.8, 0.24);
          } else if (form === 'pedestal') {
            // Standwaschbecken: Säule bis zum Boden, Becken oben
            basins.forEach((x) => { const c = new T.Mesh(new T.CylinderGeometry(0.17, 0.2, 0.78, 32), ceramic()); c.position.set(x, 0.39, 0.24); o.add(c); });
            box(vw, 0.08, 0.46, ceramic(), 0, 0.82, 0.24);
          } else if (form === 'console' || form === 'vessel') {
            // Konsole/Waschtischplatte an der Wand, ggf. Aufsatzbecken
            box(vw, 0.04, 0.48, form === 'console' ? front : ceramic(), 0, 0.84, 0.24);
            if (form === 'vessel') basins.forEach((x) => { const c = new T.Mesh(new T.CylinderGeometry(0.2, 0.17, 0.14, 40), ceramic()); c.position.set(x, 0.93, 0.26); o.add(c); });
            else box(vw - 0.1, 0.12, 0.36, ceramic(), 0, 0.76, 0.24);
          } else {
            // Wandwaschtisch ohne Unterschrank
            box(vw, 0.16, 0.46, ceramic(), 0, 0.77, 0.23);
            basins.forEach((x) => box(0.06, 0.25, 0.06, ceramic(), x, 0.56, 0.12));
          }
          o.userData.body = o.children.slice();
          const hang = !(form === 'pedestal' || (form === 'cabinet' && it.stand));
          o.userData.fit = hang ? { w: vw, d: it.d || 0.48, z: 0, top: form === 'vessel' ? 1.0 : 0.86 } : { w: vw, d: it.d || 0.48, z: 0, y: 0 };
          basins.forEach((x) => box(0.03, 0.2, 0.03, chrome(), x, 0.92, 0.06));
          // Spiegel: Maße aus dem gewählten Spiegel (Breite × Höhe), sonst so breit wie der Waschtisch
          const mw = it.mirror ? Math.min(Math.max(it.mirror[0], 0.3), 2) : vw, mh = it.mirror ? Math.min(Math.max(it.mirror[1], 0.3), 1.2) : 0.75;
          const my = Math.min(1.05 + mh / 2 + 0.05, H - mh / 2 - 0.08);
          const mirror = new T.Mesh(it.round ? new T.CircleGeometry(mw / 2, 48) : new T.PlaneGeometry(mw, mh), m({ color: 0xc9d3d8, metalness: 0.4, roughness: 0.05 }));
          mirror.position.set(0, my, 0.01);
          o.add(mirror);
          if (it.led) box(it.round ? mw * 0.6 : mw, 0.02, 0.02, m({ color: 0xfff4dc, emissive: 0xfff0d0, emissiveIntensity: 1.2 }), 0, my + (it.round ? mw : mh) / 2 + 0.03, 0.02);
          o.userData.w = vw; o.userData.d = it.d ? Math.max(it.d, 0.3) + 0.02 : 0.5;
          o.userData.elev = [[-vw / 2, vw / 2, hang ? 0.33 : 0, 0.83], [-mw / 2, mw / 2, my - (it.round ? mw : mh) / 2, my + (it.round ? mw : mh) / 2]];
          o.userData.conn = [];
          basins.forEach((x) => o.userData.conn.push({ x: x - 0.1, y: 0.55, t: 'WW', n: 'Warmwasser Waschtisch' }, { x: x + 0.1, y: 0.55, t: 'KW', n: 'Kaltwasser Waschtisch' }, { x, y: 0.55, t: 'AW', n: 'Abwasser DN 40/50' }));
          o.userData.conn.push({ x: vw / 2 + 0.2, y: 1.1, t: 'E', n: 'Steckdose' });
          o.userData.arm = basins[0]; o.userData.armName = it.double ? 'linkes Becken' : 'Becken';
          if (it.led) o.userData.conn.push({ x: 0, y: 2.0, t: 'E', n: 'Spiegelleuchte / LED' });
        } else if (it.key === 'shower') {
          const sw = it.w, sd = it.d, gh = Math.min(2, H - 0.05);
          const glass = () => m({ color: 0xd6ecf0, transparent: true, opacity: 0.22, roughness: 0, side: T.DoubleSide, depthWrite: false });
          if (it.tray) { o.userData.body = [box(sw, 0.04, sd, ceramic(), 0, 0.02, sd / 2)]; o.userData.fit = { w: sw, d: sd, z: 0, y: 0, stretch: true }; }
          const dark = m({ color: 0x55524d, metalness: 0.5, roughness: 0.4 });
          if (/Rinne/i.test(it.drain)) box(sw - 0.2, 0.006, 0.07, dark, 0, it.tray ? 0.045 : 0.004, 0.12);
          else if (/Wand/i.test(it.drain)) box(0.4, 0.06, 0.01, dark, 0, 0.08, 0.005);
          else if (!it.tray) box(0.12, 0.006, 0.12, dark, 0, 0.004, sd / 2);
          // Seitliche Glaswand bzw. gemauerte Trennwand (Ytong 11,5 cm, gefliest, mit Nischen) auf beiden Seiten
          // vorbereitet, put() zeigt die zur Raumseite
          const tm = /Trennmauer/.test(it.glass);
          const side = (x) => {
            const sg = new T.Group();
            o.add(sg);
            if (tm) {
              const wb = this.tiledBox(0.115, gh, sd, this.wallTex);
              wb.position.set(x - Math.sign(x) * 0.0575, gh / 2, sd / 2);
              sg.add(wb);
              for (let i = 0; i < (it.niches || 0); i++) {
                const n = new T.Mesh(new T.BoxGeometry(0.012, 0.3, 0.3), m({ color: 0x77726b, roughness: 0.8 }));
                n.position.set(x - Math.sign(x) * 0.121, 1.0 + i * 0.4, sd / 2);
                sg.add(n);
              }
            } else {
              const gp = new T.Mesh(new T.BoxGeometry(0.008, gh, sd), glass());
              gp.position.set(x, gh / 2, sd / 2);
              sg.add(gp);
            }
            return sg;
          };
          o.userData.sides = { plus: side(sw / 2), minus: side(-sw / 2) };
          if (tm) { o.userData.wallPart = o.userData.sides; o.userData.tileArea = 2 * sd * gh + 0.115 * (sd + gh); }
          if (/Tür|Schiebe|Nische/i.test(it.glass)) box(sw, gh, 0.008, glass(), 0, gh / 2, sd);
          const big = /40|50/.test(it.head), hand = /Hand/.test(it.head) && !/Regen/.test(it.head);
          if (hand) { box(0.02, 0.9, 0.02, chrome(), sw / 2 - 0.2, 1.4, 0.04); cyl(0.05, 0.02, chrome(), sw / 2 - 0.2, 1.85, 0.1).rotation.x = Math.PI / 2; }
          else {
            const hy = Math.min(2.15, H - 0.1);
            cyl(big ? 0.23 : 0.15, 0.015, chrome(), 0, hy, Math.min(0.35, sd / 2));
            box(0.02, 0.02, Math.min(0.35, sd / 2), chrome(), 0, hy + 0.01, Math.min(0.35, sd / 2) / 2);
          }
          box(0.14, 0.2, 0.02, chrome(), sw / 2 - 0.2, 1.1, 0.01);
          (it.extras || []).forEach((t) => {
            if (/Sitzbank/.test(t)) { const b = this.tiledBox(Math.min(1, sw - 0.1), 0.45, 0.4, this.wallTex); b.position.set(0, 0.225, 0.2); o.add(b); }
            if (/Klappsitz/.test(t)) box(0.4, 0.03, 0.35, m({ color: 0x8b6e50, roughness: 0.5 }), -sw / 4, 0.47, 0.18);
            if (/Nische/.test(t)) box(0.6, 0.3, 0.012, m({ color: 0x77726b, roughness: 0.8 }), 0, 1.25, 0.006);
          });
          o.userData.w = sw; o.userData.d = sd;
          o.userData.elev = [[-sw / 2, sw / 2, 0, gh]];
          o.userData.dash = true;
          o.userData.conn = [{ x: sw / 2 - 0.275, y: 1.1, t: 'WW', n: 'Armatur Dusche (Unterputz)', arm: true }, { x: sw / 2 - 0.125, y: 1.1, t: 'KW', n: 'Armatur Dusche (Unterputz)', arm: true }];
          o.userData.arm = sw / 2 - 0.2; o.userData.armY = 1.1; o.userData.armName = 'Armatur';
          o.userData.tray = !!it.tray;
          o.userData.outlet = hand ? [sw / 2 - 0.2, 0.05] : [0, Math.min(0.35, sd / 2)];
          if (!hand) o.userData.conn.push({ x: 0, y: Math.min(2.2, H - 0.05), t: 'MW', n: 'Kopfbrause' });
          if (/Wand/i.test(it.drain)) o.userData.conn.push({ x: 0, y: 0.08, t: 'AW', n: 'Wandablauf' });
          o.userData.floorConn = /Wand/i.test(it.drain) ? [] : [{ x: 0, z: /Rinne/i.test(it.drain) ? 0.12 : sd / 2, t: 'AW', n: /Rinne/i.test(it.drain) ? 'Duschrinne' : it.tray ? 'Ablauf Duschwanne' : 'Bodenablauf Dusche' }];
        } else if (it.key === 'tub') {
          const tl = it.len >= 1.2 && it.len <= 2.2 ? it.len : it.type === 'whirl' ? 1.8 : it.type === 'free' ? 1.6 : 1.7;
          const td = it.dep >= 0.6 && it.dep <= 1.2 ? it.dep : it.type === 'whirl' ? 0.9 : 0.75;
          if (it.type === 'free') {
            box(tl, 0.58, td, ceramic(), 0, 0.29, td / 2);
            cyl(0.02, 0.9, chrome(), tl / 2 - 0.05, 0.45, td + 0.1);
          } else {
            // Eingebaute Wanne mit gefliester Schürze
            const front = this.tiledPlane(tl, 0.55, this.wallTex);
            front.position.set(0, 0.275, td);
            o.add(front);
            [-tl / 2, tl / 2].forEach((x) => { const p = this.tiledPlane(td, 0.55, this.wallTex); p.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; p.position.set(x, 0.275, td / 2); o.add(p); });
            box(tl, 0.04, td, ceramic(), 0, 0.57, td / 2);
          }
          box(tl - 0.22, 0.01, td - 0.2, m({ color: 0xe3ecef, roughness: 0.05 }), 0, it.type === 'free' ? 0.585 : 0.595, td / 2);
          if (it.type === 'free') { o.userData.body = o.children.slice(0, 1).concat(o.children.slice(2)); o.userData.fit = { w: tl, d: td, z: 0, y: 0 }; }
          if (it.type === 'whirl') [-0.4, 0, 0.4].forEach((x) => cyl(0.03, 0.012, chrome(), x, 0.6, td - 0.18));
          o.userData.w = tl; o.userData.d = td;
          if (it.type !== 'free') o.userData.tileArea = tl * 0.55;
          o.userData.elev = [[-tl / 2, tl / 2, 0, 0.6]];
          o.userData.conn = it.type === 'free' ? [] : [{ x: -0.08, y: 0.75, t: 'WW', n: 'Wannenarmatur', arm: true }, { x: 0.08, y: 0.75, t: 'KW', n: 'Wannenarmatur', arm: true }];
          if (it.type !== 'free') { o.userData.arm = 0; o.userData.armY = 0.75; o.userData.armName = 'Armatur'; }
          if (it.type === 'whirl') o.userData.conn.push({ x: tl / 2 - 0.2, y: 0.3, t: 'E', n: 'Whirlpool (lt. Hersteller)' });
          o.userData.floorConn = [{ x: -tl / 2 + 0.25, z: td / 2, t: 'AW', n: 'Ab- und Überlauf Wanne' }];
          if (it.type === 'free') o.userData.floorConn.push({ x: tl / 2 - 0.08, z: td + 0.1, t: 'WW', n: 'Standarmatur' }, { x: tl / 2 - 0.02, z: td + 0.1, t: 'KW', n: 'Standarmatur' });
        } else if (it.key === 'radiator') {
          const mt = chrome();
          [-0.24, 0.24].forEach((x) => box(0.03, 1.2, 0.03, mt, x, 1.1, 0.06));
          for (let y = 0.6; y <= 1.65; y += 0.07) box(0.48, 0.015, 0.015, mt, 0, y, 0.06);
          o.userData.w = 0.5; o.userData.d = 0.1;
          o.userData.elev = [[-0.25, 0.25, 0.5, 1.7]];
          o.userData.conn = [{ x: -0.25, y: 0.1, t: 'HZ', n: 'Vorlauf Heizkörper' }, { x: 0.25, y: 0.1, t: 'HZ', n: 'Rücklauf Heizkörper' }];
        } else if (it.key === 'door') {
          const dw = 0.9, dh = Math.min(2.01, H - 0.05);
          const frame = m({ color: 0xf4f2ee, roughness: 0.5 });
          box(dw - 0.08, dh - 0.04, 0.012, m({ color: 0xc9b79c, roughness: 0.6 }), 0, (dh - 0.04) / 2, 0.008);
          [-dw / 2 + 0.03, dw / 2 - 0.03].forEach((x) => box(0.06, dh, 0.03, frame, x, dh / 2, 0.015));
          box(dw, 0.06, 0.03, frame, 0, dh - 0.03, 0.015);
          box(0.12, 0.02, 0.04, chrome(), dw / 2 - 0.15, 1.05, 0.03);
          o.userData.w = dw; o.userData.d = 0.05; o.userData.wallOnly = true;
          o.userData.elev = [[-dw / 2, dw / 2, 0, dh]]; o.userData.opening = true;
        } else if (it.key === 'window') {
          const ww = 0.9, wh = 1.0, y0 = Math.max(0.3, Math.min(1.0, H - 0.15 - wh));
          const frame = m({ color: 0xffffff, roughness: 0.4 });
          box(ww - 0.1, wh - 0.1, 0.01, m({ color: 0xbcd8e6, roughness: 0.05, emissive: 0x9cc3d8, emissiveIntensity: 0.35 }), 0, y0 + wh / 2, 0.006);
          [[ww, 0.05, 0, y0 + 0.025], [ww, 0.05, 0, y0 + wh - 0.025], [0.05, wh, -ww / 2 + 0.025, y0 + wh / 2], [0.05, wh, ww / 2 - 0.025, y0 + wh / 2]].forEach(([bw, bh, x, y]) => box(bw, bh, 0.04, frame, x, y, 0.02));
          box(ww + 0.1, 0.03, 0.14, frame, 0, y0 - 0.015, 0.07);
          o.userData.w = ww; o.userData.d = 0.12; o.userData.wallOnly = true;
          o.userData.elev = [[-ww / 2, ww / 2, y0, y0 + wh]]; o.userData.opening = true;
        } else if (it.key === 'fan') {
          cyl(0.1, 0.02, m({ color: 0xffffff, roughness: 0.4 }), 0, H - 0.3, 0.01).rotation.x = Math.PI / 2;
          o.userData.w = 0.2; o.userData.d = 0.05;
          o.userData.elev = [[-0.1, 0.1, H - 0.4, H - 0.2]];
          o.userData.conn = [{ x: 0, y: H - 0.3, t: 'E', n: 'Lüfter' }];
        } else return null;
        o.userData.key = it.key;
        o.userData.prod = it.prod || null;
        return o;
      }
      // ---------- Fugenbild ----------
      // Grundraster: Boden symmetrisch, jede Wand so, dass eine Wandfuge auf der Bodenfuge nahe der Wandmitte liegt
      // (Abweichung > 5 mm: Wand symmetrisch). Danach richtet sich jede Wand nach ihrer wichtigsten Armatur
      // (Dusche > Wanne > Waschtisch > WC …): liegt sie nicht auf Fuge/Fliesenmitte, wird das Wandraster verschoben.
      computeJoints() {
        const s = this.size, ft = this.texture(s.floor), pw = this.wallTex.pw, g = GROUT / 100;
        const mod = (v, p) => ((v % p) + p) % p, near = (v, p) => { const r = mod(v, p); return Math.min(r, p - r); };
        const lenOf = (w) => (w === 'back' || w === 'front' ? s.l : s.b);
        const finish = (j, wall) => {
          const len = lenOf(wall);
          j.ew = mod(j.ew, pw);
          j.eu = wall === 'back' || wall === 'right' ? j.ew : mod(len - j.ew, pw);
          j.edgeL = (j.eu < 0.001 ? pw : j.eu) - g;
          j.edgeR = (mod(len - j.eu, pw) || pw) - g;
          return j;
        };
        this.floorJ = { px: ft.pw, pz: ft.ph, ex: tileStart(s.l, ft.pw), ez: tileStart(s.b, ft.ph) };
        this.jointsBase = {};
        this.joints = {};
        const lead = ['shower', 'tub', 'vanity', 'wc', 'bidet', 'urinal'];
        ['back', 'front', 'left', 'right'].forEach((wall) => {
          const along = wall === 'back' || wall === 'front';
          const len = lenOf(wall), pf = along ? this.floorJ.px : this.floorJ.pz, ef = along ? this.floorJ.ex : this.floorJ.ez;
          const fc = ef + Math.round((len / 2 - ef) / pf) * pf;
          let ew = mod(fc, pw), dev = 0, n = 0;
          const fine = pw <= pf;
          for (let x = fine ? ef : ew; x < len - 0.001; x += fine ? pf : pw) if (x > 0.001) { dev = Math.max(dev, fine ? near(x - ew, pw) : near(x - ef, pf)); n++; }
          const status = !n || dev <= 0.0015 ? 'ok' : dev <= 0.005 ? 'near' : 'no';
          if (status === 'no') ew = tileStart(len, pw);
          const base = this.jointsBase[wall] = finish({ ew, pw, dev, status }, wall);
          const j = Object.assign({}, base);
          const o = (this.items || []).filter((i) => i.userData.place && i.userData.place.wall === wall && !(i.userData.place.dist > 0.05) && lead.indexOf(i.userData.key) > -1)
            .filter((i) => !i.userData.vorwand).sort((a, b) => lead.indexOf(a.userData.key) - lead.indexOf(b.userData.key))[0];
          if (o) {
            const a = o.userData.place.pos + this.armDir(wall) * (o.userData.arm || 0), h = pw / 2;
            const off = a - (j.ew + Math.round((a - j.ew) / h) * h);
            if (Math.abs(off) > 0.003) { j.ew += off; j.status = 'shift'; j.shift = Math.abs(off); j.lead = ITEM_NAMES[o.userData.key]; finish(j, wall); }
          }
          this.joints[wall] = j;
        });
      }
      armDir(wall) { return wall === 'back' || wall === 'right' ? 1 : -1; }
      // ---------- Akzentflächen: andere Fliese + Verlegemuster in ausgewählten Bereichen ----------
      // Bereiche: Duschrückwand, Dusch-Seitenwand, Duschboden, Wand hinter Waschtisch/WC oder ganze Wand.
      computeAccentZones(s) {
        const out = [], taken = {}, wallTaken = {};
        const find = (k) => this.items.find((o) => o.userData.key === k && !(o.userData.place.dist > 0.05));
        const wz = (ac, wall, h0, h1) => {
          const len = this.wallLen(wall);
          h0 = Math.max(0, Math.min(len, h0)); h1 = Math.max(0, Math.min(len, h1));
          if (h1 - h0 < 0.05 || wallTaken[wall]) return;
          const top = Math.min(this.ceilAt(wall, h0), this.ceilAt(wall, (h0 + h1) / 2), this.ceilAt(wall, h1));
          out.push({ ac, kind: 'wall', wall, h0, h1, top });
        };
        const byAxis = (ac, o, a0, a1) => { const w = o.userData.place.wall, x0 = this.axisToH(w, a0), x1 = this.axisToH(w, a1); wz(ac, w, Math.min(x0, x1), Math.max(x0, x1)); };
        const acs = s.accents || [];
        // ganze Wände zuerst, damit Teilflächen derselben Wand nicht doppelt zählen
        acs.forEach((ac) => ac.zones.filter((z) => WALL_NAMES[z]).forEach((z) => { if (taken[z]) return; taken[z] = 1; wz(ac, z, 0, this.wallLen(z)); wallTaken[z] = 1; }));
        acs.forEach((ac) => ac.zones.filter((z) => !WALL_NAMES[z]).forEach((z) => {
          if (taken[z]) return;
          taken[z] = 1;
          const sh = find('shower');
          if (z === 'dusche' && sh) byAxis(ac, sh, sh.userData.place.pos - sh.userData.w / 2, sh.userData.place.pos + sh.userData.w / 2);
          if (z === 'dusche-seite' && sh) Object.keys(this.spans).forEach((w) => { if (w !== sh.userData.place.wall) this.spans[w].forEach(([h0, h1]) => wz(ac, w, h0, h1)); });
          if (z === 'duschboden' && sh && !sh.userData.tray) out.push({ ac, kind: 'floor', o: sh });
          const vt = find('vanity');
          if (z === 'waschtisch' && vt) byAxis(ac, vt, vt.userData.place.pos - vt.userData.w / 2, vt.userData.place.pos + vt.userData.w / 2);
          const wc = find('wc');
          if (z === 'wc' && wc) byAxis(ac, wc, wc.userData.place.pos - 0.45, wc.userData.place.pos + 0.45);
          if (z === 'vorwand' && wc && wc.userData.vorwand) out.push({ ac, kind: 'vorwand', o: wc });
        }));
        return out;
      }
      accentAreas() {
        const out = {};
        (this.accentZones || []).forEach((z) => {
          const r = out[z.ac.key] = out[z.ac.key] || { area: 0, wallOverlap: 0, floor: 0, zones: [] };
          if (z.kind === 'floor') { const a = z.o.userData.w * z.o.userData.d; r.area += a; r.floor += a; return; }
          if (z.kind === 'vorwand') { const v = z.o.userData.vorwand, a = v.w * v.h + v.w * v.d; r.area += a; r.wallOverlap += a; return; }
          const w = z.h1 - z.h0, pr = this.wallProfile(z.wall), n = 24;
          r.area += w * z.top;
          for (let i = 0; i < n; i++) { const h = z.h0 + ((i + 0.5) * w) / n, e = pr.find((q) => q[0] >= h) || pr[pr.length - 1]; r.wallOverlap += (Math.min(e[2], z.top) * w) / n; }
        });
        return out;
      }
      // Ziegel/Platten eines Verlegemusters als [Mitte x, Mitte y, Winkel] in Metern (Canvas: y nach unten)
      patternBricks(pattern, wM, hM, L, W) {
        const g = GROUT / 100, Lp = L + g, Wp = W + g, out = [];
        if (pattern === 'stack') { for (let x = 0; x < wM; x += Wp) for (let y = 0; y < hM; y += Lp) out.push([x + Wp / 2, hM - y - Lp / 2, Math.PI / 2]); return out; }
        if (pattern === 'halb') { for (let r = 0, y = 0; y < hM; y += Wp, r++) for (let x = r % 2 ? -Lp / 2 : 0; x < wM; x += Lp) out.push([x + Lp / 2, hM - y - Wp / 2, 0]); return out; }
        if (pattern !== 'fisch' && pattern !== 'fisch90') { for (let y = 0; y < hM; y += Wp) for (let x = 0; x < wM; x += Lp) out.push([x + Lp / 2, hM - y - Wp / 2, 0]); return out; }
        // Fischgrät: Paar aus liegender und stehender Platte, Gitter t1 = (W, W), t2 = (L + W, −(L − W)); 45° gedreht für klassisches Fischgrät
        const rot = pattern === 'fisch' ? Math.PI / 4 : 0, c = Math.cos(rot), sn = Math.sin(rot), cx = wM / 2, cy = hM / 2;
        const N = Math.ceil(Math.hypot(wM, hM) / Wp) + 3;
        for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
          const bx = i * Wp + j * (Lp + Wp), by = i * Wp - j * (Lp - Wp);
          [[bx + Lp / 2, by + Wp / 2, 0], [bx + Lp + Wp / 2, by + (2 * Wp - Lp) / 2, Math.PI / 2]].forEach(([x, y, a]) => {
            const px = cx + x * c - y * sn, py = cy + x * sn + y * c;
            if (px > -Lp && px < wM + Lp && py > -Lp && py < hM + Lp) out.push([px, py, a + rot]);
          });
        }
        return out;
      }
      // Einmalige (nicht wiederholte) Textur in Zonengröße mit dem Verlegemuster
      patternMat(ac, wM, hM) {
        const T = this.T, t = ac.tile, ppm = Math.min(420, 2048 / Math.max(wM, hM));
        const cv = document.createElement('canvas');
        cv.width = Math.max(2, Math.round(wM * ppm)); cv.height = Math.max(2, Math.round(hM * ppm));
        const ctx = cv.getContext('2d');
        const L = Math.max(t.w, t.h) / 100, W = Math.min(t.w, t.h) / 100;
        const bricks = this.patternBricks(ac.pattern, wM, hM, L, W);
        const tex = new T.CanvasTexture(cv);
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        const draw = (imgs) => {
          let seed = 11;
          const id = ac.key + ac.pattern + (t.url || '');
          for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) >>> 0;
          const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
          ctx.fillStyle = '#cfc9c0';
          ctx.fillRect(0, 0, cv.width, cv.height);
          const Lpx = L * ppm, Wpx = W * ppm;
          bricks.forEach(([x, y, a]) => {
            ctx.save();
            ctx.translate(x * ppm, y * ppm);
            ctx.rotate(a);
            const im = imgs && imgs.length ? imgs[Math.floor(rnd() * imgs.length)] : null;
            if (im) {
              const ia = im.width / im.height, ta = Lpx / Wpx;
              const k = imgs.length > 1 ? 1 : 0.6 + rnd() * 0.3;
              const sw = (ia > ta ? im.height * ta : im.width) * k, sh = (ia > ta ? im.height : im.width / ta) * k;
              ctx.drawImage(im, rnd() * (im.width - sw), rnd() * (im.height - sh), sw, sh, -Lpx / 2, -Wpx / 2, Lpx, Wpx);
              const v = (rnd() - 0.5) * 0.08;
              ctx.fillStyle = v > 0 ? 'rgba(255,255,255,' + v + ')' : 'rgba(0,0,0,' + -v + ')';
              ctx.fillRect(-Lpx / 2, -Wpx / 2, Lpx, Wpx);
            } else {
              ctx.fillStyle = '#e4dfd7';
              ctx.fillRect(-Lpx / 2, -Wpx / 2, Lpx, Wpx);
            }
            ctx.restore();
          });
        };
        draw(null);
        const urls = t.motifs && t.motifs.length ? t.motifs : t.url && !t.flat ? [t.url] : [];
        if (urls.length) {
          Promise.all(urls.map((u) => new Promise((ok, fail) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = fail; im.src = u.indexOf('//') === 0 ? 'https:' + u : u; })))
            .then((imgs) => { draw(imgs); tex.needsUpdate = true; this.render(); }, () => {});
        }
        return new T.MeshStandardMaterial({ map: tex, roughness: t.gloss ? 0.18 : 0.55 });
      }
      accentMeshes(g) {
        const T = this.T, s = this.size;
        (this.accentZones || []).forEach((z) => {
          if (z.kind === 'vorwand') {
            const v = z.o.userData.vorwand;
            const f = new T.Mesh(new T.PlaneGeometry(v.w, v.h), this.patternMat(z.ac, v.w, v.h));
            f.position.set(0, v.h / 2, v.d + 0.003);
            const t = new T.Mesh(new T.PlaneGeometry(v.w, v.d), this.patternMat(z.ac, v.w, v.d));
            t.rotation.x = -Math.PI / 2;
            t.position.set(0, v.h + 0.003, v.d / 2);
            z.o.add(f, t);
            return;
          }
          if (z.kind === 'floor') {
            const u = z.o.userData, m = new T.Mesh(new T.PlaneGeometry(u.w, u.d), this.patternMat(z.ac, u.w, u.d));
            m.rotation.x = -Math.PI / 2;
            m.position.set(0, 0.004, u.d / 2);
            z.o.add(m);
            return;
          }
          const def = wallDefs(s).find((d) => d[5] === z.wall), len = this.wallLen(z.wall), w = z.h1 - z.h0;
          const grp = new T.Group();
          grp.position.set(def[1], 0, def[2]);
          grp.rotation.y = def[3];
          const m = new T.Mesh(new T.PlaneGeometry(w, z.top), this.patternMat(z.ac, w, z.top));
          m.position.set(z.h0 + w / 2 - len / 2, z.top / 2, 0.004);
          grp.add(m);
          g.add(grp);
        });
      }
      accentSVG(wall) {
        const s = this.size, H = s.h;
        return (this.accentZones || []).filter((z) => z.kind === 'wall' && z.wall === wall).map((z) => {
          const x = cm(z.h0), w = cm(z.h1 - z.h0), y = cm(H - z.top), h = cm(z.top);
          return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="rgba(184,149,90,.22)" stroke="#8a6a3a" stroke-width="1.2" stroke-dasharray="4 3"/>' +
            '<text x="' + (x + w / 2) + '" y="' + (y + 14) + '" font-size="8" text-anchor="middle" fill="#6b4f22">' + (z.ac.key === 'akzent1' ? 'Akzent 1' : 'Akzent 2') + ': ' + PATTERN_NAMES[z.ac.pattern] + '</text>';
        }).join('');
      }
      // ---------- Einzelne Fliesen entfernen / hinzufügen (Modus „Wandfliesen anpassen“) ----------
      // Zelle im Fliesenraster der Wand: Spalte ab der ersten Fuge (eu), Reihe ab Fußboden
      tileCell(wall, h, y) { const j = this.joints[wall]; return [Math.floor((h - j.eu) / this.wallTex.pw), Math.floor(y / this.wallTex.ph)]; }
      cellRect(wall, col, row) {
        const j = this.joints[wall], pw = this.wallTex.pw, ph = this.wallTex.ph, len = this.wallLen(wall);
        const h0 = Math.max(0, j.eu + col * pw), h1 = Math.min(len, j.eu + (col + 1) * pw);
        const y0 = row * ph, y1 = Math.min((row + 1) * ph, this.ceilAt(wall, h0), this.ceilAt(wall, h1), this.ceilAt(wall, (h0 + h1) / 2));
        return h1 - h0 > 0.005 && y1 - y0 > 0.005 ? [h0, h1, y0, y1] : null;
      }
      // Anteil einer Zelle, der ohne Einzeländerung gefliest wäre (m²)
      cellTiled(wall, r) {
        const pr = this.wallProfile(wall), n = 8, w = r[1] - r[0];
        let a = 0;
        for (let i = 0; i < n; i++) { const h = r[0] + ((i + 0.5) * w) / n, e = pr.find((q) => q[0] >= h) || pr[pr.length - 1]; a += (Math.max(0, Math.min(e[2], r[3]) - r[2]) * w) / n; }
        return a;
      }
      // Änderung der Fliesenfläche durch einzeln entfernte/hinzugefügte Platten
      tileDelta() {
        let d = 0;
        Object.keys(this.tileOv).forEach((w) => Object.keys(this.tileOv[w]).forEach((k) => {
          const [c, r] = k.split(',').map(Number), rc = this.cellRect(w, c, r);
          if (!rc) return;
          const t = this.cellTiled(w, rc);
          d += this.tileOv[w][k] === 'off' ? -t : (rc[1] - rc[0]) * (rc[3] - rc[2]) - t;
        }));
        return d;
      }
      tileOverlays(g, paint) {
        const T = this.T, s = this.size;
        Object.keys(this.tileOv).forEach((w) => {
          const def = wallDefs(s).find((x) => x[5] === w), len = this.wallLen(w), j = this.joints[w];
          Object.keys(this.tileOv[w]).forEach((k) => {
            const [c, r] = k.split(',').map(Number), rc = this.cellRect(w, c, r);
            if (!rc) return;
            const on = this.tileOv[w][k] === 'on', geo = new T.PlaneGeometry(rc[1] - rc[0], rc[3] - rc[2]);
            if (on) {
              const uv = geo.attributes.uv;
              for (let i = 0; i < uv.count; i++) {
                const h = rc[0] + uv.getX(i) * (rc[1] - rc[0]), y = rc[2] + uv.getY(i) * (rc[3] - rc[2]);
                uv.setXY(i, (h - j.eu) / this.wallTex.bw, y / this.wallTex.bh);
              }
            }
            const m = new T.Mesh(geo, on ? this.tiledMat(this.wallTex) : paint);
            const grp = new T.Group();
            grp.position.set(def[1], 0, def[2]);
            grp.rotation.y = def[3];
            m.position.set((rc[0] + rc[1]) / 2 - len / 2, (rc[2] + rc[3]) / 2, 0.002);
            m.userData.wall = w;
            grp.add(m);
            g.add(grp);
            this.wallMeshes.push(m);
          });
        });
      }
      ovSVG(wall, H) {
        return Object.keys(this.tileOv[wall] || {}).map((k) => {
          const [c, r] = k.split(',').map(Number), rc = this.cellRect(wall, c, r);
          if (!rc) return '';
          const on = this.tileOv[wall][k] === 'on';
          return '<rect x="' + cm(rc[0]) + '" y="' + cm(H - rc[3]) + '" width="' + cm(rc[1] - rc[0]) + '" height="' + cm(rc[3] - rc[2]) + '" fill="' + (on ? '#efe6d6' : '#fff') + '" stroke="' + (on ? '#b8955a' : '#ddd') + '" stroke-width="0.8"/>';
        }).join('');
      }
      // Klick im Modus „Wandfliesen anpassen“: Platte an dieser Stelle entfernen bzw. wieder einsetzen
      toggleTile(hit) {
        const w = hit.object.userData.wall, s = this.size, pt = hit.point;
        const h = { back: pt.x, front: s.l - pt.x, left: s.b - pt.z, right: pt.z }[w], y = pt.y;
        this.hint.hidden = false;
        if ((this.spans[w] || []).some(([a, b]) => h >= a && h <= b)) { this.hint.textContent = 'Im Duschbereich bleiben alle Fliesen (Spritzwasser)'; return; }
        if ((this.accentZones || []).some((z) => z.kind === 'wall' && z.wall === w && h >= z.h0 && h <= z.h1 && y <= z.top)) { this.hint.textContent = 'Hier liegt eine Akzentfliese – Bereich im Schritt „Fliesen“ ändern'; return; }
        const [c, r] = this.tileCell(w, h, y), key = c + ',' + r, ov = this.tileOv[w];
        if (ov[key]) delete ov[key];
        else { const pr = this.wallProfile(w), e = pr.find((q) => q[0] >= h) || pr[pr.length - 1]; ov[key] = y < e[2] ? 'off' : 'on'; }
        this.build(this.state);
        this.render();
        this.hint.textContent = WALL_NAMES[w] + ': Fliese ' + (ov[key] === 'off' ? 'entfernt' : ov[key] === 'on' ? 'hinzugefügt' : 'wieder wie vorher') + ' – nochmal klicken macht es rückgängig';
        if (this.onLayout) this.onLayout();
      }
      // ---------- Wandfliesen: Modus je Wand, Duschbereich immer raumhoch ----------
      modeOf(wall) { return this.size.plain ? 'none' : this.wallMode[wall] || this.size.wallMode || 'full'; }
      // Weltachse (x bzw. z) -> Abstand ab linker Ecke vom Raum aus gesehen
      axisToH(wall, a) { const len = this.wallLen(wall); return wall === 'back' || wall === 'right' ? a : len - a; }
      // Duschbereiche je Wand als [von, bis] ab linker Ecke: eigene Wand und – bei Duschen in der Ecke – die Nachbarwand
      computeSpans() {
        const s = this.size, sp = this.spans = { back: [], front: [], left: [], right: [] };
        this.items.filter((o) => o.userData.key === 'shower' && !(o.userData.place.dist > 0.05)).forEach((o) => {
          const p = o.userData.place, u = o.userData, a0 = p.pos - u.w / 2, a1 = p.pos + u.w / 2;
          const add = (w, b0, b1) => { const h0 = this.axisToH(w, b0), h1 = this.axisToH(w, b1); sp[w].push([Math.min(h0, h1), Math.max(h0, h1)]); };
          add(p.wall, a0, a1);
          const along = p.wall === 'back' || p.wall === 'front', len = along ? s.l : s.b;
          const d0 = p.wall === 'back' || p.wall === 'left' ? 0 : (along ? s.b : s.l) - u.d, d1 = d0 + u.d;
          if (a0 < 0.02) add(along ? 'left' : 'back', d0, d1);
          if (a1 > len - 0.02) add(along ? 'right' : 'front', d0, d1);
        });
      }
      // Profil einer Wand ab linker Ecke: [h, Deckenhöhe, Fliesenhöhe], mit exakten Kanten am Duschbereich
      wallProfile(wall) {
        const len = this.wallLen(wall), m = this.modeOf(wall), sp = (this.spans && this.spans[wall]) || [];
        const hs = [];
        for (let i = 0; i <= 48; i++) hs.push((i * len) / 48);
        sp.forEach(([a, b]) => [a, b].forEach((e) => { if (e > 0.001 && e < len - 0.001) hs.push(e - 0.0005, e + 0.0005); }));
        return hs.sort((x, y) => x - y).map((h) => {
          const Y = this.ceilAt(wall, h);
          const inShower = sp.some(([a, b]) => h >= a - 0.0001 && h <= b + 0.0001);
          return [h, Y, inShower || m === 'full' ? Y : m === 'half' ? Math.min(Y, 1.2) : m === 'sockel' ? Math.min(Y, SOCKEL) : 0];
        });
      }
      // Geflieste Wandfläche aus der Geometrie: Wände je Modus + Duschbereich, minus Tür/Fenster, plus Wannenschürze/Trennmauer
      tileAreas() {
        const s = this.size;
        if (!s || !s.h || !this.spans) return null;
        let a = 0;
        ['back', 'front', 'left', 'right'].forEach((w) => {
          const pr = this.wallProfile(w);
          for (let i = 1; i < pr.length; i++) a += ((pr[i][2] + pr[i - 1][2]) / 2) * (pr[i][0] - pr[i - 1][0]);
        });
        this.items.forEach((o) => {
          const d = o.userData, p = d.place;
          if (d.tileArea) a += d.tileArea;
          if (!d.opening || !d.elev) return;
          const [x0, x1, y0, y1] = d.elev[0], c = this.fromLeft(p), pr = this.wallProfile(p.wall), n = 20;
          for (let i = 0; i < n; i++) {
            const h = c + x0 + ((i + 0.5) * (x1 - x0)) / n, e = pr.find((q) => q[0] >= h) || pr[pr.length - 1];
            a -= (Math.max(0, Math.min(e[2], y1) - y0) * (x1 - x0)) / n;
          }
        });
        a += this.tileDelta();
        return Math.max(0, a);
      }
      // Wandflächen ohne Fliesen (für Maler) und Deckenfläche – bei Dachschräge mit der echten Schrägfläche
      paintAreas() {
        const s = this.size;
        if (!s || !s.h || !this.spans) return null;
        let wall = 0;
        ['back', 'front', 'left', 'right'].forEach((w) => {
          const pr = this.wallProfile(w);
          for (let i = 1; i < pr.length; i++) wall += ((pr[i][1] - pr[i][2] + pr[i - 1][1] - pr[i - 1][2]) / 2) * (pr[i][0] - pr[i - 1][0]);
        });
        this.items.forEach((o) => {
          const d = o.userData;
          if (!d.opening || !d.elev) return;
          const [x0, x1, y0, y1] = d.elev[0], c = this.fromLeft(d.place), pr = this.wallProfile(d.place.wall), n = 20;
          for (let i = 0; i < n; i++) {
            const h = c + x0 + ((i + 0.5) * (x1 - x0)) / n, e = pr.find((q) => q[0] >= h) || pr[pr.length - 1];
            wall -= (Math.max(0, Math.min(y1, e[1]) - Math.max(y0, e[2])) * (x1 - x0)) / n;
          }
        });
        let ceil = s.l * s.b;
        if (s.slope) {
          const sl = s.slope, room = sl.side === 'back' || sl.side === 'front' ? s.b : s.l, along = room === s.b ? s.l : s.b;
          const de = Math.min(sl.d, room), ye = sl.k + ((s.h - sl.k) * de) / Math.max(0.01, sl.d);
          ceil += along * (Math.hypot(de, ye - sl.k) - de);
        }
        wall -= this.tileDelta();
        return { wall: Math.max(0, wall), ceil };
      }
      wallText() {
        if (!this.size || !this.size.h || !this.spans) return '';
        const parts = ['back', 'right', 'front', 'left'].map((w) => WALL_NAMES[w] + ' ' + MODE_NAMES[this.modeOf(w)]);
        const ov = Object.values(this.tileOv).flatMap((o) => Object.values(o));
        const off = ov.filter((v) => v === 'off').length, on = ov.length - off;
        return parts.join(', ') + (Object.values(this.spans).some((x) => x.length) ? '; Duschbereich raumhoch' : '') +
          (off ? '; ' + off + ' Fliese(n) einzeln weggelassen' : '') + (on ? '; ' + on + ' Fliese(n) einzeln ergänzt' : '');
      }
      // Objekt so setzen, dass seine Armatur auf dem bodenbündigen Raster mittig auf Fuge oder Fliese sitzt
      snapPos(o, wall, pos) {
        const j = (this.jointsBase || this.joints)[wall], h = j.pw / 2, k = this.armDir(wall) * (o.userData.arm || 0);
        return j.ew + Math.round((pos + k - j.ew) / h) * h - k;
      }
      // Armaturhöhe auf die nächste Fuge bzw. Fliesenmitte legen (höchstens 10 cm verschieben)
      armHeight(y) {
        const ph = this.wallTex.ph, h = ph / 2, c = Math.round(y / h) * h;
        return Math.abs(c - y) <= 0.1 ? c : y;
      }
      connY(k) { return k.arm ? this.armHeight(k.y) : k.y; }
      // ---------- Schutzbereiche nach DIN VDE 0100-701 (Ausgabe 2008-10) ----------
      // Wanne/Duschwanne: Bereich 1 = Grundfläche bis 2,25 m, Bereich 2 = weitere 0,60 m.
      // Bodengleiche Dusche: nur Bereich 1, Radius 1,20 m um den festen Wasserauslass.
      zones() {
        const T = this.T, out = [];
        this.items.forEach((o) => {
          const u = o.userData;
          o.updateMatrixWorld(true);
          if (u.key === 'tub' || (u.key === 'shower' && u.tray)) out.push({ o, kind: 'rect' });
          else if (u.key === 'shower') out.push({ o, kind: 'circle', c: new T.Vector3(u.outlet[0], 0, u.outlet[1]).applyMatrix4(o.matrixWorld) });
        });
        return out;
      }
      zoneAt(x, y, z) {
        if (y > 2.25) return null;
        const T = this.T;
        let best = null;
        this.zones().forEach((zn) => {
          if (zn.kind === 'circle') { if (Math.hypot(x - zn.c.x, z - zn.c.z) <= 1.2) best = 1; return; }
          const u = zn.o.userData, p = new T.Vector3(x, 0, z).applyMatrix4(zn.o.matrixWorld.clone().invert());
          const inR = (m) => p.x >= -u.w / 2 - m && p.x <= u.w / 2 + m && p.z >= -m && p.z <= u.d + m;
          if (inR(0.01)) best = 1; else if (inR(0.6) && best !== 1) best = 2;
        });
        return best;
      }
      // [Bereich, Punkte (x, z) in Weltkoordinaten]
      zoneShapes() {
        const T = this.T, out = [];
        this.zones().forEach((zn) => {
          if (zn.kind === 'circle') {
            const pts = [];
            for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push([zn.c.x + 1.2 * Math.cos(a), zn.c.z + 1.2 * Math.sin(a)]); }
            out.push([1, pts]);
            return;
          }
          const u = zn.o.userData;
          [[2, 0.6], [1, 0]].forEach(([b, m]) => out.push([b, [[-u.w / 2 - m, -m], [u.w / 2 + m, -m], [u.w / 2 + m, u.d + m], [-u.w / 2 - m, u.d + m]].map(([x, z]) => { const q = new T.Vector3(x, 0, z).applyMatrix4(zn.o.matrixWorld); return [q.x, q.z]; })]));
        });
        return out;
      }
      zonesSVG() {
        const s = this.size, sh = this.zoneShapes();
        if (!sh.length) return '';
        let o = '<clipPath id="lc-zclip"><rect x="0" y="0" width="' + cm(s.l) + '" height="' + cm(s.b) + '"/></clipPath><g clip-path="url(#lc-zclip)">';
        sh.forEach(([b, pts]) => {
          o += '<polygon points="' + pts.map(([x, z]) => cm(x) + ',' + cm(z)).join(' ') + '" fill="' + (b === 1 ? 'rgba(224,90,0,.16)' : 'rgba(224,154,0,.10)') + '" stroke="' + (b === 1 ? '#e05a00' : '#e09a00') + '" stroke-width="1" stroke-dasharray="5 3"/>';
          const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]);
          if (b === 2) o += '<text x="' + (cm(c[0]) + 4) + '" y="' + (cm(Math.max.apply(null, pts.map((q) => q[1]))) - 4) + '" font-size="7" fill="#b07800" text-anchor="middle">Bereich 2</text>';
          else o += '<text x="' + cm(c[0]) + '" y="' + (cm(c[1]) + 14) + '" font-size="7" fill="#c04a00" text-anchor="middle">Bereich 1 (bis 2,25 m)</text>';
        });
        return o + '</g>';
      }
      zoneMeshes(g) {
        const T = this.T, s = this.size;
        const clip = [new T.Plane(new T.Vector3(1, 0, 0), 0), new T.Plane(new T.Vector3(-1, 0, 0), s.l), new T.Plane(new T.Vector3(0, 0, 1), 0), new T.Plane(new T.Vector3(0, 0, -1), s.b)];
        this.renderer.localClippingEnabled = true;
        g.updateMatrixWorld(true);
        this.zoneShapes().forEach(([b, pts]) => {
          const sh = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
          const m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: b === 1 ? 0xe05a00 : 0xe09a00, transparent: true, opacity: b === 1 ? 0.28 : 0.16, depthWrite: false, clippingPlanes: clip }));
          m.rotation.x = -Math.PI / 2;
          m.position.y = b === 1 ? 0.012 : 0.008;
          m.renderOrder = 5;
          g.add(m);
        });
      }
      // ---------- Planungs-Check ----------
      checks() {
        const out = [], s = this.size;
        if (!s || s.plain || !this.joints || !this.room) return out;
        this.room.updateMatrixWorld(true);
        const mm = (v) => Math.round(v * 1000);
        if (s.h) ['back', 'right', 'front', 'left'].forEach((w) => {
          const j = this.joints[w], nm = WALL_NAMES[w];
          if (!this.wallProfile(w).some((e) => e[2] > 0.001)) return;
          if (j.status === 'ok') out.push({ grp: 'fuge', lvl: 'ok', t: nm + ': Wandfugen laufen in die Bodenfugen durch' });
          else if (j.status === 'shift') out.push({ grp: 'fuge', lvl: 'warn', t: nm + ': Raster an der Armatur (' + j.lead + ') ausgerichtet – Wandfugen ' + cmT(j.shift) + ' cm gegen die Bodenfugen versetzt. Tipp: ' + j.lead + ' um ' + cmT(j.shift) + ' cm verschieben, dann läuft beides durch.' });
          else if (j.status === 'near') out.push({ grp: 'fuge', lvl: 'warn', t: nm + ': Fugen laufen fast durch – max. ' + mm(j.dev) + ' mm Versatz (Fliese + 2-mm-Fuge passt nicht exakt ins Bodenraster)' });
          else out.push({ grp: 'fuge', lvl: 'bad', t: nm + ': Wand- und Bodenformat passen nicht zueinander – Fugen laufen nicht durch' });
          const small = Math.min(j.edgeL, j.edgeR);
          if (small < j.pw / 3) out.push({ grp: 'fuge', lvl: 'warn', t: nm + ': schmales Randstück ' + cmT(small) + ' cm' });
        });
        this.items.forEach((o) => {
          const u = o.userData;
          if (u.arm === undefined || u.place.dist > 0.05) return;
          if (u.vorwand) {
            const y2 = this.armHeight(u.armY);
            out.push({ grp: 'fuge', lvl: 'ok', t: 'WC – Drückerplatte: mittig auf der Fuge der Vorsatzschale' + (Math.abs(y2 - u.armY) < 0.001 ? ', Höhe passt' : ', Höhe auf ' + cmT(y2) + ' cm statt ' + cmT(u.armY) + ' cm') });
            return;
          }
          const j = this.joints[u.place.wall], a = u.place.pos + this.armDir(u.place.wall) * u.arm;
          const r = ((a - j.ew) % j.pw + j.pw) % j.pw, dj = Math.min(r, j.pw - r), dm = Math.abs(r - j.pw / 2);
          const nm = ITEM_NAMES[u.key] + (u.armName ? ' – ' + u.armName : '');
          let lvl = 'ok', t = nm + (dj <= 0.003 ? ': mittig auf der Fuge' : ': mittig auf der Fliese');
          if (dj > 0.003 && dm > 0.003) { lvl = 'warn'; t = nm + ': ' + cmT(Math.min(dj, dm)) + ' cm neben Fuge bzw. Fliesenmitte – verschieben („Fugenraster“ an)'; }
          const tTop = this.wallProfile(u.place.wall).find((e) => e[0] >= this.fromLeft(u.place) + this.armDir(u.place.wall) * u.arm * (u.place.wall === 'back' || u.place.wall === 'right' ? 1 : -1) - 0.001);
          if (u.armY && tTop && u.armY < tTop[2]) {
            const y2 = this.armHeight(u.armY);
            t += Math.abs(y2 - u.armY) < 0.001 ? ', Höhe ' + cmT(u.armY) + ' cm passt' : ', Höhe auf ' + cmT(y2) + ' cm statt ' + cmT(u.armY) + ' cm (Fuge/Fliesenmitte)';
          }
          out.push({ grp: 'fuge', lvl, t });
        });
        this.items.forEach((o) => (o.userData.conn || []).filter((k) => k.t === 'E').forEach((k) => {
          const q = new this.T.Vector3(k.x, k.y, 0.02).applyMatrix4(o.matrixWorld);
          const z = this.zoneAt(q.x, q.y, q.z), nm = ITEM_NAMES[o.userData.key] + ': ' + k.n;
          if (!z) out.push({ grp: 'elek', lvl: 'ok', t: nm + ' – außerhalb der Schutzbereiche' });
          else if (/Steckdose/.test(k.n)) out.push({ grp: 'elek', lvl: 'bad', t: nm + ' liegt in Bereich ' + z + ' – 230-V-Steckdose dort nicht zulässig (Ausnahme: Rasiersteckdose nach VDE 0570, SELV/PELV)' });
          else out.push({ grp: 'elek', lvl: 'warn', t: nm + ' liegt in Bereich ' + z + ' – nur fest angeschlossen, mind. ' + (z === 1 ? 'IPX5' : 'IPX4') });
        }));
        (this.autoNotes || []).forEach((t) => out.push({ grp: 'plan', lvl: /^Automatisch geplant/.test(t) ? 'ok' : 'warn', t }));
        return out;
      }
      checkList(list) {
        return list.length ? '<ul class="lc-print__checks">' + list.map((c) => '<li class="is-' + c.lvl + '">' + esc(c.t) + '</li>').join('') + '</ul>' : '';
      }
      renderChecks() {
        const ul = this.box.querySelector('[data-3d-check]');
        if (!ul) return;
        const c = this.checks();
        ul.innerHTML = c.length ? '<li class="lc-cfg__3d-check-h">Planungs-Check</li>' + c.map((x) => '<li class="is-' + x.lvl + '">' + esc(x.t) + '</li>').join('') : '';
      }
      // ---------- Automatische Planung ----------
      // Regeln (Richtwerte): Dusche weit weg von der Tür in eine Ecke, Wanne in eine Ecke an einer langen Wand, WC an die
      // Installationswand von Dusche/Wanne, Waschtisch nahe der Tür; vor jedem Objekt 75 cm Bewegungsfläche, am WC 20 cm
      // seitlich frei, nichts im Türaufschlag, Steckdosen außerhalb der Schutzbereiche, Armaturen auf Fuge bzw. Fliesenmitte.
      // Für Dusche und Wanne werden mehrere Varianten durchgespielt, der Rest wird nacheinander bestmöglich gesetzt.
      autoPlan() {
        if (!this.size || !this.items.length) return;
        const s = this.size;
        const lenOf = (w) => (w === 'back' || w === 'front' ? s.l : s.b);
        const rect = (w, a0, a1, d0, d1) => ({ back: [a0, a1, d0, d1], front: [a0, a1, s.b - d1, s.b - d0], left: [d0, d1, a0, a1], right: [s.l - d1, s.l - d0, a0, a1] })[w];
        const pt = (w, a, d) => ({ back: [a, d], front: [a, s.b - d], left: [d, a], right: [s.l - d, a] })[w];
        const hit = (r, q) => !!(r && q) && r[0] < q[1] - 0.001 && q[0] < r[1] - 0.001 && r[2] < q[3] - 0.001 && q[2] < r[3] - 0.001;
        const inside = (r) => r[0] >= -0.001 && r[1] <= s.l + 0.001 && r[2] >= -0.001 && r[3] <= s.b + 0.001;
        const inZone = (p, zones) => zones.some((z) => (z.c ? Math.hypot(p[0] - z.c[0], p[1] - z.c[1]) <= 1.2 : p[0] >= z.r[0] - 0.6 && p[0] <= z.r[1] + 0.6 && p[1] >= z.r[2] - 0.6 && p[1] <= z.r[3] + 0.6));
        const fixed = [];
        let doorPt = null, doorWall = null, win = null;
        this.items.forEach((o) => {
          const u = o.userData, p = u.place;
          if (u.key === 'door') { doorWall = p.wall; doorPt = pt(p.wall, p.pos, 0.45); fixed.push({ fp: rect(p.wall, p.pos - u.w / 2, p.pos + u.w / 2, 0, u.w), clr: null, door: true }); }
          if (u.key === 'window') win = { wall: p.wall, a0: p.pos - u.w / 2, a1: p.pos + u.w / 2 };
        });
        const order = ['shower', 'tub', 'wc', 'bidet', 'vanity', 'urinal', 'radiator', 'fan'];
        const items = this.items.filter((o) => order.indexOf(o.userData.key) > -1).sort((a, b) => order.indexOf(a.userData.key) - order.indexOf(b.userData.key));
        const cands = (o, st) => {
          const u = o.userData, sp = u.vorwand ? { side: 0, front: 0.75 } : PLAN[u.key], w = u.w, d = u.d, out = [];
          const socket = u.key === 'vanity' ? w / 2 + 0.2 : u.key === 'wc' && (u.conn || []).some((k) => /Steckdose/.test(k.n)) ? 0.3 : null;
          ['back', 'right', 'front', 'left'].forEach((wall) => {
            const len = lenOf(wall);
            if (len < w + 2 * sp.side) return;
            const list = [w / 2 + sp.side, len - w / 2 - sp.side];
            for (let a = w / 2 + sp.side; a <= len - w / 2 - sp.side + 0.0001; a += 0.05) list.push(a);
            if (this.snapOn && u.arm !== undefined) list.slice().forEach((a) => list.push(this.snapPos(o, wall, a)));
            list.forEach((a) => {
              if (a - w / 2 - sp.side < -0.001 || a + w / 2 + sp.side > len + 0.001) return;
              const fp = rect(wall, a - w / 2 - sp.side, a + w / 2 + sp.side, 0, d);
              const clr = sp.front ? rect(wall, a - w / 2, a + w / 2, d, d + sp.front) : null;
              // Bewegungsflächen dürfen sich überlagern und in den Türaufschlag reichen, Objekte nicht
              if (!inside(fp) || st.placed.some((q) => hit(fp, q.fp) || hit(fp, q.clr) || (!q.door && hit(clr, q.fp)))) return;
              const c = pt(wall, a, d / 2), dDoor = doorPt ? Math.hypot(c[0] - doorPt[0], c[1] - doorPt[1]) : 0;
              const corner = a - w / 2 - sp.side < 0.02 || a + w / 2 + sp.side > len - 0.02;
              const onWin = !!win && win.wall === wall && a + w / 2 > win.a0 && a - w / 2 < win.a1;
              const q = pt(wall, a, Math.min(d + 0.2, 0.8)), head = ceilY(s, q[0], q[1]);
              let sc = clr && !inside(clr) ? -20 : 0;
              if (u.key === 'shower') sc += 2 * dDoor + (corner ? 3 : 0) - (wall === doorWall ? 3 : 0) - (onWin ? 3 : 0) - (head < 2.0 ? 30 : 0);
              if (u.key === 'tub') sc += (corner ? 3 : 0) + len / 2 + dDoor * 0.5 - (wall === doorWall ? 2 : 0);
              if (u.key === 'wc' || u.key === 'urinal') sc += (wall === st.wallOf.shower || wall === st.wallOf.tub ? 3 : 0) + dDoor * 0.5 - (head < 1.6 ? 20 : 0);
              if (u.key === 'bidet') sc += wall === st.wallOf.wc ? 4 - Math.abs(a - st.wallOf.wcPos) : 0;
              if (u.key === 'vanity') sc += -1.5 * dDoor - (onWin ? 10 : 0) - (head < 1.9 ? 20 : 0);
              if (u.key === 'radiator') sc += -dDoor;
              if (u.key === 'fan') sc += dDoor;
              if (socket !== null && inZone(pt(wall, a + this.armDir(wall) * socket, 0.02), st.zones)) sc -= 15;
              if (this.snapOn && u.arm !== undefined && Math.abs(this.snapPos(o, wall, a) - a) < 0.001) sc += 1;
              out.push({ sc, wall, a, fp, clr });
            });
          });
          return out.sort((x, y) => y.sc - x.sc);
        };
        const zoneOf = (o, c) => {
          const u = o.userData;
          if (u.key === 'tub' || (u.key === 'shower' && u.tray)) return [{ r: rect(c.wall, c.a - u.w / 2, c.a + u.w / 2, 0, u.d) }];
          if (u.key === 'shower') return [{ c: pt(c.wall, c.a + this.armDir(c.wall) * u.outlet[0], u.outlet[1]) }];
          return [];
        };
        const run = (i, st) => {
          if (i === items.length) return st;
          const o = items[i], u = o.userData, list = cands(o, st);
          if (!list.length) return run(i + 1, Object.assign({}, st, { fails: st.fails + 1, notes: st.notes.concat([ITEM_NAMES[u.key] + ': kein Platz mit ausreichender Bewegungsfläche – bitte von Hand platzieren']) }));
          // Varianten aus verschiedenen Wänden/Ecken durchspielen (je Wand-Hälfte die beste), Rest nacheinander
          const n = { shower: 8, tub: 8, wc: 3, vanity: 3 }[u.key] || 1, seen = {}, tryList = [];
          list.forEach((c) => { const k = c.wall + (c.a < lenOf(c.wall) / 2 ? 'L' : 'R'); if (!seen[k] && tryList.length < n) { seen[k] = 1; tryList.push(c); } });
          let best = null;
          tryList.forEach((c) => {
            const wallOf = Object.assign({}, st.wallOf, { [u.key]: c.wall });
            if (u.key === 'wc') wallOf.wcPos = c.a;
            const r = run(i + 1, {
              score: st.score + c.sc, fails: st.fails, wallOf,
              placed: st.placed.concat([{ fp: c.fp, clr: c.clr }]),
              zones: st.zones.concat(zoneOf(o, c)),
              places: Object.assign({}, st.places, { [u.key]: { wall: c.wall, pos: c.a, dist: 0 } }),
              notes: c.clr && !inside(c.clr) ? st.notes.concat([ITEM_NAMES[u.key] + ': Bewegungsfläche davor kleiner als 75 cm']) : st.notes,
            });
            if (!best || r.fails < best.fails || (r.fails === best.fails && r.score > best.score)) best = r;
          });
          return best;
        };
        const res = run(0, { score: 0, fails: 0, wallOf: {}, placed: fixed, zones: [], places: {}, notes: [] });
        Object.assign(this.place, res.places);
        this.autoNotes = res.notes.length ? res.notes : ['Automatisch geplant: Dusche weit weg von der Tür, WC an der Installationswand, Waschtisch nahe der Tür, 75 cm Bewegungsfläche vor jedem Objekt, 20 cm seitlich am WC, Steckdosen außerhalb der Schutzbereiche, Armaturen auf Fuge bzw. Fliesenmitte. Bitte prüfen und bei Bedarf verschieben.'];
        this.build(this.state);
        this.render();
        if (this.onLayout) this.onLayout();
      }
      layoutText(all) {
        if (!all && !this.items.some((o) => this.place[o.userData.key])) return [];
        return this.items.map((o) => {
          const p = o.userData.place, w = o.userData.w;
          return ITEM_NAMES[o.userData.key] + ' (Breite ' + fmtM(w) + '): ' + WALL_NAMES[p.wall] + ', ' + fmtM(this.fromLeft(p) - w / 2) + ' ab linker Ecke' + (p.dist > 0.04 ? ', frei im Raum ' + fmtM(p.dist) + ' vor der Wand' : ', an der Wand');
        });
      }
      // ---------- Pläne zum Ausdrucken: SVG in cm, Wände so, wie man sie vom Raum aus sieht ----------
      fromLeft(p) { const s = this.size; return { back: p.pos, front: s.l - p.pos, left: s.b - p.pos, right: p.pos }[p.wall]; }
      wallLen(wall) { return wall === 'back' || wall === 'front' ? this.size.l : this.size.b; }
      ceilAt(wall, h) { const s = this.size; const q = { back: [h, 0], front: [s.l - h, s.b], left: [0, s.b - h], right: [s.l, h] }[wall]; return ceilY(s, q[0], q[1]); }
      onWall(wall) { return this.items.filter((o) => o.userData.place.wall === wall && o.userData.place.dist < 0.05); }
      svgOpen(x, y, w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [x, y, w, h].join(' ') + '" font-family="Arial, sans-serif">'; }
      svgDim(x1, y1, x2, y2, t, vert) {
        const tk = vert ? 'M' + (x1 - 4) + ' ' + y1 + 'h8M' + (x2 - 4) + ' ' + y2 + 'h8' : 'M' + x1 + ' ' + (y1 - 4) + 'v8M' + x2 + ' ' + (y2 - 4) + 'v8';
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + tk + '" stroke="#8a6a3a" stroke-width="1" fill="none"/>' +
          '<text x="' + mx + '" y="' + (my - 3) + '" font-size="9" text-anchor="middle" fill="#111"' + (vert ? ' transform="rotate(-90 ' + mx + ' ' + my + ')"' : '') + '>' + t + '</text>';
      }
      connMark(x, y, k) {
        const col = CONN_COLORS[k.t] || '#333';
        return (k.t === 'AW' ? '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="8" height="8" fill="' + col + '"/>' : '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + col + '"/>') +
          '<text x="' + (x + 6) + '" y="' + (y - 5) + '" font-size="7.5" font-weight="700" fill="' + col + '">' + k.t + (k.y !== undefined ? ' ' + Math.round(k.y * 100) : '') + '</text>';
      }
      wallSVG(wall, kind) {
        const s = this.size, len = this.wallLen(wall), H = s.h, pad = 45;
        const X = (h) => cm(h), Y = (y) => cm(H - y);
        const top = this.wallProfile(wall);
        const maxT = Math.max.apply(null, top.map((e) => e[2]));
        const poly = (f) => '0,' + Y(0) + ' ' + top.map((e) => X(e[0]) + ',' + Y(f(e))).join(' ') + ' ' + X(len) + ',' + Y(0);
        const id = 'lcw-' + wall + '-' + kind;
        const tiles = kind === 'tiles';
        let o = this.svgOpen(-pad, -pad, cm(len) + 2 * pad, cm(H) + 2 * pad);
        o += '<polygon points="' + poly((e) => e[1]) + '" fill="#fff" stroke="#222" stroke-width="2"/>';
        const tw = this.wallTex.pw, th = this.wallTex.ph, e = this.joints[wall].eu;
        if (maxT > 0.001) {
          o += '<clipPath id="' + id + '"><polygon points="' + poly((e) => e[2]) + '"/></clipPath>';
          o += '<g clip-path="url(#' + id + ')" stroke="' + (tiles ? '#b8955a' : '#e4dccf') + '" stroke-width="' + (tiles ? 0.8 : 0.5) + '">';
          o += '<polygon points="' + poly((e) => e[2]) + '" fill="' + (tiles ? '#f7f4ef' : '#fcfbf9') + '" stroke="none"/>';
          for (let x = e; x < len - 0.001; x += tw) if (x > 0.001) o += '<line x1="' + X(x) + '" y1="' + Y(0) + '" x2="' + X(x) + '" y2="' + Y(maxT) + '"/>';
          for (let y = th; y < maxT - 0.001; y += th) o += '<line x1="0" y1="' + Y(y) + '" x2="' + X(len) + '" y2="' + Y(y) + '"/>';
          o += '</g>';
        }
        if (tiles) o += this.ovSVG(wall, H) + this.accentSVG(wall);
        this.onWall(wall).forEach((it) => {
          const u = it.userData, c = this.fromLeft(u.place);
          (u.elev || []).forEach(([x0, x1, y0, y1]) => {
            o += '<rect x="' + X(c + x0) + '" y="' + Y(y1) + '" width="' + cm(x1 - x0) + '" height="' + cm(y1 - y0) + '" fill="' + (u.opening ? '#eef3f6' : u.dash ? 'none' : '#fff') + '" stroke="#222" stroke-width="1.2"' + (u.dash ? ' stroke-dasharray="6 4"' : '') + '/>';
          });
          const yTop = Math.max.apply(null, (u.elev || [[0, 0, 0, 0.5]]).map((r) => r[3]));
          o += '<text x="' + X(c) + '" y="' + (Y(yTop) - 4) + '" font-size="9" text-anchor="middle" fill="#111">' + ITEM_NAMES[u.key] + '</text>';
          o += '<text x="' + X(c) + '" y="' + (Y(0) + 11) + '" font-size="7.5" text-anchor="middle" fill="#8a6a3a">Mitte ' + cmT(c) + '</text>';
          if (!tiles) (u.conn || []).forEach((k) => { const ky = this.connY(k); o += this.connMark(X(c + k.x), Y(ky), Object.assign({}, k, { y: ky })); });
        });
        o += this.svgDim(0, Y(0) + 24, X(len), Y(0) + 24, fmtM(len));
        o += this.svgDim(-24, Y(0), -24, Y(H), fmtM(H), true);
        if (tiles && maxT > 0.001) o += '<text x="0" y="' + (Y(0) + 40) + '" font-size="8" fill="#8a6a3a">Fliese ' + cmT(this.wallTex.tw) + ' × ' + cmT(this.wallTex.th) + ' cm, Fuge 2 mm · Randstück links ' + cmT(this.joints[wall].edgeL) + ' cm, rechts ' + cmT(this.joints[wall].edgeR) + ' cm · ' + JOINT_TXT[this.joints[wall].status] + ' · ' + MODE_NAMES[this.modeOf(wall)] + (this.spans[wall].length ? ', Duschbereich raumhoch' : '') + '</text>';
        return o + '</svg>';
      }
      floorSVG(kind) {
        const T = this.T, s = this.size, pad = 45, tiles = kind === 'tiles';
        let o = this.svgOpen(-pad, -pad, cm(s.l) + 2 * pad, cm(s.b) + 2 * pad);
        if (s.h) o += '<rect x="-10" y="-10" width="' + (cm(s.l) + 20) + '" height="' + (cm(s.b) + 20) + '" fill="#2b2926"/>';
        o += '<rect x="0" y="0" width="' + cm(s.l) + '" height="' + cm(s.b) + '" fill="' + (tiles ? '#f7f4ef' : '#fff') + '"/>';
        const ft = this.texture(s.floor), tw = ft.pw, th = ft.ph, ex = tileStart(s.l, tw), ez = tileStart(s.b, th);
        o += '<g stroke="' + (tiles ? '#b8955a' : '#e4dccf') + '" stroke-width="' + (tiles ? 0.8 : 0.5) + '">';
        for (let x = ex; x < s.l - 0.001; x += tw) if (x > 0.001) o += '<line x1="' + cm(x) + '" y1="0" x2="' + cm(x) + '" y2="' + cm(s.b) + '"/>';
        for (let z = ez; z < s.b - 0.001; z += th) if (z > 0.001) o += '<line x1="0" y1="' + cm(z) + '" x2="' + cm(s.l) + '" y2="' + cm(z) + '"/>';
        o += '</g>';
        if (s.slope) {
          const sl = s.slope, de = Math.min(sl.d, sl.side === 'back' || sl.side === 'front' ? s.b : s.l);
          const ln = { back: [0, de, s.l, de], front: [0, s.b - de, s.l, s.b - de], left: [de, 0, de, s.b], right: [s.l - de, 0, s.l - de, s.b] }[sl.side].map(cm);
          o += '<line x1="' + ln[0] + '" y1="' + ln[1] + '" x2="' + ln[2] + '" y2="' + ln[3] + '" stroke="#8a6a3a" stroke-width="1.2" stroke-dasharray="8 5"/>';
          o += '<text x="' + (ln[0] + ln[2]) / 2 + '" y="' + ((ln[1] + ln[3]) / 2 - 4) + '" font-size="8" text-anchor="middle" fill="#8a6a3a">Dachschräge – volle Höhe ab hier · Kniestock ' + fmtM(sl.k) + '</text>';
        }
        if (kind !== 'tiles') o += this.zonesSVG();
        this.items.forEach((it) => {
          it.updateMatrixWorld(true);
          const u = it.userData, w = u.w, d = u.d;
          const W = (x, z) => new T.Vector3(x, 0, z).applyMatrix4(it.matrixWorld);
          o += '<polygon points="' + [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]].map(([x, z]) => { const q = W(x, z); return cm(q.x) + ',' + cm(q.z); }).join(' ') + '" fill="' + (u.opening ? '#eef3f6' : 'rgba(255,255,255,.85)') + '" stroke="#222" stroke-width="1.2"/>';
          if (u.wallPart) ['plus', 'minus'].forEach((k) => {
            if (!u.wallPart[k].visible) return;
            const bb = new T.Box3().setFromObject(u.wallPart[k]);
            o += '<rect x="' + cm(bb.min.x) + '" y="' + cm(bb.min.z) + '" width="' + cm(bb.max.x - bb.min.x) + '" height="' + cm(bb.max.z - bb.min.z) + '" fill="#9a948b"/>';
          });
          if (u.key === 'door') {
            const arc = [];
            for (let i = 0; i <= 16; i++) { const t = (i / 16) * Math.PI / 2; const q = W(-w / 2 + w * Math.cos(t), w * Math.sin(t)); arc.push(cm(q.x) + ',' + cm(q.z)); }
            const hq = W(-w / 2, 0);
            o += '<polyline points="' + arc.join(' ') + ' ' + cm(hq.x) + ',' + cm(hq.z) + '" fill="none" stroke="#8a6a3a" stroke-width="1"/>';
          }
          const cq = W(0, d / 2);
          o += '<text x="' + cm(cq.x) + '" y="' + (cm(cq.z) + 3) + '" font-size="9" text-anchor="middle" fill="#111">' + ITEM_NAMES[u.key] + '</text>';
          if (kind === 'conn') (u.floorConn || []).forEach((k) => { const q = W(k.x, k.z); o += this.connMark(cm(q.x), cm(q.z), { t: k.t }); });
        });
        o += this.svgDim(0, cm(s.b) + 24, cm(s.l), cm(s.b) + 24, fmtM(s.l));
        o += this.svgDim(-24, 0, -24, cm(s.b), fmtM(s.b), true);
        if (tiles) o += '<text x="0" y="' + (cm(s.b) + 40) + '" font-size="8" fill="#8a6a3a">Fliese ' + cmT(ft.tw) + ' × ' + cmT(ft.th) + ' cm, Fuge 2 mm · Randstücke ' + cmT(ex < 0.001 ? tw : ex) + ' cm (links/rechts) und ' + cmT(ez < 0.001 ? th : ez) + ' cm (vorne/hinten)</text>';
        return o + '</svg>';
      }
      connRows() {
        const rows = [];
        this.items.forEach((it) => {
          const u = it.userData, p = u.place, c = this.fromLeft(p);
          it.updateMatrixWorld(true);
          (u.conn || []).forEach((k) => rows.push([ITEM_NAMES[u.key], k.t, k.n, p.dist < 0.05 ? WALL_NAMES[p.wall] : 'frei im Raum – nach Absprache', p.dist < 0.05 ? cmT(c + k.x) + ' cm ab linker Ecke' : '–', cmT(this.connY(k)) + ' cm']));
          (u.floorConn || []).forEach((k) => {
            const q = new this.T.Vector3(k.x, 0, k.z).applyMatrix4(it.matrixWorld);
            rows.push([ITEM_NAMES[u.key], k.t, k.n, 'Boden', cmT(q.x) + ' cm ab linker Wand, ' + cmT(q.z) + ' cm ab Rückwand', 'Boden']);
          });
        });
        return rows;
      }
      print(meta) {
        if (!this.renderer || !this.size) return;
        // Für das Titelbild kurz die 3D-Ansicht rendern
        const mode = this.mode;
        this.mode = '3d'; this.camera = this.persp; this.render();
        const img = this.renderer.domElement.toDataURL('image/png');
        this.mode = mode; this.camera = mode === '2d' ? this.ortho : this.persp; this.render();
        const s = this.size, walls = s.h ? ['back', 'right', 'front', 'left'] : [];
        const date = new Date().toLocaleDateString('de-DE');
        const head = (t) => '<header><b>LunaCeram · ' + t + '</b><span>' + esc(meta.title) + ' · ' + date + '</span></header>';
        const fig = (w, kind) => '<figure><figcaption>' + WALL_NAMES[w] + ' (vom Raum aus gesehen)</figcaption>' + this.wallSVG(w, kind) + '</figure>';
        const legend = '<p class="lc-print__legend">' + Object.keys(CONN_COLORS).map((k) => '<i class="' + (k === 'AW' ? 'sq' : '') + '" style="background:' + CONN_COLORS[k] + '"></i>' + k + ' ' + CONN_NAMES[k]).join(' ') + ' · Zahlen = Höhe in cm über Oberkante Fertigfußboden (OKFF)</p>';
        const rows = this.connRows();
        let h = '<div class="lc-print">';
        h += '<section>' + head('Badplanung') + '<h1>' + esc(meta.title) + '</h1><dl>' + meta.facts.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + v + '</dd>').join('') + '</dl><img src="' + img + '" alt=""><h2>Grundriss</h2><div class="lc-print__floor">' + this.floorSVG('plan') + '</div></section>';
        h += '<section>' + head('Fliesenverlegeplan') + '<h2>Boden</h2><div class="lc-print__floor">' + this.floorSVG('tiles') + '</div>' + (walls.length ? '<h2>Wände</h2><div class="lc-print__walls">' + walls.map((w) => fig(w, 'tiles')).join('') + '</div>' : '') +
          '<h2>Fugen-Check</h2>' + this.checkList(this.checks().filter((c) => c.grp === 'fuge')) +
          '<p class="lc-print__note">Boden symmetrisch verlegt, Wandfugen nach Möglichkeit in die Bodenfugen geführt, Fugenbreite 2 mm. Armaturen sitzen mittig auf einer Fuge oder mittig auf einer Fliese. Planungshilfe – vor Ausführung am Bau prüfen.</p></section>';
        if (rows.length) {
          h += '<section>' + head('Anschlussplan Sanitär, Heizung & Elektro') + legend + (walls.length ? '<div class="lc-print__walls">' + walls.map((w) => fig(w, 'conn')).join('') + '</div>' : '') +
            '<h2>Boden mit Schutzbereichen</h2><div class="lc-print__floor lc-print__floor--small">' + this.floorSVG('conn') + '</div>' + this.checkList(this.checks().filter((c) => c.grp === 'elek')) +
            '<table><thead><tr><th>Objekt</th><th>Art</th><th>Anschluss</th><th>Wand</th><th>Lage</th><th>Höhe</th></tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' +
            '<p class="lc-print__note">Anschlusshöhen sind typische Richtwerte und ersetzen nicht die Montageanleitungen der Hersteller – vor der Rohinstallation mit dem gewählten Produkt abgleichen. Schutzbereiche nach DIN VDE 0100-701 (Ausgabe 2008-10): Bereich 1 über Wanne/Duschwanne bis 2,25 m, Bereich 2 weitere 0,60 m; bodengleiche Dusche nur Bereich 1 mit 1,20 m Radius um den Wasserauslass; bei Trennmauern zusätzlich 0,60 m Fadenmaß um die Mauer (nicht gezeichnet). Keine 230-V-Steckdosen in den Bereichen 0–2. Ausführung nur durch eine Elektrofachkraft.</p></section>';
        }
        h += '</div>';
        const wrap = document.createElement('div');
        wrap.innerHTML = h;
        const node = wrap.firstChild;
        document.body.appendChild(node);
        const done = () => { node.remove(); window.removeEventListener('afterprint', done); };
        window.addEventListener('afterprint', done);
        setTimeout(() => window.print(), 60);
      }
      render() {
        if (!this.renderer || !this.size) return;
        const w = this.stage.clientWidth, h = this.stage.clientHeight;
        if (!w || !h) return;
        const r = this.renderer;
        if (r.domElement.width !== Math.round(w * r.getPixelRatio()) || r.domElement.height !== Math.round(h * r.getPixelRatio())) r.setSize(w, h, false);
        const s = this.size, v = this.view;
        const flat = this.mode === '2d';
        if (flat) {
          // Grundriss: Draufsicht, Rückwand oben, Raum mit Rand für die Maßketten eingepasst
          const c = this.ortho, m = 0.75, a = w / h;
          const hh = Math.max(s.b / 2 + m, (s.l / 2 + m) / a);
          c.left = -hh * a; c.right = hh * a; c.top = hh; c.bottom = -hh;
          c.zoom = v.zoom;
          c.position.set(s.l / 2, 30, s.b / 2);
          c.up.set(0, 0, -1);
          c.lookAt(s.l / 2, 0, s.b / 2);
          c.updateProjectionMatrix();
        } else {
          const d = Math.hypot(s.l, s.b, s.h || 1) * 1.2 / v.zoom;
          const tx = s.l / 2, ty = (s.h || 0.5) * 0.42, tz = s.b / 2;
          this.persp.aspect = w / h;
          this.persp.position.set(tx + d * Math.sin(v.phi) * Math.sin(v.theta), ty + d * Math.cos(v.phi), tz + d * Math.sin(v.phi) * Math.cos(v.theta));
          this.persp.lookAt(tx, ty, tz);
          this.persp.updateProjectionMatrix();
        }
        if (this.walls2d) this.walls2d.visible = flat;
        if (this.kneeDim) this.kneeDim.visible = !flat;
        this.items.forEach((o) => { o.userData.fp.visible = flat; if (o.userData.card) o.userData.card.visible = !flat && this.showCards && !!o.userData.card.material.map; });
        if (this.rd) {
          const c = this.camera.position, fz = flat || c.z > s.b / 2, fx = !flat && c.x > s.l / 2, o = flat ? 0.4 : 0.3;
          this.rd.len.position.set(0, 0.01, fz ? s.b + o : -o);
          this.rd.wid.position.set(fx ? s.l + o : -o, 0.01, 0);
          if (this.rd.hgt) { this.rd.hgt.visible = !flat; this.rd.hgt.position.set(fx ? 0 : s.l, 0, fz ? 0 : s.b); }
        }
        r.render(this.scene, this.camera);
      }
      save() {
        if (!this.renderer) return;
        this.render();
        const a = document.createElement('a');
        a.download = 'lunaceram-3d-vorschau.png';
        try { a.href = this.renderer.domElement.toDataURL('image/png'); a.click(); } catch (e) { alert('Das Bild konnte nicht gespeichert werden.'); }
      }
    }

    customElements.define('lc-configurator', class extends HTMLElement {
      connectedCallback() {
        this.$ = (q) => this.querySelector(q);
        this.tileErrors = [];
        this.tiles = [...this.querySelectorAll('[data-tile-json]')].map((el) => {
          try { return JSON.parse(el.textContent); } catch (e) { this.tileErrors.push(el.textContent.trim().slice(0, 160)); return null; }
        }).filter(Boolean);
        if (this.tileErrors.length) console.warn('Konfigurator: ' + this.tileErrors.length + ' Fliesen mit fehlerhaften Daten übersprungen', this.tileErrors);
        const seen = {};
        this.tiles = this.tiles.filter((p) => (seen[p.id] ? false : (seen[p.id] = true)));
        // Fliesen ohne Preis (Preis auf Anfrage) ans Ende, sonst bleibt die Reihenfolge der Kollektionen
        const priced = (p) => p.vs.some((v) => v.p > 0);
        this.tiles = this.tiles.filter(priced).concat(this.tiles.filter((p) => !priced(p)));
        this.sanitary = this.readJSON('[data-sanitary]');
        // Zusatz "– Preis auf Anfrage" aus Produkttiteln ausblenden (steht schon als Preis auf der Karte)
        const noPA = (t) => String(t).replace(/\s*[–-]\s*Preis auf Anfrage\s*$/i, '');
        this.sanitary.forEach((p) => { p.t = noPA(p.t); });
        // Mehr als 250 Sanitärprodukte: Liquid liefert höchstens 250, den Rest über products.json nachladen (ohne Doppelte)
        const sanEl = this.$('[data-sanitary]');
        if (this.sanitary.length >= 250 && sanEl && sanEl.dataset.url) {
          const have = new Set(this.sanitary.map((p) => p.id));
          const get = (pg) => fetch(sanEl.dataset.url + '/products.json?limit=250&page=' + pg).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
          Promise.all([get(1), get(2)]).then((rs) => {
            let n = 0;
            rs.forEach((r) => (r.products || []).forEach((j) => {
              if (have.has(j.id)) return;
              have.add(j.id); n++;
              const im = j.images && j.images[0] && j.images[0].src;
              this.sanitary.push({ id: j.id, t: noPA(j.title), v: j.vendor, u: '/products/' + j.handle, tags: j.tags || [], pt: j.product_type || '', img: im ? im + (im.indexOf('?') > -1 ? '&' : '?') + 'width=400' : '', m3d: '',
                vs: (j.variants || []).slice(0, 20).map((v) => ({ id: v.id, t: v.title, p: Math.round(parseFloat(v.price) * 100) || 0, ok: v.available !== false })) });
            }));
            if (n) { try { this.renderSanitary(); } catch (e) {} }
          });
        }
        this.opts = this.parseOptions(this.$('[data-options]').textContent);
        this.cfg = { layMax: +this.dataset.layMax || 0, layBath: +this.dataset.layBath || 0, xxlMax: +this.dataset.xxlMax || 0, bathFrom: +this.dataset.bathFrom || 0, spread: this.dataset.spread === undefined ? 15 : +this.dataset.spread, patternExtra: +this.dataset.patternExtra || 0 };
        this.choice = {};
        this.sel = { boden: null, wand: null, akzent1: null, akzent2: null, san: {} };
        this.accent = { akzent1: { zones: ['dusche'], pattern: 'fisch' }, akzent2: { zones: ['waschtisch'], pattern: 'stack' } };
        // 'input' kommt vor 'change' und löst ein Neuzeichnen aus – daher hier beide Ereignisse
        const onAccent = (e) => {
          const z = e.target.dataset.accZone, pt = e.target.dataset.accPattern;
          if (z) {
            const [k, zone] = z.split('|'), other = k === 'akzent1' ? 'akzent2' : 'akzent1', list = this.accent[k].zones;
            if (e.target.checked) { if (list.indexOf(zone) < 0) list.push(zone); this.accent[other].zones = this.accent[other].zones.filter((x) => x !== zone); }
            else this.accent[k].zones = list.filter((x) => x !== zone);
          }
          if (pt) this.accent[pt].pattern = e.target.value;
        };
        this.$('[data-accent]').addEventListener('input', onAccent);
        this.$('[data-accent]').addEventListener('change', onAccent);
        this.slot = 'boden';
        this.tileFilter = 'Alle';
        this.sanFilter = 'Alle';
        this.idx = 0;
        this.maxIdx = 0;
        this.next = this.$('[data-next]');
        this.back = this.$('[data-back]');
        this.room3d = this.$('[data-3d]') ? new LcRoom3D(this.$('[data-3d]')) : null;
        if (this.room3d) {
          this.room3d.onLayout = () => { if (this.flow[this.idx] === 'anfrage') this.summary(); };
          // Fliesenfläche hängt an der 3D-Planung: nach jedem Neuaufbau Mengen & Preis aktualisieren
          this.room3d.onAreas = () => { this.update(); if (this.flow[this.idx] === 'anfrage') this.summary(); };
          this.room3d.meta = () => this.printMeta();
        }
        this.addEventListener('change', (e) => {
          if (e.target.name === 'lc-projekt') this.onProject();
          if (e.target.name === 'lc-ap' || e.target.name === 'lc-ap-src') this.renderAp();
          if (e.target.dataset.opt !== undefined) this.onOption(e.target);
          this.update();
        });
        this.addEventListener('input', () => this.update());
        this.$('[data-ap-root]').addEventListener('click', () => setTimeout(() => this.apWarn(), 60));
        this.next.addEventListener('click', () => this.go(this.idx + 1));
        this.back.addEventListener('click', () => this.go(this.idx - 1));
        this.$('[data-progress]').addEventListener('click', (e) => {
          const li = e.target.closest('li[data-i]');
          if (li && +li.dataset.i <= this.maxIdx) this.go(+li.dataset.i, true);
        });
        this.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => this.go(+b.dataset.goto, true)));
        this.$('[data-cart]').addEventListener('click', () => this.addToCart());
        this.flow = ['projekt', 'masse', 'fliesen', 'leistung', 'anfrage'];
        this.$('[data-bath-only]').hidden = true;
        this.renderProgress();
        if (this.querySelector('.lc-cfg__ok, .lc-cfg__err')) { this.flow = ['anfrage']; this.go(0, true); return; }
        const pick = (v) => {
          const r = v && this.querySelector('input[name="lc-projekt"][value="' + v + '"]');
          if (r) { r.checked = true; this.onProject(); this.go(0, true); this.update(); }
        };
        if (location.hash.indexOf('#konfigurator-') === 0) setTimeout(() => pick(location.hash.slice(14)), 400);
        // Aus Inspiration/Showroom: ?lc_fliese=<Produkt-ID>&lc_handle=<Handle> wählt die Fliese als Bodenfliese vor (Wand übernimmt sie)
        const qs = new URLSearchParams(location.search);
        if (qs.get('lc_fliese') || qs.get('lc_handle')) setTimeout(() => this.preTile(qs.get('lc_fliese'), qs.get('lc_handle')), 600);
        if (qs.get('lc_ap')) setTimeout(() => this.apPre(), 700);
        // Showroom auf derselben Seite: Projekt wählen und Fliese übernehmen
        document.addEventListener('lc:plan', (e) => {
          const d = e.detail || {};
          if (d.projekt) pick(d.projekt);
          this.preTile(d.id, d.handle);
          if (d.ap) this.apPre();
        });
        window.addEventListener('hashchange', () => { if (location.hash.indexOf('#konfigurator-') === 0) pick(location.hash.slice(14)); });
      }
      // Fliese vorwählen; fehlt sie in den Planer-Kollektionen, wird sie aus dem Shop nachgeladen
      async preTile(id, handle) {
        const ab = (u) => (u && u.indexOf('//') === 0 ? 'https:' + u : u);
        const wd = (u, w) => (u ? u + (u.indexOf('?') > -1 ? '&' : '?') + 'width=' + w : null);
        let p = id ? this.tiles.find((x) => String(x.id) === String(id)) : null;
        if (!p && handle) {
          try {
            const r = await fetch('/products/' + encodeURIComponent(handle) + '.js');
            if (!r.ok) return;
            const j = await r.json();
            p = this.tiles.find((x) => String(x.id) === String(j.id));
            if (!p) {
              const ims = (j.images || []).map(ab);
              const tx = ims.find((u) => /farbe/i.test(u)) || ims[1] || null;
              const perM2 = /m²|m2\b|qm\b/i.test(j.title);
              p = { id: j.id, c: 'Aus dem Showroom', t: j.title, v: j.vendor, u: '/products/' + j.handle, img: wd(ims[0], 400), tx: wd(tx, 1024), mt: [],
                vs: (j.variants || []).slice(0, 30).map((v) => ({ id: v.id, t: v.title, p: v.price, ok: v.available, mt: [],
                  a: perM2 || !!(v.unit_price_measurement && v.unit_price_measurement.measured_type === 'area'),
                  tx: v.featured_image ? wd(ab(v.featured_image.src), 1024) : undefined })) };
              if (!p.vs.length) return;
              this.tiles.push(p);
            }
          } catch (e) { return; }
        }
        if (!p) return;
        const v = p.vs.find((vv) => vv.ok) || p.vs[0];
        this.sel.boden = { p, vid: v.id };
        this.slot = this.isBath() ? 'wand' : 'boden';
        this.renderTiles();
        this.update();
      }
      readJSON(q) { try { return JSON.parse(this.$(q).textContent); } catch (e) { return []; } }
      parseOptions(txt) {
        const groups = [];
        String(txt).split(/\n/).forEach((line, i) => {
          const p = line.split('|').map((x) => x.trim());
          if (p.length < 8 || !p[4]) return;
          const [step, proj, group, type, label, min, max, unit] = p;
          let g = groups.find((x) => x.name === group && x.step === step);
          if (!g) { g = { name: group, step, proj, multi: type === 'multi', items: [] }; groups.push(g); }
          g.items.push({ id: 'o' + i, proj, label, price: parseFloat(min) || parseFloat(max) || 0, unit: unit || 'pauschal' });
        });
        // Nischen-Gruppe direkt hinter die Duschabtrennung stellen (kommt aus den Zusatzoptionen am Ende)
        const tm = groups.findIndex((g) => /Trennmauer/.test(g.name));
        const ab = groups.findIndex((g) => g.name === 'Duschabtrennung');
        if (tm > -1 && ab > -1 && tm > ab + 1) groups.splice(ab + 1, 0, groups.splice(tm, 1)[0]);
        return groups;
      }
      project() { const r = this.$('input[name="lc-projekt"]:checked'); return r ? r.value : ''; }
      isBath() { const r = this.$('input[name="lc-projekt"]:checked'); return !!(r && r.hasAttribute('data-bath')); }
      projectFits(g) { return this.projFits(g.proj); }
      projFits(p) {
        if (p === 'alle') return true;
        if (p === 'bad') return this.project() === 'komplettbad';
        if (p === 'innen') return this.project() !== 'terrasse';
        return true;
      }
      groupVisible(g) {
        if (!this.projectFits(g)) return false;
        // LED-Spots nur mit abgehängter Decke
        if (/Spots/.test(g.name)) return this.labels('Decke').some((t) => /Abgehängt/.test(t));
        // Nischen gibt es nur zusammen mit einer gemauerten Trennwand
        if (/Trennmauer/.test(g.name)) {
          const ab = this.opts.find((x) => x.name === 'Duschabtrennung');
          return !!ab && this.groupVisible(ab) && this.labels('Duschabtrennung').some((t) => /Trennmauer/.test(t));
        }
        if (g.name !== 'Dusche' && /^Dusch/.test(g.name)) {
          const d = this.opts.find((x) => x.name === 'Dusche');
          return !!(d && this.choice[d.name] && this.choice[d.name].length);
        }
        return true;
      }
      onOption(el) {
        const g = this.opts.find((x) => x.name === el.dataset.group && x.step === el.dataset.step);
        if (!g) return;
        if (g.multi) {
          const cur = new Set(this.choice[g.name] || []);
          if (el.checked) cur.add(el.value); else cur.delete(el.value);
          this.choice[g.name] = [...cur];
        } else {
          this.choice[g.name] = el.value ? [el.value] : [];
        }
        if (g.name === 'Dusche' || g.name === 'Duschabtrennung' || /^Decke/.test(g.name)) this.renderOptions('A');
      }
      onProject() {
        const bath = this.isBath();
        this.flow = this.project() === 'komplettbad' ? ['projekt', 'masse', 'ausstattung', 'fliesen', 'sanitaer', 'leistung', 'anfrage'] : ['projekt', 'masse', 'fliesen', 'leistung', 'anfrage'];
        if (this.project() === 'wohnen') this.flow.splice(this.flow.indexOf('leistung'), 0, 'arbeitsplatte');
        this.maxIdx = Math.min(this.maxIdx, this.flow.length - 1);
        this.$('[data-bath-only]').hidden = !bath;
        this.$('[data-area-only]').hidden = bath;
        if (this.project() === 'komplettbad') {
          const r = this.$('input[name="lc-leistung"]'); if (r) r.checked = true;
          this.opts.filter((g) => g.step === 'L' && g.name === 'Vorarbeiten').forEach((g) => { this.choice[g.name] = g.items.slice(0, 2).map((i) => i.id); });
        }
        if (!bath) { this.sel.wand = null; this.sel.akzent1 = null; this.sel.akzent2 = null; }
        this.slot = 'boden';
        this.tileFilter = this.project() === 'terrasse' ? 'Outdoor' : 'Alle';
        this.renderProgress();
        this.renderOptions('A');
        this.renderOptions('L');
        this.renderTiles();
        this.renderSanitary();
      }
      renderOptions(step) {
        const box = this.$(step === 'A' ? '[data-opt-a]' : '[data-opt-l]');
        if (!box) return;
        box.innerHTML = this.opts.filter((g) => g.step === step && this.groupVisible(g)).map((g) => {
          const chosen = this.choice[g.name] || [];
          const name = 'lc-o-' + step + '-' + g.name.replace(/\W+/g, '');
          const item = (it) => {
            const price = it.price ? 'ca. ' + EUR.format(it.price) + UNIT[it.unit] : 'inklusive';
            return '<label class="lc-cfg__oitem"><input type="' + (g.multi ? 'checkbox' : 'radio') + '" name="' + name + '" value="' + it.id + '" data-opt data-group="' + esc(g.name) + '" data-step="' + step + '"' + (chosen.indexOf(it.id) > -1 ? ' checked' : '') + '><span><b>' + esc(it.label) + '</b><small>' + price + '</small></span></label>';
          };
          const none = g.multi ? '' : '<label class="lc-cfg__oitem lc-cfg__oitem--none"><input type="radio" name="' + name + '" value="" data-opt data-group="' + esc(g.name) + '" data-step="' + step + '"' + (!chosen.length ? ' checked' : '') + '><span><b>Nicht benötigt</b><small>–</small></span></label>';
          return '<fieldset class="lc-cfg__ogroup"><legend>' + esc(g.name) + (g.multi ? ' <i>(mehrere möglich)</i>' : '') + '</legend><div class="lc-cfg__oitems">' + none + g.items.filter((it) => this.projFits(it.proj)).map(item).join('') + '</div></fieldset>';
        }).join('');
      }
      num(sel) { const el = this.$(sel); return el ? parseFloat(String(el.value).replace(',', '.')) || 0 : 0; }
      areas() {
        if (this.isBath()) {
          const l = this.num('[data-m="l"]'), b = this.num('[data-m="b"]'), h = this.num('[data-m="h"]') || 2.5;
          const mode = this.$('[data-m="wall"]').value;
          const floor = l * b;
          const wh = mode === 'full' ? h : mode === 'half' ? 1.2 : mode === 'sockel' ? SOCKEL : 0;
          // Genau aus der 3D-Planung (Wandmodus, Duschbereich, Tür/Fenster), sonst pauschal mit 2,5 m² Abzug
          const r3 = this.room3d && this.room3d.size && this.room3d.size.l === l && this.room3d.size.b === b && this.room3d.size.h === h ? this.room3d.tileAreas() : null;
          const wall = r3 !== null ? r3 : wh && floor ? Math.max(0, wallArea({ l, b, h, slope: this.slope3d() }, wh) - 2.5) : 0;
          const pa = r3 !== null ? this.room3d.paintAreas() : null;
          const paint = pa ? pa.wall : floor ? Math.max(0, wallArea({ l, b, h, slope: this.slope3d() }, h) - 2.5 - wall) : 0;
          return { floor, wall, paint, ceil: pa ? pa.ceil : floor };
        }
        return { floor: this.num('[data-m="area"]'), wall: 0 };
      }
      pieceM2(t) { const m = String(t).match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*cm/i); return m ? (parseFloat(m[1].replace(',', '.')) * parseFloat(m[2].replace(',', '.'))) / 10000 : 0; }
      isLarge(sel) {
        if (!sel) return false;
        const v = this.variant(sel);
        const m = String(v.t + ' ' + sel.p.t).match(/(\d+)\s*[×x]\s*(\d+)/);
        return !v.a || (m && Math.max(+m[1], +m[2]) >= 120);
      }
      need(m2) { return m2 > 0 ? Math.ceil(m2 * 1.1) : 0; }
      variant(s) { if (!s) return null; return s.p.vs.find((v) => v.id === s.vid) || s.p.vs[0]; }
      lines() {
        const out = [];
        const a = this.areas();
        const add = (label, sel, m2) => {
          if (!sel || !m2) return;
          const v = this.variant(sel);
          // Palettenware (z. B. „46,08 m² je Palette“): der Preis gilt je Palette, Boden und Wand teilen sich die Paletten
          const pm = String(v.t).match(/(\d+(?:,\d+)?)\s*m²\s*je Palette/i);
          if (pm) {
            const je = parseFloat(pm[1].replace(',', '.'));
            let z = out.find((x) => x.pal && x.vid === v.id);
            if (z) { z.m2 += m2; z.label += ' + ' + label; } else { z = { label, title: clean(sel.p.t), vt: v.t, vid: v.id, unit: 'Stk', price: v.p, area: false, pal: 1, m2 }; out.push(z); }
            z.qty = Math.ceil((z.m2 * 1.1) / je); z.sum = z.qty * v.p;
            return;
          }
          const pc = v.a ? 0 : this.pieceM2(v.t + ' ' + sel.p.t);
          const qty = v.a ? this.need(m2) : (pc ? Math.ceil((m2 * 1.1) / pc) : 0);
          out.push({ label, title: clean(sel.p.t), vt: (v.t === 'Default Title' ? '' : v.t) + (pc ? (v.t === 'Default Title' ? '' : ' · ') + NUM.format(pc) + ' m² je Platte' : ''), vid: v.id, qty, unit: v.a ? 'm²' : 'Stk', price: v.p, sum: qty * v.p, area: v.a });
        };
        // Akzentflächen ersetzen Boden-/Wandfliesen in ihrem Bereich
        const acc = this.accentAreas();
        let floorA = a.floor, wallA = a.wall;
        Object.keys(acc).forEach((k) => { floorA -= acc[k].floor; wallA -= acc[k].wallOverlap; });
        add('Bodenfliese', this.sel.boden, Math.max(0, floorA));
        if (this.isBath()) add('Wandfliese', this.sel.wand || this.sel.boden, Math.max(0, wallA));
        Object.keys(acc).forEach((k) => {
          const pt = this.accent[k].pattern, zones = this.accent[k].zones.map((z) => ZONE_NAMES[z]).join(', ');
          add((k === 'akzent1' ? 'Akzentfliese 1' : 'Akzentfliese 2') + ' – ' + PATTERN_NAMES[pt] + ' (' + zones + ')', this.sel[k], acc[k].area * (/fisch/.test(pt) ? 1.05 : 1));
        });
        Object.values(this.sel.san).forEach((x) => {
          const v = x.p.vs.find((vv) => vv.id === x.vid) || x.p.vs[0];
          out.push({ label: 'Sanitär', title: x.p.t, vt: v.t === 'Default Title' ? '' : v.t, vid: v.id, qty: x.q, unit: 'Stk', price: v.p, sum: x.q * v.p, area: false });
        });
        return out;
      }
      accentAreas() {
        if (!this.isBath() || !this.room3d || !this.room3d.accentAreas || !this.room3d.size) return {};
        const r = this.room3d.accentAreas();
        Object.keys(r).forEach((k) => { if (!this.sel[k]) delete r[k]; });
        return r;
      }
      total() { return this.lines().reduce((s, l) => s + l.sum, 0); }
      services() {
        const a = this.areas();
        const tiles = a.floor + a.wall;
        const out = [];
        const leistung = (this.$('input[name="lc-leistung"]:checked') || {}).value || '';
        const lay = this.isBath() && this.cfg.layBath ? this.cfg.layBath : this.cfg.layMax;
        if (leistung.indexOf('Verlegung') > -1 && tiles > 0 && lay) {
          out.push({ label: 'Fliesenverlegung inkl. Verfugung & Silikon', detail: NUM.format(tiles) + ' m² Boden- & Wandfläche', sum: tiles * lay });
          const big = [['boden', a.floor], ['wand', a.wall]].reduce((s, [k, m]) => s + (this.isLarge(k === 'wand' ? (this.sel.wand || this.sel.boden) : this.sel.boden) ? m : 0), 0);
          if (big > 0 && this.cfg.xxlMax) out.push({ label: 'Zuschlag Großformat-Verlegung', detail: NUM.format(big) + ' m² × ' + EUR.format(this.cfg.xxlMax), sum: big * this.cfg.xxlMax });
        }
        const acc = this.accentAreas();
        Object.keys(acc).forEach((k) => {
          if (/fisch/.test(this.accent[k].pattern) && this.cfg.patternExtra && leistung.indexOf('Verlegung') > -1) out.push({ label: 'Zuschlag ' + PATTERN_NAMES[this.accent[k].pattern] + '-Verlegung (' + (k === 'akzent1' ? 'Akzent 1' : 'Akzent 2') + ')', detail: NUM.format(acc[k].area) + ' m² × ' + EUR.format(this.cfg.patternExtra), sum: acc[k].area * this.cfg.patternExtra });
        });
        this.opts.forEach((g) => {
          if (!this.groupVisible(g)) return;
          (this.choice[g.name] || []).forEach((id) => {
            const it = g.items.find((x) => x.id === id);
            if (!it || !this.projFits(it.proj)) return;
            const qty = it.unit === 'm2_boden' ? a.floor : it.unit === 'm2_wand' ? a.wall : it.unit === 'm2_fliesen' ? tiles : it.unit === 'm2_rest' ? a.paint || 0 : it.unit === 'm2_decke' ? a.ceil || 0 : 1;
            out.push({ label: g.name + ': ' + it.label, detail: it.unit === 'pauschal' ? 'pauschal' : NUM.format(qty) + ' m² × ' + EUR.format(it.price), sum: it.price * qty });
          });
        });
        return out;
      }
      estimate() {
        const mat = this.total() / 100;
        const sv = this.services();
        const svSum = sv.reduce((s, x) => s + x.sum, 0);
        let base = mat + svSum;
        const floored = false;
        const ap = this.apSum();
        const min = r100(base) + ap;
        const max = r100(base * (1 + this.cfg.spread / 100)) + ap;
        return { mat, sv, svSum, base: base + ap, ap, min, max, floored };
      }
      // ---------- Küchenarbeitsplatte (bestehender Arbeitsplatten-Konfigurator, eingebettet) ----------
      apPre() { const r = this.$('input[name="lc-ap"][value="ja"]'); if (r) r.checked = true; }
      apOn() { return this.project() === 'wohnen' && (this.$('input[name="lc-ap"]:checked') || {}).value === 'ja'; }
      apInfo() {
        if (!this.apOn() || !window.LCK_CALC) return null;
        try { const r = window.LCK_CALC(); return r && r.lines ? r : null; } catch (e) { return null; }
      }
      apSum() { const r = this.apInfo(); return r && !(r.err && r.err.length) && r.total > 0 ? Math.round(r.total) : 0; }
      renderAp() {
        const on = this.apOn();
        this.$('[data-ap-box]').hidden = !on;
        if (!on) { this.update(); return; }
        const b = this.sel.boden, src = this.$('[data-ap-src]');
        if (b) {
          const cur = (this.$('input[name="lc-ap-src"]:checked') || {}).value || 'boden';
          src.innerHTML = '<strong>Dekor der Arbeitsplatte</strong>' +
            '<label><input type="radio" name="lc-ap-src" value="boden"' + (cur === 'boden' ? ' checked' : '') + '> Wie Ihre Bodenfliese: <b>' + esc(clean(b.p.t)) + '</b> · ' + esc(this.variant(b).t) + '</label>' +
            '<label><input type="radio" name="lc-ap-src" value="lck"' + (cur === 'lck' ? ' checked' : '') + '> Anderes Dekor aus dem Arbeitsplatten-Sortiment (unten wählen)</label>';
        } else src.innerHTML = '';
        this.loadAp().then(() => { this.apApply(); this.update(); });
      }
      loadAp() {
        if (this.apLoad) return this.apLoad;
        this.apLoad = new Promise((res) => {
          if (window.LCK_CALC || !this.dataset.lck) return res();
          const s = document.createElement('script');
          s.src = this.dataset.lck; s.onload = res; s.onerror = res;
          document.body.appendChild(s);
        }).then(() => new Promise((res) => {
          let n = 0;
          const t = setInterval(() => {
            const tab = document.querySelector('#lck-prod [data-k="ku"]');
            if (tab || ++n > 80) { clearInterval(t); if (tab && !tab.classList.contains('on')) tab.click(); res(); }
          }, 150);
        }));
        return this.apLoad;
      }
      apApply() {
        const b = this.sel.boden;
        const src = b ? ((this.$('input[name="lc-ap-src"]:checked') || {}).value || 'boden') : 'lck';
        const key = src === 'boden' ? 'b' + b.p.id + '-' + b.vid : 'lck';
        if (this.apKey === key) return;
        const was = this.apKey;
        this.apKey = key;
        if (src === 'boden') {
          const own = document.querySelector('#lck-mats .mat[data-m="993"]') || document.querySelector('#lck-mats .mat[data-m="953"]');
          if (own) own.click();
          setTimeout(() => {
            const s = document.getElementById('lck-owns'), x = document.getElementById('lck-ownt');
            if (s) { s.value = 'lc'; s.dispatchEvent(new Event('change', { bubbles: true })); }
            if (x) { x.value = clean(b.p.t) + ' · ' + this.variant(b).t; x.dispatchEvent(new Event('input', { bubbles: true })); }
            // Fliesenbild an die 3D-Vorschau der Arbeitsplatte übergeben (sonst bleibt „Ihre Wunschfliese“ weiß)
            const v = this.variant(b), tx = (v && v.tx) || b.p.tx || b.p.img;
            const fm = (String((v && v.t) || '') + ' ' + b.p.t).match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*cm/i);
            if (window.LCK_S && tx) {
              window.LCK_S.tex = { u: (tx.indexOf('//') === 0 ? 'https:' + tx : tx).replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, ''), mm: fm ? Math.round(Math.max(parseFloat(fm[1].replace(',', '.')), parseFloat(fm[2].replace(',', '.'))) * 10) : 1200 };
              if (window.LCK_UPD) window.LCK_UPD();
            }
            this.update();
          }, 150);
        } else if (was && was !== 'lck') {
          const m = document.querySelector('#lck-mats .mat:not([data-m="993"]):not([data-m="953"])');
          if (m) m.click();
        }
      }
      // Arbeitsplatte aus der Bodenfliese: Hinweis, wenn die Platte größer ist als die Fliese und deshalb Fugen bekommt.
      // Fugen je Richtung = Stücke - 1; die Fliese wird so gedreht, dass es möglichst wenige Fugen gibt.
      apWarn() {
        const el = this.$('[data-ap-warn]');
        if (!el) return;
        const b = this.sel.boden;
        const src = b ? ((this.$('input[name="lc-ap-src"]:checked') || {}).value || 'boden') : 'lck';
        let msg = '';
        if (this.apOn() && b && src === 'boden' && window.LCK_S) {
          const v = this.variant(b), re = /(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)/i;
          const m = String(v.t).match(re) || String(b.p.t).match(re);
          const n = (id) => { const x = parseFloat(((document.getElementById(id) || {}).value || '').replace(',', '.')); return isNaN(x) ? 0 : x; };
          const A = n('lck-ka'), B = n('lck-kb'), T = n('lck-kt'), f = window.LCK_S.form;
          if (m && A > 0 && T > 0) {
            const a = parseFloat(m[1].replace(',', '.')) * 10, c = parseFloat(m[2].replace(',', '.')) * 10;
            const pcs = [A];
            if ((f === 'l' || f === 'u') && B > T) pcs.push(B - T);
            if (f === 'u' && B > T) pcs.push(B - T);
            const cnt = (lo, sh) => [pcs.reduce((x, L) => x + Math.ceil(L / lo - 0.001) - 1, 0), pcs.length * (Math.ceil(T / sh - 0.001) - 1)];
            const p1 = cnt(Math.max(a, c), Math.min(a, c)), p2 = cnt(Math.min(a, c), Math.max(a, c));
            const [nL, nT] = p1[0] + p1[1] <= p2[0] + p2[1] ? p1 : p2;
            if (nL > 0 || nT > 0) {
              const cm = (x) => NUM.format(Math.round(x) / 10);
              const fu = (k) => k + (k === 1 ? ' Fuge' : ' Fugen');
              msg = '<strong>Hinweis zu Fugen:</strong> Ihre Fliese misst ' + cm(Math.min(a, c)) + ' × ' + cm(Math.max(a, c)) + ' cm, die Arbeitsplatte ist größer (' +
                pcs.map((L) => cm(L) + ' × ' + cm(T)).join(' + ') + ' cm). Sie wird daher aus mehreren Fliesenstücken gefertigt – mit ca. ' +
                [nL ? fu(nL) + ' quer zur Platte' : '', nT ? fu(nT) + ' längs' : ''].filter(Boolean).join(' und ') + '. ' +
                'Fugenlos geht es nur mit einem Format, das mindestens so groß ist wie jedes Plattenstück, oder mit einem Dekor aus dem Arbeitsplatten-Sortiment unten.';
            }
          }
        }
        el.innerHTML = msg;
        el.hidden = !msg;
      }
      apHtml(r) {
        if (!r) return '';
        const ok = !(r.err && r.err.length) && r.total > 0;
        return '<h4>Küchenarbeitsplatte nach Maß</h4><table class="lc-cfg__table lc-cfg__table--sv"><tbody>' +
          r.lines.map((l) => '<tr><td>' + esc(l[0]) + '</td><td>' + (l[1] != null ? EUR2.format(l[1]) : '–') + '</td></tr>').join('') +
          '</tbody><tfoot><tr><td>Arbeitsplatte (inkl. MwSt., zzgl. Transport)</td><td>' + (ok ? EUR2.format(r.total) : 'bitte Angaben prüfen') + '</td></tr></tfoot></table>' +
          '<p class="lc-cfg__sub">' + r.desc.map(esc).join(' · ') + '</p>';
      }
      apText(r) {
        if (!r) return '';
        return 'Küchenarbeitsplatte:\n' + r.desc.map((t) => '- ' + t).join('\n') + '\n' + r.lines.map((l) => '- ' + l[0] + (l[1] != null ? ': ' + EUR2.format(l[1]) : '')).join('\n') +
          '\n- Preis laut Konfigurator: ' + (r.total > 0 ? EUR2.format(r.total) : 'offen') + ' inkl. MwSt., zzgl. Transport\n';
      }
      renderProgress() {
        this.$('[data-progress]').innerHTML = this.flow.map((k, i) => {
          const cls = (i === this.idx ? 'is-active' : i < this.idx ? 'is-done' : '') + (i <= this.maxIdx && i !== this.idx ? ' is-link' : '');
          return '<li class="' + cls + '" data-i="' + i + '"' + (i <= this.maxIdx ? ' role="button" tabindex="0"' : '') + '>' + LABELS[k] + '</li>';
        }).join('');
      }
      valid() {
        const k = this.flow[this.idx];
        if (k === 'projekt') return !!this.project();
        if (k === 'masse') return this.areas().floor > 0;
        if (k === 'fliesen') return !!this.sel.boden || this.$('[data-tile-skip]').checked;
        if (k === 'leistung') return !!this.$('input[name="lc-leistung"]:checked');
        return true;
      }
      printMeta() {
        const a = this.areas(), sl = this.isBath() && this.slope3d();
        const tile = (sel) => (sel ? esc(clean(sel.p.t)) + ' · ' + esc(this.variant(sel).t) : 'noch nicht gewählt');
        const facts = [];
        if (this.isBath()) facts.push(['Raum', fmtM(this.num('[data-m="l"]')) + ' × ' + fmtM(this.num('[data-m="b"]')) + ', Höhe ' + fmtM(this.num('[data-m="h"]') || 2.5)]);
        facts.push(['Flächen', 'Boden ' + NUM.format(a.floor) + ' m²' + (a.wall ? ' · Wand ' + NUM.format(a.wall) + ' m²' : '')]);
        if (sl) facts.push(['Dachschräge', { back: 'hinten', front: 'vorne', left: 'links', right: 'rechts' }[sl.side] + ', Kniestock ' + fmtM(sl.k) + ', reicht ' + fmtM(sl.d) + ' in den Raum']);
        facts.push(['Bodenfliese', tile(this.sel.boden)]);
        if (this.isBath()) facts.push(['Wandfliese', tile(this.sel.wand || this.sel.boden)]);
        const wt = this.room3d.wallText();
        if (wt) facts.push(['Wandfliesen', esc(wt)]);
        const lay = this.room3d.layoutText(true);
        if (lay.length) facts.push(['Aufteilung', lay.map(esc).join('<br>')]);
        return { title: { komplettbad: 'Komplettbadsanierung', bad: 'Bad neu fliesen', wohnen: 'Küche & Wohnbereich', terrasse: 'Terrasse & Pool' }[this.project()] || 'Planung', facts };
      }
      slope3d() {
        const side = this.$('[data-m="slope"]').value;
        if (!side) return null;
        const h = this.num('[data-m="h"]') || 2.5;
        return { side, k: Math.min(h, this.num('[data-m="knee"]')), d: this.num('[data-m="sdepth"]') || 1.5 };
      }
      update() {
        this.querySelectorAll('[data-slope-only]').forEach((el) => { el.hidden = !this.$('[data-m="slope"]').value; });
        const a = this.areas();
        const calc = this.$('[data-calc]');
        if (a.floor > 0) {
          calc.hidden = false;
          calc.innerHTML = '<div><span>Bodenfläche</span><b>' + NUM.format(a.floor) + ' m²</b></div>' +
            (this.isBath() ? '<div><span>Wandfläche</span><b>' + NUM.format(a.wall) + ' m²</b></div>' : '') +
            '<div><span>Bedarf inkl. 10 % Verschnitt</span><b>' + (this.need(a.floor) + this.need(a.wall)) + ' m²</b></div>';
        } else calc.hidden = true;
        const e = this.estimate();
        const pa = this.lines().some((l) => !l.price), val = e.min > 0 ? e.min : Math.round(e.base); // Wert 0 mit Positionen ohne Preis: nur "Preis auf Anfrage" statt "0 €"
        this.$('[data-live]').innerHTML = this.project() ? '<small>Ihr aktueller Wert</small> <b data-live-v>' + (pa && val <= 0 ? 'Preis auf Anfrage' : (e.min > 0 ? 'ab ' : '') + EUR.format(val)) + '</b>' + (pa && val > 0 ? '<small class="lc-cfg__live-pa">zzgl. Preis auf Anfrage</small>' : '') : ''; // Hinweis, wenn Produkte ohne Preis gewählt sind
        this.next.disabled = !this.valid();
        if (this.flow[this.idx] === 'sanitaer') this.next.textContent = Object.keys(this.sel.san).length ? 'Weiter' : 'Überspringen';
        else this.next.textContent = 'Weiter';
        this.renderSlots();
        this.sync3d();
        this.apWarn();
      }
      sync3d() {
        if (!this.room3d) return;
        const show = !!this.project() && this.flow[this.idx] !== 'projekt' && this.areas().floor > 0;
        this.room3d.box.hidden = !show;
        // Hinweistext unter dem Raumplaner passend zum Projekt (Bad: Sanitärobjekte, sonst Fläche)
        const nt = this.$('[data-3d-note]');
        if (nt) {
          if (!nt.dataset.bath) nt.dataset.bath = nt.textContent;
          const tail = ' Farbe und Struktur können je nach Bildschirm abweichen – Muster sehen Sie in unserer Ausstellung.';
          nt.textContent = this.isBath() ? nt.dataset.bath
            : this.project() === 'terrasse' ? 'Vereinfachte Darstellung Ihrer Außenfläche im echten Plattenformat – die Form ist aus Ihrer m²-Angabe angenommen. Form und Aufteilung stimmen wir nach Ihrer Anfrage mit Ihnen ab.' + tail
            : 'Vereinfachte Darstellung Ihrer Fläche im echten Fliesenformat – die Raumform ist aus Ihrer m²-Angabe angenommen. Grundriss und Aufteilung stimmen wir nach Ihrer Anfrage mit Ihnen ab.' + tail;
        }
        // Küche & Terrasse: nur Fläche, keine Sanitärobjekte – Bad-Werkzeuge ausblenden
        this.room3d.box.classList.toggle("is-area", !this.isBath());
        if (show) this.room3d.set(this.scene3d());
      }
      labels(prefix) {
        const g = this.opts.find((x) => x.name.indexOf(prefix) === 0);
        return g ? (this.choice[g.name] || []).map((id) => (g.items.find((i) => i.id === id) || {}).label || '') : [];
      }
      // Ungefähre Fliesenfarbe aus dem Farbnamen der Variante (erster Treffer zählt); unbekannt -> neutrales Hellgrau-Beige
      flatRgb(name) {
        const map = [
          [/dark diamond|antracite|carbone|ebanite|basalto|nero|\bdark\b|ombra/, [66, 63, 60]],
          [/marsala|rosso/, [122, 58, 50]], [/terracotta|cotto/, [176, 104, 74]], [/sughero|whisky|castano|bruno/, [128, 90, 62]],
          [/argilla|clay|chamotte/, [182, 146, 116]], [/earth/, [124, 100, 80]], [/taupe|fume/, [142, 128, 114]],
          [/miele|dorato|malto|bamboo/, [186, 150, 104]], [/cappuccino|marna|baia/, [176, 154, 126]],
          [/selva|bosco|verde|green|lichene|fronde|menta/, [118, 128, 100]], [/acquario|oceano|cielo|blu|laguna|oltremare|sorgente/, [124, 150, 168]],
          [/grey|grigio|silver|cenere|malta|fossil|mica|libra|greige|gemma/, [170, 167, 161]],
          [/beige|sabbia|sand|arena|deserto|creta/, [208, 194, 170]], [/avorio|ivory|crema|bisque|limy|flora/, [228, 219, 200]],
          [/calacatta|bianco|white|pure|talco|calce|caolino|luce|light|spuma|travertino|taj-mahal|nube/, [236, 233, 226]]
        ];
        const hit = map.find((e) => e[0].test(String(name).split(' / ')[0].toLowerCase()));
        return hit ? hit[1] : [205, 200, 192];
      }
      tile3d(sel) {
        if (!sel) return null;
        const v = this.variant(sel);
        const m = String(v.t).match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)/) || String(sel.p.t).match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)/);
        const w = m ? parseFloat(m[1].replace(',', '.')) : 60, h = m ? parseFloat(m[2].replace(',', '.')) : 60;
        // Produkte nur mit Raumfotos (Tag planer-ohne-textur) oder ganz ohne Bild: einfarbige Fläche statt Foto.
        // Farbe ungefähr nach dem Farbnamen der Variante (erster Treffer zählt); unbekannt -> neutrales Hellgrau-Beige.
        const has = (x) => (typeof x === 'string' && x) || (Array.isArray(x) && x.some((y) => typeof y === 'string' && y));
        if (sel.p.nt || ![v.tx, sel.p.tx, sel.p.img, v.mt, sel.p.mt].some(has)) {
          const name = String(v.t).split(' / ')[0].toLowerCase();
          return { url: '', motifs: [], w, h, flat: true, rgb: this.flatRgb(name), gloss: /poliert|glänzend|lappato/i.test(v.t + ' ' + sel.p.t) };
        }
        const url = [v.tx, sel.p.tx, sel.p.img].find((x) => typeof x === 'string' && x) || '';
        const ok = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x) : []);
        const motifs = ok(v.mt).length ? ok(v.mt) : ok(sel.p.mt);
        return { url, motifs, w, h, gloss: /poliert|glänzend|lappato/i.test(v.t + ' ' + sel.p.t) };
      }
      scene3d() {
        const floor = this.tile3d(this.sel.boden);
        if (this.isBath()) {
          const l = this.num('[data-m="l"]'), b = this.num('[data-m="b"]'), h = this.num('[data-m="h"]') || 2.5;
          const mode = this.$('[data-m="wall"]').value;
          return {
            l, b, h,
            wallH: mode === 'full' ? h : mode === 'half' ? 1.2 : mode === 'sockel' ? SOCKEL : 0,
            wallMode: mode,
            accents: ['akzent1', 'akzent2'].filter((k) => this.sel[k] && this.accent[k].zones.length).map((k) => ({ key: k, tile: this.tile3d(this.sel[k]), zones: this.accent[k].zones.slice(), pattern: this.accent[k].pattern })),
            slope: this.slope3d(),
            floor, wall: this.tile3d(this.sel.wand),
            items: this.items3d(),
          };
        }
        const a = this.areas().floor;
        const terr = this.project() === 'terrasse';
        const l = Math.sqrt(a * (terr ? 1.6 : 1.4));
        return { l, b: a / l, h: terr ? 0 : 2.6, wallH: 0, floor, wall: null, items: [], ground: terr, plain: true };
      }
      // Sanitärobjekte für die 3D-Ansicht aus Ausstattung und gewählten Produkten.
      // Solange die Ausstattung noch nicht gewählt wurde (oder bei "Bad neu fliesen"), zeigen wir ein Standardbad.
      items3d() {
        const L = (p) => this.labels(p);
        const san = Object.values(this.sel.san);
        const sanQ = (cat) => san.filter((x) => this.sanCat(x.p) === cat).reduce((n, x) => n + x.q, 0);
        const sanT = (cat) => san.filter((x) => this.sanCat(x.p) === cat).map((x) => x.p.t).join(' ');
        const decided = this.project() === 'komplettbad' && this.maxIdx >= this.flow.indexOf('ausstattung');
        const out = [];
        // Im Sanitär-Schritt gewählte Produkte haben Vorrang vor der Ausstattungs-Option (Maße/Ausführung aus dem Namen)
        const prod = (cats) => san.filter((x) => cats.indexOf(this.sanCat(x.p)) > -1).map((x) => x.p.t + ' ' + ((x.p.vs.find((v) => v.id === x.vid) || {}).t || ''))[0] || '';
        const cmIn = (t) => { const m = t.match(/(\d{2,3})\s*cm/i); return m ? +m[1] / 100 : 0; };
        // Gewähltes Produkt je Kategorie: Name, Variante, Foto, 3D-Modell, Farbe, Oberfläche
        const info = (cats) => {
          const x = san.find((y) => cats.indexOf(this.sanCat(y.p)) > -1);
          if (!x) return null;
          const v = x.p.vs.find((vv) => vv.id === x.vid) || x.p.vs[0] || {};
          const vt = v.t && v.t !== 'Default Title' ? v.t : '';
          const all = x.p.t + ' ' + vt;
          return {
            t: clean(x.p.t).replace(/\s*[–-]\s*Preis auf Anfrage\s*$/i, ''), vt, img: v.img || x.p.img || '', m3d: x.p.m3d || '',
            col: prodColor(vt) != null ? prodColor(vt) : prodColor(x.p.t),
            gloss: /brillo|glänz|gloss|lucido/i.test(all) ? 1 : /mate|matt|opaco|slate|stone/i.test(all) ? 0 : null,
          };
        };
        const dimsOf = (t) => { const m = (t || '').match(/(\d{2,3})\s*[x×]\s*(\d{2,3})/); return m ? [+m[1] / 100, +m[2] / 100] : null; };
        const wcP = prod(['WC']);
        const wc = wcP ? (/stand/i.test(wcP) ? 'Stand-WC' : /dusch/i.test(wcP) ? 'Dusch-WC' : 'Wand-WC') : L('WC')[0] || '';
        if (wc || !decided) out.push({ key: 'wc', stand: /Stand/.test(wc), dusch: /Dusch-WC/.test(wc), prod: info(['WC']) });
        L('WC-Extras').forEach((t) => { if (/Bidet/.test(t)) out.push({ key: 'bidet' }); if (/Urinal/.test(t)) out.push({ key: 'urinal' }); });
        const dusche = L('Dusche');
        const trayP = prod(['Duschwannen']);
        if (dusche.length || trayP || !decided) {
          const pm = trayP.match(/(\d{2,3})\s*[x×]\s*(\d{2,3})/);
          const size = pm ? [0, Math.max(+pm[1], +pm[2]), Math.min(+pm[1], +pm[2])] : (L('Duschgröße')[0] || '').match(/(\d+)\s*×\s*(\d+)/);
          out.push({
            key: 'shower', w: size ? +size[1] / 100 : 0.9, d: size ? +size[2] / 100 : 0.9, prod: info(['Duschwannen']),
            tray: !!trayP || (dusche.some((t) => /Duschwanne/.test(t)) && !dusche.some((t) => /Bodengleich/.test(t))),
            drain: L('Duschablauf')[0] || '', head: L('Duschbrause')[0] || '', glass: L('Duschabtrennung')[0] || '', extras: L('Dusch-Extras'),
            niches: /Trennmauer/.test(L('Duschabtrennung')[0] || '') ? +(((L('Nischen in der Trennmauer')[0] || '').match(/\d+/) || [0])[0]) : 0,
          });
        }
        const tubP = prod(['Badewannen']);
        const wanne = tubP ? (/freistehend|freestanding|exent/i.test(tubP) ? 'Freistehende Badewanne' : /whirl/i.test(tubP) ? 'Whirlpool-Wanne' : 'Einbauwanne') : L('Badewanne')[0] || '';
        const tm = tubP.match(/(\d{3})\s*[x×]\s*(\d{2,3})/);
        if (wanne) out.push({ key: 'tub', type: /Freistehend/.test(wanne) ? 'free' : /Whirlpool/.test(wanne) ? 'whirl' : 'built', len: tm ? +tm[1] / 100 : 0, dep: tm ? +tm[2] / 100 : 0, prod: info(['Badewannen']) });
        const wp = L('Waschplatz')[0] || '';
        const vq = sanQ('Waschtische') + sanQ('Badmöbel') + sanQ('Waschtischplatten');
        const licht = L('Heizung & Licht');
        const vP = prod(['Badmöbel', 'Waschtische', 'Waschtischplatten']);
        const vd3 = (vP.match(/(\d{2,3})(?:,\d)?\s*[x×]\s*(\d{2,3})(?:,\d)?/) || []);
        const vw = vd3[1] ? +vd3[1] / 100 : cmIn(vP);
        if (wp || vq || !decided) out.push({
          key: 'vanity', w: vw >= 0.4 && vw <= 2.4 ? vw : 0, d: vd3[2] && +vd3[2] >= 30 && +vd3[2] <= 70 ? +vd3[2] / 100 : 0,
          double: vP ? /doppel|doble|double|2 becken|zwei becken/i.test(vP) : /Doppel/.test(wp) || sanQ('Waschtische') >= 2,
          // Bauform für die 3D-Darstellung
          form: !vP || /möbel|set|unterschrank|schublade|versa|pack/i.test(vP) ? 'cabinet'
            : /konsole|mensola|platte|\bctt\b|\btop\b/i.test(vP) ? (/aufsatz|top round|tondo/i.test(vP) ? 'vessel' : 'console') : /aufsatz/i.test(vP) ? 'vessel'
            : /stand|de pie|freestanding|freistehend/i.test(vP) ? 'pedestal' : 'wall',
          stand: /stehend|standwasch|de pie|freestanding|bodenstehend/i.test(vP) && !/wandh/i.test(vP),
          color: /eiche|holz|nuss|teak|natur/i.test(vP) ? 'wood' : /schwarz|black/i.test(vP) ? 'black' : /grau|anthrazit|grey/i.test(vP) ? 'grey' : /weiß|weiss|white/i.test(vP) ? 'white' : vP ? 'white' : 'wood',
          led: licht.some((t) => /LED/.test(t)) || /light|led|beleucht/i.test(prod(['Spiegel'])),
          prod: info(['Badmöbel', 'Waschtische', 'Waschtischplatten']),
          // Spiegel: Maße aus der gewählten Variante (z. B. 80 × 80 cm)
          mirror: dimsOf(prod(['Spiegel'])), round: /rund|round|redondo|circle|kreis|Ø/i.test(prod(['Spiegel'])),
        });
        if (licht.some((t) => /Handtuch/.test(t)) || prod(['Heizkörper'])) out.push({ key: 'radiator' });
        if (licht.some((t) => /Lüfter/.test(t))) out.push({ key: 'fan' });
        return out;
      }
      go(n, force) {
        if (n < 0 || n >= this.flow.length) return;
        if (n > this.idx && !force && !this.valid()) return;
        this.idx = n;
        this.maxIdx = Math.max(this.maxIdx, n);
        const k = this.flow[n];
        this.querySelectorAll('.lc-cfg__step').forEach((s) => s.classList.toggle('is-active', s.dataset.step === k));
        this.back.hidden = n === 0;
        this.next.hidden = n === this.flow.length - 1;
        if (k === 'ausstattung') this.renderOptions('A');
        if (k === 'leistung') this.renderOptions('L');
        if (k === 'fliesen') this.renderTiles();
        if (k === 'sanitaer') this.renderSanitary();
        if (k === 'arbeitsplatte') this.renderAp();
        if (k === 'anfrage') this.summary();
        this.renderProgress();
        this.update();
        window.scrollTo({ top: this.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
      }
      renderSlots() {
        const box = this.$('[data-slots]');
        const slots = this.isBath() ? ['boden', 'wand', 'akzent1', 'akzent2'] : ['boden'];
        const name = { boden: this.project() === 'terrasse' ? 'Terrassenplatte' : 'Bodenfliese', wand: 'Wandfliese', akzent1: 'Akzentfliese 1 (optional)', akzent2: 'Akzentfliese 2 (optional)' };
        box.innerHTML = slots.map((sl) => {
          const sel = this.sel[sl];
          const active = this.slot === sl ? ' is-active' : '';
          if (!sel) {
            const hint = sl === 'wand' && this.sel.boden ? 'Gleiche wie Boden – hier klicken, um eine andere zu wählen' : (this.slot === sl ? 'Jetzt unten eine Fliese anklicken' : /akzent/.test(sl) ? 'Eyecatcher z. B. in der Dusche – hier klicken, dann Fliese wählen' : 'Hier klicken, dann Fliese wählen');
            return '<div class="lc-cfg__slot' + active + '" data-slot="' + sl + '"><div><em>' + name[sl] + '</em><span class="lc-cfg__slot-empty">' + hint + '</span></div></div>';
          }
          const v = this.variant(sel);
          const opts = sel.p.vs.map((vv) => '<option value="' + vv.id + '"' + (vv.id === v.id ? ' selected' : '') + '>' + esc(vv.t) + (vv.p > 0 ? ' – ' + EUR2.format(vv.p / 100) + (vv.a ? '/m²' : '/Stk') : '') + '</option>').join('');
          return '<div class="lc-cfg__slot is-filled' + active + '" data-slot="' + sl + '">' + (sel.p.img ? '<img src="' + sel.p.img + '" alt="">' : '<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" style="background:rgb(' + this.flatRgb(v.t) + ')">') + '<div><em>' + name[sl] + '</em><strong>' + esc(clean(sel.p.t)) + '</strong>' +
            (sel.p.vs.length > 1 ? '<select data-variant="' + sl + '">' + opts + '</select>' : '<span>' + EUR2.format(v.p / 100) + (v.a ? '/m²' : '/Stk') + '</span>') +
            '</div><button type="button" class="lc-cfg__x" data-clear="' + sl + '" aria-label="Entfernen">×</button></div>';
        }).join('');
        box.querySelectorAll('[data-slot]').forEach((el) => el.addEventListener('click', (e) => {
          if (e.target.closest('select, button')) return;
          this.slot = el.dataset.slot; this.renderSlots();
        }));
        box.querySelectorAll('[data-variant]').forEach((el) => el.addEventListener('change', (e) => {
          e.stopPropagation(); this.sel[el.dataset.variant].vid = parseInt(el.value, 10); this.update();
        }));
        box.querySelectorAll('[data-clear]').forEach((el) => el.addEventListener('click', () => {
          this.sel[el.dataset.clear] = null; this.slot = el.dataset.clear; this.renderTiles(); this.update();
        }));
        this.renderAccent();
      }
      renderAccent() {
        const box = this.$('[data-accent]');
        const ks = this.isBath() ? ['akzent1', 'akzent2'].filter((k) => this.sel[k]) : [];
        box.innerHTML = ks.map((k) => {
          const ac = this.accent[k];
          return '<fieldset class="lc-cfg__acc"><legend>' + (k === 'akzent1' ? 'Akzentfliese 1' : 'Akzentfliese 2') + ' – wo und wie verlegt?</legend><div class="lc-cfg__acc-zones">' +
            Object.keys(ZONE_NAMES).map((z) => '<label><input type="checkbox" data-acc-zone="' + k + '|' + z + '"' + (ac.zones.indexOf(z) > -1 ? ' checked' : '') + '> ' + ZONE_NAMES[z] + '</label>').join('') +
            '</div><label class="lc-cfg__acc-pattern">Verlegemuster <select data-acc-pattern="' + k + '">' +
            Object.keys(PATTERN_NAMES).map((p) => '<option value="' + p + '"' + (p === ac.pattern ? ' selected' : '') + '>' + PATTERN_NAMES[p] + '</option>').join('') + '</select></label></fieldset>';
        }).join('');
      }
      renderTiles() {
        const cats = ['Alle'].concat([...new Set(this.tiles.map((p) => p.c))].filter((c) => c !== 'Outdoor' || this.project() === 'terrasse'));
        const f = this.$('[data-tile-filter]');
        f.innerHTML = cats.map((c) => '<button type="button" class="' + (c === this.tileFilter ? 'is-active' : '') + '" data-c="' + esc(c) + '">' + esc(short(c)) + '</button>').join('');
        f.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.tileFilter = b.dataset.c; this.renderTiles(); }));
        const list = this.tiles.filter((p) => this.tileFilter === 'Alle' ? (p.c !== 'Outdoor' || this.project() === 'terrasse') : p.c === this.tileFilter);
        const chosen = [this.sel.boden, this.sel.wand].filter(Boolean).map((x) => x.p.id);
        const grid = this.$('[data-tile-grid]');
        grid.innerHTML = list.map((p) => {
          const min = Math.min.apply(null, p.vs.map((v) => v.p));
          const area = p.vs.some((v) => v.a);
          return '<button type="button" class="lc-cfg__prod' + (chosen.indexOf(p.id) > -1 ? ' is-selected' : '') + '" data-tile="' + p.id + '">' +
            '<span class="lc-cfg__prod-img"' + (!p.img && p.vs[0] ? ' style="background:rgb(' + this.flatRgb(p.vs[0].t) + ')"' : '') + '>' + (p.img ? '<img loading="lazy" src="' + p.img + '" alt="">' : '') + '</span>' +
            '<span class="lc-cfg__prod-v">' + esc(p.v) + '</span><span class="lc-cfg__prod-t">' + esc(clean(p.t)) + '</span>' +
            '<span class="lc-cfg__prod-p">' + (min > 0 ? (p.vs.length > 1 ? 'ab ' : '') + EUR2.format(min / 100) + (area ? '/m²' : '/Stk') : 'Preis auf Anfrage') + '</span></button>';
        }).join('') || '<p class="lc-cfg__sub">Keine Produkte in dieser Kategorie.' + (!this.tiles.length && this.tileErrors.length ? ' (Fliesendaten fehlerhaft: ' + esc(this.tileErrors[0]) + ')' : '') + '</p>';
        grid.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => {
          const p = this.tiles.find((x) => x.id === parseInt(b.dataset.tile, 10));
          const v = p.vs.find((vv) => vv.ok) || p.vs[0];
          this.sel[this.slot] = { p, vid: v.id };
          this.$('[data-tile-skip]').checked = false;
          if (this.isBath() && this.slot === 'boden' && !this.sel.wand) this.slot = 'wand';
          this.renderTiles(); this.update();
          this.$('[data-slots]').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }));
      }
      sanCat(p) { return SAN_TYPE[p.pt] || SAN_CATS.find((c) => p.tags.indexOf(c) > -1) || 'Zubehör'; }
      renderSanitary() {
        const grid = this.$('[data-san-grid]');
        const cats = ['Alle'].concat(SAN_CATS.filter((c) => this.sanitary.some((p) => this.sanCat(p) === c)));
        const f = this.$('[data-san-filter]');
        f.innerHTML = cats.map((c) => '<button type="button" class="' + (c === this.sanFilter ? 'is-active' : '') + '" data-c="' + c + '">' + c + '</button>').join('');
        f.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.sanFilter = b.dataset.c; this.renderSanitary(); }));
        const list = this.sanitary.filter((p) => this.sanFilter === 'Alle' || this.sanCat(p) === this.sanFilter || (this.sanFilter === 'WC' && /^(Bidets|Urinale)$/.test(this.sanCat(p))));
        // Filter WC: zuerst WCs, dann Hocktoilette, Bidets, Urinale
        const wcRank = (p) => (this.sanCat(p) === 'Urinale' ? 3 : this.sanCat(p) === 'Bidets' ? 2 : /^Hock/i.test(p.t) ? 1 : 0);
        if (this.sanFilter === 'WC') list.sort((a, b) => wcRank(a) - wcRank(b));
        grid.innerHTML = list.map((p) => {
          const s = this.sel.san[p.id];
          const min = Math.min.apply(null, p.vs.map((v) => v.p));
          const opts = p.vs.length > 1 ? '<select data-svar="' + p.id + '">' + p.vs.map((v) => '<option value="' + v.id + '"' + (s && s.vid === v.id ? ' selected' : '') + '>' + esc(v.t) + (v.p > 0 ? ' – ' + EUR2.format(v.p / 100) : '') + '</option>').join('') + '</select>' : '';
          return '<div class="lc-cfg__prod lc-cfg__prod--san' + (s ? ' is-selected' : '') + '">' +
            '<span class="lc-cfg__prod-img">' + (p.img ? '<img loading="lazy" src="' + p.img + '" alt="">' : '') + '</span>' +
            '<span class="lc-cfg__prod-v">' + esc(this.sanCat(p)) + '</span><span class="lc-cfg__prod-t">' + esc(p.t) + '</span>' +
            '<span class="lc-cfg__prod-p">' + (min > 0 ? (p.vs.length > 1 ? 'ab ' : '') + EUR2.format(min / 100) : 'Preis auf Anfrage') + '</span>' + (s ? opts : '') +
            '<span class="lc-cfg__qty">' + (s ? '<button type="button" data-q="-1" data-id="' + p.id + '">−</button><b>' + s.q + '</b><button type="button" data-q="1" data-id="' + p.id + '">+</button>' : '<button type="button" class="lc-cfg__add" data-q="1" data-id="' + p.id + '">Hinzufügen</button>') + '</span></div>';
        }).join('');
        grid.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
          const id = parseInt(b.dataset.id, 10);
          const p = this.sanitary.find((x) => x.id === id);
          const cur = this.sel.san[id] || { p, vid: p.vs[0].id, q: 0 };
          cur.q += parseInt(b.dataset.q, 10);
          if (cur.q <= 0) delete this.sel.san[id]; else this.sel.san[id] = cur;
          this.syncOptions(); // auch beim Entfernen: automatisch gesetzte Ausstattung zurücknehmen
          this.renderSanitary(); this.update();
        }));
        grid.querySelectorAll('[data-svar]').forEach((el) => el.addEventListener('change', () => { this.sel.san[el.dataset.svar].vid = parseInt(el.value, 10); this.syncOptions(); this.update(); }));
      }
      // Ausstattung an die gewählten Sanitärprodukte angleichen (Montage/Einbau passt dann zum Produkt)
      // merkt sich, welche Ausstattung syncOptions automatisch gesetzt hat (und was vorher gewählt war)
      syncMark(name, label, next, used) {
        used[name] = 1;
        this.syncSet = this.syncSet || {};
        const now = (this.choice[name] || []).slice();
        if (now.join() === next.join()) return;
        if (!this.syncSet[name]) this.syncSet[name] = { prev: now, label };
        this.syncSet[name].now = next.join();
      }
      // Produkt wieder entfernt: automatisch gesetzte Ausstattung zurücknehmen, sofern der Kunde sie nicht selbst geändert hat
      syncRevert(used) {
        let changed = false;
        Object.keys(this.syncSet || {}).forEach((name) => {
          if (used[name]) return;
          const s = this.syncSet[name];
          if ((this.choice[name] || []).join() === s.now) { this.choice[name] = s.prev; changed = true; }
          delete this.syncSet[name];
          if (this.syncNotes) delete this.syncNotes[s.label];
        });
        if (changed) this.renderOptions('A');
      }
      syncOptions() {
        const san = Object.values(this.sel.san), notes = [], used = {};
        const txt = (cat) => san.filter((x) => this.sanCat(x.p) === cat).map((x) => x.p.t + ' ' + ((x.p.vs.find((v) => v.id === x.vid) || {}).t || ''))[0] || '';
        const group = (prefix) => this.opts.find((g) => g.step === 'A' && g.name.indexOf(prefix) === 0);
        const pick = (prefix, re, drop) => {
          const g = group(prefix), it = g && g.items.find((i) => re.test(i.label));
          if (!it) return;
          const cur = g.multi ? (this.choice[g.name] || []).filter((id) => !(drop && drop.test((g.items.find((i) => i.id === id) || {}).label || ''))) : [];
          if (cur.indexOf(it.id) < 0) cur.push(it.id);
          const before = (this.choice[g.name] || []).join();
          this.syncMark(g.name, g.name.replace(/ \(.*\)$/, ""), cur, used);
          this.choice[g.name] = cur;
          if (before !== cur.join()) notes.push(g.name.replace(/ \(.*\)$/, '') + ' → ' + it.label);
        };
        const tray = txt('Duschwannen');
        if (tray) {
          pick('Dusche', /Duschwanne/, /Bodengleich/);
          const m = tray.match(/(\d{2,3})\s*[x×]\s*(\d{2,3})/), g = group('Duschgröße');
          if (m && g) { used[g.name] = 1;
            const w = Math.max(+m[1], +m[2]);
            const best = g.items.map((i) => { const n = i.label.match(/(\d+)\s*×/); return [i, n ? Math.abs(+n[1] - w) + (/ab/.test(i.label) && w >= +n[1] ? -1 : 0) : 999]; }).sort((a, b) => a[1] - b[1])[0];
            if (best && best[1] < 999 && (this.choice[g.name] || [])[0] !== best[0].id) { this.syncMark(g.name, 'Duschgröße', [best[0].id], used); this.choice[g.name] = [best[0].id]; notes.push('Duschgröße → ' + best[0].label); }
          }
        }
        const tub = txt('Badewannen');
        if (tub) pick('Badewanne', /freistehend|freestanding|exent/i.test(tub) ? /Freistehend/ : /whirl/i.test(tub) ? /Whirlpool/ : /Einbau/);
        const vt = txt('Waschtische') || txt('Badmöbel');
        if (vt) pick('Waschplatz', /doppel|doble|double|2 becken|zwei becken/i.test(vt) ? /Doppel/ : /Einzel/);
        const wc = txt('WC');
        if (wc) pick('WC', /stand/i.test(wc) ? /Stand-WC/ : /dusch/i.test(wc) && !/easy ?wash/i.test(wc) ? /Dusch-WC/ : /Wand-WC/); // Easy Wash (einfache Bidet-Brause) nach Montageart, nicht als Dusch-WC
        if (txt('Heizkörper')) pick('Heizung & Licht', /Handtuch/);
        this.syncRevert(used);
        const box = this.$('[data-sync]');
        // alle Anpassungen sammeln, je Gruppe nur die letzte
        this.syncNotes = this.syncNotes || {};
        notes.forEach((n) => { this.syncNotes[n.split(' → ')[0]] = n; });
        const all = Object.values(this.syncNotes);
        if (all.length) { box.hidden = false; box.textContent = 'Ausstattung passend zum Produkt angepasst: ' + all.join(' · '); } else box.hidden = true;
      }
      summary() {
        const a = this.areas();
        // Produkte ohne Preis (Preis auf Anfrage) sind Eventualpositionen: sichtbar, aber nicht in der Summe
        const all = this.lines();
        const evt = all.filter((l) => !l.price); // auch ohne berechenbare Menge (z. B. Fliese ohne Plattengröße)
        const lines = all.filter((l) => evt.indexOf(l) < 0);
        const total = this.total();
        const est = this.estimate();
        const leistung = (this.$('input[name="lc-leistung"]:checked') || {}).value || '';
        const projName = { komplettbad: 'Komplettbadsanierung', bad: 'Bad neu fliesen', wohnen: 'Küche & Wohnbereich', terrasse: 'Terrasse & Pool' }[this.project()] || '';
        this.$('[data-bathnote]').hidden = this.project() !== 'komplettbad';
        let html = '<div class="lc-cfg__estimate"><span>Geschätzte Gesamtkosten</span><b>' + range(est.min, est.max) + '</b>' + (evt.length ? '<small class="lc-cfg__estimate-pa">zzgl. ' + evt.length + (evt.length === 1 ? ' Position' : ' Positionen') + ' mit Preis auf Anfrage (siehe unten)</small>' : '') + '<small>Unverbindliche Schätzung inkl. MwSt. – der verbindliche Preis folgt nach Besichtigung bzw. anhand Ihrer Fotos.</small></div>';
        html += '<dl class="lc-cfg__facts"><div><dt>Projekt</dt><dd>' + projName + '</dd></div><div><dt>Fläche</dt><dd>Boden ' + NUM.format(a.floor) + ' m²' + (a.wall ? ' · Wand ' + NUM.format(a.wall) + ' m²' : '') + '</dd></div><div><dt>Leistung</dt><dd>' + esc(leistung) + '</dd></div></dl>';
        html += '<h4>Material</h4>';
        if (lines.length) {
          html += '<table class="lc-cfg__table"><thead><tr><th>Position</th><th>Menge</th><th>Preis</th><th>Summe</th></tr></thead><tbody>' +
            lines.map((l) => '<tr><td><small>' + l.label + '</small>' + esc(l.title) + (l.vt ? '<br><small>' + esc(l.vt) + '</small>' : '') + '</td><td>' + (l.area ? l.qty + ' m²' : (l.qty ? l.qty + ' Stk' : 'nach Plan')) + '</td><td>' + EUR2.format(l.price / 100) + (l.area ? '/m²' : '/Stk') + '</td><td>' + (l.sum ? EUR2.format(l.sum / 100) : '–') + '</td></tr>').join('') +
            '</tbody><tfoot><tr><td colspan="3">Material (exakt, inkl. MwSt.)</td><td>' + EUR2.format(total / 100) + '</td></tr></tfoot></table>';
        } else {
          html += '<p class="lc-cfg__sub">Noch keine Produkte gewählt – wir beraten Sie gern.</p>';
        }
        const apr = this.apInfo();
        html += this.apHtml(apr);
        if (est.sv.length) {
          html += '<h4>Ausstattung, Installation & Verlegung (Schätzung)</h4><table class="lc-cfg__table lc-cfg__table--sv"><tbody>' +
            est.sv.map((s) => '<tr><td>' + esc(s.label) + '<br><small>' + esc(s.detail) + '</small></td><td>ca. ' + EUR.format(Math.round(s.sum)) + '</td></tr>').join('') +
            '</tbody><tfoot><tr><td>Arbeitsleistungen & Ausstattung</td><td>ca. ' + EUR.format(Math.round(est.svSum)) + '</td></tr></tfoot></table>';
        }
        if (evt.length) {
          html += '<h4>Eventualpositionen – Preis folgt im Angebot</h4><table class="lc-cfg__table lc-cfg__table--sv lc-cfg__table--evt"><tbody>' +
            evt.map((l) => '<tr><td><small>' + l.label + '</small>' + esc(l.title) + (l.vt ? '<br><small>' + esc(l.vt) + '</small>' : '') + '</td><td>' + (l.qty ? l.qty + (l.area ? ' m²' : ' Stk') : 'Menge nach Plan') + ' · Preis auf Anfrage</td></tr>').join('') +
            '</tbody></table><p class="lc-cfg__sub">Diese Produkte sind in der Schätzung noch nicht enthalten und werden im Angebot ergänzt.</p>';
        }
        html += '<p class="lc-cfg__note">Die Gesamtschätzung enthält ' + this.cfg.spread + ' % Spielraum. Fliesenmengen inkl. ca. 10 % Verschnitt. XXL-Platten zzgl. Spezialtransport. Ausstattungspreise sind Richtwerte inkl. Montage und Standard-Material.</p>';
        this.$('[data-summary]').innerHTML = html;
        const svText = est.sv.map((s) => '- ' + s.label + ' (' + s.detail + '): ca. ' + EUR.format(Math.round(s.sum))).join('\n');
        const layout = this.room3d && this.isBath() ? this.room3d.layoutText() : [];
        const sl = this.isBath() && this.slope3d();
        const text = 'Projekt: ' + projName + '\nBoden: ' + NUM.format(a.floor) + ' m²' + (a.wall ? ', Wand: ' + NUM.format(a.wall) + ' m²' : '') +
          (sl ? '\nDachschräge: ' + { back: 'hinten', front: 'vorne', left: 'links', right: 'rechts' }[sl.side] + ', Kniestock ' + fmtM(sl.k) + ', reicht ' + fmtM(sl.d) + ' in den Raum' : '') +
          '\nLeistung: ' + leistung + '\n' +
          (lines.length ? 'Material:\n' + lines.map((l) => '- ' + l.label + ': ' + l.title + (l.vt ? ' (' + l.vt + ')' : '') + (l.area ? ', ' + l.qty + ' m²' : (l.qty ? ', ' + l.qty + ' Stk' : '')) + (l.sum ? ' = ' + EUR2.format(l.sum / 100) : '')).join('\n') + '\n' : '') +
          (evt.length ? 'Eventualpositionen (Preis folgt im Angebot):\n' + evt.map((l) => '- ' + l.label + ': ' + l.title + (l.vt ? ' (' + l.vt + ')' : '') + ', ' + (l.qty ? l.qty + (l.area ? ' m²' : ' Stk') : 'Menge nach Plan')).join('\n') + '\n' : '') +
          this.apText(apr) +
          (svText ? 'Ausstattung & Leistungen:\n' + svText + '\n' : '') +
          (this.room3d && this.isBath() && this.room3d.wallText() ? 'Wandfliesen: ' + this.room3d.wallText() + '\n' : '') +
          (layout.length ? 'Aufteilung laut 3D-Vorschau:\n' + layout.map((t) => '- ' + t).join('\n') + '\n' : '') +
          'Geschätzt gesamt: ' + range(est.min, est.max);
        this.$('[data-f="config"]').value = text;
        this.$('[data-f="total"]').value = range(est.min, est.max);
        const wa = this.$('[data-wa-link]');
        if (wa) wa.href = 'https://wa.me/' + this.dataset.wa + '?text=' + encodeURIComponent('Guten Tag, hier meine Konfiguration von fliesenleger-rheine.de:\n' + text + '\nProjektort/PLZ: \nFotos hänge ich an.');
        this.$('[data-cart]').hidden = !lines.some((l) => l.qty > 0);
      }
      async addToCart() {
        const items = this.lines().filter((l) => l.qty > 0 && l.price > 0).map((l) => ({ id: l.vid, quantity: l.qty }));
        if (!items.length) return;
        // Unik Fliesen: Warenkorb liegt im Shop LunaCeram, deshalb Warenkorb-Link statt /cart/add.js
        const menge = {};
        items.forEach((i) => { menge[i.id] = (menge[i.id] || 0) + i.quantity; });
        window.open('https://lunaceram.com/cart/' + Object.keys(menge).map((id) => id + ':' + menge[id]).join(',') + '?storefront=true', '_blank', 'noopener');
      }
    });
  }
