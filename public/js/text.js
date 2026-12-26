export const PHASES = { draw: 'Rút bài', stby: 'Chuẩn bị', m1: 'Chính 1', bp: 'Chiến đấu', m2: 'Chính 2', end: 'Kết thúc' };
export const FLAG_TEXT = {
  pierce: 'gây sát thương xuyên thế thủ', direct: 'có thể tấn công trực tiếp', twice: 'có thể tấn công 2 lần mỗi lượt', all: 'có thể tấn công mọi quái của đối thủ', nobd: 'không bị phá hủy trong chiến đấu',
  noed: 'không bị hiệu ứng của đối thủ phá hủy', notgt: 'không thể bị hiệu ứng của đối thủ chọn làm mục tiêu', once: 'được bảo vệ khỏi 1 lần phá hủy mỗi lượt', nodmg: 'không khiến bạn mất lp khi chiến đấu', taunt: 'buộc đối thủ phải tấn công nó trước', shy: 'không thể bị tấn công khi bạn còn quái khác',
  noatk: 'không thể tấn công', must: 'phải tấn công nếu có thể', nopos: 'không thể đổi thế', free: 'có thể được triệu hồi thường không cần hiến tế', trib2: 'được tính là 2 vật hiến tế', rite: 'thay toàn bộ vật hiến tế cho nghi lễ', wild: 'có thể thay thế 1 nguyên liệu dung hợp', sil: 'bị vô hiệu hiệu ứng', curse: 'bị nguyền, mất 300 công mỗi đầu lượt của chủ nó',
};
export const GUIDE = `<div>
<p>Mỗi người có <b>8000 LP</b> và một bộ 50 lá. Đưa LP của đối thủ về 0 thì thắng. Người không còn lá để rút cũng thua. Không có lá nào cho thắng ngay lập tức.</p>
<h3>Một lượt</h3>
<ul><li><b>Rút bài</b>: rút 1 lá. Người đi trước không rút ở lượt đầu.</li><li><b>Chuẩn bị</b>: một số hiệu ứng tự chạy.</li><li><b>Chính 1</b>: triệu hồi quái, dùng Phép, úp Bẫy, đổi thế quái.</li><li><b>Chiến đấu</b>: cho quái tấn công. Lượt đầu tiên của trận không được tấn công.</li><li><b>Chính 2</b>: giống Chính 1.</li><li><b>Kết thúc</b>: tay giữ tối đa 6 lá, dư thì phải bỏ.</li></ul>
<h3>Quái</h3>
<ul><li>Mỗi lượt được <b>Triệu hồi thường</b> hoặc <b>Úp quái</b> 1 lần. Số ngôi sao trên lá là <b>Cấp</b> của quái. Cấp 1-4 không cần gì, Cấp 5-6 hiến tế 1 quái, Cấp 7 trở lên hiến tế 2 quái.</li><li><b>Triệu hồi đặc biệt</b> bằng hiệu ứng thì không giới hạn số lần.</li><li><b>Dung hợp</b>: dùng lá có chữ “Triệu hồi Dung hợp” để ghép nguyên liệu và gọi quái từ Extra Deck.</li><li><b>Nghi lễ</b>: dùng Phép Nghi lễ, hiến tế quái có tổng Cấp đủ với quái Nghi lễ trên tay.</li><li>Mỗi quái được đổi thế 1 lần mỗi lượt, trừ lượt vừa ra sân hoặc đã tấn công.</li></ul>
<h3>Chiến đấu</h3>
<ul><li><b>Đánh quái Thế Công</b>: quái CÔNG thấp hơn bị phá hủy và chủ của nó mất LP bằng phần chênh lệch. Bằng nhau thì cả hai cùng bị phá.</li><li><b>Đánh quái Thế Thủ</b>: so CÔNG với THỦ. Hơn thì phá được quái nhưng đối thủ không mất LP. Kém thì bạn mất LP phần chênh lệch.</li><li><b>Đối thủ không còn quái</b>: tấn công trực tiếp vào LP.</li></ul>
<h3>Phép và Bẫy</h3>
<ul><li><b>Phép Thường, Nghi lễ</b> dùng trong giai đoạn Chính của mình. <b>Tốc chiến</b> dùng được cả lúc phản ứng; nếu úp xuống thì từ lượt sau dùng được trong lượt đối thủ.</li><li><b>Trang bị</b> gắn vào quái. <b>Duy trì</b> và <b>Môi trường</b> ở lại trên sân.</li><li><b>Bẫy</b> phải úp trước và chờ sang lượt sau mới lật được.</li></ul>
<h3>Chuỗi phản ứng</h3>
<ul><li>Khi một lá được kích hoạt, bên kia có thể nối thêm lá của mình. Chuỗi được giải quyết <b>từ lá cuối ngược về lá đầu</b>.</li><li>Phép thường và hiệu ứng quái là tốc độ 1, không nối vào chuỗi được. Tốc chiến và Bẫy là tốc độ 2. <b>Bẫy Phản đòn</b> là tốc độ 3 và chỉ bị chặn bởi Phản đòn khác.</li><li>Nút <b>Hỏi phản ứng</b> cho bạn tắt các câu hỏi này. Khi tắt, bạn sẽ không phản ứng trong lượt đối thủ, kể cả với Bẫy đang úp.</li></ul>
<h3>Giới hạn chung</h3>
<ul><li>Hiệu ứng của quái và của lá đang nằm trên sân: mỗi hiệu ứng chạy tối đa 1 lần mỗi lượt, tính theo tên lá.</li><li>Mỗi lá gây tối đa 1000 sát thương hiệu ứng mỗi lượt. CÔNG và THỦ tối đa 5000.</li><li>“Được bảo vệ khỏi phá hủy” có tác dụng trong chiến đấu và trước hiệu ứng của đối thủ.</li></ul>
<h3>Cơ chế riêng của vài bộ</h3>
<ul><li><b>Trục xuất</b>: lá rời hẳn khỏi trận, không vào Mộ. Bộ Ragnarök gọi vùng này là Valhalla và gọi được quân về từ đó.</li><li><b>Lời nguyền</b> (Pharaoh): quái bị nguyền mất 300 CÔNG mỗi đầu lượt của chủ nó.</li><li><b>Cướp bài</b> (Hải Tặc): lá cướp được thuộc hẳn về người cướp, kể cả khi vào Mộ.</li><li><b>Hai mặt</b> (Cổ Tích): quái ra sân ở mặt sáng. Lật sang mặt tối thì chỉ số và hiệu ứng thay đổi.</li><li><b>Tiến hóa</b> (Khủng Long): quái sống đến đầu lượt sau của bạn thì được thay bằng quái cùng bộ có Cấp cao hơn.</li><li><b>Giao Thoa</b> (Đa Vũ Trụ): có cả DC và Marvel trên sân thì hiệu ứng mạnh hơn.</li></ul>
<h3>Khi một người rời trận</h3>
<ul><li>Mất kết nối, chuyển tab hoặc tắt màn hình quá khoảng 13 giây thì trận tạm dừng, chờ bao lâu cũng được.</li><li>Mở lại đường dẫn trên <b>đúng thiết bị và trình duyệt cũ</b> để đấu tiếp. Phòng bỏ trống 30 ngày sẽ bị xóa.</li></ul>
<h3>Nguồn</h3>
<p><button class="link" data-a="credits">Xem nguồn từng tranh lá bài</button> (Wikimedia Commons)</p>
<p>Biểu tượng dự phòng từ <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> (Lorc, Delapouite và cộng sự, giấy phép CC BY 3.0), đã được tô màu và phối nền lại. Phông chữ Grenze Gotisch và Alegreya Sans, giấy phép SIL OFL. Tên nhân vật DC và Marvel thuộc về chủ sở hữu tương ứng; đây là game do người hâm mộ làm, không thương mại và không liên kết với họ.</p></div>`;
