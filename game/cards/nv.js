import { A, CH, DA, E, EQ, FL, FU, LI, M, P, PC, PV, RI, RV, S, T, UP, absolve, ban, bounce, bounceAll, bury, climax, coin, copy, copyA, copyS, ctr, dest, destAll, destHalf, dil, disc, dmg, dmgP, dmgSin, draw, eqp, evo, exile, extraNS, fate, find, flipF, forge, fuse, give, half, hasten, heal, healP, hide, horn, later, lock, loot, maslow, mel, mill, neg, negAtk, noAtk, odc, odisc, odraw, omill, one, opick, osac, page, perish, pump, recall, restart, rewind, rite, rot, salv, scry, send, setST, silence, sin, spin, ss, ssSelf, steal, swapAD, tok, turnPos, when } from '../dsl.js';
const a = { a: 1 };
const ML = (n) => ({ mel: n });
const NS = (nt, name, icon, attr, lv, atk, def, ...fx) => { const x = fx.length && !fx[fx.length - 1].t && !Array.isArray(fx[fx.length - 1]) ? fx.pop() : {}; return M(name, icon, attr, 'Nhạc Sĩ', lv, atk, def, ...fx, { nt, ...x }); };
const NN = (nt, d) => ({ ...d, nt });
// Nhạc Viện Bất Tử: đánh lá theo đúng thứ tự nốt để nối dài giai điệu rồi tung cao trào.
export default {
  key: 'nv', name: 'Nhạc Viện Bất Tử', boss: 'Ludwig van Beethoven', motif: 'staff', hue: ['#3d1f52', '#ffd9a0', '#130a1d'],
  desc: 'Mỗi lá là một nốt nhạc. Đánh từ nốt thấp lên nốt cao để nối dài giai điệu, rồi kết bằng một cao trào.', style: 'Giai điệu, chuỗi lá', diff: 2,
  main: [
    NS(7, 'Ludwig van Beethoven', 'piano-keys', 'Hỏa', 8, 2700, 2500, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), PV('mel', 200), FL('noed', 'self', {}, { if: ML(3) }), E('ign', { if: ML(3) }, dest('opp', 'ms', {}, 1)), { boss: 1 }),
    NS(6, 'Johann Sebastian Bach', 'pipe-organ', 'Quang', 7, 2500, 2600, E('sum', mel(2)), E('note', pump('mine', 200, 0, 'turn', a))),
    NS(5, 'Wolfgang Amadeus Mozart', 'g-clef', 'Quang', 6, 2400, 2100, E('sum', find({ a: 1, k: 'M', lvx: 4 })), E('note', draw(1))),
    NS(6, 'Richard Wagner', 'trumpet', 'Hỏa', 6, 2500, 1900, E('sum', when(ML(2), [dest('opp', 'm', {}, 1)]))),
    NS(4, 'Pyotr Tchaikovsky', 'harp', 'Thủy', 5, 2300, 2000, E('sum', when(ML(2), [bounce('opp', 'm', {}, 1)]))),
    NS(1, 'Antonio Vivaldi', 'double-quaver', 'Phong', 4, 1800, 1400, E('sum', find({ a: 1, k: 'S' }))),
    NS(2, 'Joseph Haydn', 'clarinet', 'Phong', 4, 1800, 1600, E('sum', when(ML(2), [draw(1)]))),
    NS(3, 'Franz Schubert', 'music-spell', 'Thủy', 4, 1800, 1500, E('sum', ss('h', { a: 1, k: 'M', lvx: 4 }))),
    NS(4, 'Frédéric Chopin', 'pianist', 'Thủy', 4, 1800, 1300, E('note', heal(600)), E('sum', when(ML(3), [half('to', 'perm')]))),
    NS(5, 'Niccolò Paganini', 'viola', 'Ám', 4, 1900, 900, FL('twice', 'self', {}, { if: ML(3) })),
    NS(6, 'Franz Liszt', 'grand-piano', 'Hỏa', 4, 1700, 1500, PV('mel', 300)),
    NS(7, 'Giuseppe Verdi', 'sing', 'Hỏa', 4, 1800, 1500, E('sum', when(ML(3), [climax(300)]))),
    NS(1, 'Clara Schumann', 'musical-score', 'Quang', 3, 1600, 1500, E('sum', find({ a: 1, k: 'M', lvx: 4 }))),
    NS(2, 'Cây Sáo Thần', 'flute', 'Phong', 3, 1700, 1000, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('die', mel(1))),
    NS(3, 'Hồ Thiên Nga', 'swan', 'Thủy', 4, 1700, 1900, E('sum', give('to', 'noatk', 'next')), FL('once', 'self', {}, { if: ML(2) })),
    NS(5, 'Bóng Ma Nhà Hát', 'curly-mask', 'Ám', 4, 1900, 1400, E('sum', when(ML(3), [steal({ ax: 2500 })])), FL('shy')),
    NN(1, S('field', 'Nhà Hát Lớn', 'theater', A('mine', 300, 100, a), E('note', dmg(200)), E('ign', { disc: 1 }, mel(1), draw(1)))),
    NN(1, S('normal', 'Khúc Dạo Đầu', 'musical-notes', E('act', find({ a: 1, k: 'M' }), heal(800)))),
    NN(3, S('normal', 'Bốn Mùa', 'linden-leaf', E('act', heal(1200), draw(1), when(ML(3), [draw(1)])))),
    NN(4, S('quick', 'Sonata Ánh Trăng', 'night-sleep', E('act', pump('t', 400, 0, 'turn', a), when(ML(3), [give('last', 'once', 'turn')])))),
    NN(5, S('normal', 'Dây Đàn Của Quỷ', 'banjo', E('act', dest('opp', 's', {}, 1), mel(1)))),
    NN(6, S('normal', 'Cao Trào', 'sound-waves', E('act', climax(300), dest('opp', 'm', { ax: 2000 }, 1)))),
    NN(7, S('normal', 'Khải Hoàn Ca', 'public-speaker', E('act', { if: ML(4) }, destAll('opp', 'm'), noAtk()))),
    NN(2, S('equip', 'Cây Vĩ Cầm Stradivarius', 'guitar', EQ(400, 0), E('eqHurt', mel(1)), { eqF: a })),
    NN(2, T('normal', 'Khoảng Lặng', 'silenced', E('act', { on: 'atk' }, negAtk(1), mel(1), heal(800)))),
    NN(7, T('counter', 'Bản Giao Hưởng Định Mệnh', 'tuba', E('act', { on: 'chain', f: { k: 'any' }, if: ML(2) }, neg()))),
    NN(4, T('normal', 'Nốt Lạc Điệu', 'broken-ribbon', E('act', { on: 'sum', f: {} }, silence('summoned'), half('summoned', 'perm'), mel(1)))),
    NN(3, T('continuous', 'Máy Đánh Nhịp', 'metronome', E('stby', mel(1)), A('mine', 300, 300, a))),
    NN(5, T('normal', 'Khúc Cầu Hồn', 'candles', E('act', ss('g', a), mel(1), when('lpLess', [draw(1)])), { cb: 1 })),
    NN(6, S('normal', 'Bản Giao Hưởng Dang Dở', 'f-clef', E('act', { if: 'lpLess' }, mel(2), draw(2)), { cb: 1 })),
  ],
  extra: [
    FU('Bản Giao Hưởng Số 9', 'anthem', 'Quang', 'Nhạc Khúc', 9, 2900, 2700, [{ a: 1, lvn: 5 }, { a: 1 }], PV('mel', 200), E('sum', mel(2)), E('ign', { if: ML(4) }, climax(250)), { nt: 1 }),
    FU('Chuyến Bay Của Các Valkyrie', 'winged-arrow', 'Hỏa', 'Nhạc Khúc', 8, 2900, 2000, [{ a: 1 }, { a: 1 }, {}], FL('all'), E('kill', mel(1)), { nt: 4 }),
    FU('Dàn Nhạc Giao Hưởng', 'saxophone', 'Quang', 'Nhạc Khúc', 7, 2600, 2400, [{ a: 1 }, { a: 1 }], A('others', 300, 0, a), E('note', heal(500)), { nt: 3 }),
    FU('Kẹp Hạt Dẻ', 'almond', 'Thổ', 'Nhạc Khúc', 6, 2400, 1900, [{ a: 1 }, {}], FL('pierce'), E('sum', when(ML(2), [dest('opp', 's', {}, 1)])), { nt: 5 }),
  ],
};
