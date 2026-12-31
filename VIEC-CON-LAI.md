# Việc còn lại

Cập nhật 01/01/2027. Làm từ trên xuống, xong hẳn một đoạn mới sang đoạn sau. Cách chạy và cách kiểm tra: xem [CLAUDE.md](CLAUDE.md).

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

## Trò chơi giải mã "Người giữ cửa" ở Ô Quan Chưởng — XONG, đã gộp `main` (01/01/2027)

Chủ dự án muốn một trò chơi có cốt truyện, đi giải mã, chỉ trong khu Ô Quan Chưởng. Xem bản đầu xong, chủ dự án dặn làm cho hấp dẫn hơn rồi gộp `main`.

- [x] Truyện: ông Cẩn đứng trước cổng nhờ giải cuốn sổ gác của cụ tổ, lính gác năm 1873, để tìm tên ông Chưởng cơ. Năm trang: ghép tên ba chữ trên vòm; in bản rập và tính năm dựng bia; tìm viên gạch lúc tối rồi mở khoá bốn số; dịch hồi trống; gọi tên ông.
- [x] Mỗi trang ba mức gợi ý, mức cuối là lời giải. Trả lời sai thì được chỉ sai ở đâu. Tự nhớ chỗ chơi dở.
- [x] Bản hấp dẫn hơn (01/01/2027): mở đầu bằng màn đen và trống; giải xong hồi trống thì người chơi là cậu Tư trong đêm 1873, chạy ra phố đưa bốn người qua cổng trước khi lửa tới, chọn câu trả lời ông Chưởng; hết giờ thì được thêm giờ, không thua, có nút bỏ qua; cuối truyện có thêm một dòng sổ về đứa bé; có tiếng và nút tắt tiếng.
- [x] Trang kết ghi riêng chuyện có nguồn và chuyện đặt ra.
- [x] `tro-choi.mjs` chơi trọn từ đầu đến cuối ở 2048×1152 (phóng 125 %), 1366×768 và điện thoại 390×844: đạt hết, không lỗi trang.
- [x] Phần cũ không hỏng: ranh giới Hàng Chiếu đổi nhiều nhất 2,5 %; `hong.mjs` đủ ca đạt; không ai hiện, biến, nhảy chỗ trước mắt, không ai chạm vào ông Cẩn; 52 hình/giây, bằng `main`; lúc đang chơi, đứng trước cổng: 54; đi trong đêm 1873: 54–56.
- [x] Bỏ một dáng đứng làm người ngoẹo cổ tới 32 độ (áp cho cả người đi phố).

Nguồn: cổng dựng 1749, tên Đông Hà Môn, bia 1881 của Tổng đốc Hoàng Diệu, viên Chưởng cơ và khoảng một trăm lính năm 1873, chuyện giữ cổng không cho phá: [VTC News](https://vtcnews.vn/ten-goi-o-quan-chuong-co-y-nghia-gi-ar1033049.html), [Nhân Dân](https://nhandan.vn/cua-o-duy-nhat-con-lai-cua-ha-noi-post837255.html), [VTC News](https://vtcnews.vn/ngam-di-tich-o-quan-chuong-gan-300-nam-tuoi-cua-thu-do-ar851104.html), [Wikipedia](https://vi.wikipedia.org/wiki/%C3%94_Quan_Ch%C6%B0%E1%BB%9Fng). Wikipedia ghi chuyện trận 1873 chưa được xác minh.

Còn yếu: chưa có người thật chơi thử nên "20 phút" và độ khó là ước lượng; chưa nghe tiếng bằng tai, mới đo độ to và nhịp; đêm 1873 dựng trên phố hôm nay nên còn biển hiệu, xe máy lờ mờ trong khói, quần áo không đúng thời ấy (trang kết có ghi); khoá chuột mới thử bằng giả lập vì Chrome ẩn không cho khoá; chưa tìm được nguyên văn tấm bia nên bản rập chỉ vẽ lại dòng niên hiệu; chưa thử trên máy yếu.

## Người đi bộ, khu Ô Quan Chưởng và phố Hàng Chiếu — XONG, đã gộp `main` (28/12/2026)

Chủ dự án muốn phố có người đi lại và có các hoạt động, máy tự gieo ngẫu nhiên, làm từng loại một và từng khu một. Loại đầu tiên là người đi bộ, khu đầu tiên là cổng Ô Quan Chưởng và phố Hàng Chiếu. Chủ dự án đã duyệt. Khu hoặc loại hoạt động kế tiếp chưa chọn; phần nào chưa duyệt thì không gộp `main`.

- [x] Mười kiểu người: nam, nữ, người đội nón lá mặc đồ bộ hoa, ông bà cụ, học sinh, khách nước ngoài đeo ba lô. Màu da, quần áo, dáng đi, tốc độ gieo ngẫu nhiên mỗi lần mở trang.
- [x] Nhiều nhất 56 người quanh chỗ đứng. Có người đi một mình, đi đôi, dừng xem hàng, rẽ ở ngã tư, đi xuyên cổng, né nhau và né người xem.
- [x] Có bóng nắng, chịu ánh đèn ban tối. Xem ảnh cả ba buổi.
- [x] Người gặp lỗi thì ẩn đi, phố vẫn đi được.
- [x] Máy tắt "hiệu ứng chuyển động" của Windows thì trước đây người đứng im gần hết (2/49 người đi). Đã sửa, nay 38–44/49 người đi, số còn lại đang dừng xem hàng.

| Phép đo (Intel UHD 730, chưa thử máy yếu thật) | Kết quả |
|---|---|
| Theo dõi 35–40 giây, hai chỗ | không ai hiện hay biến trước mắt, không ai nhảy chỗ |
| Bàn chân trụ | trượt chừng 1–4 cm mỗi bước |
| Đoạn 1, chạy nhanh, đi / về | 49 / 51 hình mỗi giây; bản chưa có người đo xen kẽ chiều đi được 49 |
| Đoạn ngắn Hàng Chiếu, lúc máy ít việc hơn | 52–54 hình mỗi giây, bản chưa có người 55; khựng lớn nhất 72–85 ms |
| 8 ranh giới ô (tắt người để so ảnh) | cao nhất 2,5 % |
| `hong.mjs`, `ro.mjs` | đủ ca đạt; bộ nhớ không tăng dần |
| Mở trang | lâu hơn chừng 0,5–1 giây |

Hôm đo máy đang chạy việc của dự án khác, nên cả hai bản đều có cú khựng 1–4 giây lúc trang không làm gì, và số hình mỗi giây thấp hơn mốc 57–58 trước đó. Cần đo lại tiêu chuẩn "không khựng quá 0,2 s" lúc máy rảnh hẳn.

Chỗ còn yếu: thỉnh thoảng hai người vẫn chạm vai hoặc lướt qua nhau; đứng thật gần thì mặt và bàn tay còn hơi giống ma-nơ-canh. Số người, tỉ lệ các kiểu người và cách ăn mặc là suy đoán, không có số liệu đếm. Chưa có xe chạy, hàng rong, người ngồi quán.

Hình mẫu: [MakeHuman](https://github.com/makehumancommunity/makehuman), giấy phép CC0.

### Làm lại dáng đi và hình người (28/12/2026) — XONG, đã duyệt và gộp `main`

Chủ dự án chê bản đầu "đi như người máy". Vẫn ở khu này, không thêm loại hoạt động mới.

- [x] Bỏ dáng đi tính bằng công thức. Thay bằng chuyển động ghi từ người thật: 25 dáng đi, 4 dáng đứng. Mỗi kiểu người có 2–7 dáng hợp tuổi, mỗi người gieo một dáng, tốc độ theo đúng dáng ấy.
- [x] Bàn chân đang tì đất được ghim lại, gối tự gập cho khớp. Rẽ theo đường cong, vào cua thì chậm lại, dừng và khởi hành có đà, lúc đứng thì đổi chân và nhìn quanh.
- [x] Hình người: ngón tay hơi cong, chân tóc tơi thành sợi, da có sắc độ, quai ba lô vòng xuống nách, cổ áo kín.
- [x] Đi đôi: mỗi người bước nhịp riêng, dừng thì đứng cạnh nhau, không còn chồng lên nhau.

| Phép đo (Intel UHD 730, chưa thử máy yếu thật) | Kết quả |
|---|---|
| `nguoi-chan.mjs`, chân trụ trượt | ba lần gieo: đi đều 6–7 cm mỗi mét đường, rẽ 11–12 cm, dừng và khởi hành 17–23 cm (trước khi ghim: 7, 16, 40) |
| Khớp đổi vận tốc nhiều nhất trong một khung | 2–2,3 m/s, là lúc gót chạm đất (trước khi sửa có cú 18 m/s) |
| Theo dõi 25 giây, hai chỗ; thêm 20 giây khi máy tắt hiệu ứng chuyển động | không ai hiện, biến hay nhảy chỗ trước mắt |
| Đoạn ngắn Hàng Chiếu, xen kẽ với bản ở `main` | 55 và 54 hình mỗi giây, bản `main` 50 và 52; khựng lớn nhất 56–75 ms |
| 6 ranh giới Hàng Chiếu (tắt người để so ảnh) | cao nhất 2,5 % |
| `hong.mjs` | đủ ca đạt |
| `ro.mjs`, qua 24 ô | mảng trong khung 574–789 MB, lên xuống, không tăng dần (bản `main` 552–864) |

Chỗ còn yếu: thỉnh thoảng hai người đi ngược chiều vẫn chạm vai. Lúc dừng và khởi hành chân còn trôi vài cm. Quần áo chưa có nếp gấp theo chuyển động, mặt không có biểu cảm. Dáng đi được ghi trong phòng thu của một trường đại học ở Mỹ, không phải trên phố Hà Nội.

Nguồn dáng đi: kho chuyển động của Đại học Carnegie Mellon. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## Chợ Đồng Xuân và phố Đồng Xuân — XONG, đã gộp `main` (28/12/2026)

- [x] Tượng đài "Hà Nội mùa đông 1946" về đúng góc sân phía Hàng Khoai, tựa vào khối nhà, quay ra phố, theo ảnh khánh thành sau tu bổ 18/12/2026. Trước đây đặt sai 5–10 m, sát mép đường. Làm lại nền ba tấm nâu bạc, bệ đá đen, luống cúc, bục biển công trình, bảng đồng, đèn chiếu ban tối.
- [x] Hai khối nhà đầu hồi lùi về đúng hình nhà trên bản đồ mở, chừa sân ở góc phía Hàng Khoai. Tường ngả màu kem như ảnh.
- [x] Sân và hè trước chợ lát đá tấm xám, thêm chậu cây vuông, bồn cây, ghế đá, ki-ốt cà phê mái ngói, cột đèn cao ở ngã tư.
- [x] Cây trước chợ hết tròn như quả bóng; bên tượng đài là bàng Đài Loan tán xếp tầng.
- [x] Ô tô đỗ có dáng thật; ba xe điện chở khách đỗ gần đầu Hàng Khoai.
- [x] 19 mặt nhà quanh chợ bị dữ liệu bỏ sót nay là cửa hàng. Bỏ căn nhà do máy xây bù giữa ngã tư. Bỏ lều bạt trên hè đối diện, vì phường đã dẹp vỉa hè từ 11/2025.
- [x] Bản gọn của chợ (nhìn từ các ô xa) chép lại theo bản mới.

Vẽ theo suy đoán: phía Cầu Đông và hai bên hông chợ (không tìm được ảnh riêng), thứ tự cửa hàng, kích thước tượng (ước theo người đứng cạnh trong ảnh), chỗ đứng chính xác của ki-ốt, cây và cột đèn, số xe đỗ. Lẵng hoa, phông đỏ ngày khánh thành và các tác phẩm lễ hội 14–28/11/2026 là đồ tạm nên không vẽ.

Nguồn: [Người Hà Nội, 18/12/2026](https://nguoihanoi.vn/khanh-thanh-va-gan-bien-cong-trinh-tu-bo-ton-tao-tuong-dai-mua-dong-1946-103793.html), [Mekong Asean, 1/2026](https://mekongasean.vn/cho-dong-xuan-ky-uc-ha-noi-xua-giua-lan-song-thuong-mai-dien-tu-50928.html), [Hà Nội Mới, 11/2026](https://hanoimoi.vn/le-hoi-thiet-ke-sang-tao-ha-noi-2026-de-dong-xuan-bat-nhip-voi-hoi-tho-duong-dai-1766831.html), [Dân trí, 11/2026](https://dantri.com.vn/du-lich/cho-dong-xuan-khoac-ao-moi-trong-nhung-sac-mau-sang-tao-20261114134229047.htm), [VnExpress về vỉa hè](https://e.vnexpress.net/photo/traffic/hanoi-cracks-down-on-sidewalk-clutter-removes-awnings-in-central-ward-4985971.html).

| Phép đo (Intel UHD 730, chưa thử máy yếu thật) | Kết quả |
|---|---|
| Phố Đồng Xuân → Hàng Khoai, chạy nhanh, đi / về | 58 / 58 hình mỗi giây, khựng lớn nhất 82 / 68 ms; chiều đi bị ghìm bước 1,6 s ở ranh giới đầu tiên vì vừa mở trang đã chạy |
| Như trên, đi thường, đi / về | 58 / 59 hình mỗi giây; ngoài cú Chrome tự khựng ở giây 120 (316 / 377 ms) có một cú 218 ms, đo lại quãng đó chỉ còn 87 ms |
| Phố Cầu Đông, chạy nhanh, đi / về | 57 / 57 hình mỗi giây, khựng lớn nhất 91 / 77 ms |
| Sân tượng đài, đi thường, đi / về | tới nơi, không kẹt, khựng lớn nhất 68 / 61 ms |
| Trong chợ | 59 hình mỗi giây. Dò va chạm: mọi lối giữa các sạp đều vào được. Bài tự đi chưa đi trọn vì chỉ biết đi thẳng nên mắc ở góc sạp |
| Đoạn 1 chạy lại, đi / về | 57 / 58 hình mỗi giây, khựng lớn nhất 85 / 92 ms |
| 18 ranh giới ở ba phố, sáng / chiều / tối | cao nhất 1,7 / 1,3 / 0,7 % |
| Dung lượng 5 ô quanh chợ | 1575 MB, bản trước 1717 MB; ô nào cũng nhẹ hơn |
| Số tam giác vẽ bóng, 5 ô | 706 triệu, bản trước 699 triệu (hơn khoảng 1 %) |

Dung lượng giảm nhờ gộp đỉnh trùng của giày, quần áo treo và chồng bát; trước đó một tiệm giày nặng gấp nhiều lần quán khác.

## Phố Hàng Chiếu — XONG, đã gộp `main` (28/12/2026)

Chủ dự án muốn làm đẹp và đúng hẳn **từng khu một**, xong khu nào thì xem trước khu đó. Cổng Ô Quan Chưởng đã xem và đã gộp `main`. Phố Hàng Chiếu, từ cổng tới ngã tư Đồng Xuân – Hàng Đường – Hàng Mã, cũng đã được duyệt và gộp. Chợ Đồng Xuân và phố Đồng Xuân (mục ngay trên) cũng đã được duyệt và gộp. Khu thứ tư chưa chọn. Khu nào chưa được duyệt thì không gộp `main`.

- [x] Hàng cây già hai bên nghiêng ra lòng đường, tán chạm nhau thành vòm, nắng lọt xuống thành đốm.
- [x] Tim đường vạch vàng nét đứt, hai mép vạch trắng, vạch sang đường ở đầu tây.
- [x] Biển và mặt hàng theo ảnh: chiếu cói, chiếu trúc, chiếu nhựa, rèm hạt gỗ, mành tre, túi cói, túi ni lông, băng keo, dây thừng. Hàng bày tràn ra hè, túi và rèm treo dưới mái hiên.
- [x] Bó cáp đen dày dọc phố.
- [x] Bốn mặt nhà bị dữ liệu bỏ sót, trước đây là tường xám trống quay ra phố, nay là cửa hàng.
- [x] Bấm "Chiều muộn" trong lúc đi dạo thì nhà mất bóng râm, bước sang ô kế lại hiện ra. Lỗi này có từ trước ở mọi phố, đã sửa chung.

Vẽ theo suy đoán: chỗ đứng của 16 cây trồng thêm (dữ liệu mở thiếu cây, chỉ theo mật độ trong ảnh), vạch sang đường ở đầu tây, thứ tự các quán, mặt tiền bốn nhà bị sót. Ảnh để so chụp từ 2019 tới 2024, chưa tìm được ảnh 2026 của riêng phố này.

Nguồn: [VOV, 6/2024](https://vov.vn/van-hoa/nhung-con-pho-o-ha-noi-van-giu-duoc-nghe-nhu-ten-goi-post1101181.vov), [Hà Nội Online, 11/2024](https://hanoionline.vn/cuoc-song-nhon-nhip-tren-pho-hang-chieu-282479.htm), [Redsvn, 6/2020](https://redsvn.net/chum-anh-pho-hang-chieu-va-nhung-dieu-thu-vi-khong-phai-ai-cung-biet/), [aFamily, 11/2019](https://afamily.vn/hang-chieu-pho-co-hiem-hoi-con-ban-mat-hang-truyen-thong-nhu-dung-ten-goi-cu-mua-do-coi-la-nhat-dinh-phai-toi-day-20191115162335622.chn), [Wikipedia](https://vi.wikipedia.org/wiki/Ph%E1%BB%91_H%C3%A0ng_Chi%E1%BA%BFu).

| Phép đo (Intel UHD 730, chưa thử máy yếu thật) | Kết quả |
|---|---|
| Ô Quan Chưởng → chợ Đồng Xuân, chạy nhanh, đi / về | không chờ, khựng lớn nhất 102 / 104 ms, 55 / 56 hình mỗi giây |
| Như trên, đi thường, đi / về | không chờ, 58 / 59 hình mỗi giây; ngoài cú Chrome tự khựng ở giây 120 (341 / 186 ms) thì lớn nhất 128 ms |
| 6 ranh giới trên Hàng Chiếu, sáng / chiều / tối | cao nhất 2,5 / 1,4 / 0,8 % |
| 11 ranh giới ở các phố cắt ngang, buổi sáng | cao nhất 2,3 % |
| Dung lượng 5 ô của phố | 1451 MB, bản trước 1486 MB; ô nào cũng nhẹ hơn |
| Số tam giác 5 ô | 611 triệu, bản trước 610 triệu; hai ô nhỉnh hơn dưới 1 % |

Dung lượng giảm nhờ bỏ những mặt không ai thấy: hai đầu thanh sắt chuồng cọp, đáy hộp hàng, độ mịn lưng túi hàng áp vào kệ. Có một lượt chạy nhanh khựng tới 3,4 s lúc trang rảnh, khi máy đang biên dịch việc khác; đo lại lúc máy yên thì hết.

## Cổng Ô Quan Chưởng — XONG, đã gộp `main` (27/12/2026)

Đã sửa theo ảnh chụp (so từng cặp ảnh ở cùng chỗ đứng, cùng góc nhìn):

- [x] Mặt tây quét vữa kem loang đen, mặt đông để nâu xám; gạch vồ cam cháy lẫn nâu, xám đất; rêu phủ đỉnh tường.
- [x] Lan can: trụ vuông đầu loe, ô giữa hoa văn lục lăng. Chữ 東河門 bằng mảnh sứ xanh.
- [x] Hốc cuốn đặt bia đá 1881 chỉ có ở tường bắc; bỏ hốc giả ở tường nam. Bia "đã xếp hạng" đúng cỡ. Biển phụ ghi giờ xe quét đường.
- [x] Hai ngách lát gạch đỏ, có đèn dưới nhịp cầu, không còn tối om.
- [x] Cây cổ thụ sát trụ nam, tán trùm cánh nam; bụi cây sau tường bắc; cột đèn cổ xanh lá ở vỉa hè nam.
- [x] Nhà phía bắc: nhà quét trắng, sau đó là nhà cơi nới có ban công sắt, mái tôn, lưới xanh. Bỏ tấm biển lớn bán chiếu và đôi quang gánh trước cổng vì không tìm thấy trong ảnh nào.
- [x] Mặt đường buổi sáng hết ngả xanh (đổi chung cho cả bản đồ).

Vẽ theo suy đoán, không có ảnh rõ: hàng quán và chữ trên biển hai bên phố, chi tiết từng ban công, hoa văn đế bia, nhà phía nam sau tán cây, chỗ đặt đèn trong ngách. Ảnh dùng để so chụp đầu năm 2024, chưa tìm được ảnh 2026. Đèn lồng và mây trang trí trong ảnh là đồ Tết nên không vẽ.

Nguồn: [VTC News, ảnh cổng](https://vtcnews.vn/ngam-di-tich-o-quan-chuong-gan-300-nam-tuoi-cua-thu-do-ar851104.html), [VTC News, tên gọi](https://vtcnews.vn/ten-goi-o-quan-chuong-co-y-nghia-gi-ar1033049.html), [Nhân Dân](https://nhandan.vn/cua-o-duy-nhat-con-lai-cua-ha-noi-post837255.html), [Mia](https://mia.vn/cam-nang-du-lich/o-quan-chuong-vet-tich-cuoi-cung-cua-hoang-thanh-thang-long-2791), [Người Hà Nội](https://nguoihanoi.vn/pho-hang-chieu-quan-hoan-kiem-ha-noi-33119.html).

| Phép đo (Intel UHD 730, chưa thử máy yếu thật) | Kết quả |
|---|---|
| Đi xuyên vòm giữa và hai ngách | thông suốt, không chờ, khựng lớn nhất 106 ms |
| Ô Quan Chưởng → Hàng Chiếu → chợ Đồng Xuân, chạy nhanh, đi / về | không chờ, khựng 64 / 89 ms, 57 / 58 hình mỗi giây |
| Như trên, đi thường, đi / về | không chờ, khựng 169 / 150 ms (cú do Chrome tự khựng ở giây 120), 58 / 59 hình mỗi giây |
| 16 ranh giới ở bốn phố quanh cổng, buổi sáng | 0,1–2,4 % |
| Dung lượng 4 ô quanh cổng | 884 MB, bản trước 883 MB |

Có những lượt đo lẫn cú khựng 1,2–3,5 giây lúc trang không làm gì. Đo xen kẽ thì bản cũ cũng bị như vậy, đo lại lúc máy yên thì hết, nên lấy số của lượt đo lại.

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

## Đoạn 5: các phố còn lại — GÁC LẠI

Chạy nhanh 13 lộ trình đã đạt. Ranh giới cả bản đồ buổi sáng: 683/698 chỗ dưới 5 %. Còn 15 chỗ:

- Quán Sứ (số 348, 349), Phùng Hưng bắc (506–509), Hoè Nhai (421): nhà hiện rồi mất, vì `tools/cat-o.py` chỉ tính nhà nhìn từ đường trong ranh.
- Hàng Vải (432, 433): một mái lớn trùm phố ở một ô, chưa rõ vì sao.
- Trần Nhật Duật, Hồng Hà, Trần Quang Khải (148, 150, 211, 337, 495, 643): 5,2–7,4 %, nhà ở xa đổi mức chi tiết.

- [ ] Đi thử lần lượt: Hàng Mã, Hàng Đào, Hàng Ngang, Hàng Bạc, Mã Mây, Lãn Ông, Hàng Gai, Hàng Bông, Phùng Hưng và các phố khác. Tìm chỗ phố đổi, phải chờ, nhòe.
- [ ] Từng cụm phố đạt đủ tiêu chuẩn, ghi kết quả đo.

## Kiểm tra chưa làm với bản đang làm

- [x] Đi xuyên qua cổng Ô Quan Chưởng.
- [ ] Đi vào trong chợ Đồng Xuân.
- [ ] `tools/xem-o.html` (trang xem riêng một ô, cần mạng): đã sửa theo cách ghép mới nhưng chưa mở thử.
- [ ] Giao diện máy tính (`kiem-tra/ui.mjs`) và điện thoại (`kiem-tra/dt.mjs`).
- [ ] Độ nét lúc đang đi (`kiem-tra/net.mjs`).

## Trước khi thành bản ổn định mới

- [ ] Đóng gói lại, chạy lại toàn bộ kiểm tra, gắn thẻ bản ổn định mới.
- [ ] Viết báo cáo cuối: đoạn nào đạt, số đo, chỗ nào còn yếu, điều gì chưa thử được (nhất là máy yếu).
