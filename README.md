# Phố cổ Hà Nội 3D

Bản đồ 3D khu phố cổ Hà Nội, đi bộ ở góc nhìn thứ nhất. Nhà, phố, cây và hàng quán đều vẽ bằng mã (three.js 0.170). Đường, tên phố và nền nhà lấy từ OpenStreetMap.

## Mở xem

Tải kho về, mở `index.html` bằng Chrome hoặc Edge. Không cần cài gì, không cần mạng, không cần máy chủ. Trình duyệt phải bật "Tăng tốc phần cứng".

- Mở ra là chế độ ngắm cảnh: kéo để xoay, lăn chuột để lại gần.
- Bấm **Đi dạo** để đi bộ: phím W A S D, chuột để nhìn, giữ Shift để đi nhanh, Esc để thôi.
- Phím M mở bản đồ để chọn phố.
- Bấm **Chơi giải mã** để chơi "Người giữ cửa" ở cổng Ô Quan Chưởng: năm câu đố và một đêm năm 1873 phải đưa dân qua cổng, chừng 20 phút, có gợi ý, có tiếng (tắt được), tự nhớ chỗ chơi dở. E để xem thứ đang nhìn, Q mở sổ, T đổi sáng, chiều, tối.

## Hai bản trong kho

| Bản | Lấy ở đâu | Tình trạng |
|---|---|---|
| Đang làm | nhánh `main` | Đoạn 1 đến 4 (Ô Quan Chưởng, Tạ Hiện, Nhà thờ Lớn, Hồ Gươm) đã đạt: đi và chạy không phải chờ, phố không đổi hình. Các phố còn lại đang kiểm tra. Chưa thử trên máy yếu thật. |
| Ổn định | thẻ `ban-on-dinh` | Bản ngày 27/12/2026, còn hiện tượng phố đổi khi vào 5 khu vẽ tay. |

Lấy bản ổn định: `git checkout ban-on-dinh`. Quay về bản đang làm: `git checkout main`.

## Tài liệu

- [VIEC-CON-LAI.md](VIEC-CON-LAI.md): mọi việc chưa xong, theo thứ tự nên làm.
- [CLAUDE.md](CLAUDE.md): yêu cầu của dự án, cấu trúc mã, cách sửa và cách kiểm tra. Claude Code tự đọc tệp này khi mở thư mục.
- [tools/HUONG-DAN-NGHE.md](tools/HUONG-DAN-NGHE.md): quy ước vẽ phố nghề và công trình.

## Nguồn dữ liệu

- Đường, nhà, hồ, cây: © những người đóng góp OpenStreetMap, giấy phép ODbL.
- Bề mặt và một số đồ vật quét 3D: Poly Haven, CC0.
- three.js: giấy phép MIT. Phông Be Vietnam Pro, Playwrite Việt Nam, LXGW WenKai: giấy phép OFL. Bản giấy phép nằm trong `ma/thu-vien/`.
