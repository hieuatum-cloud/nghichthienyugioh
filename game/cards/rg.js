import { E, A, P, PC, FL, EQ, draw, odraw, dmg, dmgP, heal, healP, dest, destAll, destHalf, bounce, bounceAll, ban, spin, find, bury, salv, ss, ssSelf, tok, pump, half, give, turnPos, hide, steal, neg, negAtk, mill, omill, odisc, opick, disc, ctr, setST, fuse, rite, eqp, extraNS, lock, noAtk, silence, when, one, coin, maslow, exile, send, horn, loot, flipF, evo, LI, DA, M, FU, RI, S, T } from '../dsl.js';
const a = { a: 1 };
const V = E('die', exile()); // ngã xuống thì vào Valhalla (vùng trục xuất)
const X = (n) => ({ have: ['me', 'x', { a: 1 }, n] });
// Hoàng Hôn Ragnarök: chiến binh ngã xuống vào Valhalla, đủ khúc tù và thì cùng trở về.
export default {
  key: 'rg', name: 'Hoàng Hôn Ragnarök', boss: 'Odin, Cha Của Muôn Loài', motif: 'knot', hue: ['#33506b', '#d5ecff', '#0f1b28'],
  desc: 'Chiến binh ngã xuống được đưa vào Valhalla, rồi cùng nhau trở về khi tù và vang lên.', style: 'Hồi quân đồng loạt', diff: 2,
  main: [
    M('Odin, Cha Của Muôn Loài', 'viking-head', 'Phong', 'Thần', 8, 2800, 2500, E('hand', { trib: 1, tribF: a, if: X(3) }, ssSelf()), P(100, 0, 'me', 'x', { a: 1, k: 'M' }), E('ign', ss('x', { a: 1, lvx: 4 })), { boss: 1 }),
    M('Thor, Con Trai Của Odin', 'thunder-blade', 'Quang', 'Thần', 7, 2700, 1900, E('sum', dest('opp', 'm', { ax: 2000 }, 1)), E('kill', dmg(300))),
    M('Loki, Kẻ Lừa Dối', 'duality-mask', 'Ám', 'Thần', 5, 2000, 1800, FL('free', 'self', {}, { if: 'oppMore' }), E('sum', hide('opp', {}, 1))),
    M('Fenrir, Sói Nuốt Mặt Trời', 'wolf-head', 'Ám', 'Linh Thú', 7, 2700, 1600, FL('pierce'), E('kill', pump('self', 300, 0, 'perm'))),
    M('Jörmungandr, Rắn Quấn Thế Gian', 'snake', 'Thủy', 'Linh Thú', 6, 2300, 2400, E('ign', half('to', 'turn'))),
    M('Freya, Nữ Thần Chiến Trận', 'winged-shield', 'Quang', 'Thần', 5, 2000, 2000, E('sum', ss('x', { a: 1, lvx: 4 }))),
    M('Hel, Nữ Chúa Cõi Chết', 'half-dead', 'Ám', 'Thần', 6, 2200, 2200, E('ign', { banG: 1, banF: a }, dest('opp', 's', {}, 1))),
    M('Heimdall, Người Gác Cầu Vồng', 'mighty-horn', 'Quang', 'Thần', 4, 1700, 1900, E('sum', find({ a: 1, k: 'S' })), V),
    M('Valkyrie Brunhilde', 'winged-sword', 'Quang', 'Chiến Tướng', 4, 1800, 1400, E('sum', send({ a: 1, k: 'M' })), V),
    M('Valkyrie Sigrún', 'feathered-wing', 'Phong', 'Chiến Tướng', 3, 1600, 1200, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), V),
    M('Tyr, Vị Thần Một Tay', 'severed-hand', 'Thổ', 'Thần', 4, 1800, 1300, FL('once'), V),
    M('Baldur, Ánh Sáng Bất Diệt', 'sun-radiations', 'Quang', 'Thần', 4, 1600, 1700, FL('nobd'), E('die', draw(1))),
    M('Berserker Cuồng Nộ', 'barbarian', 'Hỏa', 'Chiến Tướng', 4, 1900, 800, E('atk', pump('self', 200, 0, 'turn')), V),
    M('Einherjar Vô Danh', 'viking-shield', 'Thổ', 'Chiến Tướng', 3, 1700, 1200, V, E('ssum', heal(500))),
    M('Ragnar Lothbrok', 'axe-swing', 'Thổ', 'Chiến Tướng', 4, 1900, 1200, E('sum', find({ a: 1, k: 'M', lvx: 4 }))),
    M('Nữ Thần Norn Dệt Số Phận', 'spinning-wheel', 'Ám', 'Thần', 2, 600, 1600, FL('shy'), E('ign', draw(1), disc(1))),
    S('field', 'Sảnh Đường Valhalla', 'viking-longhouse', A('mine', 300, 0, a), E('stby', horn(3, { a: 1, lvx: 4 })), E('ign', { disc: 1 }, send({ a: 1, k: 'M' })), { cn: 'Khúc' }),
    S('normal', 'Tù Và Gjallarhorn', 'carnyx', E('act', { lp: 1200 }, ss('x', { a: 1, lvx: 4 }, { n: 2 }))),
    S('normal', 'Cầu Vồng Bifrost', 'japanese-bridge', E('act', find({ a: 1, k: 'M', lvx: 6 }))),
    S('equip', 'Giáo Gungnir', 'spear-feather', EQ(500, 0, 'pierce'), { eqF: { a: 1 } }),
    S('normal', 'Rượu Mật Của Chiến Binh', 'beer-stein', E('act', healP(400, 'me', 'x', { a: 1, k: 'M' }), draw(1))),
    S('continuous', 'Cây Thế Giới Yggdrasil', 'tree-roots', E('stby', heal(500)), E('ign', { banG: 2, banF: a }, draw(1))),
    S('quick', 'Khắc Cổ Ngữ Rune', 'rune-sword', E('act', pump('t', 500, 0, 'turn', a), give('last', 'once', 'turn'))),
    S('normal', 'Hoàng Hôn Của Chư Thần', 'eclipse-flare', E('act', { lp: 1500, noAtk: 1, if: X(4) }, destAll('any', 'm'), ss('x', { a: 1, lvx: 4 })), { cb: 1 }),
    T('counter', 'Lời Tiên Tri Của Norn', 'sewing-string', E('act', { on: 'chain', f: { k: 'any' }, banG: 1, banF: a }, neg())),
    T('normal', 'Lưới Bắt Loki', 'mantrap', E('act', { on: 'atk' }, negAtk(1), give('atker', 'noatk', 'perm'), send({ a: 1, k: 'M' }))),
    T('normal', 'Sấm Giáng Mjölnir', 'lightning-slashes', E('act', { on: 'sum', f: { an: 1500 } }, dest('summoned'))),
    T('normal', 'Thà Chết Đứng', 'broken-axe', E('act', { on: 'atk' }, dest('atker'), send({ a: 1, k: 'M' }))),
    T('normal', 'Tiếng Gọi Valkyrie', 'angel-wings', E('act', ss('x', { a: 1 }), when('lpLess', [draw(1)])), { cb: 1 }),
    T('continuous', 'Mùa Đông Fimbulwinter', 'icicles-aura', A('opps', -400, 0), E('ign', { self: 'gy' }, lock())),
  ],
  extra: [
    FU('Odin Và Thor: Cha Con Chiến Thần', 'crossed-axes', 'Quang', 'Thần', 9, 3300, 2700, [{ a: 1, race: 'Thần', lvn: 5 }, { a: 1, race: 'Thần' }], FL('all'), E('sum', ss('x', { a: 1, lvx: 4 }))),
    FU('Fenrir Phá Xiềng', 'breaking-chain', 'Ám', 'Linh Thú', 8, 3000, 1800, [{ a: 1 }, { a: 1 }, {}], FL('twice'), E('kill', dmg(300))),
    FU('Đoàn Quân Einherjar', 'drakkar', 'Thổ', 'Chiến Tướng', 7, 2400, 2300, [{ a: 1, lvx: 4 }, { a: 1, lvx: 4 }], P(100, 0, 'me', 'x', { a: 1, k: 'M' })),
    FU('Ngựa Tám Chân Sleipnir', 'hoof', 'Phong', 'Linh Thú', 6, 2400, 1700, [{ a: 1 }, {}], FL('pierce'), E('sum', send({ a: 1, k: 'M' }))),
  ],
};
