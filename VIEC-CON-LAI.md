# Việc còn lại

Cập nhật 27/12/2026. Làm từ trên xuống, xong hẳn một đoạn mới sang đoạn sau. Cách chạy và cách kiểm tra: xem [CLAUDE.md](CLAUDE.md).

Số đo bên dưới lấy trên máy yếu (Intel UHD 620 / MX130). Sang máy khoẻ, việc đầu tiên là đo lại để có mốc mới.

"Ranh giới đổi x %" là phần ảnh thay đổi rõ khi bước từ ô này sang ô kế; càng nhỏ càng tốt.

## Đoạn 1: Ô Quan Chưởng → Hàng Chiếu → chợ Đồng Xuân

Đã đạt: ranh giới đổi 0,2–4,3 %, một chỗ 7,2 % (trước đây vào khu vẽ tay đổi 46–69 %). Đi thường hết đoạn không phải chờ. Ba buổi xem được.

- [ ] **Giữ Shift chạy nhanh vẫn phải đứng chờ.** Lần đo gần nhất chờ 9,3 s ở (52, -346) và 40,8 s ở (-32, -332), khi máy có thể đang bận; các lần trước 6–13 s.
  - Mỗi ô mất 4–7 s ở luồng phụ, rồi 5–8 s đưa lên card và 4–6 s tính bóng trời (`bakeSky` trong `ma/canh.js`).
  - Hướng làm: giảm hình phải đưa lên card (ô có chợ Đồng Xuân 4,7 triệu đỉnh, các ô khác 4–6 triệu); rút ngắn `bakeSky`; đoán hướng đi để chuẩn bị sớm hơn; giữ sẵn nhiều hơn một ô kế nếu đủ bộ nhớ.
  - Xong khi: chạy nhanh cả hai chiều, `tour3` không in dòng "phải chờ".
- [ ] **Khựng nhẹ khi máy chuẩn bị ô kế.** Đi thường có lúc khựng 0,2–0,44 s; chạy nhanh có lúc tới gần 1 s. Hướng làm: chia nhỏ thêm các bước đưa lên card và biên dịch chương trình vẽ.
- [ ] **Mở trang lần đầu lâu:** thường 17–22 s, có lần 36 s (bản ổn định 11–12 s); các lần sau khoảng 6 s. Phần lớn là biên dịch chương trình vẽ.
- [ ] Cây trên Hàng Chiếu vẫn đổi nhẹ ở chỗ 7,2 %.
- [ ] Kiểm tra lại cả đoạn: đi thường và chạy nhanh, hai chiều, mọi ranh giới, ba buổi, 0 lỗi trong bảng điều khiển.
- [ ] Mời nghiệm thu đoạn 1.

## Đoạn 2: Tạ Hiện, Hàng Buồm, Lương Ngọc Quyến

Đã đo ranh giới đổi 1,1–1,7 %.

- [ ] Đi thường và chạy nhanh hai chiều, xem ba buổi (buổi tối là cảnh chính).
- [ ] Mời nghiệm thu.

## Đoạn 3: Nhà thờ Lớn, Lý Quốc Sư

Đã đo ranh giới đổi 2,2 %.

- [ ] Đi thường và chạy nhanh hai chiều, xem ba buổi.
- [ ] Mời nghiệm thu.

## Đoạn 4: Hồ Gươm

- [ ] **Bờ tây (Lê Thái Tổ): ranh giới đổi 34,6 % khi đi từ ô 1_7 sang 1_6.** Độ dày tán cây và màu nước hai bên khác nhau, do khu vẽ tay Hồ Gươm không ghép vào các ô bờ tây (`BOTAY` trong `ma/khung.js`).
- [ ] Thử đi bộ lên cầu Thê Húc và vào đền Ngọc Sơn.
- [ ] Đi thường và chạy nhanh quanh hồ, xem ba buổi.
- [ ] Mời nghiệm thu.

## Đoạn 5: các phố còn lại

- [ ] Đi thử lần lượt: Hàng Mã, Hàng Đào, Hàng Ngang, Hàng Bạc, Mã Mây, Lãn Ông, Hàng Gai, Hàng Bông, Phùng Hưng và các phố khác. Tìm chỗ phố đổi, phải chờ, nhòe.
- [ ] Mời nghiệm thu từng cụm phố.

## Kiểm tra chưa làm với bản đang làm

- [ ] Đi xuyên qua cổng Ô Quan Chưởng; đi vào trong chợ Đồng Xuân.
- [ ] `tools/xem-o.html` (trang xem riêng một ô, cần mạng): đã sửa theo cách ghép mới nhưng chưa mở thử.
- [ ] Giao diện máy tính (`kiem-tra/ui.mjs`) và điện thoại (`kiem-tra/dt.mjs`).
- [ ] Độ nét lúc đang đi (`kiem-tra/net.mjs`).

## Trước khi thành bản ổn định mới

- [ ] Bỏ `ep: () => sang(nay, sau.id),` trong `ma/khung.js` (chỉ dùng để thử; bài `ranh` cần nó).
- [ ] Đóng gói lại, thử trên máy yếu, gắn thẻ bản ổn định mới.
