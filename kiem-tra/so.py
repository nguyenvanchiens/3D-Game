import sys,cv2,numpy as np
sys.stdout.reconfigure(encoding="utf-8")
for t in sys.argv[1:]:
    a,b=[cv2.imread(f"anh-thu/{t}-{k}.png").astype(np.float32) for k in "ab"]; H=a.shape[0]
    d=np.abs(cv2.GaussianBlur(a,(0,0),6)-cv2.GaussianBlur(b,(0,0),6)).mean(2)[int(H*.08):int(H*.78)]
    print(t,"lệch trung bình",round(float(d.mean()),2),"phần ảnh lệch rõ (>20)",round(float((d>20).mean()*100),1),"%","sáng a/b",round(float(a.mean()),1),round(float(b.mean()),1))
