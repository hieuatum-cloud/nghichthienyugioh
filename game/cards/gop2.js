import { A, DA, DY, E, EQ, FL, FU, LG, LI, M, NI, P, PAIR, S, SAN, T, TC, among, bind, blink, bounce, brawl, copyA, ctr, dest, destAll, dice, dig, dil, disc, dmg, dmgAtk, dmgP, draw, dusk, extraNS, fetch, find, flipF, foist, forge, give, grow, half, hang, haunt, heal, hide, lang, lastone, later, lock, lose, mill, neg, negAtk, odc, odisc, one, opick, osac, peek, perish, pump, refuel, rice, rndm, sacAll, salv, san, scry, silence, sing, slide, spy, ss, ssSelf, steal, step, swapAD, tok, tuck, turnPos, veer, when, whim, wither } from '../dsl.js';
const a = { a: 1 };

// ---------- Làng Ma Sói: cả trận có ngày và đêm, cứ 2 lượt lại đổi ----------
export const ms = (() => {
  const W = { race: 'Ma Sói' }, D = { race: 'Dân Làng' };
  return {
    key: 'ms', name: 'Làng Ma Sói', boss: 'Ma Sói Đầu Đàn', motif: 'moon', hue: ['#2b3357', '#f0cd7a', '#0a0d1c'],
    desc: 'Ngày và đêm luân phiên. Đêm xuống thì Sói mạnh lên đi cắn, trời sáng thì dân làng bỏ phiếu treo cổ.', style: 'Ngày đêm, vai trò',
    main: [
      M('Ma Sói Đầu Đàn', 'werewolf', 'Ám', 'Ma Sói', 8, 2700, 2200, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), NI(A('mine', 300, 0, W)), NI(FL('all')), E('kill', draw(1)), { boss: 1 }),
      M('Sói Nguyền', 'wolf-head', 'Ám', 'Ma Sói', 6, 2100, 1700, NI(E('ign', steal({ lvx: 4 }))), E('sum', silence('opp', {}))),
      M('Ma Sói Cô Độc', 'wolf-howl', 'Ám', 'Ma Sói', 5, 2100, 1300, NI(FL('twice'))),
      M('Bán Sói', 'claws', 'Ám', 'Ma Sói', 4, 1700, 1500, E('atkd', pump('self', 500, 0, 'perm'))),
      M('Sói Đội Lốt Cừu', 'sheep', 'Ám', 'Ma Sói', 4, 1700, 1300, DY(FL('shy')), NI(A('self', 500, 0))),
      M('Sói Con', 'fox-head', 'Ám', 'Ma Sói', 3, 1400, 900, E('die', pump('mine', 500, 0, 'next', W))),
      M('Kẻ Phản Bội', 'hood', 'Ám', 'Dân Làng', 4, 1500, 1100, E('sum', find({ k: 'M', race: 'Ma Sói', lvx: 4 }))),
      M('Trưởng Làng', 'crown', 'Quang', 'Dân Làng', 5, 1800, 2200, A('others', 0, 300, a), DY(E('ign', hang()))),
      M('Tiên Tri', 'crystal-ball', 'Quang', 'Dân Làng', 4, 1500, 1700, E('sum', peek()), E('ign', spy())),
      M('Phù Thủy Hai Bình', 'witch-flight', 'Phong', 'Dân Làng', 4, 1100, 1700, E('sum', ctr(2)), E('ign', { ctr: 1 }, one([ss('g', { a: 1, lvx: 4 })], [dest('opp', 'm', {}, 1)]))),
      M('Thợ Săn Làng Sói', 'crossbow', 'Thổ', 'Dân Làng', 4, 1800, 1300, E('die', dest('opp', 'm', {}, 1))),
      M('Thần Tình Yêu Cupid', 'cupidon-arrow', 'Quang', 'Dân Làng', 3, 1000, 1500, E('sum', bind())),
      M('Người Bảo Vệ', 'shield', 'Thổ', 'Dân Làng', 4, 1300, 2100, E('ign', give('t', 'once', 'next', a))),
      M('Già Làng', 'wizard-face', 'Thổ', 'Dân Làng', 3, 700, 1700, FL('once'), E('die', draw(1))),
      M('Cô Bé Hé Mắt', 'baby-face', 'Quang', 'Dân Làng', 2, 700, 1000, FL('shy'), E('sum', peek()), NI(E('ign', scry('opp', 3)))),
      M('Kẻ Chán Đời', 'despair', 'Phong', 'Dân Làng', 2, 800, 400, E('die', draw(1), odisc(1))),
      S('field', 'Ngôi Làng Dưới Trăng', 'medieval-village-01', NI(A('mine', 400, 0, W)), DY(A('mine', 300, 300, D)), E('ign', dusk('x'))),
      S('quick', 'Trăng Tròn', 'moon-orbit', E('act', dusk('n'), pump('mine', 500, 0, 'turn', W))),
      S('quick', 'Gà Gáy Sáng', 'rooster', E('act', dusk('d'), heal(800), draw(1))),
      S('normal', 'Biểu Quyết Treo Cổ', 'hanging-sign', E('act', { lp: 700, if: 'oppM' }, hang(), draw(1))),
      S('normal', 'Phát Bài Vai Trò', 'card-random', E('act', find({ a: 1, k: 'M' }))),
      S('normal', 'Bình Cứu Sinh', 'round-potion', E('act', ss('g', a), heal(500))),
      S('equip', 'Viên Đạn Bạc', 'silver-bullet', EQ(500, 0, 'pierce'), E('eqKill', dmg(400))),
      S('continuous', 'Đêm Nay Ai Chết?', 'moon', E('night', dmg(500)), E('day', heal(700))),
      S('normal', 'Đại Thảm Sát Đêm Trăng', 'blood', E('act', { if: ['lpLess', { have: ['me', 'm', W] }], noAtk: 1 }, dusk('n'), destAll('opp', 'm')), { cb: 1 }),
      T('normal', 'Cả Làng Nhắm Mắt', 'sleepy', E('act', { on: 'atk' }, negAtk(1), dusk('n'))),
      T('normal', 'Lời Nói Dối Của Sói', 'liar', E('act', { on: 'sum', f: {} }, half('summoned', 'perm'), silence('summoned'))),
      T('normal', 'Ai Là Sói?', 'uncertainty', E('act', dil([osac(1)], [odc(2)], 'Đưa 1 quái của bạn xuống Mộ', 'Tự bỏ 2 lá trên tay'))),
      T('normal', 'Bẫy Của Thợ Săn', 'mantrap', E('act', { on: 'atk' }, dest('atker'))),
      T('counter', 'Bị Cáo Không Được Nói', 'silenced', E('act', { on: 'chain', f: { k: 'any' }, lp: 1200 }, neg())),
    ],
    extra: [
      FU('Ma Sói Trăng Máu', 'evil-moon', 'Ám', 'Ma Sói', 9, 3200, 2300, [{ race: 'Ma Sói', lvn: 5 }, W], E('sum', dusk('n')), FL('pierce'), NI(FL('twice'))),
      FU('Hội Đồng Làng', 'discussion', 'Quang', 'Dân Làng', 8, 2700, 2900, [a, a, {}], A('others', 300, 300), E('ign', hang())),
      FU('Phù Thủy Rừng Già', 'cauldron', 'Phong', 'Dân Làng', 7, 2300, 2300, [a, a], E('ign', one([ss('g', a)], [dest('opp', 'm', {}, 1)]))),
      FU('Đôi Tình Nhân Bị Nguyền', 'chained-heart', 'Ám', 'Ma Sói', 6, 2400, 1800, [a, {}], E('sum', bind()), E('die', dest('opp', 'm', {}, 1))),
    ],
  };
})();

// ---------- Đồ Vật Bị Nguyền: thả vật nguyền sang sân đối thủ ----------
export const dn = (() => {
  const V = { k: 'M', race: 'Vật Nguyền', lvx: 4 }, GV = { gv: 1 }, IT = [FL('noatk'), FL('stuck'), E('ign', { lp: 800 }, perish())], X = { cur: 1 };
  return {
    key: 'dn', name: 'Đồ Vật Bị Nguyền', boss: 'Viên Kim Cương Hope', motif: 'eye', hue: ['#33234a', '#8fe8cc', '#0d0717'],
    desc: 'Gửi những món đồ bị nguyền sang nhà đối thủ và ngồi xem họ gặp hạn. Vật nguyền chiếm chỗ, hút LP và phá bài của người đang giữ.', style: 'Gửi vật nguyền, bào mòn',
    main: [
      M('Viên Kim Cương Hope', 'cut-diamond', 'Thủy', 'Vật Nguyền', 8, 2600, 2500, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), P(300, 0, 'opp', 'm', GV), E('ign', foist('hg', V)), { boss: 1 }),
      M('Kiếm Quỷ Muramasa', 'katana', 'Hỏa', 'Vật Nguyền', 5, 2100, 1300, P(200, 0, 'opp', 'm', GV), E('kill', heal(500))),
      M('Con Tàu Mary Celeste', 'galleon', 'Thủy', 'Vật Nguyền', 6, 2000, 2300, E('sum', bounce('opp', 'm', {}, 1))),
      M('Người Băng Ötzi', 'frozen-body', 'Thủy', 'Vật Nguyền', 6, 2100, 2000, E('die', dest('opp', 'm', {}, 1)), E('grave', { banG: 3 }, ssSelf())),
      M('Búp Bê Robert', 'android-mask', 'Ám', 'Vật Nguyền', 3, 300, 900, E('hand', haunt(), draw(1)), E('stby', lose(500)), IT, X),
      M('Ghế Tử Thần Busby', 'wooden-chair', 'Thổ', 'Vật Nguyền', 2, 0, 1200, E('hand', haunt(), draw(1)), E('mySum', { f: {} }, lose(500)), IT, X),
      M('Bình Cổ Basano', 'amphora', 'Thổ', 'Vật Nguyền', 2, 100, 1000, E('hand', haunt(), draw(1)), E('stby', disc(1)), IT, X),
      M('Hộp Dybbuk', 'locked-chest', 'Ám', 'Vật Nguyền', 3, 0, 1500, E('hand', haunt(), draw(1)), A('others', -500, 0), IT, X),
      M('Búp Bê Okiku', 'ghost', 'Ám', 'Vật Nguyền', 2, 200, 800, E('hand', haunt(), draw(1)), E('stby', grow(200)), IT, X),
      M('Chiếc Porsche Little Bastard', 'city-car', 'Hỏa', 'Vật Nguyền', 4, 1500, 600, E('hand', haunt(), draw(1)), E('die', lose(1000)), IT, X),
      M('Tranh Cậu Bé Khóc', 'portrait', 'Hỏa', 'Vật Nguyền', 3, 0, 1300, E('hand', haunt(), draw(1)), E('stby', mill(3)), IT, X),
      M('Số Điện Thoại 0888 888 888', 'candlestick-phone', 'Phong', 'Vật Nguyền', 1, 0, 600, E('hand', haunt(), draw(1)), E('mySpell', lose(600)), IT, X),
      M('Người Giữ Kho Đồ Cổ', 'key', 'Quang', 'Nhà Sưu Tầm', 4, 1500, 1800, E('sum', find(V))),
      M('Kẻ Buôn Đồ Ma Ám', 'swap-bag', 'Ám', 'Nhà Sưu Tầm', 4, 1700, 1300, E('nsum', foist('d', { k: 'M', race: 'Vật Nguyền', lvx: 3 }))),
      M('Bà Đồng Gọi Hồn', 'extra-lucid', 'Ám', 'Nhà Sưu Tầm', 4, 1400, 1700, E('ign', foist('g', V))),
      M('Nhà Ngoại Cảm', 'third-eye', 'Quang', 'Nhà Sưu Tầm', 3, 1300, 1500, E('sum', spy(), heal(400))),
      M('Tên Trộm Mộ Xui Xẻo', 'dig-dug', 'Thổ', 'Nhà Sưu Tầm', 4, 1800, 1000, E('hurt', odisc(1))),
      S('field', 'Bảo Tàng Đồ Vật Bị Nguyền', 'greek-temple', A('mine', 200, 200, a), E('stby', dmgP(200, 'opp', 'm', GV)), E('ign', { disc: 1 }, find(V))),
      S('normal', 'Gói Hàng Không Người Gửi', 'cardboard-box', E('act', foist('d', V))),
      S('normal', 'Đấu Giá Lúc Nửa Đêm', 'banging-gavel', E('act', { if: { have: ['opp', 'm', GV] } }, draw(2), lose(500))),
      S('continuous', 'Lời Nguyền Lan Rộng', 'virus', E('stby', dmgP(300, 'opp', 'm', GV)), A('opps', -100, 0)),
      S('quick', 'Thu Hồi Tang Vật', 'return-arrow', E('act', { if: { have: ['opp', 'm', GV] } }, bounce('opp', 'm', GV, 1), draw(1), heal(600))),
      S('equip', 'Nhẫn Nguyền Valentino', 'ring', EQ(700, 0), E('stby', lose(300)), { eqF: a }),
      S('normal', 'Nghi Lễ Trừ Tà', 'holy-symbol', E('act', { lp: 1200 }, dest('opp', 'ms', {}, 1))),
      S('normal', 'Mọi Lời Nguyền Ứng Nghiệm', 'skull-with-syringe', E('act', { if: ['lpLess', { have: ['opp', 'm', GV] }] }, destAll('opp', 'm'), dmg(500)), { cb: 1 }),
      T('normal', 'Đừng Mở Chiếc Hộp', 'open-treasure-chest', E('act', { on: 'sum', f: { an: 1500 } }, dest('summoned'))),
      T('normal', 'Món Quà Quay Lại', 'gift-trap', E('act', { on: 'atk' }, negAtk(), foist('hg', V))),
      T('normal', 'Nhìn Gương Lúc Nửa Đêm', 'mirror-mirror', E('act', { on: 'atk' }, half('atker', 'perm'), give('atker', 'noatk', 'next'))),
      T('normal', 'Chuỗi Cái Chết Bí Ẩn', 'coffin', E('act', dest('opp', 'm', {}, 1), dmgP(200, 'opp', 'm', GV))),
      T('counter', 'Ai Chạm Vào Cũng Chết', 'poison-bottle', E('act', { on: 'chain', f: { k: 'any' }, lp: 1200 }, neg())),
    ],
    extra: [
      FU('Triển Lãm Tử Thần', 'grim-reaper', 'Ám', 'Vật Nguyền', 9, 2800, 2800, [{ a: 1, lvn: 5 }, a], E('ign', foist('hdg', V)), E('stby', dmgP(300, 'opp', 'm', GV))),
      FU('Quan Tài Công Chúa Amen-Ra', 'sarcophagus', 'Ám', 'Vật Nguyền', 8, 2800, 2600, [a, a, {}], E('sum', dest('opp', 'ms', {}, 1)), E('die', foist('g', V))),
      FU('Dinh Thự Winchester', 'haunting', 'Thổ', 'Vật Nguyền', 7, 2300, 3000, [a, a], FL('nobd'), E('ign', hide('opp', {}, 1))),
      FU('Đoàn Tàu Ma', 'steam-locomotive', 'Hỏa', 'Vật Nguyền', 6, 2500, 1700, [a, {}], FL('pierce'), E('kill', foist('g', V))),
    ],
  };
})();

// ---------- Võ Đài Huyền Thoại: thế võ Cương, Nhu, Khí khắc nhau ----------
export const vd = (() => {
  const V = { vs: 1 };
  return {
    key: 'vd', name: 'Võ Đài Huyền Thoại', boss: 'Miyamoto Musashi', motif: 'fist', hue: ['#7a2f1a', '#ffd98a', '#1c0905'],
    desc: 'Các tông sư võ thuật mọi thời đại. Chọn thế Cương, Nhu hay Khí để khắc chế đối thủ trong từng trận đấu tay đôi.', style: 'Đấu tay đôi, khắc thế',
    main: [
      M('Miyamoto Musashi', 'crossed-swords', 'Hỏa', 'Võ Sư', 8, 2800, 2200, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), FL('twice'), E('kill', pump('self', 200, 0, 'perm')), { boss: 1, ...V }),
      M('Trương Tam Phong', 'yin-yang', 'Thủy', 'Võ Sư', 7, 2400, 2700, TC(2, FL('nobd')), E('atkd', half('atker', 'next')), V),
      M('Bồ Đề Đạt Ma', 'meditation', 'Quang', 'Võ Sư', 7, 2500, 2600, E('sum', draw(1)), TC(3, E('ign', heal(900))), V),
      M('Hoàng Phi Hồng', 'high-kick', 'Quang', 'Võ Sư', 6, 2400, 2000, E('ign', give('to', 'nopos', 'next'), pump('last', -500, -500, 'next')), E('kill', heal(600)), V),
      M('Hoắc Nguyên Giáp', 'fist', 'Hỏa', 'Võ Sư', 5, 2200, 1700, P(200, 0, 'opp', 'm'), V),
      M('Diệp Vấn', 'punch-blast', 'Thổ', 'Võ Sư', 5, 2200, 2000, FL('all'), V),
      M('Hồng Hy Quan', 'spears', 'Hỏa', 'Võ Sư', 5, 2200, 1800, E('die', ss('hd', { a: 1, k: 'M', lvx: 4 })), V),
      M('Milo Xứ Croton', 'strong-man', 'Thổ', 'Võ Sư', 5, 2500, 1200, FL('pierce'), V),
      M('Phương Thế Ngọc', 'high-punch', 'Hỏa', 'Võ Sư', 4, 1700, 1200, E('hurt', draw(1)), V),
      M('Nghiêm Vịnh Xuân', 'palm', 'Phong', 'Võ Sư', 4, 1600, 1700, E('sum', find({ a: 1, k: 'M', lvx: 4 })), V),
      M('Ngũ Mai Sư Thái', 'prayer', 'Phong', 'Võ Sư', 4, 1400, 2000, E('sum', salv({ a: 1, k: 'M' })), V),
      M('Tomoe Gozen', 'sword-clash', 'Phong', 'Võ Sư', 4, 1900, 1300, E('kill', heal(500)), V),
      M('Nai Khanomtom', 'leg', 'Hỏa', 'Võ Sư', 4, 1700, 1400, E('kill', pump('self', 300, 0, 'perm')), V),
      M('Kanō Jigorō', 'falling', 'Thủy', 'Võ Sư', 4, 1500, 1900, E('atkd', bounce('atker')), V),
      M('Ueshiba Morihei', 'cycle', 'Phong', 'Võ Sư', 4, 1300, 2100, E('atkd', turnPos('atker'), give('atker', 'noatk', 'next')), V),
      M('Thập Bát Đồng Nhân', 'bo', 'Thổ', 'Võ Sư', 4, 1200, 2200, FL('taunt'), V),
      M('Võ Sinh Nhập Môn', 'black-belt', 'Quang', 'Võ Sư', 2, 900, 900, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf()), E('die', draw(1)), V),
      S('field', 'Lôi Đài Sinh Tử', 'boxing-ring', A('mine', 300, 200, a), E('ign', { disc: 1 }, find({ a: 1, k: 'M', lvx: 5 }))),
      S('normal', 'Bí Kíp Thất Truyền', 'secret-book', E('act', find({ a: 1, k: 'M' }))),
      S('normal', 'Bái Sư Học Đạo', 'teacher', E('act', ss('h', { a: 1, k: 'M', lvx: 5 }), draw(1))),
      S('continuous', 'Luyện Công Mười Năm', 'mountain-climbing', E('stby', pump('mine', 100, 100, 'perm', a), heal(300))),
      S('quick', 'Đả Thông Kinh Mạch', 'enlightenment', E('act', pump('t', 800, 0, 'turn', a), give('last', 'nobd', 'turn'))),
      S('equip', 'Côn Nhị Khúc', 'nunchaku', EQ(300, 0, 'twice'), { eqF: a }),
      S('normal', 'Thách Đấu Tay Đôi', 'duel', E('act', { if: { have: ['me', 'm', a] } }, brawl())),
      S('normal', 'Quyết Chiến Trên Đỉnh Núi', 'mountaintop', E('act', { if: ['lpLess', { have: ['me', 'm', a] }] }, lastone(), heal(1000)), { cb: 1 }),
      T('normal', 'Lấy Nhu Thắng Cương', 'boot-kick', E('act', { on: 'atk' }, swapAD('atker', 'turn'), pump('atker', -500, 0, 'turn'))),
      T('normal', 'Tá Lực Đả Lực', 'shield-bounces', E('act', { on: 'atk' }, negAtk(), dmgAtk())),
      T('normal', 'Điểm Huyệt', 'hypodermic-test', E('act', { on: 'sum', f: {} }, give('summoned', 'noatk', 'next'), silence('summoned'), half('summoned', 'next'))),
      T('normal', 'Khinh Công Thủy Thượng Phiêu', 'jump-across', E('act', { on: 'atk' }, negAtk(1), draw(1))),
      T('counter', 'Thân Kinh Bách Chiến', 'scar-wound', E('act', { on: 'chain', f: { k: 'any' }, lp: 1200 }, neg())),
    ],
    extra: [
      FU('Long Tranh Hổ Đấu', 'dragon-head', 'Hỏa', 'Võ Sư', 9, 3200, 2600, [{ a: 1, lvn: 5 }, a], FL('twice'), E('hurt', draw(1)), V),
      FU('Thiếu Lâm Tự', 'temple-gate', 'Quang', 'Võ Sư', 8, 2700, 3000, [a, a, {}], A('others', 400, 0, a), E('ign', brawl()), V),
      FU('Vịnh Xuân Song Đao', 'daggers', 'Phong', 'Võ Sư', 7, 2600, 2000, [a, a], FL('all'), E('kill', heal(500)), V),
      FU('Túy Quyền', 'beer-stein', 'Thủy', 'Võ Sư', 6, 2400, 1800, [a, {}], E('ign', dice([pump('self', 300, 0, 'turn')], [pump('self', 700, 0, 'turn')], [pump('self', 1000, 0, 'turn'), draw(1)])), V),
    ],
  };
})();

// ---------- Bão Thép: ba quân chủng hiệp đồng ----------
export const qs = (() => {
  const L = { race: 'Lục Quân' }, H = { race: 'Hải Quân' }, K = { race: 'Không Quân' }, AIR = { air: 1 }, HN = { name: 'F/A-18 Hornet', icon: 'jet-fighter', atk: 1700, def: 1000, lv: 4, attr: 'Phong', race: 'Không Quân', air: 1 };
  return {
    key: 'qs', name: 'Bão Thép', boss: 'Tàu Sân Bay Nimitz', motif: 'target', hue: ['#3f4c36', '#ffb84d', '#0f140b'],
    desc: 'Lục, hải, không quân hiệp đồng tác chiến. Trinh sát chỉ điểm, pháo binh khai hỏa, máy bay phải canh nhiên liệu.', style: 'Hiệp đồng, chỉ điểm',
    main: [
      M('Tàu Sân Bay Nimitz', 'carrier', 'Thủy', 'Hải Quân', 8, 2600, 2700, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), E('ign', tok(1, HN)), A('mine', 400, 0, K), { boss: 1 }),
      M('F-22 Raptor', 'jet-fighter', 'Phong', 'Không Quân', 7, 2600, 1600, FL('notgt'), E('kill', draw(1)), AIR),
      M('B-2 Spirit', 'stealth-bomber', 'Ám', 'Không Quân', 6, 2200, 1300, E('sum', dest('opp', 's', {}, 1)), E('hurt', dest('opp', 's', {}, 1)), AIR),
      M('MiG-21', 'airplane', 'Phong', 'Không Quân', 4, 1900, 1000, E('kill', pump('self', 200, 0, 'perm')), AIR),
      M('AH-64 Apache', 'helicopter', 'Phong', 'Không Quân', 4, 1800, 1200, E('sum', dest('opp', 'm', { mk: 1 }, 1)), AIR),
      M('MQ-9 Reaper', 'delivery-drone', 'Phong', 'Không Quân', 3, 1200, 900, E('sum', give('to', 'mark', 'next')), AIR),
      M('Bầy Drone Cảm Tử', 'bee', 'Hỏa', 'Không Quân', 2, 800, 400, E('nsum', tok(2, { name: 'Drone Con', icon: 'delivery-drone', atk: 500, def: 200, lv: 1, attr: 'Phong', race: 'Không Quân', air: 1 })), E('ign', { self: 'trib' }, dest('opp', 'm', { ax: 1800 }, 1)), AIR),
      M('Xe Tăng T-90', 'battle-tank', 'Thổ', 'Lục Quân', 5, 2300, 2100, FL('pierce')),
      M('Xe Tăng Leopard 2', 'tank', 'Thổ', 'Lục Quân', 4, 1900, 1700),
      M('Hệ Thống S-400', 'missile-launcher', 'Thổ', 'Lục Quân', 4, 1400, 2200, FL('aa'), E('oppSS', dmg(300))),
      M('Xạ Thủ Bắn Tỉa', 'crosshair', 'Thổ', 'Lục Quân', 3, 1500, 700, FL('shy'), E('ign', give('to', 'mark', 'next'))),
      M('Công Binh Gỡ Mìn', 'mine-truck', 'Thổ', 'Lục Quân', 3, 1400, 1600, E('sum', dest('opp', 's', { dn: 1 }, 1))),
      M('Quân Y Tiền Tuyến', 'hospital-cross', 'Quang', 'Lục Quân', 3, 900, 1800, E('myDie', { f: a }, heal(700))),
      M('Chó Nghiệp Vụ', 'sniffing-dog', 'Thổ', 'Lục Quân', 2, 900, 900, E('sum', spy()), E('die', draw(1))),
      M('Hacker Tác Chiến Mạng', 'computing', 'Ám', 'Lục Quân', 3, 1300, 1500, E('sum', silence('opp', {})), E('ign', { disc: 1 }, dest('opp', 's', {}, 1))),
      M('Tàu Ngầm Kilo', 'submarine', 'Thủy', 'Hải Quân', 5, 2400, 1800, { dive: 1 }),
      M('Tàu Khu Trục Aegis', 'ship-wreck', 'Thủy', 'Hải Quân', 6, 2300, 2400, FL('aa'), E('sum', give('to', 'mark', 'next'), draw(1))),
      S('field', 'Sở Chỉ Huy Tác Chiến', 'radar-dish', A('mine', 400, 200, a), E('ign', { disc: 1 }, find({ a: 1, k: 'M', lvx: 5 }))),
      S('normal', 'Lệnh Tổng Động Viên', 'rally-the-troops', E('act', find({ a: 1, k: 'M' }))),
      S('normal', 'Hiệp Đồng Ba Quân Chủng', 'medal', E('act', { if: 'tri' }, draw(2), pump('mine', 500, 0, 'turn', a))),
      S('normal', 'Tên Lửa Tomahawk', 'rocket', E('act', { lp: 700 }, dest('opp', 'm', {}, 1), when({ tgt: { mk: 1 } }, [draw(1)]))),
      S('quick', 'Tiếp Nhiên Liệu Trên Không', 'jerrycan', E('act', { if: { have: ['me', 'm', K] } }, refuel(), pump('mine', 400, 0, 'turn', K), draw(1))),
      S('equip', 'Giáp Phản Ứng Nổ', 'armor-upgrade', EQ(300, 500, 'once')),
      S('continuous', 'Radar Cảnh Giới', 'radar-sweep', E('stby', give('to', 'mark', 'next')), A('mine', 200, 300, a)),
      S('normal', 'Pháo Bắn Vào Vị Trí Tôi', 'artillery-shell', E('act', { if: ['lpLess', { have: ['me', 'm', a] }] }, destAll('any', 'm'), draw(2)), { cb: 1 }),
      T('normal', 'Bãi Mìn Claymore', 'land-mine', E('act', { on: 'atk' }, dest('atker'))),
      T('normal', 'Pháo Sáng Gây Nhiễu', 'flash-grenade', E('act', { on: 'atk' }, negAtk(1), draw(1))),
      T('normal', 'Đánh Chặn Tầm Xa', 'strafe', E('act', { on: 'sum', f: { an: 1500 } }, dest('summoned'))),
      T('normal', 'Đặc Công Đột Kích', 'parachute', E('act', ss('hd', { a: 1, k: 'M', lvx: 3 }), give('last', 'nobd', 'next'))),
      T('counter', 'Phá Sóng Liên Lạc', 'walkie-talkie', E('act', { on: 'chain', f: { k: 'any' }, lp: 1200 }, neg())),
    ],
    extra: [
      FU('Hạm Đội Viễn Dương', 'cruiser', 'Thủy', 'Hải Quân', 9, 3100, 2900, [{ race: 'Hải Quân', lvn: 5 }, a], FL('aa'), E('ign', dest('opp', 'ms', {}, 1))),
      FU('Liên Quân Ba Binh Chủng', 'flying-flag', 'Thổ', 'Lục Quân', 8, 3000, 2700, [L, K, a], FL('aa'), E('sum', destAll('opp', 'm'))),
      FU('Phi Đội Át Chủ Bài', 'triple-corn', 'Phong', 'Không Quân', 7, 2800, 1900, [K, a], FL('all'), E('kill', heal(500)), AIR),
      FU('Tàu Ngầm Hạt Nhân Typhoon', 'spiky-explosion', 'Thủy', 'Hải Quân', 6, 2700, 2000, [a, {}], E('hurt', dmg(400)), { dive: 1 }),
    ],
  };
})();

// ---------- Ván Cờ Bất Tử (chuyển từ file riêng để giữ số file dưới 100) ----------
export const cv = (() => {
const a = { a: 1 };
// Ván Cờ Bất Tử: mỗi quân đánh theo đúng nước đi của nó, nên đặt vào cột nào cũng có ý nghĩa. pc: P Tốt, R Xe, B Tượng, N Mã, Q Hậu, K Vua.
return {
  key: 'cv', name: 'Ván Cờ Bất Tử', boss: 'Hậu Trắng, Nữ Hoàng Bàn Cờ', motif: 'check', hue: ['#3d4a57', '#f0e3c4', '#0f151b'],
  desc: 'Quân cờ và các kỳ thủ huyền thoại. Chọn cột để ngắm, hai quân cùng ngắm thì chiếu. Nuôi Tốt đủ 3 bước để phong cấp thành Hậu.', style: 'Chọn cột, chiếu, phong cấp',
  main: [
    M('Hậu Trắng, Nữ Hoàng Bàn Cờ', 'chess-queen', 'Quang', 'Quân Cờ', 8, 2800, 2300, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), E('ign', dest('opp', 'm', { aim: 2 }, 1)), { boss: 1, pc: 'Q' }),
    M('Bobby Fischer', 'chess-knight', 'Quang', 'Kỳ Thủ', 7, 2600, 2000, E('ign', { trib: 1, tribF: { a: 1, lvn: 5 } }, dest('opp', 'ms', {}, 2), draw(1)), { pc: 'N' }),
    M('Deep Blue', 'robot-golem', 'Ám', 'Máy', 7, 2700, 2300, E('sum', opick()), E('ign', scry('opp', 3)), { pc: 'R' }),
    M('José Raúl Capablanca', 'gears', 'Quang', 'Kỳ Thủ', 6, 2300, 2200, FL('nobd', 'self', {}, { if: 'few' }), FL('noed', 'self', {}, { if: 'few' }), { pc: 'R' }),
    M('Mikhail Tal, Phù Thủy Riga', 'magic-hat', 'Ám', 'Kỳ Thủ', 6, 2300, 1900, E('ign', { trib: 1, tribF: a }, pump('self', 500, 0, 'perm'), dmg(500)), { pc: 'B' }),
    M('Vera Menchik', 'queen-crown', 'Quang', 'Kỳ Thủ', 5, 2000, 2200, E('sum', dest('opp', 'm', { lvn: 7 }, 1)), { pc: 'Q' }),
    M('Adolf Anderssen', 'laurels', 'Quang', 'Kỳ Thủ', 5, 2100, 1500, E('myDie', { f: a }, pump('self', 300, 0, 'perm')), E('hurt', salv({ a: 1, k: 'M' })), { pc: 'B' }),
    M('Alexander Alekhine', 'cannon', 'Ám', 'Kỳ Thủ', 5, 2200, 1500, E('grave', { banG: 2, banF: a }, ssSelf()), { pc: 'R' }),
    M('Paul Morphy', 'chess-rook', 'Quang', 'Kỳ Thủ', 4, 1900, 1600, E('sum', ss('h', { a: 1, lvx: 4 })), { pc: 'N' }),
    M('François Philidor', 'chess-bishop', 'Quang', 'Kỳ Thủ', 4, 1600, 1600, E('sum', find({ a: 1, k: 'M', pc: 'P' })), E('ign', step('t', 1, a)), { pc: 'B' }),
    M('Người Máy Thổ Nhĩ Kỳ', 'turban', 'Ám', 'Máy', 4, 1700, 2000, E('die', ss('hd', { a: 1, lvx: 4 })), { pc: 'R' }),
    M('Vua Trắng, Bậc Quân Vương', 'chess-king', 'Quang', 'Quân Cờ', 4, 1100, 2200, A('others', 300, 300, a), FL('nobd', 'mine', { a: 1, pc: 'P' }), FL('shy'), E('die', lose(1000)), { pc: 'K' }),
    M('Sissa Và Bàn Cờ Lúa', 'wheat', 'Thổ', 'Học Giả', 3, 700, 1900, E('stby', rice())),
    M('Xe Công Thành', 'siege-tower', 'Thổ', 'Quân Cờ', 4, 2000, 1800, { pc: 'R' }),
    M('Kỵ Mã Nhảy Vọt', 'horse-head', 'Phong', 'Quân Cờ', 4, 1900, 1500, E('kill', draw(1)), { pc: 'N' }),
    M('Tốt Tiên Phong', 'chess-pawn', 'Quang', 'Quân Cờ', 2, 1100, 1000, FL('nodmg'), E('sum', ss('hd', { a: 1, pc: 'P' })), { pc: 'P' }),
    M('Tốt Thông', 'up-card', 'Quang', 'Quân Cờ', 2, 900, 1500, FL('nodmg'), { pc: 'P', st0: 1 }),
    M('Tốt Thí', 'falling-star', 'Quang', 'Quân Cờ', 1, 500, 500, FL('nodmg'), FL('trib2'), E('die', draw(1)), { pc: 'P' }),
    S('field', 'Bàn Cờ 64 Ô', 'empty-chessboard', A('mine', 300, 300, a), FL('once', 'mine', { a: 1, pc: 'P' }), E('ign', slide('t', a))),
    S('normal', 'Khai Cuộc Ruy Lopez', 'open-book', E('act', find({ a: 1, k: 'M' }), step('mine', 1, a))),
    S('normal', 'Gambit Hậu', 'card-exchange', E('act', { trib: 1, tribF: { a: 1, pc: 'P' } }, draw(2), extraNS())),
    S('normal', 'Nước Tiến Hai Ô', 'upgrade', E('act', step('t', 2, a), draw(1))),
    S('quick', 'Nhập Thành', 'castle', E('act', { on: 'atk', if: { have: ['me', 'm', a] } }, negAtk(), slide('t', a), give('last', 'once', 'next'))),
    S('normal', 'Ván Cờ Bất Tử 1851', 'crown', E('act', { if: ['lpLess', { have: ['me', 'm', a, 2] }] }, sacAll(), destAll('opp', 'm')), { cb: 1 }),
    S('continuous', 'Đồng Hồ Thi Đấu', 'stopwatch', E('ign', step('t', 1, a)), E('stby', heal(800))),
    S('equip', 'Huy Chương Đại Kiện Tướng', 'medal', EQ(500, 0, 'notgt'), { eqF: a }),
    T('normal', 'Bắt Tốt Qua Đường', 'dodging', E('act', { on: 'sum', f: { lvx: 4 } }, dest('summoned'), step('mine', 1, a), draw(1))),
    T('normal', 'Zugzwang', 'uncertainty', E('act', dil([osac(1)], [odc(2), lock()], 'Đưa 1 quái của bạn xuống Mộ', 'Bỏ 2 lá trên tay, quái của bạn không thể tấn công lượt tới'))),
    T('counter', 'Phòng Thủ Sicilia', 'shield-reflect', E('act', { on: 'chain', f: { k: 'any' }, lp: 1000 }, neg())),
    T('normal', 'Khẩu Súng Alekhine', 'cannon-shot', E('act', dest('opp', 'm', { aim: 1 }, 1), dmg(300))),
  ],
  extra: [
    FU('Hậu Đen, Nữ Hoàng Báo Thù', 'crowned-heart', 'Ám', 'Quân Cờ', 9, 3200, 2500, [{ a: 1, lvn: 5 }, { a: 1 }], E('sum', destAll('opp', 'm', { aim: 1 })), { pc: 'Q' }),
    FU('Song Xe Công Phá', 'siege-ram', 'Thổ', 'Quân Cờ', 8, 2900, 2200, [{ a: 1, pc: 'R' }, { a: 1 }], FL('pierce'), E('hurt', draw(1)), { pc: 'R' }),
    FU('Siêu Máy Tính Cờ', 'processor', 'Ám', 'Máy', 7, 2600, 2400, [{ a: 1 }, {}, {}], FL('noed'), E('sum', opick()), E('ign', scry('opp', 3), dmg(300)), { pc: 'B' }),
    FU('Đôi Mã Song Phi', 'cavalry', 'Phong', 'Quân Cờ', 6, 2600, 2300, [{ a: 1, pc: 'N' }, { a: 1 }], FL('all'), { pc: 'N' }),
  ],
};
})();

// ---------- 19-01: lớp đại học ----------
export const lp = (() => {
  const F4 = { a: 1, k: 'M', lvx: 4 }, sv = 'Sinh Viên';
  return {
    key: 'lp', name: '19-01', boss: 'Nguyễn Hiếu', motif: 'cap', hue: ['#1f4a6e', '#ffd166', '#08151f'],
    desc: 'Cả lớp cùng ra trận. Rủ nhau ra sân thật đông, hát hò, nói xấu, chụp lén và cùng nhau nổi giận.', style: 'Đồng đội, ứng biến',
    main: [
      M('Nguyễn Hiếu', 'laurel-crown', 'Quang', sv, 8, 2800, 2500, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), P(200, 0, 'me', 'm', a), E('sum', ss('g', { ...F4, xn: 'Nguyễn Hiếu Bị Ốm' })), E('ign', among(1, [[dest('opp', 'ms', {}, 1)], [draw(1)], [pump('mine', 500, 0, 'turn', a)]])), FL('once'), { boss: 1 }),
      M('Văn Trúc', 'bamboo', 'Phong', sv, 7, 2600, 2100, FL('pierce'), E('kill', draw(1))),
      M('Hoàng Anh', 'eagle-emblem', 'Hỏa', sv, 6, 2200, 1900, E('sum', dest('opp', 's', {}, 1))),
      M('Thu Hằng', 'moon-bats', 'Thủy', sv, 5, 1900, 1600, FL('twice')),
      M('Thảo Nguyên', 'grass', 'Thổ', sv, 5, 1500, 2300, FL('taunt'), FL('once')),
      M('Thiên', 'sun-cloud', 'Quang', sv, 4, 1400, 1600, E('sum', find(F4))),
      M('Nguyễn Hiếu Bị Ốm', 'thermometer-hot', 'Quang', sv, 4, 1700, 500, FL('tired'), E('stby', { self: 'trib' }, ss('hd', { nm: 'Nguyễn Hiếu' }))),
      M('Nam Anh', 'mailed-fist', 'Hỏa', sv, 4, 1500, 1200, E('die', dest('opp', 'm', {}, 1))),
      M('Tú', 'shaking-hands', 'Thổ', sv, 4, 1600, 1500, E('nsum', ss('h', F4))),
      M('An Thắng', 'microphone', 'Quang', sv, 4, 1400, 1700, E('sum', sing(700, 900)), E('sum', { if: 'lpLess' }, fetch({ nm: 'Ngôn Ngữ' }))),
      M('Linh Mục Quân', 'holy-water', 'Quang', sv, 4, 1400, 1800, E('sum', pump('t', 500, 0, 'perm')), E('die', heal(1000))),
      M('Hà Thu', 'maple-leaf', 'Hỏa', sv, 4, 1600, 600, E('sum', find({ nm: 'Anh Thương' })), PAIR('Anh Thương')),
      M('Anh Thương', 'heart-shield', 'Thủy', sv, 4, 600, 1900, PAIR('Hà Thu')),
      M('Quỳnh Chi Vểnh Tai', 'human-ear', 'Phong', sv, 3, 1200, 1400, E('sum', peek()), E('ign', spy())),
      M('Minh Châu', 'pearl-necklace', 'Thủy', sv, 3, 1000, 1300, E('sum', draw(1))),
      M('Phương Anh', 'sprint', 'Phong', sv, 2, 900, 800, E('hand', { if: { have: ['me', 'm', a] } }, ssSelf())),
      S('field', 'Phòng Học', 'desk', A('mine', 200, 200, a), E('ign', { disc: 1 }, find({ a: 1, k: 'M', lvx: 5 }))),
      S('normal', 'Điểm Danh', 'checkbox-tree', E('act', find({ a: 1, k: 'M' }))),
      S('normal', 'Chia Nhóm', 'three-friends', E('act', ss('h', { a: 1, k: 'M', lvx: 5 }))),
      S('normal', 'Chụp Ảnh Lén', 'photo-camera', E('act', forge('opp', {}, 1))),
      S('normal', 'Kiểm Tra', 'papers', E('act', dil([osac(1)], [dmg(1000)], 'Đưa 1 quái của bạn xuống Mộ', 'Mất 1000 LP'))),
      S('quick', 'Nhắc Bài', 'talk', E('act', pump('mine', 500, 0, 'turn', a))),
      S('continuous', 'Nhóm Chat Nói Xấu', 'chat-bubble', A('opps', -200, 0), E('stby', dmg(200))),
      S('equip', 'Thiết Bị Phòng Học', 'film-projector', EQ(500, 300), E('ign', { if: { eqNm: 'An Thắng' } }, sing(500, 700)), { eqF: a }),
      S('equip', 'Ngôn Ngữ', 'conversation', E('act', lang()), LG(1, A('eq', 0, 900)), LG(2, A('eq', 800, 0))),
      S('normal', 'Ôn Bài Đêm Trước Thi', 'book-pile', E('act', { if: ['lpLess', { have: ['me', 'm', a] }] }, draw(2), heal(1200)), { cb: 1 }),
      T('normal', 'Chuông Ra Chơi', 'ringing-bell', E('act', { on: 'atk' }, negAtk(1))),
      T('normal', 'Kiểm Tra Đột Xuất', 'alarm-clock', E('act', { on: 'atk' }, dest('atker'))),
      T('normal', 'Gọi Lên Bảng Random', 'pointing', E('act', { on: 'sum', f: {} }, rndm())),
      T('counter', 'Nói Chuyện Riêng', 'silence', E('act', { on: 'chain', f: { k: 'any' }, lp: 1200 }, neg())),
    ],
    extra: [
      FU('Nguyễn Hiếu Nổi Giận', 'enrage', 'Hỏa', sv, 9, 2900, 2400, [{ a: 1, lvn: 5 }, a], FL('all'), P(100, 0, 'me', 'g', { a: 1, k: 'M' })),
      FU('Hồng Phương', 'rose', 'Hỏa', sv, 8, 2700, 2600, [a, a, {}], A('others', 300, 300, a), E('ign', ss('g', { a: 1, k: 'M', lvx: 5 }))),
      FU('Nguyễn Phạm Quỳnh Chi', 'fairy', 'Quang', sv, 7, 2800, 2000, [a, a], E('ign', flipF('self', undefined, 1)), LI(FL('pierce')), DA(FL('notgt')), E('turnD', bounce('opp', 'm', {}, 1)), E('turnL', pump('self', 400, 0, 'perm')), { dk: [1300, 2800], form: ['người', 'mèo trắng'] }),
      FU('Thư Và Thiện', 'two-shadows', 'Phong', sv, 6, 2300, 2000, [a, {}], E('sum', among(2, [[dest('opp', 's', {}, 1)], [draw(1)], [heal(1000)]]))),
    ],
  };
})();

// ---------- Cổ Thần Vực Thẳm: bào mòn Tỉnh Táo của đối thủ (thần thoại Cthulhu, tác phẩm đã thuộc về công chúng) ----------
export const ck = (() => {
  const W = { attr: 'Thủy' }, gd = 'Cổ Thần', ng = 'Con Người', CT = 'Cthulhu, Kẻ Ngủ Dưới Biển Sâu', RL = 'Thành Phố Chìm R\'lyeh', F4 = { a: 1, k: 'M', lvx: 4 };
  return {
    key: 'ck', name: 'Cổ Thần Vực Thẳm', boss: CT, motif: 'deep', hue: ['#0f4a45', '#8ff0b8', '#04100f'],
    desc: 'Thứ ngủ dưới đáy biển đang cựa mình. Bào mòn Tỉnh Táo của đối thủ tới khi họ không còn làm chủ được bài của chính mình.', style: 'Bào mòn, hỗn loạn',
    main: [
      M(CT, 'octoman', 'Thủy', gd, 8, 2900, 2500, E('hand', { trib: 1, tribF: a, if: 'oppM' }, ssSelf()), E('sum', san(4)), E('die', { duel: 1 }, later(2, [ssSelf()])), { boss: 1 }),
      M('Nyarlathotep, Sứ Giả Nghìn Mặt', 'tribal-mask', 'Ám', gd, 7, 2600, 2300, E('sum', san(3)), E('ign', copyA('opp'))),
      M('Dagon, Cha Của Người Cá', 'fish-monster', 'Thủy', gd, 6, 2400, 2000, E('sum', dest('opp', 's', {}, 1)), A('others', 300, 0, W)),
      M('Hastur, Vua Áo Vàng', 'crowned-skull', 'Phong', gd, 6, 2300, 2200, E('sum', san(1)), E('oppSpell', san(1))),
      M('Shoggoth Khối Thịt Nghìn Mắt', 'gooey-eyed-sun', 'Thủy', 'Quái Vật', 5, 2400, 1400, FL('once'), E('guard', pump('self', -500, 0, 'perm'))),
      M('Wilbur Whateley', 'warlock-hood', 'Thổ', ng, 4, 1900, 1300, E('die', ss('h', { a: 1, k: 'M', lvn: 5, lvx: 6 }))),
      M('Người Cá Innsmouth', 'trident', 'Thủy', 'Quái Vật', 4, 1900, 1000, FL('direct', 'self', {}, { if: { have: ['me', 's', { nm: RL }] } }), FL('softd', 'self', {}, { if: { have: ['me', 's', { nm: RL }] } })),
      M('Mi-Go, Nấm Từ Sao Diêm Vương', 'mushrooms-cluster', 'Phong', 'Quái Vật', 4, 1800, 1400, E('sum', odisc(1)), E('hurt', san(2))),
      M('Bóng Đêm Không Mặt', 'bat-wing', 'Ám', 'Quái Vật', 4, 1700, 1500, E('sum', rndm('b', { lvx: 4 }), san(2))),
      M('Herbert West, Kẻ Hồi Sinh Xác Chết', 'syringe', 'Ám', ng, 4, 1500, 1600, E('ign', ss('g', { k: 'M', lvx: 4 }, { end: 1 }))),
      M('Randolph Carter, Kẻ Đi Trong Mơ', 'star-gate', 'Quang', ng, 4, 1600, 1700, E('sum', find({ nm: 'Chìa Khóa Bạc' }))),
      M('Thanh Tra Legrasse', 'police-officer-head', 'Thổ', ng, 4, 2000, 1500),
      M('Nghệ Sĩ Erich Zann', 'violin', 'Phong', ng, 3, 1100, 1900, E('quick', { on: 'atk', if: 'inD' }, negAtk())),
      M('Họa Sĩ Pickman', 'palette', 'Ám', ng, 3, 1300, 1200, E('sum', san(2), draw(1))),
      M('Giáo Đồ Vực Thẳm', 'cultist', 'Thủy', ng, 2, 800, 800, FL('trib2')),
      M('Brown Jenkin, Chuột Mặt Người', 'rat', 'Ám', 'Quái Vật', 1, 300, 300, FL('direct'), E('hurt', san(2))),
      S('normal', 'Sách Necronomicon', 'spiked-tentacle', E('act', { lp: 800 }, find({ a: 1, k: 'M' }))),
      S('field', RL, 'sunken-eye', A('mine', 300, 200, a), E('mind', heal(300))),
      S('normal', 'Nghi Lễ Đêm Không Trăng', 'star-altar', E('act', { trib: 1 }, ss('hd', { nm: CT })), { cb: 1 }),
      S('continuous', 'Màu Sắc Từ Vũ Trụ', 'gloop', E('oStby', wither(400), san(1))),
      S('normal', 'Chìa Khóa Bạc', 'skeleton-key', E('act', one([draw(1)], [ss('g', F4)]))),
      S('normal', 'Đại Học Miskatonic', 'archive-research', E('act', dig(4))),
      S('normal', 'Pho Tượng Đất Sét', 'totem-mask', E('act', san(3), draw(1))),
      S('normal', 'Lời Rì Rầm Sau Vách', 'brick-wall', E('act', san(3), draw(1), when({ san: SAN.lock }, [peek()]))),
      T('counter', 'Ấn Cổ', 'star-prominences', E('act', { on: 'chain', f: { k: 'ST' }, lp: 700 }, neg())),
      T('normal', 'Cthulhu Gọi Tên', 'curled-tentacle', E('act', { on: 'atk' }, veer(), san(2), draw(1))),
      T('normal', 'Góc Tường Sai Lệch', 'moebius-triangle', E('act', { on: 'atk' }, blink(), san(2))),
      T('normal', 'Đừng Nhìn', 'eyelashes', E('act', { on: 'atk' }, hide('atker'), san(2))),
      T('normal', 'Cơn Mê Sảng', 'brain-tentacle', E('act', { if: { san: SAN.daze } }, rndm())),
      T('normal', 'Ngọn Hải Đăng Tắt', 'lighthouse', E('act', { on: 'atk' }, negAtk(), draw(1))),
    ],
    extra: [
      FU('Azathoth, Hỗn Mang Mù Lòa', 'vortex', 'Ám', gd, 9, 3300, 2500, [{ a: 1, lvn: 5 }, a, a], E('ign', whim([[rndm()], [san(2)], [draw(1)]]))),
      FU('Yog-Sothoth, Chìa Khóa Và Cánh Cổng', 'magic-portal', 'Quang', gd, 8, 2800, 2800, [{ a: 1, lvn: 5 }, a], E('ign', salv({ k: 'any' }), tuck())),
      FU('Dê Đen Nghìn Con', 'goat', 'Thổ', gd, 7, 2300, 2400, [a, {}], E('ign', { if: { less: ['me', 'm', { tk: 1 }, 2] } }, tok(1, { name: 'Dê Con Lắm Chân', icon: 'tentacurl', attr: 'Thổ', race: 'Quái Vật', lv: 1, atk: 800, def: 800 }))),
      FU('Quái Vật Dunwich', 'tentacles-barrier', 'Thổ', 'Quái Vật', 6, 2500, 1500, [a, a], FL('notgt'), E('sum', san(2))),
    ],
  };
})();
