// Bài đo ranh giới cần ép bước sang ô kế; trang thật không có lệnh ấy. trang() tạo bản tạm của trang chính có thêm PC.ep (bước sang ô kế) và PC.hai (gửi hai lệnh dựng liền nhau) rồi trả về tên tệp, lúc thoát thì tự xoá
import fs from 'node:fs';
// goi: [chuỗi cũ, chuỗi mới] để sửa thêm bản gói ma/goi.js (cũng là bản tạm)
export const trang = goi => {
  const s = fs.readFileSync('ma/khung.js', 'utf8'), m = 'window.PC = { '; if (s.split(m).length !== 2) throw new Error('ma/khung.js đổi rồi: không thấy chỗ gắn PC.ep');
  const h = fs.readFileSync('index.html', 'utf8'); if (h.split('ma/khung.js').length !== 2) throw new Error('index.html đổi rồi: không thấy ma/khung.js');
  const T = ['do-tam.html', 'ma/khung-do-tam.js']; let h2 = h; if (goi) { const g = fs.readFileSync('ma/goi.js', 'utf8'); if (g.split(goi[0]).length !== 2) throw new Error('ma/goi.js đổi rồi: không thấy ' + goi[0]); T.push('ma/goi-do-tam.js'); fs.writeFileSync(T[2], g.replace(goi[0], () => goi[1])); h2 = h.replace('ma/goi.js', T[2]); } fs.writeFileSync(T[1], s.replace(m, m + 'ep: id => sang(nay, id ? tim(id) : sau), hai: async (a, b) => { const X = [[a, await lay(a)], [b, await lay(b)]], K = canhs.find(k => k !== nay && k.id === b) || canhs.find(k => k !== nay && k.xong); for (const [id, B] of X) { K.id = id; K.dc = dc(id, vt); K.xong = 0; K.t0 = performance.now(); K.bien = B; K.phat(); } }, ')); fs.writeFileSync(T[0], h2.replace('ma/khung.js', T[1]));
  process.on('exit', () => { for (const f of T) fs.rmSync(f, { force: true }); }); process.on('SIGINT', () => process.exit(1)); return T[0]; };
