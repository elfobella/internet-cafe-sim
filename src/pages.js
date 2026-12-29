// Mağaza sayfaları: her sekme { title, sub, html, foc } döndürür. foc: kameranın bakacağı yer.
import * as D from './data.js';
import { FRIENDS } from './story.js';
import { bond, perk, fill } from './social.js';

export const TABS = [['pc', 'Bilgisayar', 'pc:2'], ['kafe', 'Dükkân', 'icon:dukkan'], ['mutfak', 'Mutfak', 'food:burger'], ['ekip', 'Ekip', 'person:garson'], ['isletme', 'İşletme', 'icon:kupa']];
export const tl = n => '₺' + Math.round(n).toLocaleString('tr-TR');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const cap = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
const num = (n, d = 1) => n.toFixed(d).replace('.', ',');
export const FAULT = { virus: 'Virüs bulaşmış', isi: 'Aşırı ısınmış', keyboard: 'Klavyesi bozuk', mouse: 'Mouse’u bozuk', headset: 'Kulaklığı bozuk' };
const NECK = { gpu: 'Ekran kartı işlemciye yetişemiyor.', cpu: 'İşlemci ekran kartını yavaşlatıyor.', ram: 'RAM az, oyunlar takılıyor.' };

const chips = (list, on, act) => `<div class="chips">${list.map(([k, n, c = '']) => `<button class="chip ${on === k ? 'on' : ''} ${c}" data-act="${act}:${k}">${n}</button>`).join('')}</div>`;
const pips = (n, max = 4) => `<span class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('')}</span>`;
export const statText = (k, t, i) => {
  const w = t.watt ? `, ${t.watt} W` : ''; if (k === 'cpu' || k === 'gpu') return `Güç ${Math.round(t.stat * 100)}${w}`;
  if (k === 'monitor') return `${D.MONITOR_HZ[i]} Hz, konfor %${Math.round(t.stat * 100)}`; if (k === 'ram') return `${t.stat} GB`;
  return ({ disk: 'Hız', cooler: 'Soğutma' }[k] || 'Konfor') + ` %${Math.round(t.stat * 100)}`;
};
// Ortalama FPS: o seviyede gelen müşterilerin oynadığı oyunlara göre
const avgFps = (g, pc) => { const l = Object.values(D.CUSTOMERS).filter(c => c.lvl <= g.s.level).flatMap(c => c.games); return Math.round(l.reduce((a, k) => a + Math.min(g.fps(pc, k), 400), 0) / l.length); };

export const PAGES = {
  pc(ui) {
    const g = ui.g, s = g.s; ui.sel = Math.min(ui.sel, s.pcs.length - 1); const pc = s.pcs[ui.sel], dk = D.DESKS[pc.slot], close = ui.part && ui.part !== 'chair';
    const foc = { x: dk.x + (close ? .05 : 0), z: dk.z + .15, y: .85, dist: close ? 3.1 : 4.3, yaw: ui.part === 'chair' ? .95 : -.3, pitch: close ? .72 : .62 };
    const free = g.freeSlots().length, sub = `<div class="chips">${free ? `<button class="chip add" data-act="buypc">Yeni ${tl(D.pcCost(s.pcs.length))}</button>` : ''}${s.pcs.map((p, i) => `<button class="chip ${i === ui.sel ? 'on' : ''} ${p.fault ? 'bad' : ''}" data-act="sel:${i}">No ${i + 1}</button>`).join('')}</div>`;
    if (ui.part) {
      const k = ui.part, P = D.PARTS[k], cur = pc.parts[k];
      const rows = P.tiers.map((t, i) => {
        const bulk = s.pcs.filter(p => p.parts[k] < i).length, open = D.TIER_LEVEL[i] <= s.level; let act = i === cur ? '<span class="tag">Takılı</span>' : i < cur ? '' : ui.btn(`up:${k}:${i}`, g.upgradeCost(pc, k, i), D.TIER_LEVEL[i]);
        if (i && bulk > 1 && open) act += `<button class="btn sec" data-act="all:${k}:${i}">${ui.arm === `all:${k}:${i}` ? 'Onayla ' + tl(g.bulkCost(k, i)) : bulk + ' masaya'}</button>`;
        return ui.item(`${k}:${i}`, t.name, statText(k, t, i), act, i === cur ? 'own' : i < cur ? 'past' : '');
      }).join('');
      return { title: P.label, back: 1, sub, foc, html: `<p>${P.desc} Eski parçanın değerinin %35’i fiyattan düşülür.</p><div class="list">${rows}</div>` };
    }
    const u = g.userOf(pc), bn = g.bottleneck(pc), best = g.bestUpgrade(pc), plan = g.setPlan(pc), tier = g.setTier(pc), avg = avgFps(g, pc); let h = '';
    if (pc.fault) h += `<div class="note bad row"><span>${FAULT[pc.fault]}</span><button class="btn red" data-act="fix">Onar</button></div>`;
    if (best) {
      const t = D.PARTS[best.key].tiers[best.tier], next = { ...pc, parts: { ...pc.parts, [best.key]: best.tier } }, f2 = avgFps(g, next);
      h += `<div class="rec"><img src="${ui.src(`${best.key}:${best.tier}`)}" alt=""><div><small>Bu masa için en iyisi</small><b>${t.name}</b><span>${f2 > avg ? `Ortalama ${avg} → ${f2} FPS` : statText(best.key, t, best.tier)}</span></div>${ui.btn(`up:${best.key}:${best.tier}`, best.cost, 1, '', 'big2')}</div>`;
    }
    if (plan && !plan.locked) h += `<div class="setb"><div><b>${D.TIER_NAMES[plan.tier]} setini tamamla</b><span>${plan.keys.length} parça eksik. Masa ücreti %${Math.round(D.SET_BONUS[plan.tier] * 100)} artar.</span></div>${ui.btn('setup', plan.cost, 1, '', 'blue')}</div>`;
    else if (!plan) h += '<div class="setb full"><div><b>Efsane masa</b><span>Bütün parçalar en üst kademede.</span></div></div>';
    if (bn) h += `<div class="note">${NECK[bn]}</div>`;
    h += '<div class="grid">' + D.PART_KEYS.map(k => { const t = pc.parts[k]; return `<button class="part ${bn === k || pc.fault === k ? 'warn' : ''}" data-act="part:${k}"><img src="${ui.src(k + ':' + t)}" alt="">${D.PARTS[k].label}<small>${D.PARTS[k].tiers[t].name}</small>${pips(t)}</button>`; }).join('') + '</div>';
    h += `<h3>Oyunlarda kaç FPS veriyor?</h3><div class="fps">${Object.keys(D.GAMES).map(k => { const f = g.fps(pc, k), c = f < 40 ? '#ff7a66' : f < 75 ? '#ffc61a' : '#6fe08a'; return `<div>${D.GAMES[k].name}<i><u style="width:${Math.min(100, f / 2.4)}%;background:${c}"></u></i><b style="color:${c}">${f}</b></div>`; }).join('')}</div>`;
    h += `<p>Bu monitör en çok ${D.MONITOR_HZ[pc.parts.monitor]} FPS gösterir. ${u?.state === 'play' ? `Şu an ${D.who(u.type).name.toLocaleLowerCase('tr')} ${D.GAMES[u.game].name} oynuyor.` : 'Masa boş.'}</p>`;
    return { title: `Masa No ${ui.sel + 1}`, badge: tier ? `Set: ${D.TIER_NAMES[tier]}` : `Puan ${g.pcScore(pc)}`, sub, foc, html: h };
  },

  kafe(ui) {
    const g = ui.g, s = g.s, st = D.STAGES[s.stage], T = [['floor', 'Zemin'], ['wall', 'Duvar'], ['desk', 'Masa'], ['light', 'Işık'], ['decor', 'Süs'], ['infra', 'Altyapı'], ['place', 'Semt'], ['stage', 'Genişlet']], k = ui.sub; let h = '';
    const out = k === 'place' || k === 'stage', foc = { x: out ? -1.5 : (D.X_MAX + st.xMin) / 2, z: k === 'place' ? .4 : st.zMin / 2, y: .5, dist: 15 + -st.zMin * .55 + (k === 'stage' ? 5 : 0), yaw: .25, pitch: k === 'place' ? .62 : .85 };
    if (D.LOOKS[k]) {
      h = `<p>${k === 'place' ? 'Dükkânı bütün eşyasıyla başka bir yere taşı. Sokak, hava ve müzik değişir.' : `Görünüm puanın <b>${g.ambience}</b>. Yükseldikçe müşteri memnun olur, saat ücreti artar.`}</p><div class="cards2">` + Object.entries(D.LOOKS[k].items).map(([id, it]) => {
        const own = s.owned[k].includes(id), cur = s.looks[k] === id;
        return ui.card(`${k}:${id}`, it.name, `Görünüm +${it.amb}`, cur ? '<span class="tag">Kullanılıyor</span>' : own ? `<button class="btn sec" data-act="look:${k}:${id}">Kullan</button>` : ui.btn(`look:${k}:${id}`, it.price, it.lvl), cur, ['floor', 'wall', 'place'].includes(k));
      }).join('') + '</div>';
    }
    if (k === 'decor') h = `<div class="list"><div class="it art"><img src="${s.art ? ui.v.extras.artT.image.toDataURL() : ui.src('icon:palet')}" alt="" class="${s.art ? 'my' : ''}"><div><b>Kendi posterin</b><span>Parmağınla çiz. Duvara, kapı önüne ve boş ekranlara asılır.</span></div><div class="act"><button class="btn" data-act="art">${s.art ? 'Değiştir' : 'Çiz'}</button></div></div>` + Object.entries(D.DECOR).map(([id, it]) => { const own = s.decor.includes(id); return ui.item(`decor:${id}`, it.name, `${it.desc} Görünüm +${it.amb}`, own ? '<span class="tag">Alındı</span>' : ui.btn(`decor:${id}`, it.price, it.lvl), own ? 'own' : ''); }).join('') + '</div>';
    if (k === 'infra') h = '<div class="list">' + Object.entries(D.INFRA).map(([id, it]) => { const l = s.infra[id], n = it.tiers[l + 1]; return ui.item(`infra:${id}`, it.name, `${n ? `<em>${n.name}</em>${n.desc}` : `<em>${it.tiers[l].name}</em>${it.tiers[l].desc}`}${pips(l, it.tiers.length - 1)}`, n ? ui.btn(`infra:${id}`, n.price, n.lvl) : '<span class="tag">En üst</span>'); }).join('') + '</div>';
    if (k === 'stage') {
      const n = D.STAGES[s.stage + 1], room = i => D.DESKS.filter(d => d.stage <= i).length;
      h = `<h3>${st.name}</h3><p>${room(s.stage)} masalık yer var, ${s.pcs.length} masa dolu.</p>` + (n ? `<div class="setb"><div><b>${n.name}</b><span>${room(s.stage + 1)} masaya çıkar. Günlük kira ${tl([120, 260, 520][s.stage + 1])} olur.</span></div>${ui.btn('stage', n.price, n.lvl, '', 'blue')}</div>` : '<div class="setb full"><div><b>En büyük hâli</b><span>Artık genişleyecek duvar kalmadı.</span></div></div>');
    }
    return { title: 'Dükkân', sub: chips(T, k, 'sub'), foc, html: h };
  },

  mutfak(ui) {
    const s = ui.g.s;
    return {
      title: 'Mutfak', sub: '', foc: { x: 2.6, z: -1.9, y: .9, dist: 6.6, yaw: -.55, pitch: .6 },
      html: `<button class="sw ${s.autoStock ? 'on' : ''}" data-act="auto">Her sabah stoğu tamamla<i></i></button><h3>Stok</h3><div class="list">` + Object.entries(D.FOOD).filter(([, f]) => s.equip.includes(f.equip)).map(([k, f]) => { const n = s.stock[k] || 0; return ui.item(`food:${k}`, f.name, `<em>${n ? n + ' adet var' : 'Bitti'}</em>Alış ${tl(f.cost)}, satış ${tl(f.sell)}`, ui.btn(`stock:${k}:10`, f.cost * 10, 1, '10 adet'), n ? '' : 'out'); }).join('')
        + '</div><h3>Ekipman</h3><div class="list">' + Object.entries(D.EQUIP).map(([k, e]) => { const own = s.equip.includes(k); return ui.item(`equip:${k}`, e.name, e.desc, own ? '<span class="tag">Var</span>' : ui.btn(`equip:${k}`, e.price, e.lvl), own ? 'own' : ''); }).join('') + '</div>',
    };
  },

  ekip(ui) {
    const g = ui.g, s = g.s, p = g.player, T = [['is', 'Çalışanlar'], ['ben', 'Yeteneklerim'], ['sapka', 'Şapkalar'], ['arac', 'Araçlar']], k = ui.sub2; let h = '', foc = { x: -.2, z: -2.6, y: .6, dist: 11, yaw: .24, pitch: .9 };
    if (k === 'is') h = '<div class="list">' + Object.entries(D.STAFF).map(([k, e]) => { const lv = s.staff[k], wage = lv ? Math.round(e.wage * (1 + (lv - 1) * .35)) : e.wage; return ui.item(`person:${k}`, e.name, `${e.desc} Günlük ${tl(wage)}.${lv ? pips(lv, D.STAFF_MAX) : ''}`, lv ? (lv < D.STAFF_MAX ? ui.btn(`train:${k}`, D.staffUpCost(k, lv), 1, 'Eğit') : '<span class="tag">Usta</span>') + `<button class="btn sec" data-act="fire:${k}">${ui.arm === 'fire:' + k ? 'Onayla' : 'Çıkar'}</button>` : ui.btn(`hire:${k}`, e.hire, e.lvl), lv ? 'own' : ''); }).join('') + '</div>';
    if (k === 'ben') h = '<div class="list">' + Object.entries(D.SKILLS).map(([k, e]) => { const lv = s.skills[k]; return ui.item(`skill:${k}`, e.name, e.desc + pips(lv, D.SKILL_MAX), lv < D.SKILL_MAX ? ui.btn(`learn:${k}`, D.skillCost(k, lv)) : '<span class="tag">Tamam</span>'); }).join('') + '</div>';
    if (k === 'sapka' || k === 'arac') {
      p.ry = .3; foc = { x: p.x, z: p.z, y: .82, dist: 4.4, yaw: .3, pitch: .28 }; const hat = k === 'sapka', set = hat ? D.HATS : D.RIDES, own = hat ? s.hats : s.rides, cur = hat ? s.hat : s.ride, act = hat ? 'hat' : 'ride';
      h = '<div class="cards2 c3">' + Object.entries(set).map(([id, it]) => { const has = own.includes(id); return ui.card(`${act}:${id}`, it.name, hat ? (it.how && !has ? it.how : '') : id === 'yok' ? 'Normal hız' : `Hız +%${Math.round((it.speed - 1) * 100)}`, cur === id ? '<span class="tag">Üstünde</span>' : has ? `<button class="btn sec" data-act="${act}:${id}">${hat ? 'Tak' : 'Bin'}</button>` : it.how ? '<span class="tag lock">Kilitli</span>' : ui.btn(`${act}:${id}`, it.price, it.lvl || 1), cur === id); }).join('') + '</div>';
    }
    return { title: 'Ekip', sub: chips(T, k, 'sub2'), foc, html: h };
  },

  isletme(ui) {
    const g = ui.g, s = g.s, T = [['durum', 'Durum'], ['dost', 'Müdavimler'], ['sira', 'Sıralama'], ['album', 'Albüm'], ['yorum', 'Yorumlar']], k = ui.sub3; let h = '';
    if (k === 'durum') {
      const b = g.bills(), tot = Object.values(b).reduce((a, x) => a + x, 0), mx = Math.max(1, ...s.history.map(x => Math.abs(x.net)));
      h = `<h3>Saat ücreti: <span id="pv">${tl(s.price)}</span></h3><button class="sw ${s.autoPrice ? 'on' : ''}" data-act="autoprice">Piyasaya göre kendisi ayarlasın<i></i></button>${s.autoPrice ? '' : `<input type="range" id="price" min="15" max="220" step="1" value="${s.price}" aria-label="Saat ücreti">`}<p id="ph">${ui.priceHint()}</p>
      <h3>Turnuva</h3>${s.tournament ? '<div class="note">Turnuva sürüyor. Finalde sen oynayacaksın.</div>' : s.tourCool ? `<div class="note">Yeni turnuva için ${s.tourCool} gün bekle.</div>` : `<div class="setb"><img src="${ui.src('decor:kupa')}" alt=""><div><b>Boya savaşı turnuvası</b><span>İki gün kapıya oyuncu yığılır, finalde 1’e 1 oynarsın.</span></div>${ui.btn('tour', g.tournamentCost(), 4, '', 'blue')}</div>`}
      <h3>Günlük giderler: ${tl(tot)}</h3>${Object.entries(b).filter(([, v]) => v).map(([k, v]) => `<div class="kv"><span>${cap(k)}</span><b>${tl(v)}</b></div>`).join('')}
      ${s.history.length ? `<h3>Son günlerin kazancı</h3><div class="bars">${s.history.map(x => `<i class="${x.net < 0 ? 'n' : ''}" style="height:${Math.abs(x.net) / mx * 100}%" title="Gün ${x.day}: ${tl(x.net)}"></i>`).join('')}</div><p>Dün ${tl(s.history.at(-1).net)}</p>` : ''}
      <h3>Tabelada yazan</h3><input type="text" id="cname" maxlength="26" value="${esc(s.name)}" aria-label="Kafenin adı">`;
    }
    if (k === 'dost') {
      const n = Object.keys(FRIENDS).filter(id => perk(s, id)).length;
      h = `<p>Anlatacağı olan müdavim masasından el sallar. Dört bölümlük hikâyesi bitince rafa bir hatıra bırakır. Rafta <b>${n} / 6</b> hatıra var.</p><div class="list">` + Object.entries(FRIENDS).map(([id, F]) => { const b = bond(s, id), done = perk(s, id); return ui.item(done ? 'gift:' + id : 'person:' + id, b ? F.name : 'Henüz tanışmadın', done ? `<em>${fill(s, F.gift.name)}</em>${F.gift.text}` : b ? F.about + pips(b, F.ch.length) : s.day < F.from ? `${F.from}. günden sonra uğrar.` : 'Bugünlerde uğrayabilir.', done ? '<span class="tag">Rafta</span>' : '', done ? 'own' : b ? '' : 'sil'); }).join('') + '</div>';
    }
    if (k === 'sira') {
      const r = g.ranking(), i = r.findIndex(x => x.me), up = r[i - 1];
      h = `<p>${up ? `Üstündeki ${up.name} ile aranda <b>${up.pts - r[i].pts + 1} puan</b> var.` : 'Mahallenin bir numarası sensin!'} Yıldız, seviye, masa sayısı, görünüm ve kupalar puan getirir.</p><ol class="rank">${r.map((x, j) => `<li class="${x.me ? 'me' : ''}"><i>${j + 1}</i><span>${esc(x.name)}</span><b>${x.pts}</b></li>`).join('')}</ol>`;
    }
    if (k === 'album') {
      const all = [...Object.keys(D.CUSTOMERS), 'anne', 'dayi', 'memur', 'hirsiz', 'hacker', 'rakip', 'unlu', 'uzayli'], ev = { anne: 'anne', dayi: 'dayi', memur: 'denetim', hirsiz: 'hirsiz', hacker: 'hacker', rakip: 'duello', unlu: 'unlu', uzayli: 'ufo' }, n = k => s.met[k] || s.seen?.[ev[k]] || 0, met = all.filter(k => n(k)).length;
      h = `<p>${all.length} kişiden <b>${met}</b> tanesiyle tanıştın.</p><div class="album">${all.map(k => n(k) ? `<div><img src="${ui.src('person:' + k)}" alt="">${D.who(k).name}<small>${n(k)} kez</small></div>` : `<div class="no"><img src="${ui.src('person:' + k)}" alt="">?<small>${D.CUSTOMERS[k] ? 'Seviye ' + D.CUSTOMERS[k].lvl : 'Bir gün gelir'}</small></div>`).join('')}</div>`;
    }
    if (k === 'yorum') h = `<div class="list">${s.reviews.length ? s.reviews.map(r => `<div class="rev">${ui.stars(r.stars)} <b>${r.who}, gün ${r.day}</b><br>${r.text}</div>`).join('') : '<p>Henüz yorum yok.</p>'}</div>`;
    return { title: 'İşletme', badge: `${g.rank}. sıra`, sub: chips(T, k, 'sub3'), foc: k === 'dost' && Object.keys(FRIENDS).some(id => perk(s, id)) ? { x: 3.5, z: -4.5, y: 1.42, dist: 4.6, yaw: -.95, pitch: .3 } : null, html: h };
  },
};
export { num };
