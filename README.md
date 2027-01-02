# Nghịch Thiên

Game đấu bài 2 người trên 2 thiết bị. Luật cổ điển, mỗi người 12000 LP, 1174 lá bài, 30 bộ dựng sẵn (mỗi bộ 50 đến 55 lá và 4 quái Dung hợp).

## Đưa lên Vercel

Không cần cài thư viện hay build gì. Cần một tài khoản Vercel và một database Redis (có gói miễn phí).

### Bước 1. Đưa mã nguồn lên GitHub
1. Vào https://github.com/new, đặt tên (ví dụ `nghich-thien`), chọn **Private**, bấm **Create repository**.
2. Bấm **uploading an existing file**, kéo **toàn bộ nội dung bên trong** thư mục này vào (các thư mục `api`, `game`, `lib`, `public`... phải nằm ngay ngoài cùng), rồi bấm **Commit changes**.

### Bước 2. Tạo dự án trên Vercel
1. Vào https://vercel.com/new, chọn repository vừa tạo, bấm **Import**.
2. Để nguyên mọi thiết lập, bấm **Deploy**.

Trang sẽ mở được ngay, nhưng bấm **Tạo phòng** sẽ báo chưa nối Redis. Làm tiếp bước 3.

### Bước 3. Nối Redis
1. Trong dự án trên Vercel, mở thẻ **Storage**, bấm **Create Database**, chọn **Upstash**, loại **Redis**.
2. Chọn vùng **Singapore** cho nhanh, chọn gói **Free**, tạo xong bấm **Connect** vào dự án này. Vercel tự thêm các biến môi trường.
3. Mở thẻ **Deployments**, bấm dấu **...** ở bản mới nhất, chọn **Redeploy**.

Xong. Mở đường dẫn, tạo phòng, gửi link cho người kia.

*Cách khác nếu quen dùng dòng lệnh: chạy `npx vercel` trong thư mục này rồi làm bước 3.*

## Cập nhật phiên bản mới

Mở repository trên GitHub, bấm **Add file → Upload files**, kéo toàn bộ nội dung bên trong thư mục mới vào rồi **Commit changes**. File trùng tên sẽ được ghi đè, Vercel tự deploy lại sau 1-2 phút. Không cần làm gì với Redis.

## Chạy thử ở máy

Cần Node.js 20 trở lên. Không cần Redis.

```
npm run dev
```

Mở `http://localhost:3000`. Điện thoại cùng wifi mở địa chỉ thứ hai mà lệnh in ra. Nếu thử 2 người trên một máy, mở người thứ hai bằng **cửa sổ ẩn danh**, vì game nhớ chỗ ngồi theo trình duyệt.

## Cấm bộ

Hai người lần lượt cấm từng bộ một, mỗi người 2 bộ, công khai, xong mới chọn bộ. Ván đầu bốc ngẫu nhiên người cấm trước, ván sau đổi lại. Chủ phòng có thể tắt, hoặc chọn “Bốc 6”: game bốc ngẫu nhiên 6 bộ, mỗi người cấm 2, người không cấm lượt cuối chọn trước 1 trong 2 bộ còn lại. Đổi các con số này ở `BANS` và `POOL` trong `lib/room.js`.

## Danh hiệu Thần Bài

Người nhập đúng tên và mật mã ở trang chủ sẽ có khung tên, lưng bài, màn đối đầu và triện chiến thắng mạ vàng. Chỉ là hình thức, không đụng tới xáo bài hay luật. Máy nào nhập đúng một lần thì nhớ luôn. Lỡ vào phòng rồi thì bấm “Nhập mật mã Thần Bài” cạnh tên mình, hoặc trong menu khi đang đấu. Muốn đổi mật mã: chạy lệnh dưới đây với mật mã mới, rồi dán kết quả vào `VIP.key` ở đầu `lib/room.js`. Đổi tên thì sửa `VIP.name` (viết thường, không dấu).

```
node -e "import('./lib/room.js').then((m) => console.log(m.vipKey('MAT MA MOI')))"
```

Mật mã chỉ so phần chữ cái, không tính dấu, số và ký hiệu, để gõ bằng bộ gõ tiếng Việt cũng đúng. Vì vậy hãy đặt ít nhất 8 chữ cái.

## Khi một người out

- Quá khoảng 13 giây không có tín hiệu (mất mạng, tắt màn hình, điện thoại chuyển ứng dụng) thì trận tạm dừng và chờ không giới hạn. Trên máy tính, tab bị khuất vẫn giữ kết nối tối đa 10 phút và nhấp nháy tên tab khi tới lượt.
- Mở lại link trên cùng thiết bị và trình duyệt là đấu tiếp đúng chỗ cũ.
- Phòng không ai đụng tới trong 30 ngày sẽ tự xóa.

## Sửa lá bài

- Lá của từng bộ nằm trong `game/cards/` (một số bộ gộp chung trong `gop1.js`, `gop2.js`), kiểu đánh của từng quái nằm ở bảng `STRIKE` trong `decks.js`, kiểu diễn của Phép và Bẫy tự suy ra từ tác dụng và tên lá (hàm `looks`, lá diễn lớn ở bảng `GRAND`) cũng trong file đó, lá dùng chung của mỗi bộ (20 lá, bộ mạnh nhiều hơn vài lá) nằm trong `game/cards/decks.js`. 188 cặp Oan gia ngõ hẹp nằm cuối `game/cards/common.js`.
- Chữ hiệu ứng trên lá được sinh tự động từ phần khai báo, nên chữ và luật luôn khớp nhau.
- Sửa xong chạy: `npm run cards` (cập nhật dữ liệu cho giao diện), `npm test`, và `npm run balance` (cho máy tự đấu để xem tỉ lệ thắng từng bộ).
- Khi thay đổi làm các trận đang dở không còn đúng, tăng số `ENGINE` trong `game/engine.js`. Các trận cũ sẽ quay về phòng chờ thay vì chạy sai.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `game/` | Luật chơi, lá bài, máy tự đấu dùng để kiểm thử |
| `lib/`, `api/` | Máy chủ: phòng chơi, Redis |
| `public/` | Giao diện |
| `test/`, `scripts/` | Kiểm thử, cân bằng, sinh dữ liệu |

## Nguồn và bản quyền

- Tranh lá bài: Wikimedia Commons, đã cắt khung và chỉnh màu. Tác giả và giấy phép của từng tranh nằm trong `public/art/credits.json`, xem được trong game ở mục Luật chơi → Nguồn. Bản chỉnh từ ảnh CC BY-SA giữ nguyên giấy phép CC BY-SA. **Không xóa phần ghi nguồn này.**
- Biểu tượng dự phòng: [game-icons.net](https://game-icons.net) (Lorc, Delapouite và cộng sự), giấy phép [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), đã tô màu và phối nền lại.
- Phông chữ: Grenze Gotisch, Alegreya Sans, giấy phép SIL OFL (xem `public/fonts/`).
- Tên nhân vật trong bộ **Đại Chiến Đa Vũ Trụ** thuộc về DC và Marvel. Bộ này chỉ nên dùng để chơi riêng với bạn bè, không phát hành rộng hay kiếm tiền. Muốn đổi sang nhân vật tự sáng tạo thì sửa `game/cards/mv.js`.
