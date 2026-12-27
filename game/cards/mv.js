import { E, A, P, PC, FL, EQ, draw, odraw, dmg, dmgP, heal, healP, dest, destAll, destHalf, bounce, bounceAll, ban, spin, find, bury, salv, ss, ssSelf, tok, pump, half, give, turnPos, hide, steal, neg, negAtk, mill, omill, odisc, opick, disc, ctr, setST, fuse, rite, eqp, extraNS, lock, noAtk, silence, when, one, coin, maslow, M, FU, RI, S, T } from '../dsl.js';
const a = { a: 1 };
const DC = { tag: 'DC' }, MA = { tag: 'Marvel' };
const d = { tag: 'DC' }, m = { tag: 'Marvel' };
// Đại Chiến Đa Vũ Trụ: có cả DC và Marvel trên sân thì hiệu ứng được nâng cấp (Giao Thoa Vũ Trụ).
export default {
  key: 'mv', name: 'Đại Chiến Đa Vũ Trụ', boss: 'Superman', motif: 'burst', hue: ['#9b1b30', '#7fd0ff', '#0d1333'],
  desc: 'Cho anh hùng hai vũ trụ sát cánh: có cả DC và Marvel trên sân thì hiệu ứng được nâng cấp.', style: 'Phối hợp đồng đội', diff: 2,
  main: [
    M('Superman', 'cape', 'Quang', 'Siêu Anh Hùng', 8, 3000, 2500, E('hand', { trib: 1, tribF: a, if: { have: ['me', 'm', a] } }, ssSelf()), FL('nobd', 'self', {}, { if: 'duo' }), E('ign', dest('opp', 'm', {}, 1)), { boss: 1, tag: 'DC' }),
    M('Batman', 'bat-mask', 'Ám', 'Siêu Anh Hùng', 5, 2200, 2000, FL('free', 'self', {}, { if: { have: ['me', 'm', MA] } }), E('sum', find({ a: 1, k: 'T' })), d),
    M('Wonder Woman', 'lasso', 'Quang', 'Siêu Anh Hùng', 6, 2400, 2200, FL('once'), E('sum', silence('opp', {}), when('duo', [draw(1)])), d),
    M('The Flash', 'sprint', 'Phong', 'Siêu Anh Hùng', 4, 1600, 1000, FL('twice'), E('hurt', when('duo', [dmg(300)])), d),
    M('Aquaman', 'triton-head', 'Thủy', 'Siêu Anh Hùng', 4, 1800, 1500, E('sum', bounce('opp', 's', {}, 1)), d),
    M('Joker', 'jester-hat', 'Ám', 'Ác Nhân', 4, 1700, 1200, E('ign', coin([dmg(500), odisc(1)], [heal(800), draw(1)])), d),
    M('Harley Quinn', 'spiked-bat', 'Hỏa', 'Ác Nhân', 3, 1500, 1400, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('die', dmg(300)), d),
    M('Darkseid', 'overlord-helm', 'Ám', 'Ác Nhân', 7, 2700, 2300, E('sum', opick()), E('kill', dmg(400)), d),
    M('Iron Man', 'robot-helmet', 'Hỏa', 'Siêu Anh Hùng', 5, 2200, 1800, FL('free', 'self', {}, { if: { have: ['me', 'm', DC] } }), E('sum', find({ a: 1, k: 'S' })), m),
    M('Spider-Man', 'spider-web', 'Phong', 'Siêu Anh Hùng', 4, 1800, 1400, E('sum', give('to', 'noatk', 'next'), when('duo', [draw(1)])), m),
    M('Captain America', 'shield', 'Quang', 'Siêu Anh Hùng', 4, 1800, 1900, A('others', 200, 200, a), FL('nobd', 'self', {}, { if: 'duo' }), m),
    M('Thor', 'thor-hammer', 'Quang', 'Siêu Anh Hùng', 6, 2500, 1900, E('sum', dest('opp', 's', {}, 1), when('duo', [dmg(400)])), m),
    M('Hulk', 'biceps', 'Thổ', 'Siêu Anh Hùng', 7, 2700, 2200, FL('pierce'), E('hit', pump('self', 300, 0, 'perm')), m),
    M('Doctor Strange', 'magic-portal', 'Phong', 'Siêu Anh Hùng', 4, 1600, 1800, E('ign', { disc: 1 }, ss('d', { a: 1, k: 'M', lvx: 4 })), m),
    M('Loki', 'horned-helm', 'Ám', 'Ác Nhân', 3, 1200, 1200, E('sum', { lp: 1200 }, steal({ ax: 2500 })), m),
    M('Thanos', 'mailed-fist', 'Ám', 'Ác Nhân', 8, 2900, 2700, E('sum', find({ nm: 'Găng Tay Vô Cực' })), FL('noed'), m),
    S('normal', 'Găng Tay Vô Cực', 'gauntlet', E('act', { lp: 700, if: 'oppM' }, destHalf()), { cb: 1 }),
    S('normal', 'Cánh Cổng Đa Vũ Trụ', 'portal', E('act', one([find({ tag: 'DC', k: 'M' })], [find({ tag: 'Marvel', k: 'M' })]), heal(800))),
    S('field', 'Giao Thoa Vũ Trụ', 'planet-core', A('mine', 300, 200, a), A('mine', 300, 0, a, { if: 'duo' }), E('stby', { if: 'duo' }, heal(600))),
    S('normal', 'Triệu Tập Biệt Đội', 'distress-signal', E('act', ss('h', { a: 1, k: 'M', lvx: 5 }), draw(1))),
    S('equip', 'Khiên Hợp Kim Sao', 'american-shield', EQ(200, 600, 'nobd')),
    S('equip', 'Búa Của Kẻ Xứng Đáng', 'hammer-drop', EQ(600, 0, 'pierce'), { eqF: { a: 1 } }),
    S('quick', 'Trang Bị Dơi', 'batwing-emblem', E('act', dest('opp', 's', {}, 1), when('duo', [pump('mine', 300, 0, 'turn', a)]))),
    S('normal', 'Cú Đấm Xuyên Hành Tinh', 'fulguro-punch', E('act', { if: { have: ['me', 'm', a] } }, dest('opp', 'm', {}, 1))),
    T('normal', 'Lưới Nhện Giăng Sẵn', 'cobweb', E('act', { on: 'atk' }, negAtk(), give('atker', 'noatk', 'perm'), heal(500))),
    T('normal', 'Đá Xanh Krypton', 'emerald', E('act', { on: 'sum', f: {} }, half('summoned', 'perm'), silence('summoned'))),
    T('normal', 'Tín Hiệu Cầu Cứu Trong Đêm', 'light-projector', E('act', { on: 'atk' }, negAtk(), ss('d', { a: 1, k: 'M', lvx: 4 }))),
    T('counter', 'Mười Bốn Triệu Tương Lai', 'time-synchronization', E('act', { on: 'chain', f: { k: 'any' }, lp: 1200 }, neg())),
    T('continuous', 'Hiệp Ước Anh Hùng', 'shaking-hands', E('end', heal(800)), A('mine', 300, 200, { race: 'Siêu Anh Hùng' })),
    T('normal', 'Tập Hợp Toàn Đội', 'rally-the-troops', E('act', ss('g', { a: 1 }), when('duo', [heal(1200)])), { cb: 1 }),
  ],
  extra: [
    FU('Superman & Thor: Sấm Sét Thép', 'lightning-shield', 'Quang', 'Siêu Anh Hùng', 9, 3400, 2800, [{ nm: 'Superman' }, { nm: 'Thor' }], FL('all'), FL('once'), E('sum', dest('opp', 'ms', {}, 1)), { tag2: ['DC', 'Marvel'] }),
    FU('Batman & Iron Man: Bộ Óc Tỷ Phú', 'mecha-mask', 'Ám', 'Siêu Anh Hùng', 8, 2800, 2500, [{ nm: 'Batman' }, { nm: 'Iron Man' }], E('ign', dest('opp', 'ms', {}, 1)), E('sum', draw(2)), { tag2: ['DC', 'Marvel'] }),
    FU('Liên Quân Hai Vũ Trụ', 'all-for-one', 'Hỏa', 'Siêu Anh Hùng', 7, 2600, 2300, [DC, MA], A('others', 400, 0, a), E('sum', dest('opp', 'm', {}, 1)), { tag2: ['DC', 'Marvel'] }),
    FU('Hội Ác Nhân Vô Cực', 'crowned-skull', 'Ám', 'Ác Nhân', 7, 2700, 2000, [{ race: 'Ác Nhân' }, { a: 1 }], E('sum', odisc(1)), E('kill', dmg(400)), { tag2: ['DC', 'Marvel'] }),
  ],
};
