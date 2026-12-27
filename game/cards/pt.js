import { A, CH, DA, E, EQ, FL, FU, LI, M, P, PB, PC, PV, RI, RV, S, T, UP, absolve, ban, both, bounce, bounceAll, bury, clash, climax, coin, copy, copyA, copyS, ctr, defect, dest, destAll, destHalf, dil, disc, dmg, dmgAtk, dmgB, dmgP, dmgSin, draw, eqp, evo, exile, extraNS, fate, find, flipF, forge, fuse, give, half, hasten, heal, healP, hide, horn, later, lock, loot, maslow, mel, mill, neg, negAtk, noAtk, odc, odisc, odraw, omill, one, opick, osac, page, peek, perish, pump, recall, recyc, restart, rewind, rite, rot, salv, scry, send, setST, silence, sin, spin, ss, ssSelf, steal, swapAD, tok, turnPos, wanted, wash, when } from '../dsl.js';
const a = { a: 1 };
const VT = { name: 'Quân Viện Trợ', icon: 'mounted-knight', atk: 1500, def: 1000, lv: 4, attr: 'Thổ', race: 'Chiến Tướng' };
const has = (nm) => ({ have: ['me', 'm', { nm }] });
// Phiên Tòa Lịch Sử: tội nhân mạnh vượt Cấp nhưng mang tiền thưởng trên đầu. Giữ được thì tiêu, mất thì đối thủ lĩnh.
export default {
  key: 'pt', name: 'Phiên Tòa Lịch Sử', boss: 'Nero, Kẻ Ngắm Rome Cháy', motif: 'scales', hue: ['#4a3524', '#f0b45c', '#150d07'],
  desc: 'Những tội nhân khét tiếng, mạnh vượt Cấp nhưng bị truy nã. Tiền thưởng trên đầu họ là vũ khí của bạn, hoặc là quà cho đối thủ.', style: 'Truy nã, liều lĩnh', diff: 3,
  main: [
    M('Nero, Kẻ Ngắm Rome Cháy', 'laurel-crown', 'Hỏa', 'Đế Vương', 8, 2900, 2200, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), PB(100), E('ign', { bty: 2 }, dest('opp', 'ms', {}, 1)), { boss: 1, wt: 2 }),
    M('Vlad, Kẻ Xiên Người', 'crowned-skull', 'Ám', 'Đế Vương', 7, 2700, 2100, E('kill', dmg(500)), PB(100), { wt: 2 }),
    M('Hoàng Đế Caligula', 'roman-toga', 'Hỏa', 'Đế Vương', 7, 2800, 1800, E('sum', give('to', 'noatk', 'next'), odisc(1)), { wt: 2 }),
    M('Nữ Bá Tước Báthory', 'blood', 'Ám', 'Quý Tộc', 6, 2300, 2100, FL('drain'), E('ign', { trib: 1, tribF: a }, heal(1200), draw(1)), { wt: 1 }),
    M('Rasputin, Kẻ Không Chịu Chết', 'wizard-face', 'Ám', 'Ác Nhân', 6, 2200, 2200, FL('once'), E('sum', silence('opp', {})), { wt: 1 }),
    M('Al Capone', 'cigar', 'Hỏa', 'Ác Nhân', 5, 2300, 1600, E('sum', find({ a: 1, k: 'S' })), E('ign', { bty: 2 }, draw(2)), { wt: 1 }),
    M('Jack the Ripper', 'stiletto', 'Ám', 'Ác Nhân', 5, 2300, 1000, FL('notgt'), E('hurt', odisc(1)), { wt: 2 }),
    M('Judas Iscariot', 'coins', 'Ám', 'Ác Nhân', 4, 2000, 1000, E('sum', draw(1), later(2, [perish()])), { wt: 1 }),
    M('Marcus Brutus', 'daggers', 'Quang', 'Quý Tộc', 4, 1900, 1200, E('ign', { trib: 1, tribF: a }, dest('opp', 'm', {}, 1)), { wt: 1 }),
    M('Tần Cối', 'scroll-unfurled', 'Ám', 'Quý Tộc', 4, 1600, 1800, E('sum', silence('opp', {}), half('last', 'turn')), { wt: 1 }),
    M('Trần Ích Tắc', 'hidden', 'Thủy', 'Quý Tộc', 4, 1400, 1000, E('sum', draw(1)), E('ign', defect(2)), { wt: 1 }),
    M('Lê Chiêu Thống', 'throne-king', 'Thổ', 'Đế Vương', 4, 1500, 1500, E('sum', tok(1, VT)), { wt: 1 }),
    M('Bonnie Parker', 'pistol-gun', 'Hỏa', 'Ác Nhân', 4, 1800, 1200, E('sum', find({ nm: 'Clyde Barrow' })), A('self', 500, 0, {}, { if: has('Clyde Barrow') }), { wt: 1 }),
    M('Clyde Barrow', 'revolver', 'Hỏa', 'Ác Nhân', 4, 1800, 1100, E('hurt', draw(1)), A('self', 500, 0, {}, { if: has('Bonnie Parker') }), { wt: 1 }),
    M('Victor Lustig', 'swap-bag', 'Phong', 'Ác Nhân', 3, 1300, 1200, E('sum', loot(1)), E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), { wt: 1 }),
    M('Charles Ponzi', 'money-stack', 'Phong', 'Ác Nhân', 3, 1200, 1500, E('sum', draw(2), later(2, [disc(2)])), { wt: 1 }),
    S('field', 'Tòa Án Lịch Sử', 'scales', A('mine', 200, 0, a), E('paid', draw(1)), E('ign', { disc: 1 }, find({ a: 1, k: 'M', lvx: 5 }))),
    S('normal', 'Lệnh Truy Nã', 'wanted-reward', E('act', find({ a: 1, k: 'M' }), wanted('to', 1))),
    S('normal', 'Cướp Nhà Băng', 'locked-fortress', E('act', { if: { have: ['me', 'm', a] } }, draw(2), wanted('mine', 1, a))),
    S('normal', 'Rome Bốc Cháy', 'burning-forest', E('act', { bty: 4 }, destAll('opp', 'm'))),
    S('normal', 'Ba Mươi Đồng Bạc', 'receive-money', E('act', { lp: 1200 }, steal({}), wanted('last', 2))),
    S('normal', 'Vượt Ngục Alcatraz', 'breaking-chain', E('act', ss('g', a), wanted('last', 1))),
    S('continuous', 'Rượu Lậu Thời Cấm', 'beer-bottle', E('stby', heal(500)), E('ign', { bty: 1 }, draw(1))),
    S('equip', 'Súng Tommy', 'bullets', EQ(600, 0), E('eqHurt', wanted('eq', 1)), { eqF: a }),
    S('quick', 'Mật Báo', 'secret-book', E('act', { bty: 1 }, dest('opp', 's', {}, 1), dmg(200))),
    T('normal', 'Bằng Chứng Ngoại Phạm', 'alarm-clock', E('act', { on: 'atk' }, negAtk(1), wash(200))),
    T('counter', 'Mua Chuộc Thẩm Phán', 'gavel', E('act', { on: 'chain', f: { k: 'any' }, bty: 2 }, neg())),
    T('normal', 'Cuộc Vây Bắt', 'handcuffs', E('act', { on: 'sum', f: {} }, wanted('summoned', 2), half('summoned', 'perm'))),
    T('normal', 'Phán Quyết Cuối Cùng', 'tombstone', E('act', { if: 'lpLess' }, dest('opp', 'm', {}, 1), dmgB(200)), { cb: 1 }),
    T('normal', 'Thế Thân Chịu Tội', 'goat', E('act', { trib: 1, tribF: a }, dest('opp', 'ms', {}, 1), draw(1))),
  ],
  extra: [
    FU('Hội Đồng Bạo Chúa', 'king', 'Ám', 'Đế Vương', 9, 3200, 2600, [{ a: 1, lvn: 5 }, { a: 1 }], PB(100), E('ign', { bty: 3 }, destAll('opp', 'm')), { wt: 3 }),
    FU('Băng Đảng Chicago', 'fedora', 'Hỏa', 'Ác Nhân', 8, 3000, 2100, [{ a: 1 }, { a: 1 }, {}], FL('all'), E('kill', draw(1)), { wt: 2 }),
    FU('Bonnie Và Clyde', 'lockpicks', 'Hỏa', 'Ác Nhân', 7, 2700, 2000, [{ a: 1 }, { a: 1 }], FL('twice'), E('hurt', heal(800)), { wt: 2 }),
    FU('Kẻ Bán Tháp Eiffel', 'triangle-target', 'Phong', 'Ác Nhân', 6, 2400, 1900, [{ a: 1 }, {}], FL('notgt'), E('sum', loot(2)), { wt: 1 }),
  ],
};
