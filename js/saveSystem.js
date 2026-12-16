const KEY = 'za_save_v1';
const DEF = { kills: 0, coins: 0, exp: 0, level: 1, best: 0, owned: ['pistol'], eq: 'pistol', q: 'low', vol: .5 };

export function load() {
  try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return { ...DEF }; }
}

export function save(S) {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}
