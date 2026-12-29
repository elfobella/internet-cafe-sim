// Arayüzdeki simgelerin tam listesi. Görselleri `npm run icons` oyunun kendi 3B modellerinden üretip src/icons altına yazar.
// Listede olmayan bir simge istenirse oyun onu o anda çizer: çalışır ama telefonda takılır. Bu yüzden yeni simge buraya eklenir.
import * as D from './data.js';
import { FRIENDS } from './story.js';

const P = (o, kind) => Object.keys(o).map(id => `${kind}:${id}`);
export const ICON_IDS = ['coin', 'yildiz', 'telefon', 'radyo', 'palet', 'davul', 'fare', 'sigorta', 'ufo', 'simsek', 'disko', 'para', 'kutu', 'ay', 'kasa', 'dukkan', 'kupa', 'hedef', 'market', 'gardirop', 'takvim'];
export const iconKeys = () => [...new Set([
  'cat', ...ICON_IDS.map(id => 'icon:' + id), ...D.PART_KEYS.flatMap(k => [0, 1, 2, 3, 4].map(i => `${k}:${i}`)), ...[0, 1, 2, 3, 4].map(i => 'pc:' + i),
  ...['person:player', 'person:murat', 'person:gizli'], ...P(D.CUSTOMERS, 'person'), ...P(D.GUESTS, 'person'), ...P(D.STAFF, 'person'), ...P(FRIENDS, 'person'), ...P(FRIENDS, 'gift'),
  ...P(D.FOOD, 'food'), ...P(D.EQUIP, 'equip'), ...P(D.DECOR, 'decor'), ...P(D.INFRA, 'infra'), ...P(D.SKILLS, 'skill'), ...P(D.HATS, 'hat'), ...P(D.RIDES, 'ride'),
  ...['floor', 'wall', 'desk', 'light', 'place'].flatMap(k => P(D.LOOKS[k].items, k)),
])];
export const iconFile = key => key.replace(/:/g, '-') + '.webp';
