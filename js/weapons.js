import * as THREE from 'three';

export const RC = {
  COMMON: '#9aa4b2',
  UNCOMMON: '#4ade80',
  RARE: '#3b82f6',
  EPIC: '#a855f7',
  LEGENDARY: '#f59e0b'
};

export const WEAPONS = [
  { id: 'pistol',  name: 'PISTOL MK1',    rar: 'COMMON',    price: 0,    mag: 12,  rl: 1.1, dmg: 25,  rate: 4,  spread: .004, auto: false, a: 0xffe080, len: .38 },
  { id: 'smg',     name: 'MP-9 SMG',      rar: 'UNCOMMON',  price: 400,  mag: 30,  rl: 1.6, dmg: 15,  rate: 11, spread: .01,  auto: true,  a: 0xffe080, len: .55 },
  { id: 'shotgun', name: 'PUMP SHOTGUN',  rar: 'UNCOMMON',  price: 700,  mag: 6,   rl: 2.2, dmg: 14,  rate: 1.2, spread: .05, auto: false, pel: 8, a: 0xffc060, len: .65 },
  { id: 'rifle',   name: 'AR-15 RIFLE',   rar: 'RARE',      price: 900,  mag: 25,  rl: 1.8, dmg: 34,  rate: 6,  spread: .006, auto: true,  a: 0xffe080, len: .7 },
  { id: 'sniper',  name: 'AWM SNIPER',    rar: 'EPIC',      price: 1500, mag: 5,   rl: 2.5, dmg: 140, rate: .9, spread: .001, auto: false, a: 0x80e0ff, len: .95 },
  { id: 'laser',   name: 'PLASMA LASER',  rar: 'EPIC',      price: 2200, mag: 40,  rl: 2,   dmg: 30,  rate: 8,  spread: .002, auto: true,  a: 0x00ffff, len: .75 },
  { id: 'minigun', name: 'MINIGUN',       rar: 'EPIC',      price: 2800, mag: 120, rl: 4,   dmg: 18,  rate: 15, spread: .03,  auto: true,  a: 0xffe080, len: .85 },
  { id: 'rocket',  name: 'RPG-7',         rar: 'LEGENDARY', price: 3500, mag: 4,   rl: 3,   dmg: 180, rate: .7, spread: .01,  auto: false, a: 0xff8040, len: .8 },
  { id: 'plasma',  name: 'PLASMA RIFLE',  rar: 'LEGENDARY', price: 4200, mag: 50,  rl: 2.4, dmg: 45,  rate: 9,  spread: .004, auto: true,  a: 0xff00ff, len: .78 },
  { id: 'golden',  name: 'GOLDEN DEAGLE', rar: 'LEGENDARY', price: 6000, mag: 7,   rl: 1.5, dmg: 120, rate: 2.5, spread: .002, auto: false, a: 0xffd700, len: .42 }
];

const mat = c => new THREE.MeshLambertMaterial({ color: c });

export function buildGun(w) {
  const g = new THREE.Group();
  const L = w.len;
  const acc = new THREE.Color(RC[w.rar] || '#9aa4b2').getHex();
  const dark = mat(0x1a1e26), gray = mat(0x3a4150), metal = mat(0x2c313c), accM = mat(acc);

  const box = (bw, bh, bd, x, y, z, m) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m);
    b.position.set(x, y, z);
    g.add(b);
    return b;
  };

  box(.07, .075, L * .5, 0, 0, -L * .3, dark);          // receiver
  box(.04, .04, L * .45, 0, .02, -L * .75, gray);       // barrel
  box(.055, .13, .07, 0, -.09, -L * .16, metal).rotation.x = .2;  // grip
  box(.05, .1, .06, 0, -.075, -L * .4, accM);           // magazine
  box(.02, .03, .03, 0, .065, -L * .85, accM);          // front sight
  box(.03, .025, .05, 0, .06, -L * .2, dark);           // rear sight
  box(.006, .022, .022, 0, .095, -L * .08, accM);       // accent
  if (L > .6) box(.05, .06, L * .25, 0, -.01, L * .1, gray);  // stock untuk senjata panjang
  if (w.id === 'minigun') for (let i = 0; i < 4; i++) box(.018, .018, L * .5, -.03 + i * .02, .02, -L * .75, metal);
  if (w.id === 'sniper') { box(.05, .05, L * .3, 0, .06, -L * .45, metal); }  // scope
  if (w.id === 'rocket') { box(.09, .09, L * .5, 0, .02, -L * .55, gray); }
  return g;
}
