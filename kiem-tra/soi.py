# python kiem-tra/soi.py <tên> ... : ghép ảnh trước, ảnh sau và bản đồ chỗ lệch (đỏ) của mỗi ranh giới, ra anh-thu/soi.jpg
import sys,cv2,numpy as np
H=[]
for t in sys.argv[1:]:
    a,b=[cv2.imread(f"anh-thu/{t}-{k}.png") for k in "ab"]; g=lambda x:cv2.GaussianBlur(x.astype(np.float32),(0,0),6)
    d=np.abs(g(a)-g(b)).mean(2); m=(b*.35).astype(np.uint8); m[d>20]=(m[d>20]*.4+np.array([0,0,255])*.6).astype(np.uint8); r=np.hstack([cv2.resize(x,(860,450),interpolation=cv2.INTER_AREA) for x in (a,b,m)]); cv2.putText(r,t,(8,440),0,.8,(0,255,255),2); H.append(r)
cv2.imwrite("anh-thu/soi.jpg",np.vstack(H),[1,88])
