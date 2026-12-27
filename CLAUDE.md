# Hướng dẫn cho người (hoặc Claude) làm tiếp

Trả lời và ghi chú bằng tiếng Việt. Việc cần làm nằm ở `VIEC-CON-LAI.md`.

## Yêu cầu của dự án

1. Vẽ đẹp, giống nơi thật: người Hà Nội nhìn là nhận ra ngay. Không gắn ảnh chụp, không làm kiểu ảnh vệ tinh hay Google Maps.
2. Đường, ngã tư, tên phố đúng OpenStreetMap hiện nay. Không bịa đường, không dời chỗ.
3. Phố sầm uất như hiện nay. Trước khi vẽ hoặc sửa một khu, tra ảnh và bài viết mới nhất, ghi nguồn; chỗ nào không có căn cứ thì nói rõ.
4. Không có người, không có xe chạy. Rất ít xe máy đỗ, chỉ vài cụm có căn cứ. Không dùng tên cửa hàng hay nhãn hiệu có thật.
5. Hình phải nét cả khi đang đi, và đi phải mượt. **Không hạ độ nét để lấy tốc độ**; muốn nhanh thì cắt việc thừa.
6. Đi tới đâu cũng không được thấy nhà, biển, cây đổi hình, hiện muộn, hay phải đứng chờ.
7. Mở trang là ngắm cảnh; chỉ đi bộ khi bấm "Đi dạo".
8. Biển hiệu không bị ban công, mái che, gờ tường che mất chữ.
9. Làm từng đoạn: xong hẳn một đoạn, tự kiểm tra theo "Tiêu chuẩn đạt" trong `VIEC-CON-LAI.md`, rồi sang đoạn sau. Chủ dự án không thử giữa chừng, nên không dừng lại chờ duyệt và không coi việc gì là đạt khi chưa tự đo, tự xem ảnh. Không thêm thứ mới khi đang sửa lỗi.

Máy yếu nhất phải chạy được: màn hình 2560×1440 phóng 125 %, card Intel UHD 620 / NVIDIA MX130, RAM 12 GB. Máy phát triển khoẻ hơn thì số đo sẽ đẹp hơn, đừng lấy đó làm bằng chứng máy yếu cũng chạy được. Không có máy yếu để thử thì: chạy bằng card tích hợp nếu máy có, theo dõi số đỉnh và dung lượng đưa lên card của từng ô (không được tăng so với bản đang làm), và ghi rõ trong báo cáo là chưa thử trên máy yếu.

## Cấu trúc

1 đơn vị = 1 m, x về phía đông, z về phía nam. Phố chia thành 200 ô vuông cạnh 84 m, tên `<i>_<j>`.

| Tệp | Việc |
|---|---|
| `index.html`, `ma/khung.js` | Trang chính: chọn ô, chuẩn bị ô kế, bản đồ nhỏ, điều khiển. `window.PC` để dò lỗi. |
| `ma/tho.js` | Luồng phụ (worker): dựng hình một ô rồi đóng gói. |
| `ma/ghep.js` | Ghép khu vẽ tay vào ô phố; `bot()` bỏ phần không bao giờ nhìn thấy. |
| `ma/canh.js` | Bộ dựng và bộ vẽ. Chạy ở luồng phụ khi có `window.THO`, chạy ở trang khi có `window.DASAN`. |
| `ma/khu-chung.js`, `ma/pho-chung.js`, `ma/hang-quan.js` | Dựng ô phố; vỉa hè, cột, vạch; các kiểu quán. |
| `ma/khu-tay.js`, `ma/noi-den.js` | Vật liệu riêng và vị trí của 5 khu vẽ tay. |
| `khu/*.js` | 5 khu vẽ tay: Ô Quan Chưởng, Nhà thờ Lớn, Tạ Hiện, chợ Đồng Xuân, Hồ Gươm. |
| `khu/nghe/`, `khu/moc/` | Phố nghề; công trình riêng. |
| `khu/o/`, `khu/cay.js`, `khu/nha-bong.js` | Dữ liệu sinh tự động, đừng sửa tay. |
| `ma/goi.js` | Bản đóng gói sinh tự động, đừng sửa tay. |
| `ban-cu/`, `ve-thu/` | Bản đồ đầu tiên và trang chuyển hướng cũ, chỉ để lưu. |

Trang có một khung con với hai chỗ chứa cảnh (`CHO[0..1]`): một ô đang đi, một ô chuẩn bị sẵn. Khu vẽ tay được dựng một lần trong toạ độ riêng rồi ghép vào từng ô nằm gần nó, nên bước qua ranh giới không còn đổi cả phố.

## Sửa xong phải đóng gói lại

    python tools/dong-goi.py

Trang chính đọc `ma/goi.js`. Chỉ `ma/khung.js`, `ma/khu-tay.js`, `ma/noi-den.js` là đọc thẳng. Trên Windows, nếu Python báo lỗi chữ có dấu thì đặt biến `PYTHONUTF8=1`.

## Cắt lại dữ liệu phố (ít khi cần)

    pip install -r tools/requirements.txt
    python tools/cat-o.py <thư mục nháp> chuan
    python tools/cat-o.py <thư mục nháp> o 0/4        # chạy 0/4 đến 3/4, song song được
    python tools/tach-cay-bong.py <thư mục nháp>
    python tools/dong-goi.py

Muốn lấy OpenStreetMap mới hơn: chạy câu hỏi trong `tools/overpass.txt` trên Overpass, lưu kết quả rồi `node tools/build-data.js <tệp json>`.

## Kiểm tra

Cần Node 22 trở lên và Chrome. Chrome nằm chỗ khác thì đặt biến `CHROME`. Chạy ở thư mục gốc; ảnh ra ở `anh-thu/` (không đưa lên git). Tham số `<nháp>` cứ ghi `anh-thu`. **Chạy từng bài một**, vì các bài dùng chung card đồ hoạ. Phần Python cần các gói trong `tools/requirements.txt`.

    # mở trang ở một chỗ, chụp ảnh, báo lỗi
    node kiem-tra/chum.mjs anh-thu "a@khu=o-quan-chuong"

    # ba buổi: x sáng, x~1 chiều muộn, x~2 tối
    node kiem-tra/chum-g.mjs anh-thu "x~2@khu=o-quan-chuong"

    # bước qua ranh giới ô có bị đổi hình không (hướng nhìn phải quay về phía ô kế)
    node kiem-tra/ranh.mjs anh-thu r1 "x=81&z=-351&yaw=-0.17"
    python kiem-tra/so.py r1

    # tự đi hết đoạn 1; số 1 là chạy nhanh, số 0 là đi thường (khi đó cho 200 giây)
    node kiem-tra/tour3.mjs anh-thu di 110 1 "159,-364.6" "81,-351" "-3,-337.4" "-87,-322.8" "-114,-333" "-153.7,-417.3"

`tour3` ghi mọi lần phải chờ, khựng trên 120 ms, nhảy chỗ, kẹt, và mốc dựng từng ô. Các bài khác ghi cách dùng ở dòng đầu tệp. `ranh` dựa vào `PC.ep` trong `ma/khung.js`; nếu nó in "KHÔNG HỢP LỆ" thì chưa bước sang ô kế, phải chọn lại chỗ đứng hoặc hướng nhìn.

Kinh nghiệm: đo bằng số hình vẽ thật, không bằng nhịp trình duyệt. Luôn xem ảnh chụp lúc đang đi, không chỉ lúc đứng yên. Đo cũ và mới xen kẽ, khi máy không làm việc khác.
