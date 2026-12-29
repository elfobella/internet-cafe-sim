// Çift yuvalı kayıt: ana kayıt bozulursa yedekten döner.
const K = 'ikafe.save', B = 'ikafe.save.bak'; let mem = null;
const get = k => { try { return localStorage.getItem(k); } catch { return k === K ? mem : null; } };
const parse = t => { try { const o = JSON.parse(t); return o && Array.isArray(o.pcs) ? o : null; } catch { return null; } };
export function read() { return parse(get(K)) || parse(get(B)); }
export function write(game) { const t = JSON.stringify(game); mem = t; try { const old = localStorage.getItem(K); if (parse(old)) localStorage.setItem(B, old); localStorage.setItem(K, t); return true; } catch { return false; } }
export function wipe() { mem = null; try { localStorage.removeItem(K); localStorage.removeItem(B); } catch { /* depolama kapalı */ } }
export const encode = g => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(g))));
export function decode(c) { try { return parse(new TextDecoder().decode(Uint8Array.from(atob(c.trim()), x => x.charCodeAt(0)))); } catch { return null; } }
