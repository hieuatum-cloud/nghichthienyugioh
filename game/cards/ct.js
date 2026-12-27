import { E, A, P, PC, FL, EQ, draw, odraw, dmg, dmgP, heal, healP, dest, destAll, destHalf, bounce, bounceAll, ban, spin, find, bury, salv, ss, ssSelf, tok, pump, half, give, turnPos, hide, steal, neg, negAtk, mill, omill, odisc, opick, disc, ctr, setST, fuse, rite, eqp, extraNS, lock, noAtk, silence, when, one, coin, maslow, exile, send, horn, loot, flipF, evo, LI, DA, M, FU, RI, S, T } from '../dsl.js';
const a = { a: 1 };
const LAT = E('ign', flipF('self')); // tự lật mặt mỗi lượt 1 lần
const LUN = { name: 'Chú Lùn', icon: 'dwarf-helmet', atk: 800, def: 800, lv: 2, attr: 'Thổ', race: 'Tiên' };
const HEO = { name: 'Heo Con', icon: 'pig', atk: 700, def: 1200, lv: 2, attr: 'Thổ', race: 'Linh Thú' };
// Rừng Cổ Tích: nhân vật hai mặt, lật qua lại để đổi chỉ số và hiệu ứng.
export default {
  key: 'ct', name: 'Rừng Cổ Tích', boss: 'Bà Chúa Tuyết', motif: 'thorn', hue: ['#1f5f45', '#ffc2dc', '#0a2018'],
  desc: 'Nhân vật nào cũng có một mặt hắc ám. Lật mặt đúng lúc để đang hiền lành bỗng thành ác mộng.', style: 'Lật mặt, linh hoạt', diff: 3,
  main: [
    M('Bà Chúa Tuyết', 'frozen-orb', 'Thủy', 'Tiên', 8, 2600, 2800, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), LAT, LI(A('opps', -200, 0)), DA(E('atk', half('to', 'perm'))), E('turnD', dest('opp', 'm', {}, 1)), { boss: 1, dk: [3000, 2000] }),
    M('Gã Khổng Lồ Cây Đậu', 'beanstalk', 'Thổ', 'Quái Vật', 7, 2600, 2200, FL('free', 'self', {}, { if: 'oppMore' }), FL('pierce')),
    M('Hoàng Hậu Gương Thần', 'witch-face', 'Ám', 'Tiên', 6, 2100, 2200, LAT, E('turnD', odisc(1)), LI(E('end', heal(600))), { dk: [2500, 1400] }),
    M('Bạch Tuyết', 'tiara', 'Quang', 'Tiên', 5, 1900, 2300, E('sum', ss('h', { a: 1, k: 'M', lvx: 4 })), LAT, DA(FL('all')), { dk: [2400, 1200] }),
    M('Sói Xám Giả Dạng Bà Ngoại', 'werewolf', 'Ám', 'Linh Thú', 4, 1500, 1600, LAT, E('turnD', turnPos('opp', {}, 1)), DA(FL('pierce')), { dk: [2100, 700] }),
    M('Cô Bé Quàng Khăn Đỏ', 'hood', 'Hỏa', 'Tiên', 3, 1200, 1300, E('sum', find({ a: 1, k: 'M', lvx: 4 })), LAT, E('turnD', dmg(300)), { dk: [1900, 700] }),
    M('Công Chúa Ngủ Trong Rừng', 'sleepy', 'Quang', 'Tiên', 4, 1000, 2200, LI(FL('taunt')), LAT, E('turnD', draw(1)), { dk: [1900, 1200] }),
    M('Lọ Lem', 'high-heel', 'Quang', 'Tiên', 4, 1600, 1400, E('sum', find({ a: 1, k: 'S' })), LAT, { dk: [1900, 700] }),
    M('Hoàng Tử Ếch', 'frog-prince', 'Thủy', 'Tiên', 3, 1000, 1600, LAT, E('turnD', dest('opp', 's', {}, 1)), { dk: [2000, 1000] }),
    M('Rumpelstiltskin', 'goblin-head', 'Ám', 'Yêu', 4, 1500, 1300, E('sum', { lp: 1200 }, draw(1)), LAT, DA(E('kill', odisc(1))), { dk: [1900, 900] }),
    M('Bảy Chú Lùn', 'dwarf-face', 'Thổ', 'Tiên', 4, 1500, 1800, E('sum', tok(1, LUN))),
    M('Hansel Và Gretel', 'gingerbread-man', 'Hỏa', 'Tiên', 3, 1300, 1000, E('sum', find({ a: 1, k: 'M', lvn: 5 })), E('die', ss('d', { a: 1, k: 'M', lvx: 3 }))),
    M('Mụ Phù Thủy Kẹo Ngọt', 'candy-canes', 'Ám', 'Tiên', 4, 1600, 1200, E('ign', { trib: 1 }, draw(2))),
    M('Chú Mèo Đi Hia', 'boots', 'Phong', 'Linh Thú', 3, 1400, 900, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('hurt', draw(1))),
    M('Vịt Con Xấu Xí', 'duck', 'Thủy', 'Linh Thú', 2, 500, 1200, E('stby', { self: 'trib' }, ss('d', { a: 1, k: 'M', lvn: 5, lvx: 6 }))),
    M('Nàng Tiên Cá Bọt Biển', 'bubbles', 'Thủy', 'Tiên', 4, 1500, 1700, E('die', draw(1)), E('sum', bounce('opp', 's', {}, 1))),
    S('field', 'Khu Rừng Thì Thầm', 'forest-entrance', A('mine', 100, 200, a), E('ign', flipF('t', a))),
    S('quick', 'Mười Hai Giờ Đêm', 'clock-tower', E('act', { if: { have: ['me', 'm', { a: 1, du: 1 }] } }, flipF('mine', a), pump('mine', 300, 0, 'turn', a))),
    S('normal', 'Ngày Xửa Ngày Xưa', 'open-book', E('act', find({ a: 1, k: 'M', lvx: 6 }))),
    S('normal', 'Táo Độc', 'shiny-apple', E('act', half('to', 'perm'), silence('last'))),
    S('equip', 'Giày Thủy Tinh', 'ballerina-shoes', EQ(400, 0, 'once'), { eqF: { a: 1 } }),
    S('normal', 'Cỗ Xe Bí Ngô', 'pumpkin', E('act', ss('h', { a: 1, k: 'M', lvx: 6 }))),
    S('normal', 'Ngôi Nhà Bánh Kẹo', 'wrapped-sweet', E('act', heal(900), draw(1))),
    S('normal', 'Nụ Hôn Tình Yêu Đích Thực', 'royal-love', E('act', { if: 'lpLess' }, ss('g', a), heal(800)), { cb: 1 }),
    T('normal', 'Hóa Thành Ếch', 'frog-foot', E('act', { on: 'sum', f: {} }, half('summoned', 'perm'), silence('summoned'))),
    T('normal', 'Bụi Gai Trăm Năm', 'thorny-vine', E('act', { on: 'atk' }, negAtk(1), draw(1))),
    T('normal', 'Tiếng Hú Trong Rừng Sâu', 'love-howl', E('act', { on: 'atk' }, dest('atker'))),
    T('counter', 'Gương Kia Ngự Ở Trên Tường', 'cracked-mask', E('act', { on: 'chain', f: { k: 'any' }, lp: 1200 }, neg())),
    T('continuous', 'Vụn Bánh Mì Dẫn Đường', 'bread-slice', A('mine', 200, 0, a), E('stby', heal(300)), E('ign', { self: 'gy' }, draw(1))),
    T('normal', 'Hạnh Phúc Mãi Mãi Về Sau', 'glass-celebration', E('act', heal(2000), when('lpLess', [draw(1)])), { cb: 1 }),
  ],
  extra: [
    FU('Bà Chúa Tuyết Và Con Quỷ Gương', 'ice-golem', 'Thủy', 'Tiên', 9, 2800, 2900, [{ a: 1, lvn: 5 }, { a: 1 }], LAT, FL('once'), E('turnD', dest('opp', 's', {}, 1)), { dk: [3200, 2000] }),
    FU('Dạ Tiệc Trong Lâu Đài', 'elven-castle', 'Quang', 'Tiên', 8, 2800, 2800, [{ a: 1 }, { a: 1 }, {}], A('others', 400, 0), E('ign', flipF('t', a))),
    FU('Người Đẹp Và Quái Thú', 'rose', 'Thổ', 'Tiên', 7, 2300, 2700, [{ a: 1 }, { a: 1 }], LAT, LI(E('end', heal(800))), DA(FL('twice')), { dk: [2700, 1600] }),
    FU('Ba Chú Heo Con', 'brick-wall', 'Thổ', 'Linh Thú', 6, 2000, 2600, [{ a: 1 }, {}], E('sum', tok(2, HEO)), FL('nobd')),
  ],
};
