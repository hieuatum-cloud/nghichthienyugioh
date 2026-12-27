import { E, A, P, PC, FL, EQ, draw, odraw, dmg, dmgP, heal, healP, dest, destAll, destHalf, bounce, bounceAll, ban, spin, find, bury, salv, ss, ssSelf, tok, pump, half, give, turnPos, hide, steal, neg, negAtk, mill, omill, odisc, opick, disc, ctr, setST, fuse, rite, eqp, extraNS, lock, noAtk, silence, when, one, coin, maslow, exile, send, horn, loot, flipF, evo, LI, DA, M, FU, RI, S, T } from '../dsl.js';
const a = { a: 1 };
const TRUNG = { name: 'Trứng Khủng Long', icon: 'egg-pod', atk: 0, def: 500, lv: 1, attr: 'Thổ', race: 'Khủng Long' };
const EV = (n = 2) => E('stby', evo(n)); // sống đến lượt sau thì tiến hóa
// Kỷ Nguyên Khủng Long: quái nhỏ sống qua lượt thì tiến hóa thành quái lớn hơn.
export default {
  key: 'kl', name: 'Kỷ Nguyên Khủng Long', boss: 'T-Rex, Bạo Chúa Tiền Sử', motif: 'claw', hue: ['#56661c', '#ffab5e', '#1a2008'],
  desc: 'Quái nhỏ sống sót qua mỗi lượt sẽ tiến hóa lớn dần, cho đến khi bạo chúa xuất hiện.', style: 'Tiến hóa, đánh thẳng', diff: 1,
  main: [
    M('T-Rex, Bạo Chúa Tiền Sử', 'dinosaur-rex', 'Hỏa', 'Khủng Long', 8, 3000, 2000, E('hand', { trib: 1, tribF: { a: 1, lvn: 4 }, if: 'oppM' }, ssSelf()), FL('pierce'), E('evod', dest('opp', 'm', {}, 1)), { boss: 1 }),
    M('Spinosaurus Đầm Lầy', 'dimetrodon', 'Thủy', 'Khủng Long', 7, 2800, 1900, FL('all')),
    M('Megalodon Khổng Lồ', 'shark-fin', 'Thủy', 'Khủng Long', 7, 2700, 1800, E('sum', bounce('opp', 'ms', {}, 1))),
    M('Triceratops Húc Vạn Quân', 'triceratops-head', 'Thổ', 'Khủng Long', 6, 2300, 2200, FL('pierce'), EV()),
    M('Brachiosaurus Cổ Dài', 'sauropod-head', 'Thổ', 'Khủng Long', 6, 2200, 2800, FL('taunt'), E('stby', heal(600))),
    M('Raptor Đầu Đàn', 'velociraptor', 'Phong', 'Khủng Long', 6, 2200, 1400, FL('twice'), E('evod', ss('g', { a: 1, lvx: 4 }))),
    M('Stegosaurus Lưng Gai', 'stegosaurus-scales', 'Thổ', 'Khủng Long', 5, 2000, 2400, E('atkd', half('atker', 'turn')), EV()),
    M('Plesiosaurus Cổ Rắn', 'plesiosaurus', 'Thủy', 'Khủng Long', 5, 2100, 1700, E('sum', bounce('opp', 's', {}, 1)), EV()),
    M('Raptor Săn Mồi', 'ninja-velociraptor', 'Phong', 'Khủng Long', 4, 1700, 1000, E('evod', draw(1)), EV()),
    M('Ankylosaurus Đuôi Chùy', 'spiked-tail', 'Thổ', 'Khủng Long', 4, 1500, 2000, FL('once'), EV()),
    M('Pteranodon Lượn Trời', 'pterodactylus', 'Phong', 'Khủng Long', 4, 1500, 1000, FL('direct'), E('hurt', heal(500))),
    M('Dilophosaurus Phun Độc', 'lizard-tongue', 'Ám', 'Khủng Long', 4, 1700, 1200, E('sum', half('to', 'turn')), EV()),
    M('Khủng Long Mẹ Ấp Trứng', 'nest-eggs', 'Thổ', 'Khủng Long', 4, 1500, 1700, E('sum', tok(1, TRUNG)), E('die', find({ a: 1, k: 'M', lvx: 4 }))),
    M('Raptor Con', 'velociraptor-tracks', 'Phong', 'Khủng Long', 2, 1000, 600, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), EV()),
    M('Khủng Long Con Háu Đói', 'parasaurolophus', 'Thổ', 'Khủng Long', 2, 1000, 900, E('sum', find({ a: 1, k: 'M', lvx: 4 })), EV()),
    M('Quả Trứng Lạ', 'dinosaur-egg', 'Thổ', 'Khủng Long', 1, 0, 1500, EV(3), E('die', find({ a: 1, k: 'M', lvx: 6 }))),
    S('field', 'Thung Lũng Tiền Sử', 'jungle', A('mine', 300, 0, { race: 'Khủng Long' }), E('ign', { disc: 1 }, find({ a: 1, k: 'M', lvx: 4 }))),
    S('normal', 'Nhảy Vọt Tiến Hóa', 'dna1', E('act', evo(3, 't', a))),
    S('normal', 'Hổ Phách Triệu Năm', 'amber-mosquito', E('act', find({ a: 1, k: 'M' }))),
    S('normal', 'Bữa Tiệc Thịt Tươi', 'meat', E('act', heal(1000), draw(1))),
    S('quick', 'Cuồng Nộ Bản Năng', 'triple-scratches', E('act', pump('t', 600, 0, 'turn', { race: 'Khủng Long' }), give('last', 'pierce', 'turn'))),
    S('equip', 'Hàm Răng Bạo Chúa', 't-rex-skull', EQ(500, 0, 'nobd'), { eqF: { race: 'Khủng Long' } }),
    S('normal', 'Bầy Đàn Di Cư', 'deer-track', E('act', ss('h', { a: 1, k: 'M', lvx: 5 }))),
    S('normal', 'Thiên Thạch Diệt Chủng', 'burning-meteor', E('act', { lp: 1500, noAtk: 1, if: 'oppMore' }, destAll('any', 'm'), ss('g', { a: 1, lvx: 4 })), { cb: 1 }),
    T('normal', 'Hố Nhựa Đường', 'sinking-trap', E('act', { on: 'atk' }, negAtk(), give('atker', 'noatk', 'perm'))),
    T('normal', 'Cú Quật Đuôi', 'reptile-tail', E('act', { on: 'atk' }, dest('atker'))),
    T('normal', 'Tiếng Gầm Kinh Hoàng', 'sonic-shout', E('act', { on: 'sum', f: { an: 1500 } }, dest('summoned'))),
    T('normal', 'Hóa Thạch Sống Dậy', 'fossil', E('act', ss('g', a), when('lpLess', [draw(1)])), { cb: 1 }),
    T('counter', 'Bản Năng Sinh Tồn', 'dinosaur-bones', E('act', { on: 'chain', f: { k: 'any' }, disc: 1 }, neg())),
    T('continuous', 'Kỷ Băng Hà', 'frozen-block', A('opps', -300, 0), E('ign', { self: 'gy' }, lock())),
  ],
  extra: [
    FU('Quái Thú Lai Tạo', 'dna2', 'Ám', 'Khủng Long', 9, 3400, 2400, [{ a: 1, lvn: 5 }, { a: 1 }], FL('all')),
    FU('Song Sát T-Rex Và Raptor', 'crossed-claws', 'Hỏa', 'Khủng Long', 8, 3000, 2000, [{ a: 1 }, { a: 1 }, {}], FL('twice')),
    FU('Diplodocus, Thằn Lằn Sấm', 'diplodocus', 'Thổ', 'Khủng Long', 7, 2500, 3000, [{ a: 1 }, { a: 1 }], E('sum', dest('opp', 'ms', {}, 1)), FL('nobd')),
    FU('Rồng Cổ Đại Thức Giấc', 'wyvern', 'Hỏa', 'Rồng', 6, 2400, 1800, [{ a: 1 }, {}], E('sum', dmg(500)), FL('pierce')),
  ],
};
