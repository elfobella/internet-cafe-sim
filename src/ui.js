// HUD, mağaza sayfaları, balonlar ve pencereler
import * as D from './data.js';
import { SERVE, FUSE, MODEM } from './game.js';
import { sfx } from './audio.js';

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const tl = n => '₺' + Math.round(n).toLocaleString('tr-TR');
const I = (p, o = '') => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" ${o}>${p}</svg>`;
const IC = {
  pc: I('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'), kafe: I('<path d="M4 10v10h16V10M2 9l2-5h16l2 5c0 1.700-1.300 3-3 3s-3-1.300-3-3c0 1.700-1.300 3-3 3s-3-1.300-3-3c0 1.700-1.300 3-3 3S2 10.700 2 9zM10 20v-5h4v5"/>'),
  mutfak: I('<path d="M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.500a2.500 2.500 0 0 1 0 5H17M8 5V3M12 5V3M4 22h14"/>'), ekip: I('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 4.800a3.300 3.300 0 0 1 0 6.400M18 14c2.200.800 3.500 3 3.500 6"/>'),
  isletme: I('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'), gear: I('<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>'), x: I('<path d="M5 5l14 14M19 5L5 19"/>'), back: I('<path d="M15 5l-7 7 7 7"/>'),
  star: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z"/></svg>', broom: I('<path d="M19 3l-7 9M7 11l6 5-3 5c-3 0-6-1.500-7-4zM8 17l-1 2"/>', 'style="width:18px;height:18px"'),
  wrench: I('<path d="M20 6.500a5 5 0 0 1-6.700 5.700L6.500 19a2.100 2.100 0 0 1-3-3l6.800-6.800A5 5 0 0 1 16 2.500L13.200 5.500l.6 3 3 .6z"/>', 'style="width:28px;height:28px"'), bolt: I('<path d="M13 2L5 13h6l-1 9 8-12h-6z" fill="currentColor"/>', 'style="width:28px;height:28px"'), wifi: I('<path d="M2.500 9a14 14 0 0 1 19 0M6 13a9 9 0 0 1 12 0M9.500 16.700a4 4 0 0 1 5 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/>', 'style="width:28px;height:28px"'),
  hand: I('<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11M11 10V4a1.500 1.500 0 0 1 3 0v7M14 11V5.500a1.500 1.500 0 0 1 3 0V14c0 4-2.500 7-6 7s-5-2-7-6l-1-2a1.500 1.500 0 0 1 2.600-1.500L8 14"/>', 'style="width:28px;height:28px"'),
};
const TABS = [['pc', 'Bilgisayar'], ['kafe', 'Dükkân'], ['mutfak', 'Mutfak'], ['ekip', 'Ekip'], ['isletme', 'İşletme']];
const stars = n => `<span class="stars">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(n) ? '' : 'o'}">${IC.star}</span>`).join('')}</span>`;
const FAULT = { virus: 'Virüs bulaşmış', isi: 'Aşırı ısınmış', keyboard: 'Klavyesi bozuk', mouse: 'Mouse’u bozuk', headset: 'Kulaklığı bozuk' };

export class UI {
  constructor(game, view, api) {
    this.g = game; this.v = view; this.api = api; this.tab = null; this.sel = 0; this.part = null; this.sub = 'floor'; this.bub = new Map(); this.prs = new Map(); this.last = {}; this.arm = null;
    $('#gear').innerHTML = IC.gear; $('#nav').innerHTML = TABS.map(([k, n]) => `<button data-tab="${k}">${IC[k]}${n}</button>`).join('');
    document.addEventListener('click', e => this.click(e));
    $('#body').addEventListener('input', e => { if (e.target.id === 'price') { game.s.price = +e.target.value; $('#pv').textContent = tl(game.s.price); $('#ph').innerHTML = this.priceHint(); } });
    $('#body').addEventListener('change', e => { if (e.target.id === 'cname') this.rename(e.target.value); });
    addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
  }
  rename(v) { v = v.trim().slice(0, 26); if (!v) return; this.g.s.name = v; this.v.signT.userData.draw(v); this.v.neonT.userData.draw(v); this.api.save(); }
  get paused() { return !!this.tab || !$('#modal').hidden; }
  show() { for (const i of ['#hud', '#side', '#nav']) $(i).hidden = false; }

  click(e) {
    const el = e.target.closest('[data-tab],[data-act]'); if (!el) return; const g = this.g, d = el.dataset;
    if (d.tab) { sfx('tap'); this.tab === d.tab ? this.close() : this.open(d.tab); return; }
    const [a, b, c] = d.act.split(':'); let ok; const pc = g.s.pcs[this.sel];
    // Pahalı ya da geri alınamaz işler ikinci dokunuşla onaylanır
    const confirm = key => { if (this.arm === key) { this.arm = null; return true; } this.arm = key; this.draw(); return false; };
    switch (a) {
      case 'x': this.close(); sfx('tap'); return;
      case 'back': this.part = null; this.draw(1); sfx('tap'); return;
      case 'quest': if (g.quest?.done) { g.claimQuest(); this.hud(true); } else if (g.quest?.tab) this.open(g.quest.tab); return;
      case 'speed': g.s.set.speed = { 1: 2, 2: 3, 3: 1 }[g.s.set.speed] || 1; this.hud(true); sfx('tap'); return;
      case 'zin': this.v.zoom(.85); return; case 'zout': this.v.zoom(1.18); return;
      case 'menu': this.menu(); sfx('tap'); return;
      case 'sel': this.sel = +b; this.part = null; this.draw(1); sfx('tap'); return;
      case 'part': this.part = b; this.draw(1); sfx('tap'); return;
      case 'sub': this.sub = b; this.draw(1); sfx('tap'); return;
      case 'buypc': { const p = g.buyPC(); ok = !!p; if (p) this.sel = g.s.pcs.indexOf(p); break; }
      case 'up': ok = g.upgrade(pc, b, +c); break;
      case 'all': if (!confirm(d.act)) return; ok = g.upgradeAll(b, +c); break;
      case 'fix': this.close(); g.command('repair', pc); return;
      case 'look': ok = g.buyLook(b, c); break; case 'decor': ok = g.buyDecor(b); break; case 'infra': ok = g.buyInfra(b); break; case 'stage': ok = g.buyStage(); break;
      case 'equip': ok = g.buyEquip(b); break; case 'stock': ok = g.buyStock(b, +c); break; case 'auto': g.s.autoStock = !g.s.autoStock; ok = true; break;
      case 'hire': ok = g.hire(b); break; case 'train': ok = g.train(b); break; case 'fire': if (!confirm(d.act)) return; g.fire(b); ok = true; break; case 'learn': ok = g.learn(b); break;
      case 'tour': ok = g.startTournament(); break;
      case 'next': $('#modal').hidden = true; g.beginDay(); this.api.save(); sfx('bell'); return;
      case 'start': this.rename($('#nm').value); $('#modal').hidden = true; this.api.start(); return;
      case 'resume': $('#modal').hidden = true; this.api.start(); return;
      case 'set': { const s = g.s.set; s[b] = !s[b]; this.api.apply(); this.menu(); sfx('tap'); return; }
      case 'closem': $('#modal').hidden = true; sfx('tap'); return;
      case 'copy': { const t = $('#code'); t.value = this.api.exportCode(); t.select(); navigator.clipboard?.writeText(t.value).then(() => this.toast('Kayıt kodu kopyalandı', 'good'), () => this.toast('Kodu seçip elle kopyala')); return; }
      case 'paste': if (this.api.importCode($('#code').value)) return; this.toast('Bu kod okunamadı', 'bad'); sfx('no'); return;
      case 'reset': if (this.arm === 'reset') this.api.reset(); else { this.arm = 'reset'; el.textContent = 'Emin misin? Her şey silinir'; } return;
      default: return;
    }
    this.arm = null; if (ok) { sfx(['auto'].includes(a) ? 'tap' : 'buy'); this.api.save(); } else sfx('no');
    this.draw(); this.hud(true);
  }

  open(tab, sel) {
    this.tab = tab; this.part = null; this.arm = null; if (sel != null) this.sel = sel; $('#sheet').classList.add('on'); document.body.classList.add('sh'); $('#banner').style.visibility = 'hidden';
    for (const b of $('#nav').children) b.classList.toggle('on', b.dataset.tab === tab);
    this.draw(1);
  }
  close() { if (!this.tab) return; this.tab = null; $('#sheet').classList.remove('on'); $('#banner').style.visibility = ''; for (const b of $('#nav').children) b.classList.remove('on'); this.v.focus(null); this.v.hidePc = null; this.v.rig.tOff = 0; document.body.classList.remove('sh'); }

  btn(act, price, lvl = 1, text) {
    const s = this.g.s; if (lvl > s.level) return `<span class="tag lock">Seviye ${lvl}</span>`;
    return `<button class="btn ${s.money < price ? 'no' : ''}" data-act="${act}">${text ? text + ' ' : ''}${tl(price)}</button>`;
  }
  item(img, name, sub, act, own) { return `<div class="it ${own ? 'own' : ''}"><img src="${this.v.thumb(img)}" alt=""><div><b>${name}</b><span>${sub}</span></div><div class="act">${act}</div></div>`; }

  draw(top) {
    if (!this.tab) return; const g = this.g, s = g.s, body = $('#body'), y = body.scrollTop, cx = $('#sub .chips')?.scrollLeft || 0; let sub = '', h = '', title = TABS.find(t => t[0] === this.tab)[1], foc = null;
    if (this.tab === 'pc') {
      this.sel = Math.min(this.sel, s.pcs.length - 1); const pc = s.pcs[this.sel], free = g.freeSlots().length, cost = D.pcCost(s.pcs.length), dk = D.DESKS[pc.slot];
      const mon = this.part && !['chair'].includes(this.part); foc = { x: dk.x + (mon ? .05 : 0), z: dk.z + .15, y: .85, dist: mon ? 3.0 : 4.0, yaw: this.part === 'chair' ? .95 : -.3, pitch: mon ? .72 : .62 };
      sub = `<div class="chips">${s.pcs.map((p, i) => `<button class="chip ${i === this.sel ? 'on' : ''} ${p.fault ? 'bad' : ''}" data-act="sel:${i}">No ${i + 1}</button>`).join('')}${free ? `<button class="chip add" data-act="buypc">Yeni ${tl(cost)}</button>` : ''}</div>`;
      if (this.part) {
        const k = this.part, P = D.PARTS[k], cur = pc.parts[k]; title = `${P.label}, No ${this.sel + 1}`; h = `<p>${P.desc}</p><div class="list">`;
        P.tiers.forEach((t, i) => {
          const bulk = s.pcs.filter(p => p.parts[k] < i).length; let act;
          if (i === cur) act = '<span class="tag">Takılı</span>'; else if (i < cur) act = ''; else act = this.btn(`up:${k}:${i}`, g.upgradeCost(pc, k, i), D.TIER_LEVEL[i]);
          if (i && bulk > 1 && D.TIER_LEVEL[i] <= s.level) act += `<button class="btn sec" data-act="all:${k}:${i}">${this.arm === `all:${k}:${i}` ? 'Onayla ' + tl(g.bulkCost(k, i)) : bulk + ' masaya'}</button>`;
          h += this.item(`${k}:${i}`, t.name, this.statText(k, t, i), act, i === cur);
        }); h += '</div><p style="margin-top:10px">Eski parçanın değerinin %35’i fiyattan düşülür.</p>';
      } else {
        const u = g.userOf(pc), bn = g.bottleneck(pc); title = `Masa No ${this.sel + 1}`;
        if (pc.fault) h += `<div class="note bad" style="display:flex;align-items:center;gap:10px"><span style="flex:1">${FAULT[pc.fault]}</span><button class="btn red" data-act="fix">Onar</button></div>`;
        if (bn) h += `<div class="note">${{ gpu: 'Ekran kartı işlemciye yetişemiyor.', cpu: 'İşlemci ekran kartını yavaşlatıyor.', ram: 'RAM az, oyunlar takılıyor.' }[bn]}</div>`;
        h += '<div class="grid">' + D.PART_KEYS.map(k => { const t = pc.parts[k]; return `<button class="part ${bn === k || pc.fault === k ? 'warn' : ''}" data-act="part:${k}"><img src="${this.v.thumb(k + ':' + t)}" alt="">${D.PARTS[k].label}<small>${D.PARTS[k].tiers[t].name}</small><span class="pips">${[1, 2, 3, 4].map(i => `<i class="${i <= t ? 'f' : ''}"></i>`).join('')}</span></button>`; }).join('') + '</div>';
        const hz = D.MONITOR_HZ[pc.parts.monitor]; h += `<h3>Oyunlarda kaç FPS veriyor?</h3><div class="fps">${Object.keys(D.GAMES).map(k => { const f = g.fps(pc, k), c = f < 40 ? '#ff6a55' : f < 75 ? '#ffc61a' : '#6fe08a'; return `<div>${D.GAMES[k].name}<i><u style="width:${Math.min(100, f / 2.4)}%;background:${c}"></u></i><b style="color:${c}">${f}</b></div>`; }).join('')}</div><p>Bu monitör en çok ${hz} FPS gösterir. ${u?.state === 'play' ? `Şu an ${D.CUSTOMERS[u.type].name.toLocaleLowerCase('tr')} ${D.GAMES[u.game].name} oynuyor.` : 'Masa boş.'}</p>`;
      }
    }
    if (this.tab === 'kafe') {
      const T = [['floor', 'Zemin'], ['wall', 'Duvar'], ['desk', 'Masa'], ['light', 'Işık'], ['decor', 'Süs'], ['infra', 'Altyapı'], ['stage', 'Genişlet']]; sub = `<div class="chips">${T.map(([k, n]) => `<button class="chip ${this.sub === k ? 'on' : ''}" data-act="sub:${k}">${n}</button>`).join('')}</div>`; const st = D.STAGES[s.stage];
      foc = { x: (D.X_MAX + st.xMin) / 2, z: st.zMin / 2, y: .5, dist: 15 + -st.zMin * .55, yaw: .25, pitch: .85 };
      if (D.LOOKS[this.sub]) { h = `<p>Görünüm puanın ${g.ambience}. Yükseldikçe müşteri daha memnun kalır.</p><div class="list">` + Object.entries(D.LOOKS[this.sub].items).map(([id, it]) => { const own = s.owned[this.sub].includes(id), cur = s.looks[this.sub] === id; return this.item(`${this.sub}:${id}`, it.name, `Görünüm +${it.amb}`, cur ? '<span class="tag">Kullanılıyor</span>' : own ? `<button class="btn sec" data-act="look:${this.sub}:${id}">Kullan</button>` : this.btn(`look:${this.sub}:${id}`, it.price, it.lvl), cur); }).join('') + '</div>'; }
      if (this.sub === 'decor') h = '<div class="list">' + Object.entries(D.DECOR).map(([id, it]) => { const own = s.decor.includes(id); return this.item(`decor:${id}`, it.name, `${it.desc} Görünüm +${it.amb}`, own ? '<span class="tag">Alındı</span>' : this.btn(`decor:${id}`, it.price, it.lvl), own); }).join('') + '</div>';
      if (this.sub === 'infra') h = '<div class="list">' + Object.entries(D.INFRA).map(([id, it]) => { const c = it.tiers[s.infra[id]], n = it.tiers[s.infra[id] + 1]; return this.item(`infra:${id}`, it.name, `${c.name}. ` + (n ? `Sıradaki: ${n.name}. ${n.desc}` : c.desc), n ? this.btn(`infra:${id}`, n.price, n.lvl) : '<span class="tag">En üst</span>'); }).join('') + '</div>';
      if (this.sub === 'stage') { const n = D.STAGES[s.stage + 1], cap = i => D.DESKS.filter(d => d.stage <= i).length; h = `<h3>${st.name}</h3><p>${cap(s.stage)} masalık yer var, ${s.pcs.length} masa dolu.</p>` + (n ? `<div class="note">${n.name}: ${cap(s.stage + 1)} masaya çıkar, kira günlük ${tl([120, 260, 520][s.stage + 1])} olur.</div><div class="act">${this.btn('stage', n.price, n.lvl, 'Duvarı yık')}</div>` : '<p>Dükkân olabilecek en büyük hâlinde.</p>'); }
    }
    if (this.tab === 'mutfak') {
      foc = { x: 2.6, z: -1.9, y: .9, dist: 6.6, yaw: -.55, pitch: .6 };
      h = `<button class="sw ${s.autoStock ? 'on' : ''}" data-act="auto">Her sabah stoğu 15’e tamamla<i></i></button><h3>Stok</h3><div class="list">` + Object.entries(D.FOOD).filter(([, f]) => s.equip.includes(f.equip)).map(([k, f]) => { const n = s.stock[k] || 0; return this.item(`food:${k}`, `${f.name}: ${n} adet`, `Alış ${tl(f.cost)}, satış ${tl(f.sell)}`, this.btn(`stock:${k}:10`, f.cost * 10, 1, '10 adet')); }).join('') + '</div><h3>Ekipman</h3><div class="list">' + Object.entries(D.EQUIP).map(([k, e]) => this.item(`equip:${k}`, e.name, e.desc, s.equip.includes(k) ? '<span class="tag">Var</span>' : this.btn(`equip:${k}`, e.price, e.lvl), 0)).join('') + '</div>';
    }
    if (this.tab === 'ekip') {
      h = '<h3>Çalışanlar</h3><div class="list">' + Object.entries(D.STAFF).map(([k, e]) => { const lv = s.staff[k]; const wage = lv ? Math.round(e.wage * (1 + (lv - 1) * .35)) : e.wage; return this.item(`person:${k}`, e.name + (lv ? `, kademe ${lv}` : ''), `${e.desc} Günlük ${tl(wage)}.`, lv ? (lv < D.STAFF_MAX ? this.btn(`train:${k}`, D.staffUpCost(k, lv), 1, 'Eğit') : '<span class="tag">Usta</span>') + `<button class="btn sec" data-act="fire:${k}">${this.arm === 'fire:' + k ? 'Onayla' : 'İşten çıkar'}</button>` : this.btn(`hire:${k}`, e.hire, e.lvl), !!lv); }).join('') + '</div><h3>Kendini geliştir</h3><div class="list">' + Object.entries(D.SKILLS).map(([k, e]) => { const lv = s.skills[k]; return this.item(`skill:${k}`, e.name, `${e.desc} ${lv} / ${D.SKILL_MAX}`, lv < D.SKILL_MAX ? this.btn(`learn:${k}`, D.skillCost(k, lv)) : '<span class="tag">Tamam</span>'); }).join('') + '</div>';
    }
    if (this.tab === 'isletme') {
      const b = g.bills(), tot = Object.values(b).reduce((a, x) => a + x, 0), mx = Math.max(1, ...s.history.map(x => Math.abs(x.net)));
      h = `<h3>Saat ücreti: <span id="pv">${tl(s.price)}</span></h3><input type="range" id="price" min="15" max="220" step="1" value="${s.price}" aria-label="Saat ücreti"><p id="ph">${this.priceHint()}</p>
      <h3>Turnuva</h3><p>İki gün boyunca kapıya oyuncu yığılır.</p><div class="act">${s.tournament ? '<div class="note">Turnuva sürüyor.</div>' : s.tourCool ? `<div class="note">Yeni turnuva için ${s.tourCool} gün bekle.</div>` : this.btn('tour', g.tournamentCost(), 4, 'Turnuva düzenle')}</div>
      <h3>Günlük giderler: ${tl(tot)}</h3>${Object.entries(b).filter(([, v]) => v).map(([k, v]) => `<div class="kv"><span>${k[0].toLocaleUpperCase('tr') + k.slice(1)}</span><b>${tl(v)}</b></div>`).join('')}
      ${s.history.length ? `<h3>Son günlerin kazancı</h3><div class="bars">${s.history.map(x => `<i class="${x.net < 0 ? 'n' : ''}" style="height:${Math.abs(x.net) / mx * 100}%" title="Gün ${x.day}: ${tl(x.net)}"></i>`).join('')}</div><p>Dün ${tl(s.history.at(-1).net)}</p>` : ''}
      <h3>Tabela</h3><input type="text" id="cname" maxlength="26" value="${esc(s.name)}" aria-label="Kafenin adı">
      <h3>Müşteri yorumları</h3><div class="list">${s.reviews.length ? s.reviews.slice(0, 12).map(r => `<div class="rev">${stars(r.stars)} <b>${r.who}, gün ${r.day}</b><br>${r.text}</div>`).join('') : '<p>Henüz yorum yok.</p>'}</div>`;
    }
    $('#head').innerHTML = `${this.part && this.tab === 'pc' ? `<button class="ico" style="margin-left:-12px" data-act="back" aria-label="Geri">${IC.back}</button>` : ''}<h2>${title}</h2><span class="cash">${tl(s.money)}</span><button class="ico" data-act="x" aria-label="Kapat">${IC.x}</button>`;
    $('#sub').innerHTML = sub; body.innerHTML = h; body.scrollTop = top ? 0 : y; const ch = $('#sub .chips'); if (ch) { ch.scrollLeft = cx; if (top) { const o = ch.querySelector('.on'); if (o) ch.scrollLeft = o.offsetLeft - ch.clientWidth / 2 + o.offsetWidth / 2; } }
    this.v.focus(foc); this.v.hidePc = this.tab === 'pc' ? s.pcs[this.sel] : null; const wide = innerWidth >= 900; this.v.rig.tOff = foc && !wide ? $('#sheet').offsetHeight / 2 - 20 : 0;
  }
  statText(k, t, i) { const w = t.watt ? `, ${t.watt} W` : ''; if (k === 'cpu' || k === 'gpu') return `Güç ${Math.round(t.stat * 100)}${w}`; if (k === 'monitor') return `${D.MONITOR_HZ[i]} Hz, konfor %${Math.round(t.stat * 100)}`; if (k === 'ram') return `${t.stat} GB`; return ({ disk: 'Hız', cooler: 'Soğutma' }[k] || 'Konfor') + ` %${Math.round(t.stat * 100)}`; }
  priceHint() { const f = this.g.fairPrice, p = this.g.s.price, r = p / f; return `Bu dükkânın piyasası ${tl(f)}. ` + (r > 1.35 ? 'Çok pahalı, müşteri kaçar.' : r > 1.1 ? 'Biraz pahalı, puanlar düşer.' : r < .75 ? 'Çok ucuz, para kaybediyorsun.' : 'Müşteriler bu fiyatı makul buluyor.'); }

  // ---------- pencereler ----------
  modal(h) { this.close(); $('#modal').innerHTML = `<div class="box">${h}</div>`; $('#modal').hidden = false; $('#modal').scrollTop = 0; }
  intro(first) {
    const t = k => `<img src="${this.v.thumb(k)}" alt="">`;
    this.modal(first ? `<header><h1>İnternet Kafe</h1><p>İki hurda bilgisayar, bir semaver, bir de sen.</p></header><main><ul><li>${t('person:player')}<span>Yürümek için parmağını sürükle ya da gideceğin yere dokun.</span></li><li>${t('decor:cop')}<span>Kire, müşteriye, siparişe dokun, kendisi gidip halleder.</span></li><li>${t('gpu:3')}<span>Bilgisayara dokun, parçalarını yükselt.</span></li></ul><label>Kafenin adı<input type="text" id="nm" maxlength="26" value="${esc(this.g.s.name)}"></label><button class="btn big" data-act="start">Dükkânı aç</button></main>`
      : `<header><h1>${esc(this.g.s.name)}</h1><p>Gün ${this.g.s.day}, ${tl(this.g.s.money)}</p></header><main><button class="btn big" data-act="resume">Devam et</button></main>`);
  }
  summary(d) {
    const lines = Object.entries(d.items).filter(([k, v]) => v && !['yatırım', 'dekor'].includes(k)).sort((a, b) => b[1] - a[1]), inv = (d.items['yatırım'] || 0) + (d.items['dekor'] || 0);
    this.modal(`<header><h1>Gün ${d.day} bitti</h1><p>${d.served} müşteri oturdu${d.lost ? `, ${d.lost} kişi geri döndü` : ''}. ${d.ratings.length ? `Ortalama ${d.avg.toFixed(1).replace('.', ',')} yıldız.` : ''}</p></header><main>${d.bail ? '<div class="note bad">Kasa eksiye düştü. Esnaf borcu kapattı ama ünün zedelendi.</div>' : ''}<div>${lines.map(([k, v]) => `<div class="kv"><span>${k[0].toLocaleUpperCase('tr') + k.slice(1)}</span><b class="${v < 0 ? 'neg' : 'pos'}">${v < 0 ? '−' : '+'}${tl(Math.abs(v))}</b></div>`).join('')}<div class="kv sum"><span>Günün kazancı</span><b class="${d.net < 0 ? 'neg' : 'pos'}">${d.net < 0 ? '−' : ''}${tl(Math.abs(d.net))}</b></div>${inv ? `<p style="margin:0;color:var(--mut);font-size:14px">Ayrıca ${tl(-inv)} yatırım yaptın.</p>` : ''}</div>${d.lost > d.served * .4 && this.g.freeSlots().length ? '<div class="note">Çok kişi yer bulamadı. Yeni bilgisayar iyi olur.</div>' : this.g.cleanliness < 60 ? `<div class="note">Temizlik %${this.g.cleanliness}. Sabah önce yerleri topla.</div>` : ''}<button class="btn big" data-act="next">Yeni gün</button></main>`);
  }
  menu() { const s = this.g.s.set, r = (k, n) => `<button class="sw ${s[k] ? 'on' : ''}" data-act="set:${k}">${n}<i></i></button>`; this.arm = null; this.modal(`<header><h1>Ayarlar</h1></header><main><div>${r('sound', 'Ses efektleri')}${r('music', 'Müzik')}${r('shadows', 'Gölgeler')}</div><p style="margin:0;color:var(--mut);font-size:14px">Oyun kendini bu cihaza kaydeder. Başka telefona taşımak için kayıt kodunu kullan.</p><textarea id="code" rows="2" placeholder="Kayıt kodunu buraya yapıştır" aria-label="Kayıt kodu"></textarea><div class="two"><button class="btn sec" data-act="copy">Kodu kopyala</button><button class="btn sec" data-act="paste">Kodu yükle</button></div><button class="btn sec" data-act="reset">Baştan başla</button><button class="btn big" data-act="closem">Oyuna dön</button></main>`); }
  toast(t, c = '') { const e = document.createElement('div'); e.className = c; e.textContent = t; const w = $('#toasts'); w.append(e); while (w.children.length > 3) w.firstChild.remove(); setTimeout(() => e.remove(), 3200); }
  banner(t, x) { const b = $('#banner'); b.innerHTML = `<b>${t}</b>${x}`; b.hidden = false; clearTimeout(this.bt); if (!['elektrik', 'internet'].includes(this.g.eventActive)) this.bt = setTimeout(() => { b.hidden = true; }, 5500); }
  float(at, text, cls = '') { if (!at || document.hidden) return; const p = this.v.project(at.x, 1.9, at.z); if (!p.ok || p.x < -40 || p.x > this.v.w + 40 || $('#fx').children.length > 24) return; const e = document.createElement('div'); e.className = 'fl ' + cls; e.innerHTML = text; e.style.left = p.x - 24 + 'px'; e.style.top = p.y + 'px'; $('#fx').append(e); setTimeout(() => e.remove(), 1200); }

  // ---------- HUD ----------
  set(id, v, f) { if (this.last[id] === v) return; this.last[id] = v; f(v); }
  hud() {
    const g = this.g, s = g.s; this.set('m', tl(s.money), v => { const e = $('#money'); e.textContent = v; e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); });
    const hh = Math.min(24, s.hour); this.set('h', `${String(Math.floor(hh) % 24).padStart(2, '0')}:${String(Math.floor(hh % 1 * 6) * 10).padStart(2, '0')}`, v => { $('#hour').textContent = v; $('#dayp').style.width = Math.min(100, (s.hour - D.OPEN_HOUR) / (D.CLOSE_HOUR - D.OPEN_HOUR) * 100) + '%'; });
    this.set('d', `Gün ${s.day}`, v => { $('#day').textContent = v; }); this.set('l', s.level, v => { $('#lvl b').textContent = 'Sv ' + v; }); this.set('x', Math.round(s.xp / D.LEVEL_XP(s.level) * 50) * 2, v => { $('#lvl u').style.width = v + '%'; });
    this.set('r', s.rep.toFixed(1).replace('.', ','), v => { $('#rep').innerHTML = IC.star + v; }); this.set('c', g.cleanliness, v => { const e = $('#cln'); e.innerHTML = IC.broom + '%' + v; e.style.color = v < 50 ? '#ff8a78' : v < 75 ? '#ffd76a' : '#fff'; });
    this.set('sp', s.set.speed, v => { $('#speed').textContent = v + 'x'; });
    const q = g.quest; this.set('q', q ? `${s.quest}|${q.have}|${q.done}` : '-', () => { const e = $('#quest'); e.hidden = !q; if (!q) return; e.classList.toggle('done', q.done); e.innerHTML = q.done ? `<em>${tl(q.reward)}</em>Ödülü al: ${q.text}` : `<em>${String(q.have).replace('.', ',')} / ${q.n}</em>${q.text}`; });
    this.set('nd', [Object.keys(D.STAFF).some(k => !s.staff[k] && D.STAFF[k].lvl <= s.level && D.STAFF[k].hire <= s.money), g.freeSlots().length && D.pcCost(s.pcs.length) <= s.money, Object.entries(D.FOOD).some(([k, f]) => s.equip.includes(f.equip) && !(s.stock[k] > 0))].join(), v => { const [e, p, m] = v.split(','); for (const b of $('#nav').children) b.classList.toggle('dot', { ekip: e === 'true', pc: p === 'true', mutfak: m === 'true' }[b.dataset.tab] || false); });
  }

  // Dünyadaki balonlar ve ilerleme halkaları
  world() {
    const g = this.g, seen = new Set(), hide = this.paused; const put = (id, cls, html, x, y, z, cmd, bar) => {
      seen.add(id); let e = this.bub.get(id); const key = cls + html;
      if (!e) { e = document.createElement('button'); e.addEventListener('click', ev => { ev.stopPropagation(); e.cmd?.(); }); $('#bub').append(e); this.bub.set(id, e); }
      if (e.key !== key) { e.key = key; e.className = 'bb ' + cls; e.innerHTML = html + (bar != null ? '<u><s></s></u>' : ''); } e.cmd = cmd; if (bar != null) { const w = Math.round(bar * 20) * 5; if (e.w !== w) { e.w = w; const b = e.querySelector('s'); if (b) b.style.width = w + '%'; } }
      const p = this.v.project(x, y, z); e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; e.style.display = p.ok && !hide ? '' : 'none';
    };
    const go = (t, o) => { if (g.command(t, o)) sfx('tap'); }, img = k => `<img src="${this.v.thumb(k)}" alt="">`, qd = (t, o) => g.taken(t, o) ? ' q' : '';
    const f = g.front(); if (f) { const can = !!g.canServe(); put('front', (can ? 'yel' : '') + qd('serve', null), can ? IC.hand : `<b>${g.customers.filter(c => c.state === 'queue').length}</b>`, f.x, 1.75, f.z, () => can ? go('serve', null) : this.toast('Boş masa yok, biri kalkana kadar bekleyecek'), f.patience); }
    for (const c of g.customers) { if (c.order) put('o' + c.id, (g.s.stock[c.order] > 0 ? '' : 'red') + qd('deliver', c), img('food:' + c.order), c.x, 1.5, c.z, () => g.s.stock[c.order] > 0 ? go('deliver', c) : (this.open('mutfak')), 1 - c.orderWait / 26); if (c.state === 'dash' || c.special === 'hirsiz') put('k' + c.id, 'red', IC.hand, c.x, 1.8, c.z, () => go('catch', c)); }
    for (const p of g.s.pcs) if (p.fault) { const d = D.DESKS[p.slot]; put('f' + p.slot, 'red' + qd('repair', p), IC.wrench, d.x, 1.35, d.z - .1, () => go('repair', p)); }
    if (g.eventActive === 'elektrik') put('ev', 'red' + qd('fuse', null), IC.bolt, FUSE.x + .4, 1.8, FUSE.z - .2, () => go('fuse', null)); if (g.eventActive === 'internet') put('ev', 'red' + qd('modem', null), IC.wifi, MODEM.x + .4, 1.8, MODEM.z - .3, () => go('modem', null));
    for (const [id, e] of this.bub) if (!seen.has(id)) { e.remove(); this.bub.delete(id); }
    const ws = new Set(); for (const w of [g.player, ...g.staff]) if (w.workMax && w.workMax > .3 && !hide) { ws.add(w.id); let e = this.prs.get(w.id); if (!e) { e = document.createElement('div'); e.className = 'pr'; $('#fx').append(e); this.prs.set(w.id, e); } const p = this.v.project(w.x, 1.95, w.z), k = Math.min(1, w.workT / w.workMax) * 360; e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; e.style.background = `conic-gradient(#ffc61a ${k}deg,#1d1f24 ${k}deg)`; }
    for (const [id, e] of this.prs) if (!ws.has(id)) { e.remove(); this.prs.delete(id); }
    // öğretici ok
    const q = g.quest; let h = null; if (q && !q.done && !hide) { const d0 = q.hint === 'dirt' && g.dirt[0]; if (q.hint === 'counter') h = { x: SERVE.x, y: 1.7, z: SERVE.z }; if (d0) h = { x: d0.x, y: .5, z: d0.z }; if (q.hint === 'pc') { const d = D.DESKS[g.s.pcs[0].slot]; h = { x: d.x, y: 1.4, z: d.z }; } if (q.hint === 'slot') { const d = g.freeSlots()[0]; if (d) h = { x: d.x, y: .6, z: d.z + .3 }; } } this.v.hint = h;
  }
}
