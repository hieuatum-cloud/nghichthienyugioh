import { A, CH, E, EQ, FL, FU, M, P, PB, PV, RV, S, T, UP, absolve, ban, bounce, climax, coin, copy, copyA, copyS, defect, dest, destAll, dil, disc, dmg, dmgB, dmgSin, draw, evo, fate, find, forge, give, half, hasten, heal, healP, hide, later, lock, loot, mel, neg, negAtk, noAtk, odc, odisc, odraw, opick, osac, page, perish, pump, recall, restart, rewind, rot, scry, silence, sin, ss, ssSelf, steal, swapAD, tok, turnPos, wanted, wash, when } from '../dsl.js';
// Chín bộ gộp chung một file để cả dự án dưới 100 file (giới hạn kéo thả của GitHub).
export const vl = (() => {
const a = { a: 1 };
// Định Luật Vũ Trụ: hẹn giờ hiệu ứng, tua ngược thời gian, bẻ cong chỉ số.
return {
  key: 'vl', name: 'Định Luật Vũ Trụ', boss: 'Albert Einstein', motif: 'orbit', hue: ['#2a2560', '#ffcf7a', '#0b0a26'],
  desc: 'Cài đặt tương lai bằng những hiệu ứng hẹn giờ, rồi bẻ cong thời gian để mọi thứ nổ đúng lúc.', style: 'Hẹn giờ, tua thời gian',
  main: [
    M('Albert Einstein', 'wizard-face', 'Quang', 'Học Giả', 8, 2800, 2600, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), E('ign', later(2, [dest('opp', 'ms', {}, 1)])), E('fired', dmg(300)), PV('sched', 200), { boss: 1 }),
    M('Isaac Newton', 'falling-ovoid', 'Thổ', 'Học Giả', 7, 2600, 2300, E('sum', later(2, [dest('opp', 'm', {}, 1), dmg(500)])), E('ign', hasten('me', 1))),
    M('Stephen Hawking', 'black-hole-bolas', 'Ám', 'Học Giả', 6, 2100, 2500, E('sum', later(2, [ban('opp', 'ms', {}, 1)])), E('fired', heal(300))),
    M('Nicolaus Copernicus', 'solar-system', 'Quang', 'Học Giả', 5, 1900, 2200, E('sum', find({ a: 1, k: 'M', lvx: 4 })), E('fired', pump('self', 200, 0, 'perm'))),
    M('Siêu Tân Tinh', 'asteroid', 'Hỏa', 'Thiên Thể', 5, 2400, 1000, FL('free'), E('sum', later(2, [pump('self', -1200, 0, 'perm'), dmg(700)]))),
    M('Con Mèo Của Schrödinger', 'schrodingers-cat-alive', 'Ám', 'Linh Thú', 4, 1600, 1500, FL('cat'), E('die', draw(1))),
    M('Erwin Schrödinger', 'schrodingers-cat-dead', 'Phong', 'Học Giả', 4, 1400, 1800, E('sum', find({ nm: 'Con Mèo Của Schrödinger' })), E('ign', give('t', 'cat', 'next', a))),
    M('Werner Heisenberg', 'atom-core', 'Phong', 'Học Giả', 4, 1700, 1400, E('sum', swapAD('to', 'perm')), E('atkd', swapAD('atker'))),
    M('Max Planck', 'sinusoidal-beam', 'Quang', 'Học Giả', 4, 1500, 1500, E('sum', find({ a: 1, k: 'S' }))),
    M('Niels Bohr', 'atom', 'Quang', 'Học Giả', 4, 1700, 1500, E('fired', draw(1))),
    M('Johannes Kepler', 'orbital', 'Phong', 'Học Giả', 4, 1700, 1600, E('sum', hasten('me', 1)), E('ign', later(1, [heal(800)]))),
    M('Quỷ Của Maxwell', 'imp', 'Hỏa', 'Ác Quỷ', 4, 1700, 1100, E('fired', pump('self', 300, 0, 'perm'))),
    M('Ludwig Boltzmann', 'molecule', 'Hỏa', 'Học Giả', 4, 1300, 1700, PV('sched', 200, 100), E('sum', later(3, [draw(2)]))),
    M('Sao Chổi Halley', 'comet-spark', 'Quang', 'Thiên Thể', 3, 1400, 1000, E('die', later(2, [ssSelf()]))),
    M('Quả Táo Của Newton', 'apple-seeds', 'Thổ', 'Thiên Thể', 1, 0, 1000, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('ign', { self: 'trib' }, later(2, [dest('opp', 'm', {}, 1)]))),
    M('Kẻ Lạc Thời Gian', 'backward-time', 'Phong', 'Anh Hùng', 3, 1500, 1200, E('hand', { if: { sched: 1 } }, ssSelf())),
    S('field', 'Không Thời Gian Cong', 'gravitation', A('mine', 100, 0, a), E('fired', heal(300)), E('ign', { disc: 1 }, hasten('me', 1), draw(1))),
    S('normal', 'Nghịch Lý Thời Gian', 'anticlockwise-rotation', E('act', rewind(), later(2, [draw(1)])), { cb: 1 }),
    S('quick', 'Năng Lượng Bằng Khối Lượng', 'energise', E('act', swapAD('ta', 'turn'))),
    S('normal', 'Hố Đen Đang Lớn', 'vortex', E('act', draw(1), later(3, [ban('opp', 'm', {}, 1)]))),
    S('normal', 'Cỗ Máy Thời Gian', 'time-trap', E('act', recall({}))),
    S('normal', 'Hẹn Giờ Định Mệnh', 'time-bomb', E('act', later(3, [draw(2)]))),
    S('continuous', 'Quỹ Đạo Elip', 'orbit', E('ign', later(2, [heal(1000)])), E('fired', pump('mine', 100, 0, 'turn', a))),
    S('equip', 'Chồng Chập Lượng Tử', 'duality', EQ(300, 0, 'cat')),
    T('normal', 'Nguyên Lý Bất Định', 'divided-spiral', E('act', { on: 'atk' }, negAtk(), swapAD('atker', 'perm'))),
    T('normal', 'Tua Ngược Kim Đồng Hồ', 'clockwise-rotation', E('act', recall({}), when({ sched: 1 }, [hasten('me', 1)]))),
    T('counter', 'Nghịch Lý Ông Nội', 'time-dynamite', E('act', { on: 'chain', f: { k: 'any' }, if: { sched: 1 }, lp: 1200 }, neg())),
    T('normal', 'Chân Trời Sự Kiện', 'nested-eclipses', E('act', { on: 'sum', f: { an: 1500 } }, give('summoned', 'noatk', 'next'), later(1, [bounce('summoned')]))),
    T('normal', 'Giãn Nở Thời Gian', 'hourglass', E('act', lock(), hasten('opp', 2))),
    T('normal', 'Vụ Nổ Lớn', 'bright-explosion', E('act', { if: 'lpLess', lp: 1500 }, later(1, [destAll('any', 'm')]), later(2, [ss('g', a)])), { cb: 1 }),
  ],
  extra: [
    FU('Hai Trụ Cột Vũ Trụ', 'galaxy', 'Quang', 'Học Giả', 9, 3100, 2800, [{ a: 1, race: 'Học Giả', lvn: 5 }, { a: 1, race: 'Học Giả' }], E('ign', later(2, [dmg(500)])), E('fired', dest('opp', 'ms', {}, 1))),
    FU('Hố Đen Siêu Khối Lượng', 'planet-conquest', 'Ám', 'Thiên Thể', 8, 2800, 3000, [{ a: 1 }, { a: 1 }, {}], E('ign', later(1, [ban('opp', 'm', {}, 1)])), FL('nobd')),
    FU('Kính Viễn Vọng Không Gian', 'observatory', 'Quang', 'Máy', 7, 2500, 2500, [{ a: 1 }, { a: 1 }], E('sum', find({ a: 1, k: 'any' }), hasten('me', 1)), PV('sched', 300)),
    FU('Lỗ Sâu Vũ Trụ', 'star-gate', 'Ám', 'Thiên Thể', 6, 2300, 1900, [{ a: 1 }, {}], FL('cat'), E('sum', later(2, [ss('g', { a: 1, lvx: 4 })]))),
  ],
};
})();

export const vh = (() => {
const a = { a: 1 };
const ST = { story: 1 };
// Văn Đàn Bất Hủ: mỗi nhân vật có số phận 3 chương.
return {
  key: 'vh', name: 'Văn Đàn Bất Hủ', boss: 'Chí Phèo', motif: 'script', hue: ['#5b3a1e', '#f4dca0', '#1d1108'],
  desc: 'Những nhân vật bất hủ của văn học Việt Nam. Mỗi lượt số phận họ sang một chương, và chương cuối luôn dữ dội.', style: 'Số phận 3 chương',
  main: [
    M('Chí Phèo', 'broken-bottle', 'Hỏa', 'Nhân Vật', 8, 2800, 1800, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), CH(1, FL('must'), FL('pierce')), CH(2, E('chap', heal(1500)), FL('once')), CH(3, A('self', 1300, 0), FL('all'), E('end', perish())), { boss: 1, ...ST }),
    M('Từ Hải', 'striped-sword', 'Hỏa', 'Nhân Vật', 7, 2700, 2000, CH(1, A('others', 300, 0, a)), CH(2, FL('twice')), CH(3, FL('nobd'), FL('taunt'), FL('noatk'), A('self', 0, 1500)), ST),
    M('Thúy Kiều', 'violin', 'Quang', 'Nhân Vật', 6, 2200, 2200, CH(1, E('chap', find({ a: 1, k: 'M', lvx: 4 }))), CH(2, FL('shy'), FL('notgt')), CH(3, E('chap', ss('g', a), heal(800))), ST),
    M('Bá Kiến', 'top-hat', 'Ám', 'Nhân Vật', 5, 2300, 1700, CH(1, E('chap', steal({ ax: 2000 }))), CH(2, E('hurt', heal(800))), CH(3, A('self', -500, -500)), ST),
    M('Lục Vân Tiên', 'blindfold', 'Phong', 'Nhân Vật', 5, 2400, 1700, CH(1, E('chap', dest('opp', 's', {}, 1))), CH(2, A('self', -600, 0)), CH(3, A('self', 800, 0), E('chap', draw(1)), FL('noed')), ST),
    M('Chị Dậu', 'high-kick', 'Hỏa', 'Nhân Vật', 4, 1700, 1700, CH(1, E('chap', heal(600))), CH(2, A('self', 400, 0)), CH(3, A('self', 900, 0), E('chap', dest('opp', 'm', {}, 1))), ST),
    M('Lão Hạc', 'walking-boot', 'Thổ', 'Nhân Vật', 4, 1000, 2200, FL('taunt'), CH(2, E('chap', perish())), E('die', ss('d', { a: 1, k: 'M', lvn: 5, lvx: 7 })), ST),
    M('Hoạn Thư', 'handheld-fan', 'Ám', 'Nhân Vật', 4, 1700, 1700, CH(2, E('chap', silence('opp', {}), give('last', 'noatk', 'next'))), CH(3, E('chap', half('to', 'perm'), draw(1))), ST),
    M('Kim Trọng', 'quill', 'Quang', 'Nhân Vật', 4, 1800, 1500, CH(1, E('chap', find({ a: 1, k: 'S' }))), CH(2, E('chap', draw(2))), ST),
    M('Xuân Tóc Đỏ', 'party-popper', 'Phong', 'Nhân Vật', 4, 1600, 1200, CH(2, A('self', 600, 300)), CH(3, A('self', 1300, 600), E('hurt', dmg(300))), ST),
    M('Vũ Nương', 'candle-holder', 'Thủy', 'Nhân Vật', 4, 1800, 1900, CH(1, FL('nodmg')), CH(3, FL('notgt'), E('chap', bounce('opp', 'm', {}, 1))), E('die', heal(1200)), ST),
    M('Cai Lệ', 'baton', 'Ám', 'Nhân Vật', 4, 1800, 1100, CH(1, E('hurt', odisc(1))), CH(3, A('self', -500, 0)), ST),
    M('Sở Khanh', 'love-letter', 'Ám', 'Nhân Vật', 3, 1700, 900, CH(1, E('chap', steal({ ax: 1800 }))), CH(2, E('chap', odisc(1), perish())), ST),
    M('Thị Nở', 'hot-meal', 'Thổ', 'Nhân Vật', 3, 1600, 1700, E('sum', page('t', { a: 1 }), heal(800)), E('ign', restart('t', { a: 1 }))),
    M('Kiều Nguyệt Nga', 'flower-twirl', 'Thủy', 'Nhân Vật', 3, 1700, 1600, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), CH(2, E('chap', page('t', a))), CH(3, E('chap', heal(1500))), ST),
    M('Cậu Vàng', 'labrador-head', 'Thổ', 'Linh Thú', 2, 1400, 900, E('die', find({ a: 1, k: 'M', lvx: 5 })), E('sum', heal(500))),
    S('field', 'Làng Vũ Đại', 'medieval-village-01', A('mine', 300, 100, a), A('mine', 400, 0, { a: 1, ch: 3 }), E('ign', { disc: 1 }, page('t', a), draw(1))),
    S('quick', 'Sang Trang Mới', 'bookmarklet', E('act', page('mine', a), heal(800), draw(1))),
    S('normal', 'Ai Cho Tao Lương Thiện?', 'shouting', E('act', { if: 'lpLess' }, page('t', a), pump('last', 1000, 0, 'turn'), give('last', 'pierce', 'turn')), { cb: 1 }),
    S('normal', 'Trăm Năm Trong Cõi Người Ta', 'book-cover', E('act', find({ a: 1, k: 'M' }), heal(1200))),
    S('normal', 'Bát Cháo Hành', 'bowl-of-rice', E('act', heal(1500), draw(1))),
    S('normal', 'Đêm Trước Tắt Đèn', 'candle-light', E('act', half('to', 'perm'), page('t', a))),
    S('equip', 'Ngòi Bút Của Nam Cao', 'fountain-pen', EQ(300, 0), E('ign', page('eq')), { eqF: { a: 1 } }),
    S('normal', 'Viết Lại Kết Cục', 'notebook', E('act', restart('t', a), draw(1))),
    T('normal', 'Chiếc Bóng Trên Tường', 'shadow-follower', E('act', { on: 'atk' }, negAtk(1), page('t', a), draw(1))),
    T('normal', 'Báo Ân Báo Oán', 'tribunal-jury', E('act', { on: 'atk' }, half('atker', 'perm'), when({ ch3: 1 }, [dest('atker')]), heal(1200))),
    T('counter', 'Lời Đoạn Trường', 'tear-tracks', E('act', { on: 'chain', f: { k: 'any' }, if: { ch3: 1 }, lp: 700 }, neg())),
    T('normal', 'Sóng Sông Tiền Đường', 'wave-strike', E('act', { lp: 1200 }, bounce('opp', 'ms', {}, 2))),
    T('normal', 'Hồi Kết Bi Tráng', 'drama-masks', E('act', { trib: 1, tribF: { a: 1, ch: 3 } }, dest('opp', 'ms', {}, 2))),
    T('normal', 'Đoàn Viên', 'lovers', E('act', ss('g', a), page('last'), heal(800)), { cb: 1 }),
  ],
  extra: [
    FU('Kim Vân Kiều', 'nested-hearts', 'Quang', 'Nhân Vật', 9, 3000, 3000, [{ a: 1, lvn: 5 }, { a: 1 }], FL('once'), E('sum', page('mine', a)), E('ign', page('t', a)), A('others', 200, 200, a)),
    FU('Người Nông Dân Vùng Lên', 'uprising', 'Hỏa', 'Nhân Vật', 8, 2900, 2200, [{ a: 1 }, { a: 1 }, {}], CH(2, A('self', 400, 0)), CH(3, A('self', 900, 0), FL('all')), ST),
    FU('Chí Phèo Và Thị Nở', 'eternal-love', 'Thổ', 'Nhân Vật', 7, 2600, 2400, [{ a: 1 }, { a: 1 }], CH(1, E('chap', heal(1500))), CH(2, FL('nobd')), CH(3, E('chap', dest('opp', 'm', {}, 1))), ST),
    FU('Nghĩa Sĩ Cần Giuộc', 'machete', 'Phong', 'Chiến Tướng', 6, 2400, 1700, [{ a: 1 }, {}], FL('pierce'), E('die', page('mine', a))),
  ],
};
})();

export const tg = (() => {
const a = { a: 1 };
// Bàn Tiệc Triết Gia: đối thủ luôn phải tự chọn một trong hai điều bất lợi.
return {
  key: 'tg', name: 'Bàn Tiệc Triết Gia', boss: 'Socrates', motif: 'column', hue: ['#4d5a63', '#ffe9b8', '#161c21'],
  desc: 'Không ra lệnh, chỉ đặt câu hỏi. Đối thủ phải tự chọn một trong hai điều bất lợi, còn bạn hưởng lợi mỗi lần họ chọn.', style: 'Thế lưỡng nan',
  main: [
    M('Socrates', 'chalice-drops', 'Quang', 'Hiền Triết', 8, 2700, 2600, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), E('ign', dil([osac(1)], [odc(2)], 'Đưa 1 quái của bạn xuống Mộ', 'Tự bỏ 2 lá trên tay')), E('chose', heal(500)), { boss: 1 }),
    M('Friedrich Nietzsche', 'mustache', 'Hỏa', 'Hiền Triết', 7, 2500, 1800, E('sum', dil([dmg(1000)], [osac(1)], 'Mất 1000 LP', 'Đưa 1 quái của bạn xuống Mộ')), E('chose', pump('self', 300, 0, 'perm'))),
    M('Platon', 'enlightenment', 'Quang', 'Hiền Triết', 6, 2100, 2400, E('sum', find({ a: 1, k: 'any' })), E('ign', dil([hide('opp', {}, 1)], [draw(1)], 'Đối thủ úp 1 quái của bạn xuống Thế Thủ', 'Đối thủ rút 1 lá'))),
    M('Aristoteles', 'ionic-column', 'Quang', 'Hiền Triết', 5, 2000, 2100, A('others', 200, 200, a), E('chose', draw(1))),
    M('Immanuel Kant', 'rule-book', 'Thổ', 'Hiền Triết', 5, 2100, 2000, E('oppSS', dil([turnPos('summoned')], [dmg(500)], 'Quái vừa triệu hồi bị đổi thế', 'Mất 500 LP'))),
    M('Khổng Tử', 'teacher', 'Thổ', 'Hiền Triết', 4, 1500, 1800, E('sum', find({ a: 1, k: 'M', lvx: 4 }))),
    M('Lão Tử', 'bull', 'Thủy', 'Hiền Triết', 4, 1300, 2100, FL('nobd'), E('oppAtk', dil([heal(800)], [negAtk()], 'Đối thủ hồi 800 LP', 'Đòn tấn công này bị vô hiệu'))),
    M('Diogenes Trong Chiếc Thùng', 'barrel', 'Thổ', 'Hiền Triết', 4, 1600, 1400, FL('notgt'), E('sum', dil([odc(1)], [draw(1)], 'Tự bỏ 1 lá trên tay', 'Đối thủ rút 1 lá'))),
    M('René Descartes', 'brainstorm', 'Phong', 'Hiền Triết', 4, 1700, 1300, FL('once'), E('chose', pump('self', 100, 0, 'perm'))),
    M('Arthur Schopenhauer', 'worried-eyes', 'Ám', 'Hiền Triết', 4, 1600, 1300, E('hit', dil([dmg(400)], [odc(1)], 'Mất 400 LP', 'Tự bỏ 1 lá trên tay'))),
    M('Herakleitos Bên Dòng Sông', 'river', 'Thủy', 'Hiền Triết', 4, 1700, 1200, E('chose', turnPos('opp', {}, 1))),
    M('Zenon Và Con Rùa', 'tortoise', 'Thổ', 'Hiền Triết', 4, 900, 2100, FL('taunt'), E('atkd', negAtk())),
    M('Trang Tử Hóa Bướm', 'butterfly', 'Phong', 'Hiền Triết', 4, 1500, 1600, E('ign', swapAD('ta', 'turn')), E('chose', dmg(300))),
    M('Hypatia Thành Alexandria', 'orrery', 'Phong', 'Hiền Triết', 3, 1200, 1500, E('sum', find({ a: 1, k: 'S' }))),
    M('Epikouros Trong Khu Vườn', 'grapes', 'Thủy', 'Hiền Triết', 3, 1300, 1500, E('stby', heal(500)), E('die', dil([dmg(600)], [draw(1)], 'Mất 600 LP', 'Đối thủ rút 1 lá'))),
    M('Học Trò Hay Hỏi Vặn', 'think', 'Phong', 'Hiền Triết', 2, 900, 900, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('sum', dil([dmg(300)], [heal(900)], 'Mất 300 LP', 'Đối thủ hồi 900 LP'))),
    S('field', 'Quảng Trường Athens', 'ancient-columns', A('mine', 100, 100, a), E('chose', dmg(200)), E('ign', { disc: 1 }, find({ a: 1, k: 'M', lvx: 4 }))),
    S('normal', 'Bài Toán Xe Điện', 'rail-road', E('act', dil([osac(1)], [dmg(1000)], 'Đưa 1 quái của bạn xuống Mộ', 'Mất 1000 LP'))),
    S('normal', 'Chén Độc Cần', 'poison', E('act', { lp: 700 }, dil([dest('opp', 'm', {}, 1)], [dest('opp', 's', {}, 2)], 'Đối thủ phá hủy 1 quái của bạn', 'Đối thủ phá hủy 2 Phép/Bẫy của bạn'))),
    S('normal', 'Hang Động Của Platon', 'mountain-cave', E('act', draw(1), dil([hide('opp', {}, 1)], [opick()], 'Đối thủ úp 1 quái của bạn', 'Đối thủ xem tay bạn và bỏ 1 lá'))),
    S('normal', 'Con Thuyền Của Theseus', 'trireme', E('act', { trib: 1, tribF: a }, ss('d', { a: 1, k: 'M', lvn: 5, lvx: 6 }))),
    S('continuous', 'Con Lừa Của Buridan', 'donkey', E('end', dil([dmg(400)], [heal(1200)], 'Mất 400 LP', 'Đối thủ hồi 1200 LP'))),
    S('quick', 'Dao Cạo Của Ockham', 'razor', E('act', dil([dest('opp', 's', {}, 1)], [half('to', 'turn')], 'Đối thủ phá hủy 1 Phép/Bẫy của bạn', '1 quái của bạn mất nửa CÔNG lượt này'))),
    S('normal', 'Thượng Đế Đã Chết', 'church', E('act', { lp: 1200, if: 'lpLess' }, dil([osac(2)], [odc(2), draw(2)], 'Đưa 2 quái của bạn xuống Mộ', 'Tự bỏ 2 lá và đối thủ rút 2 lá')), { cb: 1 }),
    T('normal', 'Thế Lưỡng Nan Của Người Tù', 'handcuffed', E('act', { on: 'atk' }, dil([negAtk(1)], [dest('atker')], 'Kết thúc Giai đoạn Chiến đấu', 'Quái đang tấn công bị phá hủy'))),
    T('counter', 'Nghịch Lý Kẻ Nói Dối', 'liar', E('act', { on: 'chain', f: { k: 'any' } }, dil([neg()], [draw(2)], 'Lá bạn vừa kích hoạt bị vô hiệu', 'Đối thủ rút 2 lá'))),
    T('normal', 'Luật Nhân Quả', 'cycle', E('act', { on: 'atk' }, half('atker', 'perm'), dil([dmg(500)], [odc(1)], 'Mất 500 LP', 'Tự bỏ 1 lá trên tay'))),
    T('normal', 'Vòng Lặp Vĩnh Cửu', 'infinity', E('act', { on: 'sum', f: { an: 1000 } }, dil([bounce('summoned')], [half('summoned', 'perm')], 'Quái vừa triệu hồi về tay bạn', 'Quái vừa triệu hồi mất nửa CÔNG vĩnh viễn'))),
    T('continuous', 'Vạn Vật Đổi Dời', 'falling-leaf', A('opps', -200, 0), E('chose', heal(600))),
    T('normal', 'Tôi Biết Rằng Mình Không Biết Gì', 'thought-bubble', E('act', draw(1), when('lpLess', [dil([osac(1)], [draw(1)], 'Đưa 1 quái của bạn xuống Mộ', 'Đối thủ rút thêm 1 lá')])), { cb: 1 }),
  ],
  extra: [
    FU('Trường Học Athens', 'classical-knowledge', 'Quang', 'Hiền Triết', 9, 3000, 2900, [{ a: 1, lvn: 5 }, { a: 1 }], E('ign', dil([osac(1)], [draw(2)], 'Đưa 1 quái của bạn xuống Mộ', 'Đối thủ rút 2 lá')), E('chose', dmg(200))),
    FU('Siêu Nhân Zarathustra', 'summits', 'Hỏa', 'Hiền Triết', 8, 2900, 2000, [{ a: 1 }, { a: 1 }, {}], FL('twice'), E('chose', pump('self', 200, 0, 'perm'))),
    FU('Socrates Và Platon', 'talk', 'Quang', 'Hiền Triết', 7, 2500, 2500, [{ a: 1 }, { a: 1 }], E('sum', dil([odc(2)], [osac(1)], 'Tự bỏ 2 lá trên tay', 'Đưa 1 quái của bạn xuống Mộ'))),
    FU('Nhân Sư Hỏi Đố', 'greek-sphinx', 'Thổ', 'Linh Thú', 6, 2400, 1900, [{ a: 1 }, {}], E('kill', dil([dmg(600)], [draw(1)], 'Mất 600 LP', 'Đối thủ rút 1 lá'))),
  ],
};
})();

export const bt = (() => {
const a = { a: 1 };
// Bảo Tàng Lúc Nửa Đêm: sao chép bất kỳ quái nào, chép tranh giả, dùng lại Phép.
return {
  key: 'bt', name: 'Bảo Tàng Lúc Nửa Đêm', boss: 'Vincent van Gogh', motif: 'frame', hue: ['#1d3f73', '#ffd24d', '#0a1730'],
  desc: 'Khi đèn tắt, các kiệt tác thức dậy và vẽ lại bất cứ thứ gì chúng nhìn thấy, kể cả trùm của đối thủ.', style: 'Sao chép',
  main: [
    M('Vincent van Gogh', 'large-paint-brush', 'Quang', 'Họa Sĩ', 8, 2600, 2500, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), E('ign', forge('any')), A('others', 200, 0, a), { boss: 1 }),
    M('Rembrandt', 'paint-brush', 'Ám', 'Họa Sĩ', 7, 2500, 2300, E('sum', copyS()), E('kill', forge('any'))),
    M('Michelangelo', 'chisel', 'Thổ', 'Họa Sĩ', 6, 2300, 2300, E('sum', forge('any')), A('mine', 200, 200, { tk: 1 })),
    M('Đội Tuần Đêm', 'lantern', 'Thổ', 'Kiệt Tác', 6, 2200, 2100, FL('taunt'), P(100, 0, 'me', 'm', a)),
    M('Johannes Vermeer', 'window', 'Quang', 'Họa Sĩ', 5, 1900, 2200, E('sum', find({ a: 1, k: 'M', lvx: 4 })), E('ign', copyA('any'))),
    M('Edvard Munch', 'screaming', 'Hỏa', 'Họa Sĩ', 5, 2100, 1700, E('sum', half('to', 'perm'), forge('opp'))),
    M('Nàng Mona Lisa', 'mona-lisa', 'Quang', 'Kiệt Tác', 4, 1500, 1800, E('sum', copyA('opp'))),
    M('Cô Gái Đeo Hoa Tai Ngọc Trai', 'pearl-earring', 'Thủy', 'Kiệt Tác', 4, 1500, 1600, E('ign', copy('any'))),
    M('Bức Chân Dung Tự Họa', 'portrait', 'Phong', 'Kiệt Tác', 1, 0, 0, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('sum', copy('any'))),
    M('Claude Monet', 'lily-pads', 'Thủy', 'Họa Sĩ', 4, 1600, 1500, E('sum', find({ a: 1, k: 'S' }))),
    M('Gustav Klimt', 'nested-hexagons', 'Quang', 'Họa Sĩ', 4, 1500, 1400, E('sum', forge('me'))),
    M('Caravaggio', 'candle-skull', 'Ám', 'Họa Sĩ', 4, 1800, 1000, E('kill', forge('any'))),
    M('Hieronymus Bosch', 'evil-eyes', 'Ám', 'Họa Sĩ', 4, 1400, 1500, E('sum', coin([forge('opp')], [copyA('opp')]))),
    M('Kẻ Trộm Tranh', 'robber-hand', 'Phong', 'Ác Nhân', 3, 1400, 1000, FL('direct'), E('hurt', copyS())),
    M('Người Gác Bảo Tàng', 'flashlight', 'Thổ', 'Anh Hùng', 4, 1100, 2000, FL('taunt'), E('die', find({ a: 1, k: 'M', lvx: 4 }))),
    M('Thần Tự Do Trên Chiến Lũy', 'liberty-wing', 'Hỏa', 'Kiệt Tác', 4, 1700, 1300, P(100, 0, 'me', 'm', {})),
    S('field', 'Đêm Đầy Sao', 'star-formation', A('mine', 100, 100, a), A('mine', 200, 0, { tk: 1 }), E('ign', { disc: 1 }, forge('any'))),
    S('normal', 'Chép Lại Nét Cọ', 'palette', E('act', copyS())),
    S('normal', 'Giá Vẽ Trống', 'easel', E('act', forge('any'), heal(500))),
    S('normal', 'Đấu Giá Kiệt Tác', 'banging-gavel', E('act', { trib: 1 }, draw(2))),
    S('normal', 'Mười Lăm Bông Hướng Dương', 'sunflower', E('act', healP(300, 'me', 'm'), draw(1))),
    S('quick', 'Lớp Sơn Dưới Lớp Sơn', 'paint-bucket', E('act', swapAD('to', 'turn'), pump('mine', 300, 0, 'turn', a))),
    S('equip', 'Khung Tranh Mạ Vàng', 'trophies-shelf', EQ(300, 300, 'once'), { eqF: a }),
    S('normal', 'Vụ Trộm Thế Kỷ', 'balaclava', E('act', { lp: 1500, if: 'lpLess' }, steal({}), forge('any')), { cb: 1 }),
    T('normal', 'Bức Tranh Giả', 'paint-roller', E('act', { on: 'atk' }, negAtk(), forge('any'))),
    T('normal', 'Bản Gốc Ở Đâu?', 'magnifying-glass', E('act', { on: 'sum', f: { an: 1500 } }, forge('opp'), half('summoned', 'next'))),
    T('normal', 'Phiên Bản Lỗi', 'shattered-glass', E('act', { on: 'sum', f: {} }, swapAD('summoned', 'perm'), silence('summoned'))),
    T('counter', 'Chuyên Gia Giám Định', 'lorgnette', E('act', { on: 'chain', f: { k: 'S' }, lp: 700 }, neg(), draw(1))),
    T('normal', 'Báo Động Đỏ', 'cctv-camera', E('act', { trib: 1, tribF: { tk: 1 } }, dest('opp', 'ms', {}, 1), heal(600))),
    T('normal', 'Kiệt Tác Hồi Sinh', 'stone-bust', E('act', ss('g', a), when('lpLess', [forge('any')])), { cb: 1 }),
  ],
  extra: [
    FU('Đêm Hội Của Các Kiệt Tác', 'louvre-pyramid', 'Quang', 'Kiệt Tác', 9, 3000, 2800, [{ a: 1, lvn: 5 }, { a: 1 }], E('ign', forge('any')), A('mine', 300, 0, { tk: 1 }), FL('once')),
    FU('Sự Tạo Dựng Adam', 'pointing', 'Quang', 'Kiệt Tác', 8, 2900, 2500, [{ a: 1 }, { a: 1 }, {}], E('sum', ss('g', a)), E('ign', copyS())),
    FU('Phong Cảnh Nuốt Người Xem', 'monument-valley', 'Thủy', 'Kiệt Tác', 7, 2600, 2200, [{ a: 1 }, { a: 1 }], E('sum', bounce('opp', 'ms', {}, 1)), P(200, 0, 'me', 'm', { tk: 1 })),
    FU('Bức Tranh Biết Nhìn', 'eyeball', 'Ám', 'Kiệt Tác', 6, 2200, 2000, [{ a: 1 }, {}], E('sum', copyA('any')), E('die', forge('any'))),
  ],
};
})();

export const dt = (() => {
const a = { a: 1 };
const S3 = { sin: 3 }, S5 = { sin: 5 };
// Bảy Đại Tội: phạt đối thủ theo chính hành vi của họ.
return {
  key: 'dt', name: 'Bảy Đại Tội', boss: 'Lucifer, Tội Kiêu Ngạo', motif: 'flame', hue: ['#5a0d2e', '#ff9d5c', '#1a0410'],
  desc: 'Bảy ác quỷ rình chờ đối thủ phạm tội. Rút nhiều, đánh nhiều, hồi máu hay ngồi yên đều có cái giá.', style: 'Phạt theo hành vi',
  main: [
    M('Lucifer, Tội Kiêu Ngạo', 'angel-wings', 'Ám', 'Ác Quỷ', 8, 2800, 2400, E('hand', { if: S3 }, ssSelf()), PV('sin', 100), E('ign', { if: S3 }, dest('opp', 'ms', {}, 1)), { boss: 1 }),
    M('Satan, Tội Phẫn Nộ', 'devil-mask', 'Hỏa', 'Ác Quỷ', 7, 2700, 1900, E('oppAtk', sin(1)), E('oAtk2', dest('opp', 'm', {}, 1)), E('hurt', sin(1))),
    M('Mammon, Tội Tham Lam', 'money-stack', 'Thổ', 'Ác Quỷ', 6, 2300, 2000, E('oDraw', sin(1), draw(1)), E('sum', odraw(1), sin(1))),
    M('Leviathan, Tội Đố Kỵ', 'sea-creature', 'Thủy', 'Ác Quỷ', 6, 2400, 2000, E('oFind', sin(1), odisc(1)), E('sum', sin(1))),
    M('Asmodeus, Tội Dục Vọng', 'burning-passion', 'Hỏa', 'Ác Quỷ', 5, 2200, 1700, E('oppSS', sin(1), half('summoned', 'perm'))),
    M('Beelzebub, Tội Phàm Ăn', 'fly', 'Phong', 'Ác Quỷ', 5, 2100, 1900, E('oHeal', sin(1), dmg(600)), E('kill', heal(800))),
    M('Belphegor, Tội Lười Biếng', 'sloth', 'Thổ', 'Ác Quỷ', 4, 1400, 2200, E('oIdle', sin(1), draw(1)), FL('taunt')),
    M('Lilith', 'female-vampire', 'Ám', 'Ác Quỷ', 4, 1900, 1400, E('sum', sin(1), give('to', 'noatk', 'next'))),
    M('Dante Đi Qua Địa Ngục', 'hooded-figure', 'Phong', 'Nhân Vật', 4, 1900, 1600, E('sum', find({ a: 1, k: 'M', lvx: 5 }))),
    M('Vergilius Dẫn Đường', 'primitive-torch', 'Quang', 'Nhân Vật', 3, 1700, 1500, E('sum', find({ a: 1, k: 'S' }))),
    M('Con Rắn Vườn Địa Đàng', 'snake-bite', 'Thổ', 'Linh Thú', 3, 1700, 1200, E('sum', odraw(1), sin(2), draw(1))),
    M('Faust Ký Khế Ước', 'quill-ink', 'Hỏa', 'Nhân Vật', 4, 2000, 1000, E('sum', { lp: 1200 }, sin(1), draw(1))),
    M('Vua Midas Chạm Vàng', 'gold-bar', 'Thổ', 'Đế Vương', 4, 1900, 1500, E('kill', sin(1)), E('oppSpell', dmg(200))),
    M('Phán Quan Minos', 'imp-laugh', 'Ám', 'Ác Quỷ', 5, 2200, 1800, FL('free', 'self', {}, { if: S3 }), E('ign', { if: S3 }, half('to', 'turn'))),
    M('Tiểu Quỷ Xúi Giục', 'evil-fork', 'Hỏa', 'Ác Quỷ', 2, 1400, 700, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('die', sin(1))),
    M('Kẻ Chèo Thuyền Linh Hồn', 'canoe', 'Thủy', 'Yêu', 4, 1800, 1700, PV('sin', 200), E('gy', sin(1))),
    S('field', 'Chín Tầng Địa Ngục', 'inferno-bomb', A('mine', 300, 100, a), E('stby', sin(1)), E('ign', { disc: 1 }, find({ a: 1, k: 'M', lvx: 5 }))),
    S('normal', 'Trái Cấm', 'apple-maggot', E('act', odraw(1), sin(2), draw(2))),
    S('normal', 'Thú Tội', 'kneeling', E('act', dmgSin(200), absolve(2), draw(1))),
    S('normal', 'Khế Ước Với Quỷ', 'tablet', E('act', { lp: 1500 }, find({ a: 1, k: 'M' }), sin(1))),
    S('quick', 'Thì Thầm Cám Dỗ', 'temptation', E('act', sin(1), when(S3, [half('to', 'turn')]))),
    S('normal', 'Bữa Tiệc Của Kẻ Phàm Ăn', 'meal', E('act', heal(900), sin(1), when(S5, [draw(2)]))),
    S('equip', 'Vương Miện Gai', 'spiked-halo', EQ(400, 0), E('eqHurt', sin(1)), { eqF: a }),
    S('normal', 'Phán Xét Cuối Cùng', 'angel-outfit', E('act', { noAtk: 1, if: S5 }, destAll('opp', 'm'), absolve(5)), { cb: 1 }),
    T('normal', 'Cái Giá Của Phẫn Nộ', 'angry-eyes', E('act', { on: 'atk' }, sin(1), half('atker', 'perm'), when(S3, [dest('atker')]))),
    T('normal', 'Lưới Tình', 'chained-heart', E('act', { on: 'sum', f: {} }, sin(1), half('summoned', 'perm'), give('summoned', 'noatk', 'next'))),
    T('counter', 'Kiêu Ngạo Đi Trước Sụp Đổ', 'falling', E('act', { on: 'chain', f: { k: 'any' }, if: S3 }, neg())),
    T('continuous', 'Danh Sách Tội Lỗi', 'checklist', E('oppSpell', sin(1), dmg(200)), E('ign', { self: 'gy' }, dmgSin(200), draw(1))),
    T('normal', 'Bảy Hồi Kèn', 'horn-internal', E('act', { if: { sin: 7 } }, destAll('opp', 'ms'), noAtk())),
    T('normal', 'Thiên Thần Sa Ngã', 'evil-wings', E('act', ss('g', a), sin(1), when('lpLess', [dmgSin(150)])), { cb: 1 }),
  ],
  extra: [
    FU('Bảy Đại Tội Hợp Nhất', 'heptagram', 'Ám', 'Ác Quỷ', 9, 3000, 2600, [{ a: 1, race: 'Ác Quỷ', lvn: 5 }, { a: 1, race: 'Ác Quỷ' }], PV('sin', 150), E('sum', sin(2)), E('ign', { if: S3 }, dest('opp', 'ms', {}, 1))),
    FU('Con Thú Khải Huyền', 'horned-reptile', 'Hỏa', 'Quái Vật', 8, 3000, 2200, [{ a: 1 }, { a: 1 }, {}], FL('all'), E('kill', sin(1))),
    FU('Người Đàn Bà Thành Babylon', 'cleopatra', 'Hỏa', 'Mỹ Nhân', 7, 2500, 2200, [{ a: 1 }, { a: 1 }], E('sum', steal({})), E('oppSS', sin(1))),
    FU('Cỗ Xe Địa Ngục', 'burning-skull', 'Hỏa', 'Ác Quỷ', 6, 2300, 1700, [{ a: 1 }, {}], FL('pierce'), PV('sin', 200)),
  ],
};
})();

export const ta = (() => {
const a = { a: 1 };
const O = (...L) => L.map((e) => UP(e)), N = (...L) => L.map((e) => RV(e)), TA = { tarot: 1 };
const X = (name, icon, attr, lv, atk, def, up, rv, x = {}) => M(name, icon, attr, 'Vận Mệnh', lv, atk, def, O(...up), N(...rv), { ...TA, ...x });
// Ẩn Chính Tarot: đủ 22 lá Ẩn Chính, ra sân xuôi hay ngược là do số phận.
return {
  key: 'ta', name: 'Ẩn Chính Tarot', boss: 'Thế Giới (XXI)', motif: 'star8', hue: ['#5a4a14', '#ffe66b', '#1a1504'],
  desc: 'Hai mươi hai lá Ẩn Chính. Xuôi thì ban phước, ngược thì giáng họa, và bạn có thể bói trước tương lai.', style: 'Xuôi ngược, bói bài',
  main: [
    X('Kẻ Khờ (0)', 'tarot-00-the-fool', 'Phong', 1, 500, 500, [E('ori', ss('d', { a: 1, k: 'M', lvx: 4 }))], [E('ori', draw(1))]),
    X('Nhà Ảo Thuật (I)', 'tarot-01-the-magician', 'Hỏa', 4, 1600, 1300, [E('ori', find({ a: 1, k: 'S' }))], [E('ori', odisc(1))]),
    X('Nữ Tư Tế (II)', 'tarot-02-the-high-priestess', 'Thủy', 4, 1400, 1900, [E('ori', scry('me', 4), draw(1))], [E('ori', scry('opp', 4))]),
    X('Hoàng Hậu (III)', 'tarot-03-the-empress', 'Thổ', 5, 1900, 2300, [E('ori', heal(1500)), A('others', 200, 200, a)], [A('opps', -300, 0)]),
    X('Hoàng Đế (IV)', 'tarot-04-the-emperor', 'Hỏa', 5, 2200, 2000, [A('others', 300, 0, a)], [FL('taunt'), FL('nobd')]),
    X('Giáo Hoàng (V)', 'tarot-05-the-hierophant', 'Thổ', 4, 1500, 1800, [E('ori', find({ a: 1, k: 'M', lvx: 4 }))], [E('ori', silence('opp', {}))]),
    X('Đôi Tình Nhân (VI)', 'tarot-06-the-lovers', 'Phong', 4, 1500, 1600, [E('ori', ss('h', { a: 1, k: 'M', lvx: 5 }))], [E('ori', steal({ ax: 2000 }))]),
    X('Cỗ Xe (VII)', 'tarot-07-the-chariot', 'Thủy', 6, 2300, 1700, [FL('twice')], [FL('pierce'), FL('must')]),
    X('Sức Mạnh (VIII)', 'tarot-08-strength', 'Hỏa', 4, 1700, 1500, [E('ori', pump('mine', 400, 0, 'turn', a))], [E('ori', half('to', 'perm'))]),
    X('Ẩn Sĩ (IX)', 'tarot-09-the-hermit', 'Thổ', 4, 1300, 2000, [FL('notgt'), E('stby', scry('me', 3))], [FL('direct')]),
    X('Bánh Xe Số Phận (X)', 'tarot-10-wheel-of-fortune', 'Hỏa', 4, 1500, 1600, [E('ori', draw(1)), E('ign', rot('t', a))], [E('ori', dmg(500)), E('ign', rot('t', a))]),
    X('Công Lý (XI)', 'tarot-11-justice', 'Phong', 4, 1600, 1700, [E('ori', dest('opp', 's', {}, 1))], [E('oppSS', dmg(400))]),
    X('Người Treo Ngược (XII)', 'tarot-12-the-hanged-man', 'Thủy', 3, 900, 1900, [E('die', draw(2))], [E('ori', rot('mine', a))]),
    X('Thần Chết (XIII)', 'tarot-13-death', 'Ám', 7, 2500, 1800, [E('ori', ss('g', a))], [E('ori', dest('opp', 'm', {}, 1))]),
    X('Tiết Độ (XIV)', 'tarot-14-temperance', 'Thủy', 4, 1400, 1800, [E('stby', heal(800))], [E('ign', swapAD('ta', 'turn'))]),
    X('Ác Quỷ (XV)', 'tarot-15-the-devil', 'Ám', 6, 2300, 1900, [E('ori', { lp: 1200 }, steal({}))], [E('ori', odisc(1), dmg(300))]),
    X('Tòa Tháp (XVI)', 'tarot-16-the-tower', 'Hỏa', 5, 2100, 1000, [E('ori', dest('opp', 'ms', {}, 1))], [E('ori', dmg(700))]),
    X('Ngôi Sao (XVII)', 'tarot-17-the-star', 'Quang', 3, 1100, 1500, [E('ori', heal(800), fate())], [E('ori', bounce('opp', 's', {}, 1))]),
    X('Mặt Trăng (XVIII)', 'tarot-18-the-moon', 'Ám', 4, 1600, 1400, [E('ori', hide('opp', {}, 1))], [E('ori', turnPos('opp', {}, 1))]),
    X('Mặt Trời (XIX)', 'tarot-19-the-sun', 'Quang', 6, 2200, 2200, [A('mine', 300, 0, a), E('stby', heal(500))], [E('ori', half('to', 'perm'), dmg(300))]),
    X('Phán Xét (XX)', 'tarot-20-judgement', 'Quang', 7, 2400, 2400, [E('ori', recall({}))], [E('ori', ban('opp', 'ms', {}, 1))]),
    M('Thế Giới (XXI)', 'tarot-21-the-world', 'Quang', 'Vận Mệnh', 8, 2700, 2600, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), O(E('ori', draw(2)), FL('noed')), N(E('ori', bounce('opp', 'ms', {}, 2)), FL('all')), E('ign', rot('t', a)), { ...TA, boss: 1 }),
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
})();

export const nv = (() => {
const a = { a: 1 };
const ML = (n) => ({ mel: n });
const NS = (nt, name, icon, attr, lv, atk, def, ...fx) => { const x = fx.length && !fx[fx.length - 1].t && !Array.isArray(fx[fx.length - 1]) ? fx.pop() : {}; return M(name, icon, attr, 'Nhạc Sĩ', lv, atk, def, ...fx, { nt, ...x }); };
const NN = (nt, d) => ({ ...d, nt });
// Nhạc Viện Bất Tử: đánh lá theo đúng thứ tự nốt để nối dài giai điệu rồi tung cao trào.
return {
  key: 'nv', name: 'Nhạc Viện Bất Tử', boss: 'Ludwig van Beethoven', motif: 'staff', hue: ['#3d1f52', '#ffd9a0', '#130a1d'],
  desc: 'Mỗi lá là một nốt nhạc. Đánh từ nốt thấp lên nốt cao để nối dài giai điệu, rồi kết bằng một cao trào.', style: 'Giai điệu, chuỗi lá',
  main: [
    NS(7, 'Ludwig van Beethoven', 'piano-keys', 'Hỏa', 8, 2700, 2500, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), PV('mel', 200), FL('noed', 'self', {}, { if: ML(3) }), E('ign', { if: ML(3) }, dest('opp', 'ms', {}, 1)), { boss: 1 }),
    NS(6, 'Johann Sebastian Bach', 'pipe-organ', 'Quang', 7, 2500, 2600, E('sum', mel(2)), E('note', pump('mine', 200, 0, 'turn', a))),
    NS(5, 'Wolfgang Amadeus Mozart', 'g-clef', 'Quang', 6, 2400, 2100, E('sum', find({ a: 1, k: 'M', lvx: 4 })), E('note', draw(1))),
    NS(6, 'Richard Wagner', 'trumpet', 'Hỏa', 6, 2500, 1900, E('sum', when(ML(2), [dest('opp', 'm', {}, 1)]))),
    NS(4, 'Pyotr Tchaikovsky', 'harp', 'Thủy', 5, 2300, 2000, E('sum', when(ML(2), [bounce('opp', 'm', {}, 1)]))),
    NS(1, 'Antonio Vivaldi', 'double-quaver', 'Phong', 4, 1700, 1400, E('sum', find({ a: 1, k: 'S' }))),
    NS(2, 'Joseph Haydn', 'clarinet', 'Phong', 4, 1800, 1600, E('sum', when(ML(2), [draw(1)]))),
    NS(3, 'Franz Schubert', 'music-spell', 'Thủy', 4, 1700, 1500, E('sum', ss('h', { a: 1, k: 'M', lvx: 4 }))),
    NS(4, 'Frédéric Chopin', 'pianist', 'Thủy', 4, 1800, 1300, E('note', heal(600)), E('sum', when(ML(3), [half('to', 'perm')]))),
    NS(5, 'Niccolò Paganini', 'viola', 'Ám', 4, 1800, 900, FL('twice', 'self', {}, { if: ML(3) })),
    NS(6, 'Franz Liszt', 'grand-piano', 'Hỏa', 4, 1700, 1500, PV('mel', 300)),
    NS(7, 'Giuseppe Verdi', 'sing', 'Hỏa', 4, 1700, 1500, E('sum', when(ML(3), [climax(300)]))),
    NS(1, 'Clara Schumann', 'musical-score', 'Quang', 3, 1600, 1500, E('sum', find({ a: 1, k: 'M', lvx: 4 }))),
    NS(2, 'Cây Sáo Thần', 'flute', 'Phong', 3, 1600, 1000, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('die', mel(1))),
    NS(3, 'Hồ Thiên Nga', 'swan', 'Thủy', 4, 1700, 1900, E('sum', give('to', 'noatk', 'next')), FL('once', 'self', {}, { if: ML(2) })),
    NS(5, 'Bóng Ma Nhà Hát', 'curly-mask', 'Ám', 4, 1800, 1400, E('sum', when(ML(3), [steal({ ax: 2500 })])), FL('shy')),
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
})();

export const pt = (() => {
const a = { a: 1 };
const VT = { name: 'Quân Viện Trợ', icon: 'mounted-knight', atk: 1500, def: 1000, lv: 4, attr: 'Thổ', race: 'Chiến Tướng' };
const has = (nm) => ({ have: ['me', 'm', { nm }] });
// Phiên Tòa Lịch Sử: tội nhân mạnh vượt Cấp nhưng mang tiền thưởng trên đầu. Giữ được thì tiêu, mất thì đối thủ lĩnh.
return {
  key: 'pt', name: 'Phiên Tòa Lịch Sử', boss: 'Nero, Kẻ Ngắm Rome Cháy', motif: 'scales', hue: ['#4a3524', '#f0b45c', '#150d07'],
  desc: 'Những tội nhân khét tiếng, mạnh vượt Cấp nhưng bị truy nã. Tiền thưởng trên đầu họ là vũ khí của bạn, hoặc là quà cho đối thủ.', style: 'Truy nã, liều lĩnh',
  main: [
    M('Nero, Kẻ Ngắm Rome Cháy', 'laurel-crown', 'Hỏa', 'Đế Vương', 8, 2800, 2200, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), PB(100), E('ign', { bty: 2 }, dest('opp', 'ms', {}, 1)), { boss: 1, wt: 2 }),
    M('Vlad, Kẻ Xiên Người', 'crowned-skull', 'Ám', 'Đế Vương', 7, 2600, 2100, E('kill', dmg(500)), PB(100), { wt: 2 }),
    M('Hoàng Đế Caligula', 'roman-toga', 'Hỏa', 'Đế Vương', 7, 2700, 1800, E('sum', give('to', 'noatk', 'next'), odisc(1)), { wt: 2 }),
    M('Nữ Bá Tước Báthory', 'blood', 'Ám', 'Quý Tộc', 6, 2200, 2100, FL('drain'), E('ign', { trib: 1, tribF: a }, heal(1200), draw(1)), { wt: 1 }),
    M('Rasputin, Kẻ Không Chịu Chết', 'wizard-face', 'Ám', 'Ác Nhân', 6, 2100, 2200, FL('once'), E('sum', silence('opp', {})), { wt: 1 }),
    M('Al Capone', 'cigar', 'Hỏa', 'Ác Nhân', 5, 2200, 1600, E('sum', find({ a: 1, k: 'S' })), E('ign', { bty: 2 }, draw(2)), { wt: 1 }),
    M('Jack the Ripper', 'stiletto', 'Ám', 'Ác Nhân', 5, 2200, 1000, FL('notgt'), E('hurt', odisc(1)), { wt: 2 }),
    M('Judas Iscariot', 'coins', 'Ám', 'Ác Nhân', 4, 1900, 1000, E('sum', draw(1), later(2, [perish()])), { wt: 1 }),
    M('Marcus Brutus', 'daggers', 'Quang', 'Quý Tộc', 4, 1900, 1200, E('ign', { trib: 1, tribF: a }, dest('opp', 'm', {}, 1)), { wt: 1 }),
    M('Tần Cối', 'scroll-unfurled', 'Ám', 'Quý Tộc', 4, 1500, 1800, E('sum', silence('opp', {}), half('last', 'turn')), { wt: 1 }),
    M('Trần Ích Tắc', 'hidden', 'Thủy', 'Quý Tộc', 4, 1400, 1000, E('sum', draw(1)), E('ign', defect(2)), { wt: 1 }),
    M('Lê Chiêu Thống', 'throne-king', 'Thổ', 'Đế Vương', 4, 1400, 1500, E('sum', tok(1, VT)), { wt: 1 }),
    M('Bonnie Parker', 'pistol-gun', 'Hỏa', 'Ác Nhân', 4, 1800, 1200, E('sum', find({ nm: 'Clyde Barrow' })), A('self', 500, 0, {}, { if: has('Clyde Barrow') }), { wt: 1 }),
    M('Clyde Barrow', 'revolver', 'Hỏa', 'Ác Nhân', 4, 1700, 1100, E('hurt', draw(1)), A('self', 500, 0, {}, { if: has('Bonnie Parker') }), { wt: 1 }),
    M('Victor Lustig', 'swap-bag', 'Phong', 'Ác Nhân', 3, 1300, 1200, E('sum', loot(1)), E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), { wt: 1 }),
    M('Charles Ponzi', 'money-stack', 'Phong', 'Ác Nhân', 3, 1100, 1500, E('sum', draw(2), later(2, [disc(2)])), { wt: 1 }),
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
})();

export const kl = (() => {
const a = { a: 1 };
const TRUNG = { name: 'Trứng Khủng Long', icon: 'egg-pod', atk: 0, def: 500, lv: 1, attr: 'Thổ', race: 'Khủng Long' };
const EV = (n = 2) => E('stby', evo(n)); // sống đến lượt sau thì tiến hóa
// Kỷ Nguyên Khủng Long: quái nhỏ sống qua lượt thì tiến hóa thành quái lớn hơn.
return {
  key: 'kl', name: 'Kỷ Nguyên Khủng Long', boss: 'T-Rex, Bạo Chúa Tiền Sử', motif: 'claw', hue: ['#56661c', '#ffab5e', '#1a2008'],
  desc: 'Quái nhỏ sống sót qua mỗi lượt sẽ tiến hóa lớn dần, cho đến khi bạo chúa xuất hiện.', style: 'Tiến hóa, đánh thẳng',
  main: [
    M('T-Rex, Bạo Chúa Tiền Sử', 'dinosaur-rex', 'Hỏa', 'Khủng Long', 8, 3000, 2000, E('hand', { trib: 1, tribF: { a: 1, lvn: 4 }, if: 'oppM' }, ssSelf()), FL('pierce'), E('evod', dest('opp', 'm', {}, 1)), { boss: 1 }),
    M('Spinosaurus Đầm Lầy', 'dimetrodon', 'Thủy', 'Khủng Long', 7, 2800, 1900, FL('all')),
    M('Megalodon Khổng Lồ', 'shark-fin', 'Thủy', 'Khủng Long', 7, 2700, 1800, E('sum', bounce('opp', 'ms', {}, 1))),
    M('Triceratops Húc Vạn Quân', 'triceratops-head', 'Thổ', 'Khủng Long', 6, 2300, 2200, FL('pierce'), EV()),
    M('Brachiosaurus Cổ Dài', 'sauropod-head', 'Thổ', 'Khủng Long', 6, 2200, 2800, FL('taunt'), E('stby', heal(600))),
    M('Raptor Đầu Đàn', 'velociraptor', 'Phong', 'Khủng Long', 6, 2200, 1400, FL('twice'), E('evod', ss('g', { a: 1, lvx: 4 }))),
    M('Stegosaurus Lưng Gai', 'stegosaurus-scales', 'Thổ', 'Khủng Long', 5, 2000, 2400, E('atkd', half('atker', 'turn')), EV()),
    M('Plesiosaurus Cổ Rắn', 'plesiosaurus', 'Thủy', 'Khủng Long', 5, 2100, 1700, E('sum', bounce('opp', 's', {}, 1)), EV()),
    M('Raptor Săn Mồi', 'ninja-velociraptor', 'Phong', 'Khủng Long', 4, 1900, 1000, E('evod', draw(1)), EV()),
    M('Ankylosaurus Đuôi Chùy', 'spiked-tail', 'Thổ', 'Khủng Long', 4, 1700, 2000, FL('once'), EV()),
    M('Pteranodon Lượn Trời', 'pterodactylus', 'Phong', 'Khủng Long', 4, 1700, 1000, FL('direct'), E('hurt', heal(500))),
    M('Dilophosaurus Phun Độc', 'lizard-tongue', 'Ám', 'Khủng Long', 4, 1900, 1200, E('sum', half('to', 'turn')), EV()),
    M('Khủng Long Mẹ Ấp Trứng', 'nest-eggs', 'Thổ', 'Khủng Long', 4, 1700, 1700, E('sum', tok(1, TRUNG)), E('die', find({ a: 1, k: 'M', lvx: 4 }))),
    M('Raptor Con', 'velociraptor-tracks', 'Phong', 'Khủng Long', 2, 1200, 600, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), EV()),
    M('Khủng Long Con Háu Đói', 'parasaurolophus', 'Thổ', 'Khủng Long', 2, 1200, 900, E('sum', find({ a: 1, k: 'M', lvx: 4 })), EV()),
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
})();
