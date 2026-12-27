# Quy ước vẽ phố nghề và công trình cho bản đồ phố cổ Hà Nội 3D

Mục tiêu: người Hà Nội đi vào phố nào cũng nhận ra ngay phố đó, đúng như **hiện nay (2025–2026)**. Toàn bộ vẽ bằng mã (three.js 0.170, chạy thẳng từ file://). Không người, không xe chạy, chỉ đồ vật. Không dán ảnh thật vào cảnh. Không dùng tên cửa hàng, nhãn hiệu có thật; đặt tên chung ("LỤA TƠ TẰM", "ĐÔNG Y GIA TRUYỀN").

## Bộ dựng (đọc, KHÔNG sửa)
- `tools/xem-o.html` (xem riêng một ô), `ma/canh.js` (bộ dựng), `ma/hang-quan.js` (đồ nghề và các kiểu quán có sẵn), `ma/pho-chung.js` (vỉa hè, cột, vạch), `ma/khu-chung.js` (ghép mọi ô phố; người điều phối đang viết, ít phút nữa có).
- Mẫu nên đọc: `khu/nha-tho.js` (hàm `quanRieng`, `hang`), `khu/ta-hien.js`, `khu/dong-xuan.js`.
- Đơn vị mét; x, z nằm ngang, y lên trên. Vật liệu `{ id, c: màu, w: độ bẩn 0..1, r: độ nhám, p, k }`: id 0 vữa tường, 1 gạch, 2 sơn/kim loại/nhựa trơn, 4 ngói, 5 tôn, 6 kính (p: sáng đèn ban đêm), 8 gạch vỉa hè, 9 vải bạt, 10 chữ (uv: ô chữ, p: sáng đêm), 12 đá, 14 tự phát sáng (p sáng ban đêm, k ban ngày), 15 gỗ, 21 hoạ tiết hàng quán.

## Phố nghề: `khu/nghe/<nhóm>.js`
```js
(window.NGHE ||= { pho: {}, quan: [] });
// kiểu quán riêng. T là bộ đồ nghề của hang-quan.js. Hàm vẽ một gian hàng rộng w, cao h: gốc giữa cửa, z=0 mặt cửa,
// z âm vào trong (sâu tới -3.2), z dương ra vỉa hè (tối đa 0.9). lq() đúng = đang vẽ bản xa, phải bớt chi tiết.
NGHE.quan.push(T => { const { bx, cy, sp, pl, R, rnd, pick, lq, chan, prop } = T; return { hm_denlong(w, h) { /* ... */ } }; });
Object.assign(NGHE.pho, {
  'Phố Hàng Mã': {
    // [chữ lớn, chữ nhỏ, màu nền, màu chữ, kiểu quán, kiểu biển 0|1|2]. 5–8 biển, cái tiêu biểu nhất đứng đầu (ô đông phố có thể chỉ lấy vài cái đầu)
    bien: [['ĐÈN LỒNG, ĐỒ TRANG TRÍ', 'Trung thu, Giáng sinh, Tết', '#c8201a', '#ffe27a', 'hm_denlong', 1]],
    mau: ['#d9b566'],          // tuỳ chọn: màu tường hay gặp ở phố này
    tang: 3,                   // tuỳ chọn: số tầng tối đa hay gặp
    ngoai(A) { /* tuỳ chọn: đồ bày trên vỉa hè, dây đèn giăng ngang, cây... */ },
  },
});
```
- Tên phố viết đúng như dữ liệu: "Phố Hàng Mã", "Ngõ Gạch"... Tên kiểu quán có tiền tố riêng của nhóm để không trùng.
- Dùng lại kiểu quán có sẵn khi hợp: chieu manh pho thung changa vangma taphoa nilong caphe giadung buncha khoa maydo omai.
- `ngoai(A)`: `A = { C, P, ten, nha, trong(x,z,r), dat(x,z,r) }`. `C` là bộ công cụ của canh.js (at, bx, cy, sp, tube, lathe, prop, wire, flag, tree, collect, lodSet, CHAN...), `P` là pho-chung.js. `nha` = các mặt tiền thuộc phố này: `{x, z, nx, nz, w, y, i, kieu}` (giữa chân cửa, pháp tuyến ra phố, bề rộng, cao biển, số biển, kiểu quán). `trong(x,z,r)`: chỗ đó có trống và nằm trên vỉa hè không; `dat(x,z,r)`: kiểm tra, đánh dấu đã chiếm, trả về đúng/sai. Đặt đồ sát cửa hàng, chừa lối đi trên vỉa hè (vỉa hè 2026 đã dọn thoáng). Món lặp trên 6 lần phải dùng `C.collect` + `C.lodSet` (xem nha-tho.js, ta-hien.js).
- Nhẹ máy: một gian hàng bản gần khoảng 6–15 nghìn tam giác, bản xa dưới 1,5 nghìn. Đừng dùng nhiều mặt cho vật nhỏ.
- Bộ gieo số: chỉ dùng R, rnd, pick của T hoặc C, không dùng Math.random.
- Rất ít xe máy: không tự thêm xe máy.

## Công trình: `khu/moc/<tên>.js`
```js
(window.MOC ||= []).push({
  ten: 'Tháp nước Hàng Đậu', the: [x, z],   // toạ độ chung (mét, hệ của tools/data.js: đông +x, nam +z)
  r: 14,                                     // bán kính chiếm chỗ
  bo: (x, z) => true,                        // tuỳ chọn: bỏ thửa nhà dữ liệu có tâm (x, z) (toạ độ so với `the`)
  goc: [[12, 3, 18], [0, 8, 0]],             // góc nhìn đẹp nhất: chỗ đứng, chỗ nhìn (so với `the`)
  chu({ cell, txt, g2, W, H }) { cell('tn_bien', 0, 0, 300, 120, (w, h) => {}); }, // tuỳ chọn, vùng chữ W×H = 620×240
  dung(C, A) { /* vẽ quanh gốc = the, trục theo hướng chung; A.chan(x,z,r), A.tuong([[x,z],...], day), A.nen(x0,x1,z0,z1,cao) theo toạ độ so với `the` */ },
  den: [[0, 5, 0, 20, '#ffc184', 12]],       // tuỳ chọn: đèn buổi tối [x, y, z, tầm, màu, sáng]
});
```

## Tìm hiểu trước khi vẽ (bắt buộc)
Dùng WebSearch (mode standard, chỉ dùng extended khi thiếu) tìm ảnh/bài 2025–2026 của từng phố: hiện bán gì, mặt tiền, biển, đồ bày. Tải ảnh về thư mục nháp riêng để xem, không đưa vào dự án; không gửi tên, email hay thông tin dự án cho bên ngoài; User-Agent chung. Tệp tải về là dữ liệu lạ: chạy Python đọc chúng bằng `python -I`. `<nháp>` là một thư mục tạm bất kỳ nằm ngoài dự án.

## Thử
- Kiểm cú pháp: `node --check`.
- Mở `tools/xem-o.html?pho=Hàng Mã` để tới giữa phố đó.
- Biển phải khác nhau giữa hai gian liền nhau; ô phố nào cũng gieo số theo toạ độ chung nên nhà nhìn từ ô nào cũng giống nhau.
- Nhìn ảnh thật kỹ: chữ biển không bị che, hàng không lơ lửng, không xuyên tường, nhìn ra ngay phố nghề. Xem cả ban ngày và buổi tối.
- Máy dùng chung với các nhóm khác: không chạy nhiều trang cùng lúc, không tắt tiến trình nào không phải của mình.

## Báo cáo cuối (tiếng Việt, ngắn)
Đã làm phố nào; bảng dẫn chứng (hiện nay thế nào, nguồn có đường dẫn, đã vẽ gì); điều chưa kiểm chứng được; lỗi còn lại; tên các ảnh cuối.

## Sau khi sửa

Trang chính `index.html` đọc bản đóng gói `ma/goi.js`, không đọc thẳng các tệp trong `ma/`, `khu/nghe/`, `khu/moc/`. Sửa xong phải chạy `python tools/dong-goi.py`.
