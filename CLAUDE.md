# Hướng dẫn cho người (hoặc Claude) làm tiếp

Trả lời và ghi chú bằng tiếng Việt. Việc cần làm nằm ở `VIEC-CON-LAI.md`.

## Yêu cầu của dự án

1. Vẽ đẹp, giống nơi thật: người Hà Nội nhìn là nhận ra ngay. Không gắn ảnh chụp, không làm kiểu ảnh vệ tinh hay Google Maps.
2. Đường, ngã tư, tên phố đúng OpenStreetMap hiện nay. Không bịa đường, không dời chỗ.
3. Phố sầm uất như hiện nay. Trước khi vẽ hoặc sửa một khu, tra ảnh và bài viết mới nhất, ghi nguồn; chỗ nào không có căn cứ thì nói rõ.
4. Có người đi bộ, máy tự gieo ngẫu nhiên (chủ dự án yêu cầu ngày 28/12/2026). Làm từng loại hoạt động một, từng khu một. Chưa có xe chạy. Rất ít xe máy đỗ, chỉ vài cụm có căn cứ. Không dùng tên cửa hàng hay nhãn hiệu có thật.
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
| `ma/nguoi.js` | Người đi trên phố: áp dáng đi, ghim chân xuống đất, tìm lối, né nhau, vẽ. |
| `ma/tro-choi.js`, `ma/tro-choi.css`, `ma/tro-choi-tieng.js` | Trò chơi giải mã "Người giữ cửa" ở cổng Ô Quan Chưởng: truyện, sổ, năm câu đố, màn chạy trong đêm 1873, tiếng (tạo bằng WebAudio). Đọc thẳng, không nằm trong gói. |
| `khu/o/`, `khu/cay.js`, `khu/nha-bong.js`, `khu/cay-ho.js`, `ma/nguoi-mau.js`, `ma/nguoi-dang.js` | Dữ liệu sinh tự động, đừng sửa tay. |
| `ma/goi.js` | Bản đóng gói sinh tự động, đừng sửa tay. |
| `ban-cu/`, `ve-thu/` | Bản đồ đầu tiên và trang chuyển hướng cũ, chỉ để lưu. |

Trang có một khung con giữ ba cảnh (`SOCHO`): một ô đang đi, hai ô chuẩn bị sẵn. Máy dưới 8 GB, màn hình cảm ứng, hoặc vừa bị mất card đồ hoạ thì chỉ giữ hai. Việc đưa ô lên card chia thành từng nhát nhỏ, mỗi khung hình làm vừa đủ theo giờ máy và giờ card đo được (`lam` trong `ma/canh.js`). Khu vẽ tay được dựng một lần trong toạ độ riêng rồi ghép vào từng ô nằm gần nó, nên bước qua ranh giới không còn đổi cả phố.

Cây phải giống hệt nhau ở mọi ô, nếu không thì bước qua ranh giới là thấy đổi. Cây phố lọc một lần trong `cayThua` (`ma/khung.js`). Cây, bụi quanh Hồ Gươm lấy từ một danh sách `CAYHO` do `tools/dong-goi.py` tạo ra, và vẽ bằng một bộ hình `CAYTAN` (`ma/pho-chung.js`) cho cả khu vẽ tay lẫn bản gọn.

Phố làm kỹ theo ảnh (hiện có Hàng Chiếu) khai thêm trong `khu/nghe/*.js`: `vach` là vạch sơn theo mét dọc tim đường, `day: 1` là bó cáp đen dày, `mat` là giữa mặt tiền những nhà bị dữ liệu bỏ sót cửa hàng, `ngoai` gọi `HQ.bayHe` để bày hàng ra hè. Hàng cây già ngả thành vòm và cây trồng dặm khai ở `VOMCAY` (`ma/khung.js`). Tất cả tính theo toạ độ chung nên hai ô kề nhau vẽ giống nhau.

Người đi bộ là một đám dùng chung cho mọi cảnh, tính theo toạ độ chung, nên qua ranh giới ô không ai đổi chỗ. Người được vẽ thẳng lên màn hình ở mỗi khung (`hienDoi`, `show` trong `ma/canh.js`), cùng chỗ với cờ và dây điện; phố không phải vẽ lại. Khu nào có người thì khai ở `NGUOIO` (`ma/khung.js`): tâm x, z và bán kính. Người chỉ được gọi ra hoặc cất đi ở chỗ người xem không nhìn thấy. Vẽ người tốn chừng 1 ms mỗi khung trên card tích hợp; đừng để tăng, vì khâu hiện hình quá 9,5 ms là trang tụt xuống nhịp 30 hình mỗi giây.

Trò chơi nằm hẳn sau nút "Chơi giải mã": không bấm thì trang vẫn mở ra để ngắm cảnh, không có nhân vật hay đốm sáng nào. Trò chơi gửi `{ tro: { vai, dom } }` vào khung con; `NGUOI.tro` (`ma/nguoi.js`) dựng người đóng vai đứng một chỗ, luôn mặc y như nhau, và đốm sáng chỉ chỗ. Chỗ đứng, chỗ nhìn khai ở `DIEM` theo toạ độ riêng của cổng. Bốn số khoá 3-4-3-1 (vòm, mái, chữ, hốc bia) đếm trên cổng, nên sửa hình cổng thì phải soát lại. Trang kết phải tách rõ chuyện có nguồn và chuyện đặt ra.

Màn đêm 1873 dùng buổi `Ký ức` (`GIO` trong `ma/canh.js`), không có nút bấm: tắt đèn điện, giấu cờ và dây điện, khói dày từ 7 m, sáng nhờ `DUOC` và đèn cầm tay. `NGUOI.tro` nhận thêm `rieng: 1` (cất hết người đi phố), `ngay: 1` (thay người ngay, chỉ dùng lúc màn hình đang đen), `duong` (đi theo điểm), `theo` (đi theo người chơi). Mọi lần đổi cảnh phải nằm trong `chieu(...)` để người chơi không thấy người hay ánh sáng nhảy.

## Sửa xong phải đóng gói lại

    python tools/dong-goi.py

Trang chính đọc `ma/goi.js`. Chỉ `ma/khung.js`, `ma/khu-tay.js`, `ma/noi-den.js`, `ma/tro-choi.js`, `ma/tro-choi-tieng.js`, `ma/tro-choi.css` là đọc thẳng. Trên Windows, nếu Python báo lỗi chữ có dấu thì đặt biến `PYTHONUTF8=1`.

## Cắt lại dữ liệu phố (ít khi cần)

    pip install -r tools/requirements.txt
    python tools/cat-o.py <thư mục nháp> chuan
    python tools/cat-o.py <thư mục nháp> o 0/4        # chạy 0/4 đến 3/4, song song được
    python tools/tach-cay-bong.py <thư mục nháp>
    python tools/dong-goi.py

Muốn lấy OpenStreetMap mới hơn: chạy câu hỏi trong `tools/overpass.txt` trên Overpass, lưu kết quả rồi `node tools/build-data.js <tệp json>`.

## Sinh lại người mẫu (ít khi cần)

Mười kiểu người sinh từ MakeHuman (https://github.com/makehumancommunity/makehuman, hình mẫu CC0). Tải bản đó về `<thư mục nháp>/makehuman` rồi chạy `python tools/nguoi.py <thư mục nháp>`, sau đó đóng gói lại.

Dáng đi, dáng đứng lấy từ chuyển động ghi của người thật, kho CMU (http://mocap.cs.cmu.edu, dùng tự do). Tải các tệp BVH cần dùng (tên ghi trong `DI`, `DUNG` ở đầu `tools/dang-nguoi.py`) từ `https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/<sss>/<tệp>.bvh` về `<thư mục nháp>/cmu/bvh`, chạy `python tools/dang-nguoi.py <thư mục nháp>`, ra `ma/nguoi-dang.js`. Kiểu người nào dùng dáng nào thì khai ở `DI` trong `ma/nguoi.js`.

## Kiểm tra

Cần Node 22 trở lên và Chrome. Chrome nằm chỗ khác thì đặt biến `CHROME`. Chạy ở thư mục gốc; ảnh ra ở `anh-thu/` (không đưa lên git). Tham số `<nháp>` cứ ghi `anh-thu`. **Chạy từng bài một**, vì các bài dùng chung card đồ hoạ. Phần Python cần các gói trong `tools/requirements.txt`.

    # mở trang ở một chỗ, chụp ảnh, báo lỗi
    node kiem-tra/chum.mjs anh-thu "a@khu=o-quan-chuong"

    # ba buổi: x sáng, x~1 chiều muộn, x~2 tối
    node kiem-tra/chum-g.mjs anh-thu "x~2@khu=o-quan-chuong"

    # bước qua ranh giới ô có bị đổi hình không (hướng nhìn phải quay về phía ô kế)
    node kiem-tra/ranh.mjs anh-thu r1 "x=81&z=-351&yaw=-0.17"
    python kiem-tra/so.py r1

    # mọi chỗ một phố cắt ranh giới ô, cả hai chiều, trong một lần mở trang (tên phải đủ chữ "Phố", "Ngõ")
    node kiem-tra/ranh-loat.mjs t1- 0/1 "Phố Hàng Chiếu" "Phố Đồng Xuân"

    # đi trọn các lộ trình ghi sẵn của từng đoạn, hai chiều; không ghi tên thì in danh sách
    bash kiem-tra/cac-doan.sh 1 d1 d2th

    # dò mọi tim đường xem có chỗ nào bị chắn, và chụp mỗi ô một ảnh sáng, một ảnh tối
    node kiem-tra/do-o.mjs 0/1 1_6 0_4

    # dung lượng đưa lên card của từng ô; GOC_=<thư mục bản khác> để so
    node kiem-tra/nang.mjs 0_-5 1_6

    # cố tình làm hỏng luồng dựng, xem trang có tự gượng dậy không
    node kiem-tra/hong.mjs

    # bộ nhớ có tăng mãi khi đi qua nhiều ô không (số của iframe phải lên xuống quanh một mức)
    node kiem-tra/ro.mjs 16

    # chụp người đi trên phố; ~1 chiều, ~2 tối; số giây chờ, số ảnh, lệnh chạy trong khung con (tuỳ chọn)
    node kiem-tra/nguoi.mjs anh-thu "a~2@x=150&z=-363&yaw=-0.15@3@1"

    # theo dõi đám người 40 giây: có ai hiện hay biến trước mắt, nhảy chỗ, xuyên nhau không (hien, bien, nhay phải rỗng)
    node kiem-tra/nguoi.mjs anh-thu "a@x=100&z=-355&yaw=-0.17@1@1@$(sed 1d kiem-tra/nguoi-di.js | sed 's/GIAY/40/')"

    # chân trụ trượt bao nhiêu, có khớp nào giật không, lúc đi đều, rẽ, dừng, khởi hành (không cần trình duyệt)
    node kiem-tra/nguoi-chan.mjs 30

    # tự chơi trọn trò giải mã bằng phím, chuột; thêm cỡ màn hình và chữ cham để thử điện thoại (các cỡ chạy song song được)
    node kiem-tra/tro-choi.mjs
    node kiem-tra/tro-choi.mjs 390x844 cham
    # chia đôi cho nhanh: phan1 tới câu 3, phan2 từ hồi trống tới hết
    node kiem-tra/tro-choi.mjs 1366x768 phan2

    # tự đi hết đoạn 1; số 1 là chạy nhanh, số 0 là đi thường (khi đó cho 200 giây)
    node kiem-tra/tour3.mjs anh-thu di 110 1 "159,-364.6" "81,-351" "-3,-337.4" "-87,-322.8" "-114,-333" "-153.7,-417.3"

`THANG=1` trước `tour3` thì đi thẳng qua các điểm đã cho, không theo tim đường (cho cầu, cổng, trong chợ). `tour3` ghi mọi lần phải chờ, khựng trên 120 ms, nhảy chỗ, kẹt, và mốc dựng từng ô. Các bài khác ghi cách dùng ở dòng đầu tệp. `ranh` và `ranh-loat` cần lệnh ép bước sang ô kế; lệnh đó không có trong trang thật, `kiem-tra/khung-do.mjs` tự tạo bản trang tạm (không có người đi, để ảnh so được) rồi xoá. Nếu `ranh` in "KHÔNG HỢP LỆ" thì chưa bước sang ô kế, phải chọn lại chỗ đứng hoặc hướng nhìn.

Kinh nghiệm: đo bằng số hình vẽ thật, không bằng nhịp trình duyệt. Chrome tự khựng hai cú 110–220 ms đúng 120 giây sau khi bật, kể cả ở trang trống; `tour3` có ghi chú các cú đó. Khựng lớn mà `tour3` báo trang "rảnh" thì đo lại lúc máy không chạy gì khác rồi hãy kết luận. Luôn xem ảnh chụp lúc đang đi, không chỉ lúc đứng yên. Đo cũ và mới xen kẽ, khi máy không làm việc khác.
