// Poster atölyesi: oyuncu dükkânın posterini parmağıyla çizer. Sonuç g.s.art içinde bir yazı olarak saklanır.
import { AW, AH, INKS, STAMPS, blank, decodeArt, encodeArt, drawArt, flood, stamp, randomArt } from './art.js';
import { sfx, vibe } from './audio.js';
import { own } from './util.js';

const $ = s => document.querySelector(s), Z = 12;
const I = p => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const dot = r => `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="${r}" fill="currentColor"/></svg>`;
const TOOLS = [
  ['1', 'İnce fırça', dot(3)], ['2', 'Orta fırça', dot(5.5)], ['4', 'Kalın fırça', dot(9)],
  ['kova', 'Boya kovası', I('<path d="M4 12l8-8 8 8-7 7a2 2 0 0 1-3 0zM4 12h16"/><path d="M20 16c1.500 2 1.500 4 0 4s-1.500-2 0-4z" fill="currentColor"/>')],
  ['ayna', 'Ayna', I('<path d="M12 3v18" stroke-dasharray="2.500 4"/><path d="M8.500 7v10L3 17zM15.500 7v10l5.500 0z"/>')],
  ['geri', 'Geri al', I('<path d="M4 9h11a5 5 0 0 1 0 10h-4M8 5L4 9l4 4"/>')],
  ['sil', 'Hepsini sil', I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>')],
];

const small = id => { const c = document.createElement('canvas'), S = STAMPS[id], n = Math.max(S.length, S[0].length); c.width = c.height = n * 4; const a = blank(255), x = c.getContext('2d'); stamp(a, id, AW / 2, AH / 2); for (let j = 0; j < AH; j++) for (let i = 0; i < AW; i++) { const v = a[j * AW + i]; if (v !== 255) { x.fillStyle = INKS[v]; x.fillRect((i - AW / 2 + n / 2 | 0) * 4, (j - AH / 2 + n / 2 | 0) * 4, 4, 4); } } return c.toDataURL(); };
let stampUrl;

export class Paint {
  constructor(ui) { this.ui = ui; this.ink = 5; this.tool = '2'; this.mir = false; }
  open() {
    const ui = this.ui, g = ui.g; this.a = g.s.art ? decodeArt(g.s.art) : blank(); this.past = []; this.pre = null; this.last = null; stampUrl ||= Object.fromEntries(Object.keys(STAMPS).map(k => [k, small(k)]));
    ui.modal(`<header class="sign"><h1>Posterin</h1><p>Duvara, kapı önüne ve boş ekranlara asılır</p></header><main><canvas id="pcv" width="${AW * Z}" height="${AH * Z}" aria-label="Çizim alanı"></canvas><div class="ptl"><div class="inks">${INKS.map((c, i) => `<button data-p="ink:${i}" style="background:${c}" aria-label="Renk ${i + 1}"></button>`).join('')}</div><div class="tls">${TOOLS.map(([k, n, s]) => `<button data-p="tool:${k}" aria-label="${n}" title="${n}">${s}</button>`).join('')}</div><div class="stm">${Object.keys(STAMPS).map(k => `<button data-p="st:${k}" aria-label="Damga"><img src="${stampUrl[k]}" alt=""></button>`).join('')}</div><div class="two"><button class="btn sec" data-p="rnd">Hazır örnek</button><button class="btn" data-p="save">Duvara as</button></div><button class="skip" data-p="out">Vazgeç</button></div></main>`, 'paint');
    const box = $('#modal .box'), cv = this.cv = $('#pcv'); this.x = cv.getContext('2d');
    box.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) this.act(...b.dataset.p.split(':')); });
    const at = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * AW), Math.floor((e.clientY - r.top) / r.height * AH)]; };
    own(cv); cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture?.(e.pointerId); this.down(at(e)); });
    cv.addEventListener('pointermove', e => { if (this.last || this.pre) this.move(at(e)); });
    const up = () => { if (this.pre) { this.snap(); this.put(this.a, ...this.pre); this.pre = null; sfx('stamp'); vibe(12); } this.last = null; this.draw(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { this.pre = this.last = null; this.draw(); }); this.marks(); this.draw();
  }
  snap() { this.past.push(this.a.slice()); if (this.past.length > 40) this.past.shift(); }
  marks() { for (const b of document.querySelectorAll('.paint [data-p]')) { const [k, v] = b.dataset.p.split(':'); b.classList.toggle('on', (k === 'ink' && +v === this.ink) || (k === 'tool' && (v === this.tool || (v === 'ayna' && this.mir))) || (k === 'st' && this.tool === 'st:' + v)); } }
  act(k, v) {
    if (k === 'ink') { this.ink = +v; if (this.tool.startsWith('st')) this.tool = '2'; sfx('tap'); }
    else if (k === 'st') { this.tool = 'st:' + v; sfx('tap'); }
    else if (k === 'tool') { if (v === 'ayna') this.mir = !this.mir; else if (v === 'geri') { if (this.past.length) this.a = this.past.pop(); } else if (v === 'sil') { this.snap(); this.a = blank(); } else this.tool = v; sfx('tap'); }
    else if (k === 'rnd') { this.snap(); this.a = randomArt(); sfx('pop'); }
    else if (k === 'out') { this.ui.hide(); sfx('tap'); return; }
    else if (k === 'save') {
      if (this.a.every(q => q === this.a[0])) { this.ui.toast('Önce bir şeyler çiz ya da damga bas', 'bad'); sfx('no'); return; }
      const ui = this.ui, f = ui.v.extras.frame; ui.hide(); ui.close(); ui.g.setArt(encodeArt(this.a)); ui.api.save(); ui.hud(); sfx('win'); vibe([15, 30, 15]); ui.v.peek(f.x + 1.4, f.z, 2.6); ui.toast('Posterin asıldı!', 'good'); return;
    }
    this.marks(); this.draw();
  }
  put(a, x, y) { const id = this.tool.slice(3); stamp(a, id, x + .5, y + .5); if (this.mir) stamp(a, id, AW - x - .5, y + .5); }
  dab(x, y) { const n = +this.tool || 2, o = n >> 1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (n === 4 && (i % 3 === 0) && (j % 3 === 0)) continue; const X = x + i - o, Y = y + j - o; if (X < 0 || Y < 0 || X >= AW || Y >= AH) continue; this.a[Y * AW + X] = this.ink; if (this.mir) this.a[Y * AW + AW - 1 - X] = this.ink; } }
  down([x, y]) {
    if (this.tool.startsWith('st')) { this.pre = [x, y]; this.draw(); return; }
    this.snap(); if (this.tool === 'kova') { if (x >= 0 && y >= 0 && x < AW && y < AH && flood(this.a, x, y, this.ink)) { if (this.mir) flood(this.a, AW - 1 - x, y, this.ink); sfx('splat'); vibe(10); } else this.past.pop(); this.draw(); return; }
    this.last = [x, y]; this.dab(x, y); sfx('pen'); this.draw();
  }
  move([x, y]) {
    if (this.pre) { this.pre = [x, y]; this.draw(); return; }
    const [a, b] = this.last, n = Math.max(Math.abs(x - a), Math.abs(y - b)); if (!n) return; for (let i = 1; i <= n; i++) this.dab(Math.round(a + (x - a) * i / n), Math.round(b + (y - b) * i / n)); this.last = [x, y]; sfx('pen'); this.draw();
  }
  draw() {
    const x = this.x, W = AW * Z, H = AH * Z; let a = this.a; if (this.pre) { a = a.slice(); this.put(a, ...this.pre); } drawArt(x, a, 0, 0, W, H);
    x.fillStyle = 'rgba(43,26,43,.07)'; for (let i = 1; i < AW; i++) x.fillRect(i * Z, 0, 1, H); for (let j = 1; j < AH; j++) x.fillRect(0, j * Z, W, 1); if (this.mir) { x.fillStyle = 'rgba(59,140,240,.6)'; x.fillRect(W / 2 - 1, 0, 2, H); }
  }
}
