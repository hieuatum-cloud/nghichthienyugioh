// Ngôn ngữ mô tả hiệu ứng lá bài.
// Mỗi hiệu ứng là dữ liệu thuần: engine chạy nó, và phần chữ trên lá bài cũng được sinh ra từ chính nó,
// nên chữ ghi trên lá luôn khớp với những gì lá thực sự làm.

export const DECKS = {
  oly: 'Olympus', tc: 'Thiên Cung', lh: 'Lạc Hồng', bq: 'Bách Quỷ', th: 'Tranh Hùng',
  dv: 'Đại Việt', vm: 'Vương Miện', tt: 'Tâm Trí', pm: 'Phát Minh', mv: 'Đa Vũ Trụ',
  rg: 'Ragnarök', pr: 'Pharaoh', ht: 'Hắc Kỳ', ct: 'Cổ Tích', kl: 'Khủng Long',
  vl: 'Định Luật', vh: 'Văn Đàn', tg: 'Triết Gia', bt: 'Kiệt Tác', dt: 'Đại Tội', ta: 'Ẩn Chính', nv: 'Nhạc Viện', pt: 'Tội Nhân', cv: 'Bàn Cờ', ms: 'Làng Sói', dn: 'Ma Ám', vd: 'Võ Đài', qs: 'Bão Thép', lp: '19-01', ck: 'Vực Thẳm', c: 'Chung',
};

// ---------- Khai báo hiệu ứng ----------
export const E = (on, ...rest) => {
  const o = rest[0] && !rest[0].op ? rest.shift() : {};
  return { t: on, ...o, ops: rest };
};
export const A = (who, atk, def, f = {}, x = {}) => ({ t: 'aura', who, atk, def, f, ...x });
export const P = (atk, def, side, z, f = {}, x = {}) => ({ t: 'aura', who: 'self', atk, def, per: { side, z, f }, ...x });
export const PC = (atk, def, x = {}) => ({ t: 'aura', who: 'self', atk, def, perCtr: 1, ...x });
export const FL = (flag, who = 'self', f = {}, x = {}) => ({ t: 'flag', flag, who, f, ...x });
export const EQ = (atk, def, ...flags) => [A('eq', atk, def), ...flags.map((g) => FL(g, 'eq'))];

const op = (name, keys) => (...a) => { const o = { op: name }; keys.forEach((k, i) => { if (a[i] !== undefined) o[k] = a[i]; }); return o; };
export const draw = op('draw', ['n']);
export const odraw = op('odraw', ['n']);
export const dmg = op('dmg', ['n']);
export const dmgP = op('dmgP', ['n', 'side', 'z', 'f']);
export const heal = op('heal', ['n']);
export const healP = op('healP', ['n', 'side', 'z', 'f']);
export const dest = op('dest', ['side', 'z', 'f', 'n']);
export const destAll = op('destAll', ['side', 'z', 'f']);
export const destHalf = op('destHalf', []);
export const bounce = op('bounce', ['side', 'z', 'f', 'n']);
export const bounceAll = op('bounceAll', ['side', 'z', 'f']);
export const ban = op('ban', ['side', 'z', 'f', 'n']);
export const spin = op('spin', ['side', 'z', 'f', 'n']);
export const find = op('find', ['f', 'n']);
export const bury = op('bury', ['f', 'n']);
export const salv = op('salv', ['f', 'n']);
export const ss = op('ss', ['from', 'f', 'x']);
export const ssSelf = op('ssSelf', []);
export const tok = op('tok', ['n', 'k']);
export const pump = op('pump', ['who', 'atk', 'def', 'dur', 'f']);
export const half = op('half', ['who', 'dur']);
export const give = op('give', ['who', 'flag', 'dur', 'f']);
export const turnPos = op('turnPos', ['side', 'f', 'n']);
export const hide = op('hide', ['side', 'f', 'n']);
export const steal = op('steal', ['f']);
export const neg = op('neg', []);
export const negAtk = op('negAtk', ['end']);
export const mill = op('mill', ['n']);
export const omill = op('omill', ['n']);
export const odisc = op('odisc', ['n']);
export const opick = op('opick', []);
export const disc = op('disc', ['n']);
export const ctr = op('ctr', ['n']);
export const setST = op('setST', ['from', 'f']);
export const fuse = op('fuse', ['from']);
export const rite = op('rite', ['f']);
export const eqp = op('eqp', ['from', 'f']);
export const extraNS = op('extraNS', []);
export const lock = op('lock', []);
export const noAtk = op('noAtk', []);
export const silence = op('silence', ['side', 'f']);
export const when = op('when', ['c', 'a']);
export const one = op('one', ['a', 'b']);
export const coin = op('coin', ['a', 'b']);
export const maslow = op('maslow', ['brief']);
export const exile = op('exile', []); // vào Valhalla
export const send = op('send', ['f']); // bộ bài → vùng trục xuất
export const horn = op('horn', ['n', 'f']); // đếm khúc tù và, đủ thì cả đội trở về
export const loot = op('loot', ['n']); // cướp bài từ bộ bài đối thủ
export const flipF = op('flipF', ['who', 'f', 'tf']); // lật mặt sáng/tối
export const evo = op('evo', ['n', 'who', 'f']); // tiến hóa
/** Hiệu ứng chỉ có ở mặt sáng / mặt tối của nhân vật Cổ Tích. */
// Định Luật Vũ Trụ: thời gian
export const later = op('later', ['n', 'a']); export const rewind = op('rewind', []); export const recall = op('recall', ['f']);
export const hasten = op('hasten', ['side', 'n']); export const swapAD = op('swapAD', ['who', 'dur', 'f']);
// Văn Đàn: số phận 3 chương
export const page = op('page', ['who', 'f']); export const restart = op('restart', ['who', 'f']); export const perish = op('perish', []);
export const CH = (n, ...L) => L.map((e) => ({ ...e, ch: n }));
// Triết Gia: thế lưỡng nan. ta/tb là câu chữ hiện cho đối thủ khi họ phải chọn
export const dil = op('dil', ['a', 'b', 'ta', 'tb']); export const osac = op('osac', ['n']); export const odc = op('odc', ['n']);
// Bảo Tàng: sao chép
export const copy = op('copy', ['side', 'f']); export const forge = op('forge', ['side', 'f', 'ph']); export const copyA = op('copyA', ['side']); export const copyS = op('copyS', []);
// Đại Tội: ấn tội trên đối thủ
export const sin = op('sin', ['n']); export const dmgSin = op('dmgSin', ['n']); export const absolve = op('absolve', ['n']);
// Tarot: chiều xuôi / ngược, bói bài
export const rot = op('rot', ['who', 'f']); export const fate = op('fate', []); export const scry = op('scry', ['side', 'n']);
export const UP = (e) => ({ ...e, ori: 1 }); export const RV = (e) => ({ ...e, ori: 2 });
// Nhạc Viện: giai điệu
export const mel = op('mel', ['n']); export const climax = op('climax', ['n']);
/** Tăng chỉ số theo số đếm của người chơi: 'sin' ấn tội đối thủ, 'mel' độ dài giai điệu, 'sched' số hẹn giờ. */
export const PV = (v, atk, def = 0, x = {}) => ({ t: 'aura', who: 'self', atk, def, perV: v, ...x });
// Phiên Tòa Lịch Sử: tiền thưởng truy nã trên quái
export const wanted = op('wanted', ['who', 'n', 'f']); export const wash = op('wash', ['n']); export const dmgB = op('dmgB', ['n']); export const defect = op('defect', ['n']);
/** Tăng chỉ số theo tiền thưởng lá này đang mang. */
export const PB = (atk, def = 0) => ({ t: 'aura', who: 'self', atk, def, perB: 1 });
// Lá chung: đọ bài, soi tay, luân hồi, phản đòn
export const clash = op('clash', ['a', 'b']); export const peek = op('peek', []); export const both = op('both', ['n']); export const recyc = op('recyc', ['n']); export const dmgAtk = op('dmgAtk', []);
// Ván Cờ Bất Tử: tiến Tốt, đổi cột, hạt lúa nhân đôi, thí quân, mất Vua
export const step = op('step', ['who', 'n', 'f']); export const slide = op('slide', ['who', 'f']); export const rice = op('rice', []); export const sacAll = op('sacAll', []); export const lose = op('lose', ['n']);
// Lá chung đợt ba: xúc xắc, đoán bài, thay tay, đổi tù binh
export const dice = op('dice', ['a', 'b', 'c']); export const guess = op('guess', ['n']); export const redraw = op('redraw', []); export const trade = op('trade', []);
// Làng Ma Sói: ngày đêm, treo cổ, tình nhân, soi bài úp
export const dusk = op('dusk', ['w']); export const hang = op('hang', []); export const bind = op('bind', []); export const spy = op('spy', []);
export const NI = (...L) => L.map((e) => ({ ...e, sky: 'n' })), DY = (...L) => L.map((e) => ({ ...e, sky: 'd' }));
// Đồ Vật Bị Nguyền: gửi vật nguyền sang sân đối thủ
export const haunt = op('haunt', []); export const foist = op('foist', ['from', 'f']); export const grow = op('grow', ['n']);
// Võ Đài: thế võ khắc nhau, đấu tay đôi
export const stance = op('stance', []); export const brawl = op('brawl', []); export const lastone = op('lastone', []);
export const TC = (n, ...L) => L.map((e) => ({ ...e, tc: n }));
export const TV = ['', 'Cương', 'Nhu', 'Khí']; /** Thế x khắc thế BEAT[x]. */ export const BEAT = [0, 3, 1, 2]; export const VS_BONUS = 500;
// Bão Thép: nhiên liệu, chỉ điểm
export const refuel = op('refuel', []); export const MARK = 500, FUEL = 2, GIVEN_MAX = 2;
// 19-01: hát theo thế trận, quay ngôn ngữ, chọn nhiều điều, chụp lén
export const sing = op('sing', ['n', 'm']); export const lang = op('lang', []); export const fetch = op('fetch', ['f']); export const among = op('among', ['n', 'L']); export const rndm = op('rndm', ['w', 'f']);
// Cổ Thần Vực Thẳm: bào mòn Tỉnh Táo của đối thủ, phó mặc cho may rủi
export const san = op('san', ['n']); export const dig = op('dig', ['n']); export const wither = op('wither', ['n']); export const veer = op('veer', []); export const blink = op('blink', []); export const whim = op('whim', ['L']); export const tuck = op('tuck', []);
export const SAN = { max: 10, daze: 7, lock: 4, back: 5, dmg: 1000 };
export const LANG = ['', 'Nga', 'Nhật', 'Việt']; export const LG = (n, ...L) => L.map((e) => ({ ...e, lg: n }));
/** Cùng đứng trên sân với lá tên nm thì cộng thêm CÔNG/THỦ gốc của lá đó. */
export const PAIR = (nm) => ({ t: 'aura', who: 'self', atk: 0, def: 0, f: {}, pair: nm });
export const PIECE = { P: 'Tốt', R: 'Xe', B: 'Tượng', N: 'Mã', Q: 'Hậu', K: 'Vua' };
export const RICE = [50, 100, 200, 400, 800];
export const LI = (e) => ({ ...e, face: 'l' });
export const DA = (e) => ({ ...e, face: 'd' });

// ---------- Khai báo lá bài ----------
const flat = (fx) => fx.flat().filter(Boolean);
const split = (fx) => { const x = fx.length && fx[fx.length - 1] && !fx[fx.length - 1].t && !Array.isArray(fx[fx.length - 1]) ? fx.pop() : {}; return [flat(fx), x]; };
export const M = (name, icon, attr, race, lv, atk, def, ...fx) => {
  const [e, x] = split(fx);
  return { name, icon, kind: 'M', sub: e.length || x.pc ? 'effect' : 'normal', attr, race, lv, atk, def, fx: e, ...x };
};
export const FU = (name, icon, attr, race, lv, atk, def, mats, ...fx) => {
  const [e, x] = split(fx);
  return { name, icon, kind: 'M', sub: 'fusion', attr, race, lv, atk, def, mats, fx: e, ...x };
};
export const RI = (...a) => ({ ...M(...a), sub: 'ritual' });
export const S = (sub, name, icon, ...fx) => { const [e, x] = split(fx); return { name, icon, kind: 'S', sub, fx: e, ...x }; };
export const T = (sub, name, icon, ...fx) => { const [e, x] = split(fx); return { name, icon, kind: 'T', sub, fx: e, ...x }; };

// ---------- Sinh chữ tiếng Việt ----------
const SUBS = { equip: 'Trang bị', field: 'Môi trường', continuous: 'Duy trì', quick: 'Tốc chiến', normal: 'Thường', ritual: 'Nghi lễ', counter: 'Phản đòn' };
const abs = Math.abs;
const nice = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function fText(f = {}) {
  if (f.nm) return `“${f.nm}”`;
  let s;
  if (f.k === 'S') s = 'Phép' + (f.sub ? ' ' + SUBS[f.sub] : '');
  else if (f.k === 'T') s = 'Bẫy' + (f.sub ? ' ' + SUBS[f.sub] : '');
  else if (f.k === 'ST') s = 'Phép/Bẫy';
  else if (f.k === 'any') s = 'lá';
  else if (f.tk) s = 'quái phụ';
  else if (f.pc) s = 'quân ' + PIECE[f.pc];
  else s = 'quái' + (f.sub === 'fusion' ? ' Dung hợp' : f.sub === 'ritual' ? ' Nghi lễ' : '');
  if (f.deck) s += ` “${DECKS[f.deck]}”`;
  if (f.tag) s += ` “${f.tag}”`;
  if (f.race) s += ` tộc ${f.race}`;
  if (f.attr) s += ` hệ ${f.attr}`;
  if (f.lv) s += ` Cấp ${f.lv}`;
  if (f.lvx && f.lvn) s += ` Cấp ${f.lvn}-${f.lvx}`;
  else if (f.lvx) s += ` Cấp ${f.lvx} trở xuống`;
  else if (f.lvn) s += ` Cấp ${f.lvn} trở lên`;
  if (f.ax) s += ` có CÔNG từ ${f.ax} trở xuống`;
  if (f.an) s += ` có CÔNG từ ${f.an} trở lên`;
  if (f.up) s += ' đang ngửa';
  if (f.dn) s += ' đang úp';
  if (f.cu) s += ' đang bị nguyền';
  if (f.st) s += ' cướp được';
  if (f.xn) s += ` (trừ “${f.xn}”)`;
  if (f.gv) return 'vật nguyền bạn đã gửi sang';
  if (f.mk) s += ' đang bị chỉ điểm';
  if (f.du) s += ' hai mặt';
  if (f.ch) s += ` ở chương ${f.ch}`;
  if (f.aim) s += AIMT(f.aim);
  return s;
}
const AIMT = (n) => (n > 1 ? ' đang bị chiếu' : ' đang bị quân cờ của bạn ngắm');
const own = { me: ' của bạn', opp: ' của đối thủ', any: '' };
const zoneT = { m: ' trên sân', s: ' trên sân', ms: ' trên sân', g: ' trong Mộ', h: ' trên tay', d: ' trong bộ bài', x: ' đã bị trục xuất' };
export function selText(side, z, f = {}, n) {
  if (f.gv) return (n ? n + ' ' : '') + 'vật nguyền bạn đã gửi sang đối thủ';
  if (f.aim) { const { aim, ...g } = f; return selText(side, z, g, n) + AIMT(aim); }
  let ff = f;
  if (!f.k && !f.nm && !f.tk) { if (z === 's') ff = { ...f, k: 'ST' }; if (z === 'ms') ff = { ...f, k: 'any' }; }
  const where = z === 'm' || z === 's' || z === 'ms' ? (side === 'any' ? zoneT[z] : own[side]) : zoneT[z] + own[side];
  return (n ? n + ' ' : '') + fText(ff) + where;
}
const FROM = { h: 'từ tay', d: 'từ bộ bài', g: 'từ Mộ', x: 'từ vùng trục xuất', hg: 'từ tay hoặc Mộ', hd: 'từ tay hoặc bộ bài', hdg: 'từ tay, bộ bài hoặc Mộ', gd: 'từ Mộ hoặc bộ bài', dg: 'từ bộ bài hoặc Mộ' };
const WHO = {
  self: () => 'lá này', eq: () => 'quái được trang bị', mine: (f) => `mọi ${fText(f)} của bạn`, opps: (f) => `mọi ${fText(f)} của đối thủ`,
  all: (f) => `mọi ${fText(f)} trên sân`, others: (f) => `mọi ${fText(f)} khác của bạn`,
  t: (f) => `1 ${fText(f)} của bạn`, to: (f) => `1 ${fText(f)} của đối thủ`, ta: (f) => `1 ${fText(f)} trên sân`,
  atker: () => 'quái đang tấn công', summoned: () => 'quái vừa được triệu hồi', last: () => 'quái đó',
};
const REF = { atker: 'quái đang tấn công', summoned: 'quái vừa được triệu hồi', battled: 'quái đã chiến đấu với lá này' };
const who = (w, f) => WHO[w](f || {});
const stat = (a, d) => {
  const p = [];
  if (a && d && a === d) return `${a > 0 ? 'tăng' : 'giảm'} ${abs(a)} CÔNG/THỦ`;
  if (a) p.push(`${a > 0 ? 'tăng' : 'giảm'} ${abs(a)} CÔNG`);
  if (d) p.push(`${d > 0 ? 'tăng' : 'giảm'} ${abs(d)} THỦ`);
  return p.join(', ');
};
const DUR = { turn: ' đến hết lượt', perm: ' vĩnh viễn', next: ' đến hết lượt kế tiếp' };
export const FLAGS = {
  pierce: 'gây sát thương xuyên Thế Thủ', direct: 'có thể tấn công trực tiếp', twice: 'có thể tấn công 2 lần mỗi lượt',
  all: 'có thể tấn công mọi quái của đối thủ, mỗi con 1 lần', nobd: 'không bị phá hủy trong chiến đấu',
  noed: 'không bị hiệu ứng của đối thủ phá hủy', notgt: 'không thể bị hiệu ứng của đối thủ chọn làm mục tiêu',
  once: 'được bảo vệ khỏi lần phá hủy đầu tiên mỗi lượt', nodmg: 'không khiến bạn mất LP khi chiến đấu',
  taunt: 'buộc đối thủ phải tấn công nó trước', shy: 'không thể bị tấn công khi bạn còn quái khác đứng chắn',
  noatk: 'không thể tấn công', must: 'phải tấn công nếu có thể', nopos: 'không thể đổi thế',
  free: 'có thể được Triệu hồi thường không cần hiến tế', trib2: 'được tính là 2 vật hiến tế khi Triệu hồi thường',
  rite: 'có thể một mình thay toàn bộ vật hiến tế cho Nghi lễ', wild: 'có thể thay thế 1 nguyên liệu Dung hợp bất kỳ',
  softd: 'chỉ gây một nửa sát thương khi tấn công trực tiếp',
  chk: 'bị chiếu (không thể tấn công và đổi thế)',
  stuck: 'không thể bị hiến tế hay dùng làm nguyên liệu', mark: 'bị chỉ điểm (quái “Bão Thép” giao chiến với nó được tăng 500 CÔNG/THỦ)',
  tired: 'đánh xong thì mệt, không thể tấn công trong lượt kế tiếp của bạn', aa: 'bắn được máy bay đang bay', fly: 'đang bay', dive: 'đang lặn', land: 'đang hạ cánh (không thể tấn công)',
  sil: 'bị vô hiệu hiệu ứng', curse: 'bị nguyền (mất 300 CÔNG mỗi đầu lượt của chủ nó)',
  cat: 'ở trạng thái vừa sống vừa chết (sắp bị phá hủy thì tung đồng xu, ngửa là sống)',
  drain: 'hút máu (bạn hồi LP bằng một nửa sát thương chiến đấu nó gây ra)', venom: 'tẩm độc (quái nào giao chiến với nó mà còn sống thì bị phá hủy)',
};
const opsText = (ops) => ops.map((o, i) => (o.op === 'draw' && ops.slice(0, i).some((y) => y.op === 'san') ? 'bạn ' : '') + opText(o)).join(', rồi ');
const refOrSel = (o, verb) => (REF[o.side] ? `${verb} ${REF[o.side]}` : `${verb} ${selText(o.side, o.z, o.f, o.n || 1)}`);
const OPT = {
  draw: (o) => `rút ${o.n || 1} lá`,
  odraw: (o) => `đối thủ rút ${o.n || 1} lá`,
  dmg: (o) => `gây ${o.n} sát thương cho đối thủ`,
  dmgP: (o) => `gây ${o.n} sát thương cho mỗi ${selText(o.side, o.z, o.f)} (tối đa 1000)`,
  heal: (o) => `hồi ${o.n} LP`,
  healP: (o) => `hồi ${o.n} LP cho mỗi ${selText(o.side, o.z, o.f)}`,
  dest: (o) => refOrSel(o, 'phá hủy'),
  destAll: (o) => `phá hủy tất cả ${selText(o.side, o.z, o.f)}`,
  destHalf: () => 'phá hủy ngẫu nhiên một nửa số quái trên sân (làm tròn lên), tính cả hai bên',
  bounce: (o) => `trả ${REF[o.side] || selText(o.side, o.z, o.f, o.n || 1)} về tay`,
  bounceAll: (o) => `trả tất cả ${selText(o.side, o.z, o.f)} về tay`,
  ban: (o) => (REF[o.side] ? `trục xuất ${REF[o.side]}` : `trục xuất ${selText(o.side, o.z, o.f || (o.z === 'g' ? { k: 'any' } : {}), o.n || 1)}`),
  spin: (o) => (REF[o.side] ? `xáo ${REF[o.side]} vào bộ bài` : `xáo ${selText(o.side, o.z, o.f, o.n || 1)} vào bộ bài`),
  find: (o) => `thêm ${o.n || 1} ${fText(o.f)} từ bộ bài lên tay`,
  bury: (o) => `đưa ${o.n || 1} ${fText(o.f)} từ bộ bài xuống Mộ`,
  salv: (o) => `đưa ${o.n || 1} ${fText(o.f)} từ Mộ của bạn lên tay`,
  ss: (o) => { const x = o.x || {}; return `triệu hồi đặc biệt ${x.n || 1} ${fText(o.f)} ${x.side === 'any' ? 'từ Mộ của một trong hai người' : x.side === 'opp' ? 'từ Mộ đối thủ' : FROM[o.from]}${x.sil ? ' (bị vô hiệu hiệu ứng)' : ''}${x.end ? ' (bị phá hủy cuối lượt)' : ''}`; },
  ssSelf: () => 'triệu hồi đặc biệt lá này',
  tok: (o) => `triệu hồi đặc biệt ${o.n} quái phụ “${o.k.name}” (Cấp ${o.k.lv || 1}, ${o.k.atk} CÔNG/${o.k.def} THỦ)`,
  pump: (o) => `${who(o.who, o.f)} ${stat(o.atk, o.def)}${DUR[o.dur || 'turn']}`,
  half: (o) => `giảm một nửa CÔNG của ${who(o.who)}${DUR[o.dur || 'turn']}`,
  give: (o) => (o.flag === 'once' ? `${who(o.who, o.f)} được bảo vệ khỏi 1 lần phá hủy${(o.dur || 'turn') === 'turn' ? ' trong lượt này' : ' mỗi lượt' + DUR[o.dur]}` : `${who(o.who, o.f)} ${FLAGS[o.flag]}${o.flag === 'curse' ? '' : DUR[o.dur || 'turn']}`),
  turnPos: (o) => `đổi thế ${REF[o.side] || selText(o.side, 'm', o.f, o.n || 1)}`,
  hide: (o) => (o.side === 'self' ? 'úp lá này xuống Thế Thủ' : REF[o.side] ? `úp ${REF[o.side]} xuống Thế Thủ` : `úp ${selText(o.side, 'm', { ...o.f, up: 1 }, o.n || 1)} xuống Thế Thủ`),
  steal: (o) => `giành quyền điều khiển 1 ${fText(o.f)} của đối thủ đến cuối lượt`,
  neg: () => 'vô hiệu lần kích hoạt đó và phá hủy lá đó',
  negAtk: (o) => `vô hiệu đòn tấn công${o.end ? ' và kết thúc Giai đoạn Chiến đấu' : ''}`,
  mill: (o) => `đưa ${o.n} lá trên cùng bộ bài của bạn xuống Mộ`,
  omill: (o) => `đưa ${o.n} lá trên cùng bộ bài đối thủ xuống Mộ`,
  odisc: (o) => `đối thủ bỏ ngẫu nhiên ${o.n || 1} lá trên tay`,
  opick: () => 'xem tay đối thủ và chọn 1 lá để bỏ xuống Mộ',
  disc: (o) => `bỏ ${o.n || 1} lá trên tay`,
  ctr: (o) => `đặt ${o.n || 1} dấu ấn lên lá này`,
  setST: (o) => `úp 1 ${fText(o.f)} ${FROM[o.from]} lên sân của bạn`,
  fuse: (o) => `Triệu hồi Dung hợp 1 quái từ Extra Deck, dùng nguyên liệu ${o.from === 'hmg' ? 'trên tay, trên sân, hoặc trục xuất từ Mộ' : 'trên tay hoặc trên sân'}`,
  rite: (o) => `Triệu hồi Nghi lễ 1 ${fText({ ...o.f, sub: 'ritual' })} từ tay bằng cách hiến tế quái trên tay hoặc sân có tổng Cấp bằng hoặc cao hơn`,
  eqp: (o) => `trang bị cho lá này 1 ${fText(o.f)} ${FROM[o.from]}`,
  extraNS: () => 'bạn được Triệu hồi thường thêm 1 lần trong lượt này',
  lock: () => 'quái của đối thủ không thể tấn công trong lượt kế tiếp của họ',
  noAtk: () => 'bạn không thể tấn công trong lượt này',
  silence: (o) => (o.side === 'last' || o.side === 'summoned' ? 'vô hiệu hiệu ứng của quái đó đến hết lượt' : `vô hiệu hiệu ứng của ${selText(o.side, 'm', { ...o.f, up: 1 }, 1)} đến hết lượt`),
  when: (o) => `nếu ${condText(o.c)} thì ${opsText(o.a).replaceAll(', rồi ', ' và ')}`,
  one: (o) => `chọn 1 trong 2: ● ${opsText(o.a)} ● ${opsText(o.b)}`,
  coin: (o) => `tung đồng xu; ngửa: ${opsText(o.a)}; sấp: ${opsText(o.b)}`,
  maslow: (o) => o.brief ? 'xây thêm 1 tầng' : 'xây thêm 1 tầng (tối đa 5). Tầng 1 Sinh lý: hồi 1200 LP. Tầng 2 An toàn: quái “Tâm Trí” của bạn tăng 800 THỦ đến hết lượt kế tiếp. Tầng 3 Yêu thương: đưa 1 quái “Tâm Trí” từ Mộ lên tay. Tầng 4 Tôn trọng: rút 1 lá. Tầng 5 Thể hiện bản thân: rút 1 lá',
};
Object.assign(OPT, {
  exile: () => 'trục xuất lá này để vào Valhalla',
  send: (o) => `trục xuất 1 ${fText(o.f)} từ bộ bài`,
  horn: (o) => `đặt 1 dấu ấn lên lá này; đủ ${o.n} dấu ấn thì gỡ hết và triệu hồi đặc biệt cùng lúc tối đa 3 ${fText(o.f)} đã bị trục xuất`,
  loot: (o) => (o.n > 1 ? `xem ${o.n} lá trên cùng bộ bài đối thủ và cướp 1 lá lên tay bạn` : 'cướp lá trên cùng bộ bài đối thủ lên tay bạn'),
  flipF: (o) => o.tf ? 'biến hình lá này' : `lật mặt ${o.who === 'self' ? 'lá này' : who(o.who, { ...o.f, du: 1 })}`,
  evo: (o) => `tiến hóa ${o.who === 't' ? who('t', o.f) : 'lá này'}: đưa nó xuống Mộ và triệu hồi đặc biệt từ tay hoặc bộ bài 1 quái cùng bộ cao hơn tối đa ${o.n} Cấp`,
});
const youDo = (t) => t.replace(/(^|, rồi )(rút|hồi)/g, '$1bạn $2');
Object.assign(OPT, {
  later: (o) => `hẹn giờ ${o.n} lượt để ${opsText(o.a)}`,
  rewind: () => 'tua LP của bạn về mức ở đầu lượt trước của bạn, nếu mức đó cao hơn (hồi tối đa 4500)',
  recall: (o) => `tua lại: triệu hồi đặc biệt 1 ${fText(o.f)} của bạn vừa bị phá hủy trong lượt này hoặc lượt trước`,
  hasten: (o) => (o.side === 'me' ? `đẩy nhanh mọi hẹn giờ của bạn ${o.n} lượt` : `kéo chậm mọi hẹn giờ của đối thủ ${o.n} lượt`),
  swapAD: (o) => `hoán đổi CÔNG và THỦ của ${who(o.who, o.f)}${DUR[o.dur || 'turn']}`,
  page: (o) => `${o.who === 'self' ? 'lá này' : o.who === 'eq' ? 'quái được trang bị' : who(o.who, o.f)} sang chương kế tiếp`,
  restart: (o) => `${who(o.who, o.f)} quay về chương 1`,
  perish: () => 'phá hủy lá này',
  dil: (o) => `buộc đối thủ chọn 1 trong 2: ● ${youDo(opsText(o.a))} ● ${youDo(opsText(o.b))}`,
  osac: (o) => `đối thủ tự chọn ${o.n || 1} quái của họ để đưa xuống Mộ`,
  odc: (o) => `đối thủ tự chọn ${o.n || 1} lá trên tay để bỏ`,
  copy: (o) => `lá này trở thành bản sao của ${selText(o.side, 'm', { ...o.f, up: 1 }, 1)} (cả chỉ số lẫn hiệu ứng, vẫn là quái “Kiệt Tác”)`,
  forge: (o) => `triệu hồi đặc biệt 1 ${o.ph ? 'tấm ảnh chụp lén' : 'bản chép tay'} (quái phụ) của ${selText(o.side, 'm', { ...o.f, up: 1 }, 1)}, chỉ số gốc giảm một nửa và không có hiệu ứng`,
  copyA: (o) => `CÔNG của lá này trở thành bằng CÔNG hiện tại của ${selText(o.side, 'm', { up: 1 }, 1)}`,
  copyS: () => 'dùng lại hiệu ứng của 1 Phép Thường trong Mộ của một trong hai người (không trả giá)',
  sin: (o) => `đặt ${o.n || 1} ấn tội lên đối thủ`,
  dmgSin: (o) => `gây ${o.n} sát thương cho mỗi ấn tội trên đối thủ (tối đa 1000)`,
  absolve: (o) => `gỡ ${o.n} ấn tội khỏi đối thủ`,
  rot: (o) => `xoay chiều ${o.who === 'self' ? 'lá này' : who(o.who, o.f)}`,
  fate: () => 'chọn trước chiều xuôi hoặc ngược cho quái “Ẩn Chính” kế tiếp ra sân',
  scry: (o) => `xem ${o.n} lá trên cùng bộ bài ${o.side === 'me' ? 'của bạn' : 'đối thủ'} và đưa bao nhiêu lá tùy ý xuống đáy`,
  mel: (o) => `kéo dài giai điệu thêm ${o.n || 1}`,
  climax: (o) => `kết thúc giai điệu để gây ${o.n} sát thương cho mỗi nốt đã nối (tối đa 1000)`,
});
Object.assign(OPT, {
  wanted: (o) => `đặt ${o.n || 1} tiền thưởng lên ${o.who === 'eq' ? 'quái được trang bị' : who(o.who, o.f)}`,
  wash: (o) => `gỡ hết tiền thưởng trên quái của bạn, hồi ${o.n} LP cho mỗi tiền thưởng đã gỡ`,
  dmgB: (o) => `gây ${o.n} sát thương cho mỗi tiền thưởng trên quái của bạn (tối đa 1000)`,
  defect: (o) => `lá này nhận thêm ${o.n} tiền thưởng rồi chạy sang phe đối thủ vĩnh viễn`,
  clash: (o) => `đọ bài (cả hai lật lá trên cùng bộ bài, Cấp cao hơn thì thắng, Phép/Bẫy tính là Cấp 0, rồi úp xuống đáy); thắng: ${opsText(o.a)}; không thắng: ${opsText(o.b)}`,
  peek: () => 'xem tay đối thủ', both: (o) => `cả hai người cùng rút ${o.n} lá`,
  recyc: (o) => `xáo ${o.n} quái từ Mộ của bạn vào bộ bài`,
  dmgAtk: () => 'gây sát thương cho đối thủ bằng CÔNG của quái đang tấn công (tối đa 1000)',
});
Object.assign(OPT, {
  step: (o) => `${who(o.who, { ...o.f, pc: 'P' })} tiến ${o.n || 1} bước`,
  slide: (o) => `chuyển ${who(o.who, o.f)} sang cột khác, cột đó đã có quái thì đổi chỗ`,
  rice: () => 'gây sát thương gấp đôi lần trước: 50, 100, 200, 400, rồi 800',
  sacAll: () => 'đưa mọi quái “Bàn Cờ” trên sân của bạn xuống Mộ, trừ quân Vua',
  lose: (o) => `bạn mất ${o.n} LP`,
  dice: (o) => `tung xúc xắc; 1-2: ${opsText(o.a)}; 3-5: ${opsText(o.b)}; 6: ${opsText(o.c)}`,
  guess: (o) => `${o.n > 1 ? `${o.n} lần: ` : ''}đoán lá trên cùng bộ bài của bạn là Quái, Phép hay Bẫy; đúng thì lấy lên tay, sai thì đưa xuống Mộ`,
  redraw: () => 'xáo cả tay vào bộ bài và rút lại bấy nhiêu lá',
  trade: () => 'đổi hẳn 1 quái của bạn lấy 1 quái của đối thủ',
});
Object.assign(OPT, {
  dusk: (o) => ({ n: 'trời tối thành đêm', d: 'trời sáng thành ngày', x: 'đổi ngày thành đêm hoặc đêm thành ngày' }[o.w] + ', kéo dài đến hết lượt kế tiếp'),
  hang: () => 'biểu quyết treo cổ: bạn đề cử 2 quái của đối thủ (chỉ có 1 thì đề cử 1), đối thủ chọn 1 trong số đó để phá hủy',
  bind: () => 'se duyên 1 quái của bạn với 1 quái của đối thủ: một trong hai bị phá hủy thì con kia cũng bị phá hủy',
  spy: () => 'xem mọi lá úp trên sân đối thủ',
  haunt: () => 'gửi lá này sang sân đối thủ ở Thế Thủ',
  foist: (o) => `gửi 1 ${fText(o.f)} ${FROM[o.from]} sang sân đối thủ ở Thế Thủ`,
  grow: (o) => `đặt 1 dấu ấn lên lá này, rồi bạn mất ${o.n} LP cho mỗi dấu ấn trên nó (tối đa 1000)`,
  stance: () => 'đổi thế võ của lá này',
  brawl: () => 'chọn 1 quái của bạn và 1 quái ngửa của đối thủ để đấu tay đôi: so CÔNG (tính cả khắc thế), quái thấp hơn bị phá hủy, không ai mất LP',
  lastone: () => 'mỗi người tự chọn 1 quái của mình để giữ lại, phá hủy mọi quái khác trên sân',
  sing: (o) => `hát: đối thủ có nhiều quái hơn thì gây ${o.n} sát thương cho họ, ít quái hơn thì bạn hồi ${o.m} LP, bằng nhau thì bạn chọn 1 trong 2`,
  lang: () => 'quay ngẫu nhiên 1 ngôn ngữ (trang bị cho “An Thắng” thì được chọn). Tiếng Nga: quái được trang bị tăng 900 THỦ. Tiếng Nhật: quái được trang bị tăng 800 CÔNG. Tiếng Việt: phá hủy 1 quái của đối thủ, rồi đưa lá này xuống Mộ',
  fetch: (o) => `lấy 1 ${fText(o.f)} từ bộ bài hoặc Mộ lên tay`,
  among: (o) => `chọn ${o.n} trong ${o.L.length}: ${o.L.map((a) => '● ' + opsText(a)).join(' ')}`,
  rndm: (o) => (o.w === 'b' ? `trả ngẫu nhiên 1 ${fText(o.f)} của đối thủ về tay` : 'phá hủy ngẫu nhiên 1 quái của đối thủ'),
  san: (o) => `đối thủ mất ${o.n} Tỉnh Táo`,
  dig: (o) => `xem ${o.n} lá trên cùng bộ bài của bạn, lấy 1 lá lên tay, các lá còn lại xuống đáy`,
  wither: (o) => `ngẫu nhiên 1 quái của đối thủ giảm ${o.n} CÔNG vĩnh viễn`,
  veer: () => 'đòn tấn công đổi hướng sang ngẫu nhiên 1 quái của bạn',
  blink: () => 'trục xuất quái đang tấn công, 2 lượt sau nó trở lại sân của chủ nhưng bị vô hiệu hiệu ứng',
  unblink: () => 'đưa quái đó trở lại sân',
  whim: (o) => `ngẫu nhiên 1 trong ${o.L.length}: ${o.L.map((a) => '● ' + opsText(a)).join(' ')}`,
  tuck: () => 'úp 1 lá trên tay xuống đáy bộ bài',
  refuel: () => 'đổ đầy nhiên liệu cho mọi quái tộc Không Quân của bạn',
});
export const opText = (o) => OPT[o.op](o);

export function condText(c) {
  if (Array.isArray(c)) return c.map(condText).join(' và ');
  if (c === 'lpLess') return 'LP của bạn thấp hơn đối thủ';
  if (c === 'oppMore') return 'đối thủ có nhiều quái hơn bạn';
  if (c === 'noM') return 'bạn không có quái nào';
  if (c === 'oppM') return 'đối thủ có quái';
  if (c === 'duo') return 'bạn có cả quái “DC” và “Marvel” trên sân';
  if (c === 'alone') return 'đây là quái duy nhất của bạn';
  if (c === 'few') return 'trên sân có từ 3 quái trở xuống, tính cả hai bên';
  if (c === 'tri') return 'bạn có đủ quái tộc Lục Quân, Hải Quân và Không Quân trên sân';
  if (c.eqNm) return `lá này đang trang bị cho “${c.eqNm}”`;
  if (c === 'inD') return 'lá này đang ở Thế Thủ';
  if (c.san) return `đối thủ còn từ ${c.san} Tỉnh Táo trở xuống`;
  if (c.less) return `bạn có ít hơn ${c.less[3]} ${selText('any', c.less[1], c.less[2])}`;
  if (c === 'eqd') return 'lá này đang được trang bị';
  if (c.lpMax) return `LP của bạn từ ${c.lpMax} trở xuống`;
  if (c.bty) return `quái của bạn mang tổng cộng từ ${c.bty} tiền thưởng trở lên`;
  if (c.sin) return `đối thủ có từ ${c.sin} ấn tội trở lên`;
  if (c.mel) return `giai điệu dài từ ${c.mel} nốt trở lên`;
  if (c.sched) return 'bạn đang có hẹn giờ';
  if (c.ch3) return 'bạn có quái đang ở chương 3';
  if (c.tgt) return `mục tiêu là quái ${fText(c.tgt).replace(/^quái /, '')}`;
  if (c.ctr) return `tháp đã đủ ${c.ctr} tầng`;
  if (c.have?.[2]?.gv) return 'đối thủ đang giữ vật nguyền bạn gửi sang';
  if (c.have) { const [s, z, f, n = 1] = c.have; return s === 'opp' ? `đối thủ có từ ${n} ${selText('any', z, f)} trở lên` : n > 1 ? `bạn có từ ${n} ${selText('any', z, f)} trở lên` : `bạn có ${selText('any', z, f)}`; }
  throw new Error('cond ' + JSON.stringify(c));
}
export function costText(e) {
  const p = [];
  if (e.lp) p.push(`trả ${e.lp} LP`);
  if (e.disc) p.push(`bỏ ${e.disc} ${fText(e.discF || { k: 'any' })} trên tay`);
  if (e.trib) p.push(`hiến tế ${e.trib} ${fText(e.tribF || {})}`);
  if (e.banG) p.push(`trục xuất ${e.banG} ${fText(e.banF || {})} trong Mộ của bạn`);
  if (e.ctr) p.push(`gỡ ${e.ctr} dấu ấn khỏi lá này`);
  if (e.bty) p.push(`tiêu ${e.bty} tiền thưởng trên quái của bạn`);
  if (e.mill) p.push(`đưa ${e.mill} lá trên cùng bộ bài xuống Mộ`);
  if (e.self === 'trib') p.push('hiến tế lá này');
  if (e.self === 'gy') p.push('đưa lá này xuống Mộ');
  if (e.self === 'disc') p.push('bỏ lá này từ tay');
  if (e.self === 'ban') p.push('trục xuất lá này khỏi Mộ');
  if (e.noAtk) p.push('từ bỏ tấn công trong lượt này');
  return p.join(' và ');
}
const TRG = {
  ign: (e, d) => (d.kind === 'M' || d.sub === 'continuous' || d.sub === 'field' || d.sub === 'equip' ? 'Mỗi lượt 1 lần' : ''),
  quick: () => 'Mỗi lượt 1 lần, trong lượt của bất kỳ ai',
  hand: () => 'Khi lá này ở trên tay, mỗi lượt 1 lần', hq: () => 'Từ tay, trong lượt của bất kỳ ai',
  grave: () => 'Khi lá này ở trong Mộ, mỗi lượt 1 lần',
  sum: () => 'Khi lá này được triệu hồi', nsum: () => 'Khi lá này được Triệu hồi thường', ssum: () => 'Khi lá này được triệu hồi đặc biệt',
  flip: () => 'LẬT', die: () => 'Khi lá này trên sân bị phá hủy', gy: () => 'Khi lá này bị đưa xuống Mộ',
  kill: () => 'Khi lá này tiêu diệt quái trong chiến đấu', hurt: () => 'Khi lá này gây sát thương chiến đấu cho đối thủ',
  atk: () => 'Khi lá này tuyên bố tấn công', atkd: () => 'Khi lá này bị tấn công',
  eqKill: () => 'Khi quái được trang bị tiêu diệt quái trong chiến đấu', eqHurt: () => 'Khi quái được trang bị gây sát thương chiến đấu cho đối thủ',
  evod: () => 'Khi lá này ra sân nhờ tiến hóa', turnD: (e, d) => (d?.form ? `Khi lá này biến thành ${d.form[1]}` : 'Khi lá này lật sang mặt tối'), turnL: (e, d) => (d?.form ? `Khi lá này biến lại thành ${d.form[0]}` : 'Khi lá này lật sang mặt sáng'),
  chap: (e) => `Khi sang chương ${e.ch}`, ori: () => 'Khi lá này ra sân hoặc xoay chiều',
  paid: () => 'Khi bạn lĩnh tiền thưởng',
  fired: () => 'Khi một hẹn giờ của bạn được kích hoạt', chose: () => 'Khi đối thủ phải chọn vì thế lưỡng nan của bạn', note: () => 'Khi giai điệu của bạn được nối dài',
  oDraw: () => 'THAM LAM. Khi đối thủ rút bài ngoài Giai đoạn Rút bài', oAtk2: () => 'PHẪN NỘ. Khi đối thủ tấn công lần thứ hai trong cùng một lượt', oIdle: () => 'LƯỜI BIẾNG. Khi đối thủ kết thúc lượt mà không tấn công',
  oHeal: () => 'PHÀM ĂN. Khi đối thủ hồi LP', oFind: () => 'ĐỐ KỴ. Khi đối thủ lấy bài từ bộ bài lên tay', oppSS: (e, d) => (d?.deck === 'dt' ? 'DỤC VỌNG. ' : '') + 'Khi đối thủ triệu hồi đặc biệt quái', oppSpell: () => 'Khi đối thủ kích hoạt Phép',
  stby: () => 'Trong Giai đoạn Chuẩn bị của bạn', oStby: () => 'Trong Giai đoạn Chuẩn bị của đối thủ', mind: () => 'Khi đối thủ mất Tỉnh Táo', guard: () => 'Khi lá này được bảo vệ khỏi bị phá hủy', end: () => 'Cuối lượt của bạn',
  mySum: (e) => `Khi bạn triệu hồi ${fText(e.f)}`, oppSum: (e) => `Khi đối thủ triệu hồi ${fText(e.f)}`,
  mySS: (e) => `Khi bạn triệu hồi đặc biệt ${fText(e.f)}`,
  myDie: (e) => `Khi ${fText(e.f)} khác của bạn bị phá hủy`, oppDie: (e) => `Khi ${fText(e.f)} của đối thủ bị phá hủy`,
  mySpell: () => 'Khi bạn kích hoạt Phép', myTrap: () => 'Khi bạn kích hoạt Bẫy', oppAtk: () => 'Khi đối thủ tuyên bố tấn công',
  myHurt: (e) => `Khi ${fText(e.f)} của bạn gây sát thương chiến đấu cho đối thủ`,
  night: () => 'Khi đêm xuống', day: () => 'Khi trời sáng',
  oppPos: () => 'Khi quái của đối thủ bị đổi thế bởi hiệu ứng', hit: () => 'Khi bạn mất LP',
};
const WIN = {
  atk: () => 'Khi quái của đối thủ tuyên bố tấn công', sum: (e) => `Khi đối thủ triệu hồi ${fText(e.f)}`,
  chain: (e) => `Khi đối thủ kích hoạt ${e.f && e.f.k === 'S' ? 'Phép' : e.f && e.f.k === 'T' ? 'Bẫy' : e.f && e.f.k === 'ST' ? 'Phép/Bẫy' : e.f && e.f.k === 'M' ? 'hiệu ứng quái' : 'một lá hoặc hiệu ứng'}`,
  free: () => '', hurtw: () => 'Khi bạn nhận sát thương chiến đấu',
};
export const isPassive = (e) => e.t === 'aura' || e.t === 'flag';
export function fxText(e, d) { return (e.face ? (d?.form ? `Dạng ${d.form[e.face === 'd' ? 1 : 0]} ▸ ` : e.face === 'd' ? 'Mặt tối ▸ ' : 'Mặt sáng ▸ ') : '') + (e.ch ? `Chương ${e.ch} ▸ ` : '') + (e.ori ? (e.ori === 1 ? 'Xuôi ▸ ' : 'Ngược ▸ ') : '') + (e.sky ? (e.sky === 'n' ? 'Ban đêm ▸ ' : 'Ban ngày ▸ ') : '') + (e.tc ? `Thế ${TV[e.tc]} ▸ ` : '') + fxText0(e, d); }
function fxText0(e, d) {
  const cond = e.if ? condText(e.if) : '';
  if (e.pair) return `Khi “${e.pair}” cũng ở trên sân của bạn: lá này cộng thêm CÔNG gốc và THỦ gốc của lá đó.`;
  if (e.lg) return '';
  if (e.t === 'aura') {
    let s = nice(who(e.who, e.f)) + ' ' + stat(e.atk, e.def);
    if (e.per) s += ` cho mỗi ${selText(e.per.side, e.per.z, e.per.f)}`;
    if (e.perCtr) s += ' cho mỗi dấu ấn trên lá này';
    if (e.perB) s += ' cho mỗi tiền thưởng trên lá này';
    if (e.perV) s += { sin: ' cho mỗi ấn tội trên đối thủ', mel: ' cho mỗi nốt trong giai điệu hiện tại', sched: ' cho mỗi hẹn giờ của bạn' }[e.perV];
    return (cond ? `Nếu ${cond}: ${s.charAt(0).toLowerCase() + s.slice(1)}` : s) + '.';
  }
  if (e.t === 'flag') {
    const s = `${who(e.who, e.f)} ${FLAGS[e.flag]}`;
    return (cond ? `Nếu ${cond}: ${s}` : nice(s)) + '.';
  }
  let head = '';
  if (e.t === 'act') head = e.on ? WIN[e.on](e) : '';
  else if ((e.t === 'quick' || e.t === 'hq') && e.on && e.on !== 'free') head = (e.t === 'hq' ? 'Từ tay: ' : 'Mỗi lượt 1 lần: ') + WIN[e.on](e).replace(/^./, (x) => x.toLowerCase());
  else head = (e.t === 'chap' ? '' : e.t === 'ori' && e.ori ? '' : TRG[e.t](e, d));
  if (e.duel) head += ' (1 lần mỗi trận)';
  if (cond) head += head ? `, nếu ${cond}` : `Chỉ kích hoạt khi ${cond}`;
  const cost = costText(e);
  const body = (e.ops.length ? opsText(e.ops) : '');
  let s = head ? head + ': ' : '';
  if (cost) s += (s ? cost : nice(cost)) + ' để ' + body;
  else s += s ? body : nice(body);
  return s + '.';
}
/** Lĩnh thưởng khi phá hủy quái đang bị truy nã. */
export const REWARD = 400;
export const NOTES = ['', 'Đô', 'Rê', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
export const KIND = (d) => (d.kind === 'M' ? { normal: 'Quái Thường', effect: 'Quái Hiệu ứng', fusion: 'Quái Dung hợp', ritual: 'Quái Nghi lễ', token: 'Quái Phụ' }[d.sub] : (d.kind === 'S' ? 'Phép ' : 'Bẫy ') + SUBS[d.sub]);

export const BISHOP = 300;
const PCT = {
  P: 'Quân Tốt: tiến 1 bước ở đầu mỗi lượt, kể cả lượt đối thủ. Đủ 3 bước thì phong cấp: đưa lá này xuống Mộ, triệu hồi đặc biệt vào đúng ô đó 1 quân Hậu, Xe, Tượng hoặc Mã “Bàn Cờ” từ tay hoặc bộ bài.',
  R: 'Quân Xe: ngắm cột đối diện. Cột đó không có quái thì được tấn công trực tiếp.',
  B: `Quân Tượng: ngắm 2 cột chéo. Quái của đối thủ ở đó giảm ${BISHOP} CÔNG.`,
  N: 'Quân Mã: ngắm 2 cột cách cột đối diện 2 ô. Khi tấn công được chọn bất kỳ quái nào.',
  Q: `Quân Hậu: ngắm cột đối diện và 2 cột chéo. Cột đối diện không có quái thì được tấn công trực tiếp, quái ở 2 cột chéo giảm ${BISHOP} CÔNG.`,
  K: 'Quân Vua.',
};
/** Thế võ tự nhiên theo chỉ số gốc. */
export const natural = (d) => (d.atk >= d.def + 500 ? 1 : d.def >= d.atk ? 2 : 3);
const SKY = (d) => d.fx.some((e) => e.sky || e.t === 'night' || e.t === 'day' || JSON.stringify(e.ops || []).includes('"dusk"'));
const SANE = (d) => d.fx.some((e) => e.t === 'mind' || e.if?.san || /"(san)"/.test(JSON.stringify(e.ops || [])));
export function cardText(d) {
  const out = [];
  if (d.mats) out.push('Nguyên liệu: ' + d.mats.map((m) => (m.nm ? `“${m.nm}”` : `1 ${fText(m)}`)).join(' + ') + (d.contact ? '. Có thể triệu hồi từ Extra Deck bằng cách đưa nguyên liệu trên sân của bạn xuống Mộ, không cần lá Dung hợp' : '') + '.');
  if (d.sub === 'ritual' && d.kind === 'M') out.push('Chỉ có thể Triệu hồi Nghi lễ.');
  if (d.story) out.push('Truyện 3 chương: bắt đầu ở chương 1, sang chương mới mỗi đầu lượt của bạn.');
  if (d.tarot) out.push('Khi ra sân, lá này ngẫu nhiên xuôi hoặc ngược.');
  if (d.wt) out.push(`Truy nã: ra sân với ${d.wt} tiền thưởng, thêm 1 mỗi lần gây sát thương chiến đấu hoặc hạ quái (tối đa 5).`);
  else if (d.fx.some((e) => e.ops?.some((o) => o.op === 'wanted' && ['to', 'summoned', 'last'].includes(o.who)))) out.push('Tiền thưởng: bên nào phá hủy quái của đối phương đang mang tiền thưởng thì hồi 400 LP cho mỗi tiền, từ 3 tiền thì rút thêm 1 lá.');
  if (d.nt) out.push(d.nt === 1 ? 'Nốt Đô (1). Mở đầu giai điệu mới, hoặc nối tiếp sau nốt Si.' : `Nốt ${NOTES[d.nt]} (${d.nt}). Nối dài giai điệu nếu cao hơn nốt vừa đánh, nếu không thì mở giai điệu mới.`);
  if (d.pc) out.push(PCT[d.pc] + (d.st0 ? ' Lá này ra sân đã tiến sẵn 1 bước.' : ''));
  if ('QRBN'.includes(d.pc)) out.push('Quân cờ chỉ ngắm khi ngửa mặt ở Thế Công. Quái bị 2 quân cùng ngắm là bị chiếu: không thể tấn công hay đổi thế.');
  if (d.form) out.push(`Hai dạng: dạng ${d.form[0]} ${d.atk}/${d.def}, dạng ${d.form[1]} ${d.dk[0]}/${d.dk[1]}. Ra sân ở dạng ${d.form[0]}.`);
  else if (d.dk) out.push(`Hai mặt: mặt sáng ${d.atk}/${d.def}, mặt tối ${d.dk[0]}/${d.dk[1]}. Ra sân ở mặt sáng.`);
  if (d.sub === 'equip') out.push(`Trang bị cho 1 ${fText(d.eqF || {})} của bạn.`);
  out.map = {}; // chỉ số hiệu ứng → dòng chữ
  d.fx.forEach((e, i) => { const t = fxText(e, d); if (!t) return; if (e.ops ? e.ops.length || costText(e) : t !== '.') { out.map[i] = out.length; out.push(t); } });
  // giải thích luật riêng để sau cùng, hiệu ứng của chính lá đọc trước
  if (SKY(d)) out.push('Ngày và đêm: trận bắt đầu lúc ban ngày, cứ 2 lượt lại đổi.');
  if (d.vs) out.push(`Võ Sư: ra sân ở thế ${TV[natural(d)]}. Cương khắc Khí, Khí khắc Nhu, Nhu khắc Cương: khi giao chiến, bên khắc thế được tăng ${VS_BONUS} CÔNG/THỦ. Quái không phải Võ Sư có thế cố định: CÔNG gốc hơn THỦ gốc từ 500 là Cương, THỦ gốc bằng hoặc hơn CÔNG là Nhu, còn lại là Khí.`);
  if (SANE(d)) out.push(`Tỉnh Táo: đối thủ bắt đầu với ${SAN.max} điểm. Còn ${SAN.daze} trở xuống: mỗi lượt, lần đầu họ chọn mục tiêu (cho hiệu ứng hoặc đòn tấn công) thì mục tiêu bị chọn ngẫu nhiên. Còn ${SAN.lock} trở xuống: đầu lượt của họ, 1 lá ngẫu nhiên trên tay bị khóa đến hết lượt. Về 0: họ chịu ${SAN.dmg} sát thương rồi hồi về ${SAN.back}. Phá hủy quái “Vực Thẳm” trong chiến đấu thì hồi 1.`);
  if (d.air) out.push(`Máy bay: mang ${FUEL} nhiên liệu, mỗi đầu lượt của bạn tốn 1. Đang bay thì chỉ quái hệ Phong, Không Quân hoặc phòng không đánh tới, nhưng cũng không chắn đòn cho bạn. Hết nhiên liệu thì hạ cánh 1 lượt, không thể tấn công, đầu lượt sau của bạn lại đầy.`);
  if (d.dive) out.push('Tàu ngầm: khi đang lặn thì không bị tấn công, không bị hiệu ứng của đối thủ chọn làm mục tiêu, nhưng cũng không chắn đòn cho bạn. Tấn công xong thì nổi lên đến đầu lượt sau của bạn.');
  if (d.cur) out.push(`Vật nguyền: chữ “bạn” dưới đây là người đang giữ lá này trên sân. Ở sân đối thủ thì không chắn được đòn tấn công trực tiếp. Mỗi người chỉ bị gửi tối đa ${GIVEN_MAX} vật nguyền cùng lúc.`);
  return out;
}
