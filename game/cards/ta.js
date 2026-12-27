import { A, CH, DA, E, EQ, FL, FU, LI, M, P, PC, PV, RI, RV, S, T, UP, absolve, ban, bounce, bounceAll, bury, climax, coin, copy, copyA, copyS, ctr, dest, destAll, destHalf, dil, disc, dmg, dmgP, dmgSin, draw, eqp, evo, exile, extraNS, fate, find, flipF, forge, fuse, give, half, hasten, heal, healP, hide, horn, later, lock, loot, maslow, mel, mill, neg, negAtk, noAtk, odc, odisc, odraw, omill, one, opick, osac, page, perish, pump, recall, restart, rewind, rite, rot, salv, scry, send, setST, silence, sin, spin, ss, ssSelf, steal, swapAD, tok, turnPos, when } from '../dsl.js';
const a = { a: 1 };
const O = (...L) => L.map((e) => UP(e)), N = (...L) => L.map((e) => RV(e)), TA = { tarot: 1 };
const X = (name, icon, attr, lv, atk, def, up, rv, x = {}) => M(name, icon, attr, 'Vận Mệnh', lv, atk, def, O(...up), N(...rv), { ...TA, ...x });
// Ẩn Chính Tarot: đủ 22 lá Ẩn Chính, ra sân xuôi hay ngược là do số phận.
export default {
  key: 'ta', name: 'Ẩn Chính Tarot', boss: 'Thế Giới (XXI)', motif: 'star8', hue: ['#5a4a14', '#ffe66b', '#1a1504'],
  desc: 'Hai mươi hai lá Ẩn Chính. Xuôi thì ban phước, ngược thì giáng họa, và bạn có thể bói trước tương lai.', style: 'Xuôi ngược, bói bài', diff: 2,
  main: [
    X('Kẻ Khờ (0)', 'tarot-00-the-fool', 'Phong', 1, 500, 500, [E('ori', ss('d', { a: 1, k: 'M', lvx: 4 }))], [E('ori', draw(1))]),
    X('Nhà Ảo Thuật (I)', 'tarot-01-the-magician', 'Hỏa', 4, 1700, 1300, [E('ori', find({ a: 1, k: 'S' }))], [E('ori', odisc(1))]),
    X('Nữ Tư Tế (II)', 'tarot-02-the-high-priestess', 'Thủy', 4, 1500, 1900, [E('ori', scry('me', 4), draw(1))], [E('ori', scry('opp', 4))]),
    X('Hoàng Hậu (III)', 'tarot-03-the-empress', 'Thổ', 5, 2000, 2300, [E('ori', heal(1500)), A('others', 200, 200, a)], [A('opps', -300, 0)]),
    X('Hoàng Đế (IV)', 'tarot-04-the-emperor', 'Hỏa', 5, 2300, 2000, [A('others', 300, 0, a)], [FL('taunt'), FL('nobd')]),
    X('Giáo Hoàng (V)', 'tarot-05-the-hierophant', 'Thổ', 4, 1600, 1800, [E('ori', find({ a: 1, k: 'M', lvx: 4 }))], [E('ori', silence('opp', {}))]),
    X('Đôi Tình Nhân (VI)', 'tarot-06-the-lovers', 'Phong', 4, 1600, 1600, [E('ori', ss('h', { a: 1, k: 'M', lvx: 5 }))], [E('ori', steal({ ax: 2000 }))]),
    X('Cỗ Xe (VII)', 'tarot-07-the-chariot', 'Thủy', 6, 2400, 1700, [FL('twice')], [FL('pierce'), FL('must')]),
    X('Sức Mạnh (VIII)', 'tarot-08-strength', 'Hỏa', 4, 1800, 1500, [E('ori', pump('mine', 400, 0, 'turn', a))], [E('ori', half('to', 'perm'))]),
    X('Ẩn Sĩ (IX)', 'tarot-09-the-hermit', 'Thổ', 4, 1400, 2000, [FL('notgt'), E('stby', scry('me', 3))], [FL('direct')]),
    X('Bánh Xe Số Phận (X)', 'tarot-10-wheel-of-fortune', 'Hỏa', 4, 1600, 1600, [E('ori', draw(1)), E('ign', rot('t', a))], [E('ori', dmg(500)), E('ign', rot('t', a))]),
    X('Công Lý (XI)', 'tarot-11-justice', 'Phong', 4, 1700, 1700, [E('ori', dest('opp', 's', {}, 1))], [E('oppSS', dmg(400))]),
    X('Người Treo Ngược (XII)', 'tarot-12-the-hanged-man', 'Thủy', 3, 1000, 1900, [E('die', draw(2))], [E('ori', rot('mine', a))]),
    X('Thần Chết (XIII)', 'tarot-13-death', 'Ám', 7, 2600, 1800, [E('ori', ss('g', a))], [E('ori', dest('opp', 'm', {}, 1))]),
    X('Tiết Độ (XIV)', 'tarot-14-temperance', 'Thủy', 4, 1500, 1800, [E('stby', heal(800))], [E('ign', swapAD('ta', 'turn'))]),
    X('Ác Quỷ (XV)', 'tarot-15-the-devil', 'Ám', 6, 2400, 1900, [E('ori', { lp: 1200 }, steal({}))], [E('ori', odisc(1), dmg(300))]),
    X('Tòa Tháp (XVI)', 'tarot-16-the-tower', 'Hỏa', 5, 2200, 1000, [E('ori', dest('opp', 'ms', {}, 1))], [E('ori', dmg(700))]),
    X('Ngôi Sao (XVII)', 'tarot-17-the-star', 'Quang', 3, 1200, 1500, [E('ori', heal(800), fate())], [E('ori', bounce('opp', 's', {}, 1))]),
    X('Mặt Trăng (XVIII)', 'tarot-18-the-moon', 'Ám', 4, 1700, 1400, [E('ori', hide('opp', {}, 1))], [E('ori', turnPos('opp', {}, 1))]),
    X('Mặt Trời (XIX)', 'tarot-19-the-sun', 'Quang', 6, 2300, 2200, [A('mine', 300, 0, a), E('stby', heal(500))], [E('ori', half('to', 'perm'), dmg(300))]),
    X('Phán Xét (XX)', 'tarot-20-judgement', 'Quang', 7, 2500, 2400, [E('ori', recall({}))], [E('ori', ban('opp', 'ms', {}, 1))]),
    M('Thế Giới (XXI)', 'tarot-21-the-world', 'Quang', 'Vận Mệnh', 8, 2800, 2600, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), O(E('ori', draw(2)), FL('noed')), N(E('ori', bounce('opp', 'ms', {}, 2)), FL('all')), E('ign', rot('t', a)), { ...TA, boss: 1 }),
    S('field', 'Bàn Trải Bài', 'table', A('mine', 200, 200, a), E('stby', scry('me', 2)), E('ign', { disc: 1 }, rot('t', a))),
    S('normal', 'Ách Gậy', 'wizard-staff', E('act', fate(), draw(1))),
    S('normal', 'Ách Cốc', 'pouring-chalice', E('act', heal(1000), scry('me', 3), draw(1))),
    S('quick', 'Ách Kiếm', 'winged-sword', E('act', rot('mine', a), pump('mine', 300, 0, 'turn', a))),
    S('normal', 'Ách Tiền', 'two-coins', E('act', find({ a: 1, k: 'M' }), scry('opp', 2))),
    T('normal', 'Trải Bài Ba Lá', 'pentacle', E('act', { on: 'atk' }, negAtk(), scry('me', 3), draw(1))),
    T('counter', 'Lá Bài Đã Nói Trước', 'extra-lucid', E('act', { on: 'chain', f: { k: 'any' }, disc: 1 }, neg(), scry('opp', 3))),
    T('normal', 'Xoay Chuyển Số Phận', 'spinning-top', E('act', ss('g', a), when('lpLess', [rot('mine', a)])), { cb: 1 }),
  ],
  extra: [
    FU('Vòng Tròn Hoàng Đạo', 'gemini', 'Quang', 'Vận Mệnh', 9, 3000, 2800, [{ a: 1, lvn: 5 }, { a: 1 }], E('ign', rot('mine', a)), E('ori', dmg(300)), O(FL('once')), N(FL('all')), TA),
    FU('Nhật Thực Nguyệt Thực', 'spiky-eclipse', 'Ám', 'Vận Mệnh', 8, 2800, 2400, [{ a: 1 }, { a: 1 }, {}], O(E('ori', destAll('opp', 's'))), N(E('ori', dest('opp', 'm', {}, 1)), FL('pierce')), TA),
    FU('Kẻ Phán Truyền', 'seven-pointed-star', 'Phong', 'Vận Mệnh', 7, 2600, 2200, [{ a: 1 }, { a: 1 }], O(E('ori', opick())), N(E('ori', draw(1))), E('ign', rot('t', a)), TA),
    FU('Quân Bài Lật Ngược', 'vertical-flip', 'Hỏa', 'Vận Mệnh', 6, 2300, 1900, [{ a: 1 }, {}], O(FL('twice')), N(A('self', 500, 0), FL('noed')), TA),
  ],
};
