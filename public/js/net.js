const MSG = {
  noroom: 'Không tìm thấy phòng này. Kiểm tra lại mã, hoặc phòng đã quá 30 ngày.', full: 'Phòng đã đủ 2 người. Nếu bạn là người trong phòng, hãy mở lại trên đúng thiết bị và trình duyệt lúc đầu.',
  vk: 'Mật mã Thần Bài chưa đúng. Sửa lại, hoặc xóa trống để vào như người chơi thường.', auth: 'Thiết bị này không thuộc phòng đấu.', paused: 'Trận đang tạm dừng vì đối thủ mất kết nối.', nodeck: 'Hãy chọn một bộ bài trước.', busy: 'Máy chủ đang bận, thử lại sau vài giây.',
  noredis: 'Game chưa được nối với Redis. Người quản lý cần thêm database Upstash Redis trong Vercel rồi deploy lại (xem README).', server: 'Máy chủ gặp lỗi. Thử lại sau vài giây.', illegal: 'Nước đi này không hợp lệ.', banned: 'Bộ bài này đã bị cấm ở ván này. Hãy chọn bộ khác.', old: 'Game vừa cập nhật nên không xem được nhật ký của trận cũ.', host: 'Chỉ chủ phòng mới bật hoặc tắt được phần cấm bộ.', turn: 'Chưa tới lượt bạn cấm.', slow: 'Bạn nhắn hơi nhanh, chờ vài giây nhé.', turn2: 'Đối thủ được chọn trước ở ván này.',
};
export const errText = (c) => MSG[c] || 'Mất kết nối. Đang thử lại…';
export class ApiError extends Error { constructor(c) { super(c); this.code = c; } }
export async function api(body) {
  let r;
  try { r = await fetch('/api/game', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(12000) }); } catch { throw new ApiError('net'); }
  const j = await r.json().catch(() => ({ err: 'server' }));
  if (!r.ok) throw new ApiError(j.err || 'server');
  return j;
}
