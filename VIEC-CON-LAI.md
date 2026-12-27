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
| Đo lại sau khi sửa đoạn 2: chạy nhanh, đi / về | | khựng 82 / 76 ms, 57 / 58 hình vẽ thật mỗi giây; 12 ranh giới 0,1–2,2 % |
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

## Đoạn 2: Tạ Hiện, Hàng Buồm, Lương Ngọc Quyến — ĐẠT (27/12/2026)

| Phép đo | Tạ Hiện | Hàng Buồm | Lương Ngọc Quyến |
|---|---|---|---|
| Chạy nhanh, đi / về: khựng lớn nhất | 87 / 55 ms | 82 / 114 ms | 177 / 99 ms |
| Chạy nhanh: hình vẽ thật mỗi giây | 59 / 59 | 59 / 57 | 54 / 59 |
| Đi thường, đi / về: khựng lớn nhất | 76 / 111 ms | 125 / 133 ms (*) | 95 / 93 ms |
| Chi tiết lúc đi so với lúc đứng (`net`) | 76 % | 88 % | 85 % |

Không chỗ nào phải chờ, nhảy, kẹt. 22 ranh giới hai chiều 0–3,8 %, 0 lỗi. Ảnh ba buổi đã xem. (*) Có một lần 211 ms ở 0,3 giây đầu, đúng lúc bài đo bắt đầu tính đường đi; không lặp lại ở lượt nào khác.

- [x] Lương Ngọc Quyến từng kẹt hẳn ở gần ngã tư Tạ Hiện vì một hàng xe máy đỗ chắn ngang phố: đã xếp dọc mép phố. Một cây đặt tay mọc giữa lòng đường ở đó: đã dời lên vỉa hè.
- [x] Đầu bắc Tạ Hiện buổi tối đen kịt vì phố không có cột đèn: thêm ánh đèn hắt ra từ các quán.
- [x] Đi thường và chạy nhanh hai chiều, xem ba buổi.
- [x] Đạt đủ tiêu chuẩn.

## Đoạn 3: Nhà thờ Lớn, Lý Quốc Sư — ĐẠT (27/12/2026)

| Phép đo | Nhà Thờ → Lý Quốc Sư | Nhà Chung → Ấu Triệu |
|---|---|---|
| Chạy nhanh, đi / về: khựng lớn nhất | 54 / 78 ms | 93 / 89 ms |
| Đi thường, đi / về: khựng lớn nhất | 207 / 110 ms (*) | 93 / 79 ms |
| Hình vẽ thật mỗi giây | 55–59 | 55–59 |
| Chi tiết lúc đi so với lúc đứng (`net`) | Nhà Thờ 81 %, Lý Quốc Sư 80 % | Nhà Chung 75 %, Ấu Triệu 86 % |

Không chỗ nào phải chờ, nhảy, kẹt. 21 ranh giới hai chiều 0,2–2,9 %. Ảnh ba buổi đã xem.

(*) Cú 207 ms ở giây thứ 10 sau khi mở trang là lúc trang dịch sẵn bản mã cho buổi tối. Đã chia việc này thành ba nhát: 11 lượt mở trang sau khi sửa, khựng lớn nhất 107 ms (trước đó có lượt tới 226 ms).

- [x] Đo ranh giới làm lộ một lỗi cũ: hai lệnh dựng ô tới sát nhau thì giẫm lên nhau, ô kế không bao giờ xong. Đã sửa, có bài thử riêng (`kiem-tra/hong.mjs`).
- [x] Đi thường và chạy nhanh hai chiều, xem ba buổi.
- [x] Đạt đủ tiêu chuẩn.

## Đoạn 4: Hồ Gươm — ĐẠT (27/12/2026)

| Phép đo | Lê Thái Tổ | Đinh Tiên Hoàng | Cầu Gỗ, Hàng Dầu (bắc hồ) |
|---|---|---|---|
| Chạy nhanh, đi / về: khựng lớn nhất | 95 / 102 ms | 101 / 199 ms (*) | 84 / 77 ms |
| Đi thường, đi / về: khựng lớn nhất | 107 / 103 ms | 136 / 114 ms (*) | 153 / 115 ms |
| Hình vẽ thật mỗi giây | 54–59 | 53–59 | 53–59 |
| Chi tiết lúc đi so với lúc đứng (`net`) | 61 % | 64 % | Hồ Hoàn Kiếm 60 % |

Không chỗ nào phải chờ, nhảy, kẹt. 0 lỗi. Ảnh ba buổi đã xem.

(*) Hai lượt đo trước đó, lúc máy đang chạy một chương trình khác, có vài cú khựng 0,2–3 giây khi trang không làm gì. Đo xen kẽ với bản cũ thì hai bản như nhau, và một bộ ghi độc lập cũng thấy cả máy bị khựng, nên lấy số của lượt đo lại.

| Ranh giới quanh hồ | Trước | Sau |
|---|---|---|
| Buổi sáng, 55 chỗ hai chiều | nặng nhất 34,6 % (1_7 → 1_6) | 0–3,0 %; riêng 1_7 → 1_6 còn 0,6 % |
| Buổi tối, 43 chỗ hai chiều | nặng nhất 10,8 % (0_3 → 1_2) | 0–1,5 % |

`net` ở đây thấp hơn các đoạn khác vì gần nửa hình là tán lá; mở ảnh chụp lúc đang đi thì lá, chữ biển, gờ nhà đều nét. Dung lượng 12 ô quanh hồ: 10 ô nhẹ đi (nhiều nhất 1_6 từ 94 còn 52 MB), hai ô 3_3 và 4_4 nặng thêm 2 MB.

- [x] Bờ tây: cây quanh hồ nay lấy từ một danh sách, vẽ bằng một bộ hình (`TRONGHO` trong `ma/pho-chung.js`) ở cả khu vẽ tay lẫn bản gọn.
- [x] Buổi tối hai ô kề nhau chọn cùng một bộ đèn (trước đây mỗi ô chỉ biết đèn trong 20 m ngoài mép).
- [x] Đi bộ lên cầu Thê Húc, vào đền Ngọc Sơn rồi quay ra: thông suốt, khựng 43 ms.
- [x] Đinh Tiên Hoàng từng có một bức tường vô hình ở z ≈ 459, và rào "Phố đi bộ" bịt kín lối: đã sửa.
- [x] Bờ đông buổi tối từng tối đen dù cột đèn cầu đang sáng: nay cột đèn ven bờ và mặt phố có ánh sáng thật. Hàng cột đèn đứng giữa lòng đường Đinh Tiên Hoàng: đã đẩy ra vỉa hè.
- [x] Bỏ bậc gạch ở quảng trường phía đông: không tìm được căn cứ, lại không có vật cản.
- [x] Đi thường và chạy nhanh quanh hồ, xem ba buổi.
- [x] Đạt đủ tiêu chuẩn.

Một chỗ bài `ranh-loat` không đo được: góc chung của ba ô 2_2, 2_3, 3_3 (3_3 → 3_2 tại 260, 254), vì bài đo ép sang ô khác với ô trang đang chuẩn bị. Đã đi bộ vòng quanh góc đó: không chờ, không nhảy.

Bản đồ dừng ở z ≈ 536 trên Đinh Tiên Hoàng và z ≈ 788 trên Lê Thái Tổ; đi quá là hết phố.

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
