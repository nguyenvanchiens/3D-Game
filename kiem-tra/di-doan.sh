#!/bin/bash
# bash kiem-tra/di-doan.sh <tên đoạn> <chạy nhanh 0|1> <giây> "x,z" "x,z" ... : tour3 chiều đi rồi chiều về, ghi anh-thu/log/<tên>-<n|t>-<di|ve>.txt và in phần tóm tắt
T=$1; N=$2; G=$3; shift 3; A=("$@"); B=(); for ((i=${#A[@]}-1;i>=0;i--)); do B+=("${A[i]}"); done; mkdir -p anh-thu/log; K=$([ "$N" = 1 ] && echo n || echo t)
node kiem-tra/tour3.mjs anh-thu $T-$K-di $G $N "${A[@]}" > anh-thu/log/$T-$K-di.txt 2>&1; node kiem-tra/tour3.mjs anh-thu $T-$K-ve $G $N "${B[@]}" > anh-thu/log/$T-$K-ve.txt 2>&1
for c in di ve; do f=anh-thu/log/$T-$K-$c.txt; echo "== $T $K $c"; grep -E "^mở|phải chờ|NHẢY|KẸT|khựng|ghìm bước [0-9]|ĐẾN NƠI|^hình vẽ [0-9]|LỖI|^JS|không có đường" $f | cut -c1-230; grep -q "ĐẾN NƠI" $f || echo "CHƯA ĐẾN NƠI: $(tail -n 4 $f | tr '\n' ' ' | cut -c1-300)"; done
