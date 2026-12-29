// Ekran üstü: göstergeler, baloncuklar, pencereler. Mağaza sayfaları pages.js içinde.
import * as D from './data.js';
import { SERVE, FUSE, MODEM, DOOR, STATION, PHONE, own } from './util.js';
import { FRIENDS, FEVERS } from './story.js';
import { ringLeft, forecast, fill } from './social.js';
import { Paint } from './paint.js';
import { PAGES, TABS, tl, esc, cap, num } from './pages.js';
import { Mini } from './mini.js';
import { sfx, vibe } from './audio.js';

export { tl };
// iPhone'da ana ekrana eklenmemişse nasıl kurulacağını anlat. Kayıt Safari ile uygulama arasında paylaşılmaz, o yüzden oyundan önce söylenir
const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), INSTALL = APPLE && !navigator.standalone && !window.Capacitor && window.top === window;
const HOWTO = `<div class="note row"><img src="./icon-192.png" alt="" width="52" height="52"><span><b>Uygulama gibi kur</b><br>Safari’de Paylaş, sonra Ana Ekrana Ekle. Oradan açıp öyle başla: kaydın uygulamada tutulur.</span></div>`;
// İlk sürümden gelen oyuncuya bir kez gösterilir
const NEWS = [['icon:simsek', 'Kombo yap, coşku dolsun'], ['icon:disko', '6 çeşit Çılgın Saat'], ['icon:ufo', '14 çılgın olay'], ['person:cemal', 'Hikâyeli müdavimler'], ['icon:telefon', 'Çalan telefon'], ['monitor:4', '13 mini oyun'], ['icon:palet', 'Posterini kendin çiz'], ['ride:hover', 'Şapkalar ve kaykay'], ['place:uzay', 'Ay’a kadar yeni mekân']];
const $ = s => document.querySelector(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const I = (p, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const STAR = 'M12 2.500l2.900 6.100 6.700.900-4.900 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.400 9.500l6.700-.9z';
const IC = {
  gear: (() => { let d = ''; for (let i = 0; i < 8; i++) for (const [o, r] of [[-.19, 10.6], [.19, 10.6], [.27, 7.7], [.515, 7.7]]) { const q = i * Math.PI / 4 + o; d += (d ? 'L' : 'M') + (12 + Math.cos(q) * r).toFixed(1) + ' ' + (12 + Math.sin(q) * r).toFixed(1); } return `<svg viewBox="0 0 24 24" width="27" height="27" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="${d}zM12 8.3a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400z"/></svg>`; })(),
  x: I('<path d="M5 5l14 14M19 5L5 19"/>'), back: I('<path d="M15 5l-7 7 7 7"/>'), cam: I('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M8 10.500h5M10.500 8v5"/>'),
  star: `<svg viewBox="0 0 24 24" width="16" height="16"><path d="${STAR}" fill="currentColor" stroke="#2b1a2b" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/></svg>`,
  broom: I('<path d="M19 3l-7 9M7 11l6 5-3 5c-3 0-6-1.500-7-4zM8 17l-1 2"/>', 17), wrench: I('<path d="M20 6.500a5 5 0 0 1-6.700 5.700L6.500 19a2.100 2.100 0 0 1-3-3l6.800-6.800A5 5 0 0 1 16 2.500L13.200 5.500l.6 3 3 .6z"/>', 28),
  hand: I('<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11M11 10V4a1.500 1.500 0 0 1 3 0v7M14 11V5.500a1.500 1.500 0 0 1 3 0V14c0 4-2.500 7-6 7s-5-2-7-6l-1-2a1.500 1.500 0 0 1 2.600-1.500L8 14"/>', 28), check: I('<path d="M5 13l4.500 4.500L19 7"/>', 16),
};
const GRADE = { S: 'Efsane gün!', A: 'Harika gün', B: 'İyi gün', C: 'İdare ettik', D: 'Zor gündü' }, WORD = { 5: 'Güzel!', 10: 'Süper!', 15: 'Efsane!', 20: 'Durdurulamıyor!', 30: 'Usta işi!', 40: 'İnanılmaz!' };
const TIP = {
  order: 'Sipariş geldi. Baloncuğa dokun, mutfaktan alıp götürsün.', gaz: 'Müşteri gaz istiyor. Baloncuğa 3 kez dokun!', sure: 'Süre uzatmak istiyor. Baloncuğa dokun.', uyku: 'Müşteri uyuyakaldı. Dokun, uyandır.',
  phone: 'Telefon çalıyor! Tezgâha dokun, aç.', talk: 'Müdavimin anlatacağı var. Portresine dokun, dinle.',
  fault: 'Bilgisayar bozuldu. Anahtara dokun, mini oyunla onar.', hype: 'Coşku doldu! Alttaki düğmeye bas, Çılgın Saat başlasın.', box: 'Sürpriz kutu geldi. Üstüne dokun, aç.',
};

// Konuşanların sesi: yazı akarken çıkan bipin perdesi (Hz)
const VOICE = { amca: 150, cemal: 140, nuri: 128, dayi: 138, memur: 165, murat: 180, hacker: 170, deniz: 215, kurye: 200, oyuncu: 210, ogrenci: 300, anne: 330, nine: 290, melike: 275, elif: 380, zeynep: 400, unlu: 350, yayinci: 320, cocuk: 480, uzayli: 640 };
const hh = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`;

// Düğmelerin yaptığı işler. true/false dönenler satın almadır, undefined dönenler yalnızca arayüzü değiştirir.
const ACT = {
  x() { this.close(); sfx('tap'); }, back() { this.part = null; this.draw(1); sfx('tap'); },
  quest() { const q = this.g.quest; if (q?.done) { this.g.claimQuest(); this.hud(); } else if (q?.act) ACT[q.act].call(this); else if (q?.tab) { if (q.stat === 'gifts') this.sub3 = 'dost'; this.open(q.tab); } else if (this.v.hint) this.v.peek(this.v.hint.x, this.v.hint.z); },
  speed() { const s = this.g.s.set; s.speed = { 1: 2, 2: 3 }[s.speed] || 1; this.hud(); sfx('tap'); }, zoom() { this.v.cycleZoom(); sfx('whoosh'); }, fever() { this.g.startFever(); }, peek() { const p = this.evSpot(); if (p) this.v.peek(p.x, p.z); }, goals() { this.goals(); sfx('tap'); }, lvl() { this.levelInfo(); sfx('tap'); },
  menu() { this.menu(); sfx('tap'); }, sel(b) { this.sel = +b; this.part = null; this.draw(1); sfx('tap'); }, part(b) { this.part = b; this.draw(1); sfx('tap'); }, sub(b) { this.sub = b; this.draw(1); sfx('tap'); }, sub2(b) { this.sub2 = b; this.draw(1); sfx('tap'); }, sub3(b) { this.sub3 = b; this.draw(1); sfx('tap'); },
  buypc() { const p = this.g.buyPC(); if (!p) return false; this.sel = this.g.s.pcs.indexOf(p); this.part = null; this.newPC(p); return true; },
  up(k, t) { return this.g.upgrade(this.g.s.pcs[this.sel], k, +t); }, setup() { return this.g.upgradeSet(this.g.s.pcs[this.sel]); }, all(k, t, el, key) { return this.confirm(key) ? this.g.upgradeAll(k, +t) : undefined; }, fix() { const pc = this.g.s.pcs[this.sel]; this.close(); this.g.command('repair', pc); },
  look(k, id) { return this.g.buyLook(k, id); }, decor(id) { return this.g.buyDecor(id); }, infra(k) { return this.g.buyInfra(k); }, stage() { return this.g.buyStage(); }, equip(k) { return this.g.buyEquip(k); }, stock(k, n) { return this.g.buyStock(k, +n); }, hat(k) { return this.g.buyHat(k); }, ride(k) { return this.g.buyRide(k); },
  auto() { this.g.s.autoStock = !this.g.s.autoStock; this.draw(); sfx('tap'); }, autoprice() { const s = this.g.s; s.autoPrice = !s.autoPrice; this.g.refreshPrice(); this.draw(); sfx('tap'); },
  hire(k) { return this.g.hire(k); }, train(k) { return this.g.train(k); }, fire(k, _, el, key) { if (!this.confirm(key)) return; this.g.fire(k); return true; }, learn(k) { return this.g.learn(k); }, tour() { return this.g.startTournament(); },
  next() { this.hide(); this.g.beginDay(); this.api.save(); sfx('bell'); this.cards(); }, card(k, _, el) { if (this.picked) return; this.picked = 1; el.parentNode.classList.add('done'); el.classList.add('sel'); sfx('win'); vibe(20); setTimeout(() => { this.picked = 0; this.hide(); this.g.pickCard(k); this.api.save(); }, 620); },
  start() { this.rename($('#nm').value); this.hide(); this.api.start(); }, resume() { this.g.s.news = 0; this.hide(); this.api.start(); this.cards(); }, closem() { this.hide(); sfx('tap'); const f = this.after; this.after = null; f?.(); },
  ans(i) { this.answer(+i); }, art() { this.paint.open(); sfx('tap'); },
  set(k) { const s = this.g.s.set; s[k] = !s[k]; this.api.apply(); this.menu(); sfx('tap'); if (k === 'haptic') vibe(30); },
  copy() { const t = $('#code'); t.value = this.api.exportCode(); t.select(); navigator.clipboard?.writeText(t.value).then(() => this.toast('Kayıt kodu kopyalandı', 'good'), () => this.toast('Kodu seçip elle kopyala')); },
  paste() { if (this.api.importCode($('#code').value)) return; this.toast('Bu kod okunamadı', 'bad'); sfx('no'); }, reset(_, __, el) { if (this.arm === 'reset') this.api.reset(); else { this.arm = 'reset'; el.textContent = 'Emin misin? Her şey silinir'; } },
};

export class UI {
  constructor(game, view, api) {
    this.g = game; this.v = view; this.api = api; this.tab = null; this.sel = 0; this.part = null; this.sub = 'floor'; this.sub2 = 'is'; this.sub3 = 'durum'; this.bub = new Map(); this.prs = new Map(); this.says = []; this.last = {}; this.arm = null; this.wait = []; this.flying = 0; this.tips = []; this.tipT = 0; this.sums = [];
    this.paint = new Paint(this); this.games = new Mini(k => this.src(k)); $('#gear').innerHTML = IC.gear; $('#zoom').innerHTML = IC.cam; $('#money').innerHTML = `<img src="${this.src('icon:coin')}" alt=""><b></b>`; $('#hype').innerHTML = `<img src="${this.src('icon:disko')}" alt=""><i><u></u></i><b></b>`;
    $('#nav').innerHTML = TABS.map(([k, n, i]) => `<button data-tab="${k}"><img src="${this.src(i)}" alt="">${n}</button>`).join('');
    document.addEventListener('click', e => this.click(e)); addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
    $('#body').addEventListener('input', e => { if (e.target.id === 'price') { game.s.price = +e.target.value; $('#pv').textContent = tl(game.s.price); $('#ph').innerHTML = this.priceHint(); } }); $('#body').addEventListener('change', e => { if (e.target.id === 'cname') this.rename(e.target.value); });
  }
  src(k) { return this.v.thumb(k); }
  stars(n) { return `<span class="stars">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(n) ? '' : 'o'}">${IC.star}</span>`).join('')}</span>`; }
  rename(v) { v = v.trim().slice(0, 26); if (!v) return; this.g.s.name = v; this.v.setName(v); this.api.save(); }
  get paused() { return !!this.tab || !$('#modal').hidden || this.games.on; }
  show() { for (const i of ['#hud', '#side', '#nav', '#hype']) $(i).hidden = false; }
  confirm(key) { if (this.arm === key) { this.arm = null; return true; } this.arm = key; this.draw(); return false; }
  click(e) {
    const el = e.target.closest('[data-tab],[data-act]'); if (!el) return; const d = el.dataset;
    if (d.tab) { sfx('tap'); this.tab === d.tab ? this.close() : this.open(d.tab); return; }
    const [a, b, c] = d.act.split(':'), r = ACT[a]?.call(this, b, c, el, d.act); if (r === undefined) return;
    this.arm = null; if (r) { sfx('buy'); vibe(15); this.api.save(); } else sfx('no'); this.draw(); this.hud();
  }

  // ---------- mağaza ----------
  open(tab, sel) { this.tab = tab; this.part = null; this.arm = null; if (sel != null) this.sel = sel; $('#sheet').classList.add('on'); document.body.classList.add('sh'); for (const b of $('#nav').children) b.classList.toggle('on', b.dataset.tab === tab); this.draw(1); }
  close() { if (!this.tab) return; this.tab = null; $('#sheet').classList.remove('on'); document.body.classList.remove('sh'); for (const b of $('#nav').children) b.classList.remove('on'); this.v.focus(null); this.v.hidePc = null; this.v.rig.tOff = this.v.rig.tOffX = 0; }
  btn(act, price, lvl = 1, text = '', cls = '') { const s = this.g.s; return lvl > s.level ? `<span class="tag lock">Seviye ${lvl}</span>` : `<button class="btn ${cls} ${s.money < price ? 'no' : ''}" data-act="${act}">${text ? text + ' ' : ''}${tl(price)}</button>`; }
  item(img, name, sub, act, cls = '') { return `<div class="it ${cls}"><img src="${this.src(img)}" alt=""><div><b>${name}</b><span>${sub}</span></div><div class="act">${act}</div></div>`; }
  card(img, name, sub, act, cur, wide) { return `<div class="cd ${cur ? 'own' : ''} ${wide ? 'wide' : ''}"><img src="${this.src(img)}" alt=""><b>${name}</b><span>${sub}</span>${act}</div>`; }
  draw(top) {
    if (!this.tab) return; const body = $('#body'), y = body.scrollTop, cx = $('#sub .chips')?.scrollLeft || 0, P = PAGES[this.tab](this);
    $('#head').innerHTML = `${P.back ? `<button class="ico" data-act="back" aria-label="Geri">${IC.back}</button>` : ''}<h2>${P.title}</h2>${P.badge ? `<span class="badge">${P.badge}</span>` : ''}<span class="cash">${tl(this.g.s.money)}</span><button class="ico" data-act="x" aria-label="Kapat">${IC.x}</button>`;
    $('#sub').innerHTML = P.sub; body.innerHTML = P.html; body.scrollTop = top ? 0 : y; const ch = $('#sub .chips'); if (ch) { ch.scrollLeft = cx; if (top) { const o = ch.querySelector('.on'); if (o) ch.scrollLeft = o.offsetLeft - ch.clientWidth / 2 + o.offsetWidth / 2; } }
    const el = $('#sheet'), side = innerWidth >= 900 || innerHeight <= 560; this.v.focus(P.foc); this.v.hidePc = this.tab === 'pc' ? this.g.s.pcs[this.sel] : null; this.v.rig.tOff = P.foc && !side ? el.offsetHeight / 2 - 20 : 0; this.v.rig.tOffX = side ? el.offsetWidth / 2 : 0;
  }
  priceHint() { const f = this.g.fairPrice, r = this.g.s.price / f; return `Bu dükkânın piyasası ${tl(f)}. ` + (r > 1.35 ? 'Çok pahalı, müşteri kaçar.' : r > 1.1 ? 'Biraz pahalı, puanlar düşer.' : r < .75 ? 'Çok ucuz, para kaybediyorsun.' : 'Müşteriler bu fiyatı makul buluyor.'); }

  // ---------- pencereler ----------
  modal(h, cls = '') { this.close(); const m = $('#modal'); m.innerHTML = `<div class="box ${cls}">${h}</div>`; const b = m.querySelector('.sign~main>.btn.big:last-child'); if (b) { const f = document.createElement('div'); f.className = 'ft'; b.replaceWith(f); f.append(b); } m.hidden = false; m.scrollTop = 0; }
  hide() { clearInterval(this.typeI); $('#modal').hidden = true; $('#modal').innerHTML = ''; this.arm = null; }
  // Başka pencere açıkken gelenler sıraya girer
  later(fn) { this.wait.push(fn); }
  flush() { if (this.wait.length && !this.paused) this.wait.shift()(); }
  head(t, p = '') { return `<header class="sign"><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</header>`; }
  intro(first) {
    const s = this.g.s, t = k => `<img src="${this.src(k)}" alt="">`, li = (k, x) => `<li>${t(k)}<span>${x}</span></li>`;
    this.modal(first ? `${this.head('İnternet Kafe', 'Üç hurda bilgisayar, bir semaver, bir de sen.')}<main><ul>${li('person:player', 'Parmağını sürükle, koş. Yanından geçtiğin iş kendiliğinden yapılır.')}${li('icon:simsek', 'İşleri peş peşe yap, kombo büyüsün, coşku barı dolsun.')}${li('icon:disko', 'Bar dolunca Çılgın Saat’i başlat: her şey iki kat para.')}</ul>${INSTALL ? HOWTO : ''}<label>Kafenin adı<input type="text" id="nm" maxlength="26" value="${esc(s.name)}"></label><button class="btn big" data-act="start">Dükkânı aç</button></main>`
      : `${this.head(esc(s.name), `Gün ${s.day}, ${tl(s.money)}`)}<main>${s.news ? `<h3>Neler yeni</h3><div class="unl">${NEWS.map(([k, n], i) => `<div style="animation-delay:${.1 + i * .05}s">${t(k)}${n}</div>`).join('')}</div>` : `<div class="hero">${t('person:player')}${t('cat')}</div>`}<button class="btn big" data-act="resume">Devam et</button></main>`);
  }
  cards() {
    if (!this.g.offer) return; this.picked = 0;
    this.modal(`${this.head(`Gün ${this.g.s.day}`, 'Bugünün kartını seç')}<main><div class="pick">${this.g.offer.map((k, i) => { const c = D.CARDS[k]; return `<button class="pc ${c.rare ? 'rare' : ''}" style="animation-delay:${i * .09}s" data-act="card:${k}">${c.rare ? '<em>Nadir</em>' : ''}<img src="${this.src(c.icon)}" alt=""><b>${c.name}</b><span>${c.text}</span></button>`; }).join('')}</div></main>`, 'wide');
  }
  level(d) {
    this.modal(`${this.head(`Seviye ${d.level}!`, `Hediye: ${tl(d.gift)}`)}<main>${d.items.length ? `<h3>Yeni açılanlar</h3><div class="unl">${d.items.slice(0, 9).map(([k, n], i) => `<div style="animation-delay:${.1 + i * .05}s"><img src="${this.src(k)}" alt="">${n}</div>`).join('')}</div>` : '<p>Kasaya hediye girdi, komboların daha çok kazandırıyor.</p>'}<button class="btn big" data-act="closem">Süper</button></main>`, 'pop');
  }
  levelInfo() {
    const s = this.g.s, need = D.LEVEL_XP(s.level), nx = this.g.unlocks(s.level + 1);
    this.modal(`${this.head(`Seviye ${s.level}`, `Sonraki seviyeye ${Math.max(1, Math.round(need - s.xp))} puan`)}<main><div class="meter"><i style="width:${s.xp / need * 100}%"></i></div>${nx.length ? `<h3>Seviye ${s.level + 1}’de açılacaklar</h3><div class="unl">${nx.slice(0, 9).map(([k, n]) => `<div><img src="${this.src(k)}" alt="">${n}</div>`).join('')}</div>` : ''}<button class="btn big" data-act="closem">Tamam</button></main>`);
  }
  unbox(d) {
    this.modal(`<main class="ub r${d.rare}"><div class="rays"></div><img class="bx" src="${this.src('icon:kutu')}" alt=""><img class="gf" src="${this.src(d.icon)}" alt=""><div class="tx"><small>${d.small || ['Güzel', 'Nadir', 'Çok nadir'][d.rare]}</small><b>${d.title}</b><span>${d.text}</span></div><button class="btn big" data-act="closem">Al</button></main>`, 'pop');
  }
  goals() {
    const s = this.g.s, c = D.CARDS[s.card], see = forecast(this.g).filter(p => p.hour > s.hour);
    this.modal(`${this.head('Bugünün hedefleri', 'Üçünü de bitir, sürpriz kutu gelsin')}<main>${s.goals.map(q => `<div class="gl ${q.have >= q.n ? 'ok' : ''}"><div><b>${D.GOALS[q.k].text(q.n)}</b><span>${q.have} / ${q.n}</span></div><div class="meter"><i style="width:${q.have / q.n * 100}%"></i></div></div>`).join('')}${c ? `<div class="note row"><img src="${this.src(c.icon)}" alt="" width="52" height="52"><span><b>${c.name}</b><br>${c.text}</span></div>` : ''}${see.length ? `<div class="note row"><img src="${this.src('gift:melike')}" alt="" width="52" height="52"><span><b>Kürede görünenler</b><br>${see.map(p => `${hh(p.hour)} ${p.name.replace(/!$/, '')}`).join(', ')}</span></div>` : ''}<button class="btn big" data-act="closem">Oyuna dön</button></main>`);
  }
  // Müdavim, telefon ve radyo konuşmaları aynı pencereyi kullanır
  face(d, mood, end = '') {
    const p = k => `<img src="${this.v.thumb(`person:${k}${mood ? ':' + mood : ''}`, 320)}" alt="">`, F = d.kind === 'dost' && FRIENDS[d.id], icon = { telefon: 'icon:telefon', radyo: 'icon:radyo' }[d.kind];
    return `<div class="por ${d.kind}">${p(d.who)}${d.who2 ? p(d.who2) : ''}${icon ? `<img class="ic" src="${this.src(icon)}" alt="">` : ''}<div class="nm"><b>${d.name}</b>${F ? `<span>${F.ch.map((_, i) => `<i class="${i < d.n + (mood ? 1 : 0) ? 'f' : i === d.n ? 'n' : ''}"></i>`).join('')}</span>` : ''}</div>${end}</div>`;
  }
  dialog(d) { this.dlg = d; this.busy = 0; this.modal(`${this.face(d)}<main><p class="sp"></p><div class="an"><button class="btn big2" data-act="ans:0">${d.a}</button><button class="btn big2 blue" data-act="ans:1">${d.b}</button></div></main>`, 'dl'); this.type($('#modal .sp'), d.say, VOICE[d.who] || 240); }
  // Yazı harf harf akar, dokununca tamamlanır
  type(e, t, f) {
    clearInterval(this.typeI); let n = 0; const show = k => { e.innerHTML = `${esc(t.slice(0, k))}<span>${esc(t.slice(k))}</span>`; }; if (matchMedia('(prefers-reduced-motion:reduce)').matches) { show(t.length); return; }
    const t0 = performance.now(); let was = 0; show(0); this.typeI = setInterval(() => { n = Math.min(t.length, Math.round((performance.now() - t0) / 22)); show(n); if (n - was > 2 && (was = n) && /\p{L}/u.test(t[n] || '')) sfx('blip', f * (1 + (t.charCodeAt(n) % 7 - 3) * .045)); if (n >= t.length) clearInterval(this.typeI); }, 24); e.onclick = () => { clearInterval(this.typeI); show(t.length); };
  }
  answer(i) {
    if (this.busy || !this.dlg) return; const d = this.dlg, r = this.g.answer(i); if (!r) return; this.busy = 1; clearInterval(this.typeI); $(`#modal [data-act="ans:${i}"]`)?.classList.add(r.good ? 'yes' : 'nope'); vibe(r.good ? 15 : 40);
    if (r.next) { sfx('win'); $('#modal .sp').textContent = r.text; setTimeout(() => { this.hide(); r.next(); }, 800); return; }
    this.dlg = null; sfx(r.gift ? 'level' : r.good ? 'good' : 'sad'); this.api.save(); this.hud();
    this.modal(`${this.face(d, r.good ? (d.kind === 'dost' && r.gift ? 'love' : 'laugh') : 'sad')}<main><p class="rs">${esc(r.text)}</p>${r.got.length ? `<div class="got">${r.got.map(([k, t], j) => `<span style="animation-delay:${.15 + j * .12}s"><img src="${this.src(k)}" alt="">${t}</span>`).join('')}</div>` : ''}<button class="btn big" data-act="closem">${r.mini ? 'Haydi' : r.good ? 'Süper' : 'Tamam'}</button></main>`, 'dl');
    const G = r.gift && FRIENDS[r.gift].gift; if (G) this.after = () => this.unbox({ rare: 2, icon: G.icon, title: fill(this.g.s, G.name), text: `${G.text} Hatırası artık rafta duruyor.`, small: 'Hatıra' }); if (r.mini) this.after = () => this.debug();
  }
  async debug() { const k = await this.games.open('virus'), got = this.g.reward({ m: k ? 2 + Math.round(k * 4) : 1, h: k ? 15 + Math.round(k * 35) : 10 }); this.toast(`Hatalar temizlendi! ${got.map(x => x[1]).join(', ')}`, 'good', 'person:zeynep'); this.hud(); this.api.save(); }
  summary(d) {
    const g = this.g, inv = (d.items['yatırım'] || 0) + (d.items['dekor'] || 0), lines = Object.entries(d.items).filter(([k, v]) => v && !['yatırım', 'dekor'].includes(k)).sort((a, b) => b[1] - a[1]), up = d.rankWas - d.rank, inc = lines.filter(l => l[1] > 0), out = lines.filter(l => l[1] < 0), row = ([k, v]) => `<div class="kv"><span>${cap(k)}</span><b class="${v < 0 ? 'neg' : 'pos'}">${v < 0 ? '−' : '+'}${tl(Math.abs(v))}</b></div>`;
    const tip = d.lost > d.served * .4 && g.freeSlots().length ? 'Çok kişi yer bulamadı. Yeni bilgisayar iyi olur.' : g.cleanliness < 60 ? `Temizlik %${g.cleanliness}. Sabah önce yerleri topla.` : d.avg && d.avg < 3 ? 'Yıldızlar düşük. En eski masayı yükselt.' : '';
    this.modal(`${this.head(`Gün ${d.day} bitti`, GRADE[d.grade])}<main><div class="stamp g${d.grade}">${d.grade}</div><div class="st3"><div><b>${d.served}</b>müşteri</div><div><b>${d.ratings.length ? num(d.avg) : '-'}</b>yıldız</div><div><b>${d.goals}/3</b>hedef</div></div>
      ${d.bail ? '<div class="note bad">Kasa eksiye düştü. Esnaf borcu kapattı ama ünün zedelendi.</div>' : ''}<div class="two c">${`<div>${inc.map(row).join('')}</div><div>${out.map(row).join('')}</div>`}</div><div class="kv sum"><span>Günün kazancı</span><b class="${d.net < 0 ? 'neg' : 'pos'}">${d.net < 0 ? '−' : ''}${tl(Math.abs(d.net))}</b></div>${inv ? `<p>Ayrıca ${tl(-inv)} yatırım yaptın.</p>` : ''}
      <div class="note row"><img src="${this.src('icon:kupa')}" alt="" width="44" height="44"><span>Mahallede <b>${d.rank}. sıradasın</b>${up > 0 ? `, ${up} basamak çıktın!` : up < 0 ? `, ${-up} basamak düştün.` : '.'}</span></div>${tip ? `<div class="note">${tip}</div>` : ''}<button class="btn big" data-act="next">Yeni gün</button></main>`, 'pop');
  }
  menu() {
    const s = this.g.s.set, r = (k, n) => `<button class="sw ${s[k] ? 'on' : ''}" data-act="set:${k}">${n}<i></i></button>`;
    this.modal(`${this.head('Ayarlar')}<main><div>${r('sound', 'Ses efektleri')}${r('music', 'Müzik')}${r('haptic', 'Titreşim')}${r('mini', 'Mini oyunlar')}${r('shadows', 'Gölgeler')}</div><p>Oyun kendini bu cihaza kaydeder. Başka telefona taşımak için kayıt kodunu kullan.</p><textarea id="code" rows="2" placeholder="Kayıt kodunu buraya yapıştır" aria-label="Kayıt kodu"></textarea><div class="two"><button class="btn sec" data-act="copy">Kodu kopyala</button><button class="btn sec" data-act="paste">Kodu yükle</button></div><button class="btn sec" data-act="reset">Baştan başla</button><button class="btn big" data-act="closem">Oyuna dön</button></main>`);
  }
  // Yeni bilgisayar alınınca kısa bir kurulum oyunu
  async newPC(pc) { if (!this.g.s.set.mini) return; this.close(); const k = await this.games.open('kur'); if (k) { const l = this.g.buildBonus(pc, k); if (l.length) this.toast(`Kurulum hediyesi: ${l.map(x => D.PARTS[x].label).join(', ')} bir kademe yükseldi`, 'good'); } this.open('pc', this.g.s.pcs.indexOf(pc)); this.api.save(); }
  async arcade() { const g = this.g, best = g.s.stats.arcade, n = await this.games.open('kosu', { best }); if (n == null) return; const left = g.s.arcadeLeft, got = g.arcadeScore(n); this.toast(left > 0 ? `${n} puan, +${tl(got)}. Bugün ${left - 1} ödüllü hakkın kaldı.` : `${n} puan. Ödüllü haklar bitti, yarın yenilenir.`, 'good'); if (n > best) this.splash('Yeni rekor!', n + ' puan'); }

  // Pencere açılmadan çıkan balon bekler, kapanınca kaldığı yerden görünür. Pencere açıkken doğan (.up) yukarıda çıkar.
  toast(t, c = '', icon) {
    const e = document.createElement('div'), w = $('#toasts'), cov = () => !$('#modal').hidden || !$('#mini').hidden, up = cov(); e.className = c + (up ? ' up' : ''); e.innerHTML = (icon ? `<img src="${this.src(icon)}" alt="">` : '') + `<span>${t}</span>`; w.append(e); while (w.children.length > 2) w.firstChild.remove();
    let left = 12; const I = setInterval(() => { if (e.isConnected && (up || !cov() ? --left > 0 : left > 4)) return; e.remove(); clearInterval(I); }, 250);
  }
  tip(k) { const s = this.g.s.seen ||= {}; if (s['tip_' + k]) return; s['tip_' + k] = 1; this.tips.push(TIP[k]); }
  splash(t, x = '', cls = '') { const e = $('#splash'); e.className = ''; void e.offsetWidth; e.innerHTML = `<b>${t}</b>${x ? `<span>${x}</span>` : ''}`; e.className = 'on ' + cls; }
  banner(icon, name, text) { const b = $('#banner'); b.innerHTML = `<img src="${this.src(icon)}" alt=""><div><b>${name}</b><span>${text}</span></div><i><u></u></i>`; b.className = ''; b.hidden = false; this.ban = 0; $('#hud').classList.add('ev'); }
  unban() { $('#banner').hidden = true; $('#hud').classList.remove('ev'); }
  float(at, text, cls = '') { if (!at || document.hidden || $('#fx').children.length > 26) return; const p = this.v.project(at.x, 1.8, at.z); if (!p.ok || p.x < -20 || p.x > this.v.w + 20) return; const e = document.createElement('div'); e.className = 'fl ' + cls; e.textContent = text; const now = performance.now(); let y = p.y, n = 0; this.fls = (this.fls || []).filter(f => now - f.t < 700); while (n++ < 4 && this.fls.some(f => Math.abs(f.x - p.x) < 88 && Math.abs(f.y - (now - f.t) * .05 - y) < 24)) y -= 25; this.fls.push({ x: p.x, y, t: now }); /* aynı noktada çıkan yazılar üst üste binmesin */ e.style.left = p.x + 'px'; e.style.top = y + 'px'; $('#fx').append(e); e.k = setTimeout(() => e.remove(), 1000); return e; }
  // Yakın yerde peş peşe gelen paralar tek yazıda toplanır, ekran yazıyla dolmaz
  cash(at, n, cls = '') {
    if (!at || document.hidden) return; const now = performance.now(); this.sums = this.sums.filter(q => now - q.t < 620 && q.e.isConnected);
    const o = this.sums.find(q => q.cls === cls && Math.hypot(q.at.x - at.x, q.at.z - at.z) < 2.2); if (o) { o.n += n; o.t = now; o.e.textContent = '+' + tl(o.n); o.e.classList.remove('up'); void o.e.offsetWidth; o.e.classList.add('up'); clearTimeout(o.k); o.k = setTimeout(() => o.e.remove(), 1050); return; }
    const e = this.float(at, '+' + tl(n), cls); if (e) this.sums.push({ e, at: { x: at.x, z: at.z }, n, cls, t: now, k: e.k });
  }
  // Para kasaya uçar
  fly(at) {
    if (this.flying > 9 || document.hidden || !at) return; const p = this.v.project(at.x, .6, at.z), r = $('#money img').getBoundingClientRect(); if (!p.ok || !r.width) return; this.flying++; const e = document.createElement('img'); e.className = 'fly'; e.src = this.src('icon:coin'); $('#fx').append(e);
    const x = r.left + r.width / 2, y = r.top + r.height / 2, a = e.animate([{ transform: `translate(${p.x}px,${p.y}px) scale(.7)` }, { transform: `translate(${p.x + (x - p.x) * .2 + 24}px,${p.y - 60}px) scale(1.15)`, offset: .35 }, { transform: `translate(${x}px,${y}px) scale(.75)` }], { duration: 560, easing: 'cubic-bezier(.45,.05,.6,1)' });
    a.onfinish = () => { e.remove(); this.flying--; const m = $('#money'); m.classList.remove('up'); void m.offsetWidth; m.classList.add('up'); };
  }
  say(c, text) { this.says = this.says.filter(s => s.c !== c || (s.e.remove(), 0)); if (this.says.length > 3) this.says.shift().e.remove(); const e = document.createElement('div'); e.className = 'say'; e.textContent = text; $('#fx').append(e); this.says.push({ c, e, t: 0 }); }

  // ---------- göstergeler ----------
  set(id, v, f) { if (this.last[id] === v) return; this.last[id] = v; f(v); }
  hud() {
    const g = this.g, s = g.s; this.hTop = $('#hud').offsetHeight + 46; this.hBot = $('#nav').offsetHeight + 88; this.set('m', tl(s.money), v => { $('#money b').textContent = v; }); const H = Math.min(24, s.hour);
    this.set('h', hh(H), v => { $('#clock b').textContent = v; const u = (H - D.OPEN_HOUR) / (D.CLOSE_HOUR - D.OPEN_HOUR); $('#clock u').style.transform = `scaleX(${clamp(u, 0, 1)})`; $('#clock').dataset.t = H < 17 ? 'gun' : H < 20 ? 'aksam' : 'gece'; });
    this.set('d', s.day, v => { $('#day').textContent = 'Gün ' + v; }); this.set('l', `${s.level}|${Math.round(s.xp / D.LEVEL_XP(s.level) * 40)}`, () => { $('#lvl b').textContent = s.level; $('#lvl').style.setProperty('--p', s.xp / D.LEVEL_XP(s.level)); });
    this.set('r', num(s.rep), v => { $('#rep').innerHTML = IC.star + v; }); this.set('c', g.cleanliness, v => { const e = $('#cln'); e.innerHTML = IC.broom + '%' + v; e.dataset.s = v < 50 ? 'bad' : v < 75 ? 'mid' : 'ok'; }); this.set('sp', s.set.speed, v => { $('#speed').textContent = v + 'x'; });
    this.set('gl', s.goals.map(q => q.have).join() + s.card, () => { const c = D.CARDS[s.card]; $('#goals').innerHTML = `${c ? `<img src="${this.src(c.icon)}" alt="">` : ''}${s.goals.map(q => `<i style="--p:${q.have / q.n}" class="${q.have >= q.n ? 'ok' : ''}">${q.have >= q.n ? IC.check : ''}</i>`).join('')}`; });
    const q = this.q = g.quest; this.set('q', q ? `${s.quest}|${q.have}|${q.done}` : '-', () => { const e = $('#quest'); e.hidden = !q; if (!q) return; e.classList.toggle('done', q.done); e.innerHTML = q.done ? `<em>+${tl(q.reward)}</em>Görev tamam, ödülünü al!` : `<em>${String(q.have).replace('.', ',')} / ${q.n}</em>${q.text}`; });
    this.set('hy', `${Math.round(s.hype)}|${g.fever > 0 ? g.feverKind + g.feverMul : ''}`, () => { const e = $('#hype'); e.classList.toggle('full', s.hype >= 100 && !(g.fever > 0)); e.classList.toggle('on', g.fever > 0); e.disabled = s.hype < 100 || g.fever > 0; $('#hype b').textContent = g.fever > 0 ? `${FEVERS[g.feverKind].name.replace('!', '')} ×${g.feverMul}` : s.hype >= 100 ? 'ÇILGIN SAAT!' : 'Coşku'; if (!(g.fever > 0)) $('#hype u').style.transform = `scaleX(${s.hype / 100})`; $('#fev').hidden = !(g.fever > 0); });
    if ((this.dotT = (this.dotT || 0) + 1) % 8 === 1) this.set('nd', [s.pcs.some(p => { const b = g.bestUpgrade(p); return b && b.cost <= s.money * .7; }) || (g.freeSlots().length && D.pcCost(s.pcs.length) <= s.money), Object.entries(D.LOOKS).some(([k, L]) => Object.entries(L.items).some(([id, x]) => !s.owned[k].includes(id) && x.lvl <= s.level && x.price <= s.money * .6)), Object.entries(D.FOOD).some(([k, f]) => s.equip.includes(f.equip) && !(s.stock[k] > 0)) || Object.entries(D.EQUIP).some(([k, x]) => !s.equip.includes(k) && x.lvl <= s.level && x.price <= s.money), Object.keys(D.STAFF).some(k => !s.staff[k] && D.STAFF[k].lvl <= s.level && D.STAFF[k].hire <= s.money)].map(x => +!!x).join(), v => { const f = v.split(','); [...$('#nav').children].forEach((b, i) => b.classList.toggle('dot', f[i] === '1')); });
    this.flush();
  }
  // Olayın sahnedeki yeri
  evSpot() { const g = this.g, e = g.ev; if (!e) return null; return { konvoy: { x: -1.5, z: 1.9 }, okul: DOOR, ufo: { x: DOOR.x, z: 1.6 }, elektrik: { x: 3, z: -3.4 }, internet: { x: 3, z: -3 }, fare: g.mice[0] }[e.type] || (e.type === 'hacker' ? null : e.c) || null; }

  // ---------- dünyadaki baloncuklar: her karede ----------
  world(dt) {
    const g = this.g, s = g.s, v = this.v, hide = this.paused, seen = new Set(), edge = [], spots = [], W = v.w, H = v.h, top = this.hTop, bot = H - this.hBot;
    const put = (id, cls, html, at, y, cmd, bar, far = true) => {
      seen.add(id); let e = this.bub.get(id); if (!e) { e = document.createElement('button'); own(e); e.addEventListener('pointerdown', ev => { ev.preventDefault(); this.grab?.(ev, e); }); e.addEventListener('click', ev => { ev.stopPropagation(); if (!ev.detail) e.cmd?.(); }); $('#bub').append(e); this.bub.set(id, e); }
      const key = cls + html; if (e.key !== key) { e.key = key; e.className = 'bb ' + cls; e.innerHTML = html; } e.cmd = cmd; if (bar != null) { const w = Math.round(clamp(bar, 0, 1) * 40) / 40; if (e.w !== w) { e.w = w; e.style.setProperty('--p', w); e.style.setProperty('--c', w > .55 ? '#4fd66a' : w > .28 ? '#ffb12e' : '#ff4a32'); } }
      const p = v.project(at.x, y, at.z); let x = p.x, Y = p.y, off = false; if (!p.ok || (!far && spots.some(q => Math.abs(q[0] - x) < 50 && Math.abs(q[1] - Y) < 58))) { e.style.display = 'none'; return; }
      if (x < 34 || x > W - 34 || Y < top || Y > bot) { off = true; if (!far) { e.style.display = 'none'; return; } x = clamp(x, 36, W - (Y > H * .45 ? 84 : 36)); Y = clamp(Y, top, bot); for (let i = 0; i < 6; i++) { const o = edge.find(q => Math.abs(q[0] - x) < 48 && Math.abs(q[1] - Y) < 52); if (!o) break; if (x < 80 || x > W - 130) Y = o[1] + 54; else x = o[0] + 50; } edge.push([x, Y]); if (edge.length > 5 || Y > bot + 4) { e.style.display = 'none'; return; } }
      spots.push([x, Y]); if (e.off !== off) { e.off = off; e.classList.toggle('edge', off); } e.style.transform = `translate(${x.toFixed(1)}px,${Y.toFixed(1)}px)`; e.style.display = hide ? 'none' : ''; e.cx = x; e.cy = Y - 37;
    };
    const go = (t, o) => () => { if (g.command(t, o)) { sfx('tap'); vibe(8); } }, img = k => `<img src="${this.src(k)}" alt="">`, qd = (t, o) => g.taken(t, o) ? ' q' : '', E = g.ev;
    const f = g.front(); if (f) { const can = !!g.canServe(), n = g.customers.filter(c => c.state === 'queue').length; put('front', (can ? 'yel' : 'gray') + qd('serve', null), (can ? IC.hand : '<b class="t">Dolu</b>') + (n > 1 ? `<em>${n}</em>` : ''), f, 1.8, can ? go('serve', null) : () => this.toast('Boş masa yok, biri kalkana kadar bekleyecek'), f.patience); }
    for (const c of g.customers) {
      const n = c.need; if (n && c.state === 'play') {
        const p = 1 - n.t / n.T; if (n.k === 'order') { const ok = n.free || g.inStock(n.food) || g.onTray(c); put('n' + c.id, (ok ? '' : 'red') + qd('deliver', c), img('food:' + n.food) + (ok ? '' : '<em>yok</em>'), c, 1.62, ok ? go('deliver', c) : () => this.open('mutfak'), p); }
        if (n.k === 'gaz') put('n' + c.id, 'pink', img('icon:simsek') + `<em>${3 - n.hits}</em>`, c, 1.62, () => g.tapNeed(c), p); if (n.k === 'sure') put('n' + c.id, 'blue', '<b class="t">+10<br>dk</b>', c, 1.62, () => g.tapNeed(c), p); if (n.k === 'uyku') put('n' + c.id, 'blue' + qd('wake', c), '<b class="t">Zzz</b>', c, 1.62, go('wake', c), p);
      }
      if (c.talk) put('t' + c.id, 'big' + qd('talk', c), img('person:' + c.who) + '<em>!</em>', c, 1.66, go('talk', c), 1 - c.talkT / 45);
      if (c.mom && !c.hidden && c.pc) put('m' + c.id, 'red' + qd('hide', c), '<b class="t">Sakla</b>', c, 1.62, go('hide', c)); if (c.special === 'anne' && c.state === 'search' && !c.told && E?.kid && !E.kid.hidden) put('a' + c.id, qd('tell', c), '<b class="t">Söyle</b>', c, 1.9, go('tell', c));
      if (c.state === 'dash' || (c.special === 'hirsiz' && c.state !== 'leave') || (c.hack && E?.found)) put('k' + c.id, 'red' + qd('catch', c), IC.hand, c, 1.9, go('catch', c)); if (c.state === 'duel') put('d' + c.id, 'yel' + qd('duel', c), `<b class="t">1’e 1<br>${tl(c.bet)}</b>`, c, 1.9, go('duel', c), 1 - E?.t / E?.T);
    }
    for (const p of s.pcs) if (p.fault) { const d = D.DESKS[p.slot]; put('f' + p.slot, 'red' + qd('repair', p), IC.wrench, { x: d.x, z: d.z - .1 }, 1.45, go('repair', p)); }
    if (E?.type === 'elektrik') put('ev', 'red' + qd('fuse', null), img('icon:sigorta'), { x: FUSE.x + .4, z: FUSE.z - .2 }, 1.8, go('fuse', null)); if (E?.type === 'internet') put('ev', 'red' + qd('modem', null), img('infra:net'), { x: MODEM.x + .4, z: MODEM.z - .3 }, 1.8, go('modem', null));
    if (g.phone) put('tel', 'yel tel' + qd('phone', null), img('icon:telefon'), PHONE, 1.95, go('phone', null), ringLeft(g.phone));
    if (g.cat && g.cat.cool <= 0 && !E) put('cat', 'sm' + qd('pet', g.cat), '<b class="t">sev</b>', g.cat, .7 + (g.cat.y || 0), go('pet', g.cat), null, false); for (const b of g.boxes) if (!b.sky || b.t > 2) put('b' + b.id, 'yel' + qd('box', b), '<b class="t">Aç</b>', b, .95, go('box', b)); for (const m of g.mice) put('r' + m.id, 'red sm' + qd('mouse', m), IC.hand, m, .5, go('mouse', m));
    for (const [id, e] of this.bub) if (!seen.has(id)) { e.remove(); this.bub.delete(id); }
    // iş ilerleme halkaları, konuşmalar
    const ws = new Set(); for (const w of [g.player, ...g.staff]) if (w.workMax > .3 && !hide) { ws.add(w.id); let e = this.prs.get(w.id); if (!e) { e = document.createElement('div'); e.className = 'pr'; $('#fx').append(e); this.prs.set(w.id, e); } const p = v.project(w.x, 1.85, w.z); e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; e.style.setProperty('--p', Math.min(1, w.workT / w.workMax)); } for (const [id, e] of this.prs) if (!ws.has(id)) { e.remove(); this.prs.delete(id); }
    this.says = this.says.filter(q => { q.t += dt; if (q.t > 2.3 || q.c.gone) { q.e.remove(); return false; } const p = v.project(q.c.x, q.c.need || q.c.talk ? 2.45 : q.c.state === 'queue' ? (q.c.qi === 0 ? 2.65 : 1.85) : 1.6, q.c.z); q.w ??= q.e.offsetWidth / 2 + 8; q.e.style.transform = `translate(${clamp(p.x, q.w, W - q.w).toFixed(1)}px,${p.y.toFixed(1)}px)`; q.e.style.visibility = hide || p.y < top - 20 || p.y > v.h - 150 ? 'hidden' : ''; return true; });
    // kombo, olay sayacı, Çılgın Saat
    const cb = $('#combo'), on = g.combo > 1 && !hide; if (cb.hidden === on) cb.hidden = !on; if (on && this.cbn !== g.combo) { this.cbn = g.combo; cb.querySelector('b').textContent = '×' + g.combo; } if (on) $('#combo u').style.transform = `scaleX(${g.fever > 0 ? 1 : clamp(g.comboT / g.comboMax, 0, 1)})`; if (g.fever > 0) $('#hype u').style.transform = `scaleX(${g.fever / g.feverMax})`;
    const bn = $('#banner'); if (!bn.hidden) { this.ban += dt; const act = E && this.ban > .1; if (this.ban > 3.2 && !act) this.unban(); if (this.ban > 3.2 && act && !bn.classList.contains('mini')) bn.classList.add('mini'); const T = E && D.EVENTS[E.type]?.T; bn.querySelector('u').style.transform = `scaleX(${T ? clamp(1 - E.t / T, 0, 1) : 0})`; bn.style.visibility = hide ? 'hidden' : ''; }
    if ((this.tipT -= dt) <= 0 && !hide && this.tips.length) { this.tipT = 3.6; this.toast(this.tips.shift(), 'tip'); }
    v.hint = hide ? null : this.hint();
  }
  // Görev oku
  hint() {
    const g = this.g, q = this.q; if (!q || q.done || !q.hint || g.ev) return null; const D0 = i => D.DESKS[i], at = (o, y) => o ? { x: o.x, z: o.z, y } : null;
    switch (q.hint) {
      case 'front': return g.front() ? { x: SERVE.x - .85, z: SERVE.z, y: 1.75 } : null; case 'dirt': return at(g.dirt[0], .5); case 'coin': return at(g.coins[0], .6); case 'cat': return at(g.cat, 1); case 'phone': return g.phone ? at(PHONE, 2.7) : null; case 'friend': { const c = g.customers.find(c => c.talk); return at(c, 2.6); } case 'pc': return at(D0(g.s.pcs[0].slot), 1.55);
      case 'slot': { const d = g.freeSlots()[0]; return d ? { x: d.x, z: d.z + .3, y: .6 } : null; } case 'fault': { const p = g.s.pcs.find(p => p.fault); return p ? at(D0(p.slot), 2.1) : null; } case 'order': { const c = g.waiting()[0]; return !c ? null : g.onTray(c, g.player) ? { x: c.x, z: c.z, y: 2.2 } : { ...STATION[D.FOOD[c.need.food].equip], y: 1.7 }; }
    } return null;
  }
  combo(d) { const e = $('#combo'); e.querySelector('b').textContent = '×' + d.n; e.querySelector('span').textContent = d.bonus ? '+' + tl(d.bonus) : 'kombo'; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); e.dataset.l = d.n >= 15 ? 3 : d.n >= 8 ? 2 : 1; if (WORD[d.n]) this.splash(WORD[d.n], `${d.n}’li kombo`, 'sm'); }
}
