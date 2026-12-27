# Việc còn lại

Cập nhật 27/12/2026. Làm từ trên xuống, xong hẳn một đoạn mới sang đoạn sau. Cách chạy và cách kiểm tra: xem [CLAUDE.md](CLAUDE.md).

Số đo bên dưới lấy trên máy yếu (Intel UHD 620 / MX130). Sang máy khoẻ, việc đầu tiên là đo lại để có mốc mới.

Người làm **tự kiểm tra và tự nghiệm thu**: chủ dự án không mở lên thử giữa chừng. Đoạn nào đạt đủ "Tiêu chuẩn đạt" thì ghi kết quả đo vào đây rồi sang đoạn sau luôn, không dừng lại chờ duyệt.

"Ranh giới đổi x %" là phần ảnh thay đổi rõ khi bước từ ô này sang ô kế; càng nhỏ càng tốt.

## Tiêu chuẩn đạt (áp dụng cho mọi đoạn)

- [ ] `tour3` đi thường và chạy nhanh, cả hai chiều: không có dòng "phải chờ", "NHẢY", "KẸT"; không khựng quá 0,2 s.
- [ ] `ranh` + `so.py` ở mọi ranh giới trong đoạn, cả hai chiều: đổi dưới 5 %. Chỗ nào vượt thì mở hai ảnh ra xem tận mắt đổi cái gì.
- [ ] `net`: hình lúc đang đi nét ngang lúc đứng yên, nhìn ảnh không thấy nhòe.
- [ ] Xem tận mắt ảnh của ba buổi: không vật lơ lửng, không xuyên tường, biển không mất chữ, nhìn ra ngay là phố nào.
- [ ] 0 lỗi trong bảng điều khiển.
- [ ] Không làm hỏng đoạn đã đạt trước đó: chạy lại `tour3` của các đoạn ấy.

Các mức 0,2 s và 5 % là mức đề ra để có chỗ dừng, không phải số đã đạt được.

## Đoạn 1: Ô Quan Chưởng → Hàng Chiếu → chợ Đồng Xuân — ĐẠT (27/12/2026)

Đo trên Intel UHD 730, i5-14400, RAM 32 GB, cửa sổ 2048×1160 hệ số 1,25. **Chưa thử trên máy yếu thật.**

| Phép đo | Trước | Sau |
|---|---|---|
| `tour3` chạy nhanh, đi / về | không chờ, khựng 104 ms | không chờ, khựng 60 / 66 ms, 82,7 / 82,6 s |
| `tour3` đi thường, đi / về | | không chờ, khựng 132 / 86 ms |
| Giả lập máy yếu (card chậm 6 lần, máy chậm 2 lần), chạy nhanh 171 m | phải chờ 3,5 s, ghìm bước 8,9 s | không chờ, ghìm 0,1 s |
| Ranh giới, 20 chỗ, hai chiều | 0,5–6,3 % | 0,2–2,2 % |
| Mở trang lần đầu | 7,3–8,1 s | 5,5 s |
| Chi tiết lúc đi so với lúc đứng (`net`), Hàng Chiếu / Đồng Xuân | 78 / 68 % | 76 / 68 %; xem ảnh thấy nét, chữ biển rõ |
| Dung lượng 4 ô mẫu | 1068 MB | 1059 MB |

0 lỗi trong bảng điều khiển; đã xem ảnh ba buổi ở Ô Quan Chưởng, Hàng Chiếu, chợ Đồng Xuân.

- [x] Chạy nhanh không còn phải đứng chờ: chia việc nạp ô theo giờ card, giữ sẵn hai ô kế (máy từ 8 GB).
- [x] Khựng khi chuẩn bị ô kế. Đổi lại, 5 % khung chậm nhất lúc đang nạp là 22–26 ms (trước khoảng 20 ms).
- [x] Mở trang lần đầu.
- [x] Cây Hàng Chiếu: chỗ đổi nhiều nhất nay 2,2 %.
- [x] Kiểm tra lại cả đoạn, đạt đủ tiêu chuẩn.

## Đoạn 2: Tạ Hiện, Hàng Buồm, Lương Ngọc Quyến

Đã đo ranh giới đổi 1,1–1,7 %.

- [ ] Đi thường và chạy nhanh hai chiều, xem ba buổi (buổi tối là cảnh chính).
- [ ] Đạt đủ tiêu chuẩn, ghi kết quả đo.

## Đoạn 3: Nhà thờ Lớn, Lý Quốc Sư

Đã đo ranh giới đổi 2,2 %.

- [ ] Đi thường và chạy nhanh hai chiều, xem ba buổi.
- [ ] Đạt đủ tiêu chuẩn, ghi kết quả đo.

## Đoạn 4: Hồ Gươm

- [ ] **Bờ tây (Lê Thái Tổ): ranh giới đổi 34,6 % khi đi từ ô 1_7 sang 1_6.** Độ dày tán cây và màu nước hai bên khác nhau, do khu vẽ tay Hồ Gươm không ghép vào các ô bờ tây (`BOTAY` trong `ma/khung.js`).
- [ ] Thử đi bộ lên cầu Thê Húc và vào đền Ngọc Sơn.
- [ ] Đi thường và chạy nhanh quanh hồ, xem ba buổi.
- [ ] Đạt đủ tiêu chuẩn, ghi kết quả đo.

## Đoạn 5: các phố còn lại

- [ ] Đi thử lần lượt: Hàng Mã, Hàng Đào, Hàng Ngang, Hàng Bạc, Mã Mây, Lãn Ông, Hàng Gai, Hàng Bông, Phùng Hưng và các phố khác. Tìm chỗ phố đổi, phải chờ, nhòe.
- [ ] Từng cụm phố đạt đủ tiêu chuẩn, ghi kết quả đo.

## Kiểm tra chưa làm với bản đang làm

- [ ] Đi xuyên qua cổng Ô Quan Chưởng; đi vào trong chợ Đồng Xuân.
- [ ] `tools/xem-o.html` (trang xem riêng một ô, cần mạng): đã sửa theo cách ghép mới nhưng chưa mở thử.
- [ ] Giao diện máy tính (`kiem-tra/ui.mjs`) và điện thoại (`kiem-tra/dt.mjs`).
- [ ] Độ nét lúc đang đi (`kiem-tra/net.mjs`).

## Trước khi thành bản ổn định mới

- [ ] Bỏ `ep: () => sang(nay, sau.id),` trong `ma/khung.js` (chỉ dùng để thử; bài `ranh` cần nó).
- [ ] Đóng gói lại, chạy lại toàn bộ kiểm tra, gắn thẻ bản ổn định mới.
- [ ] Viết báo cáo cuối: đoạn nào đạt, số đo, chỗ nào còn yếu, điều gì chưa thử được (nhất là máy yếu).
