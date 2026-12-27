// Vật liệu riêng và tên chỗ của năm khu vẽ tay. Khu vẽ tay được ghép vào các ô phố (ma/ghep.js) nên vật liệu của chúng phải có mặt trong mọi ô,
// mỗi loại mang số hiệu riêng, và tính theo toạ độ của khu chứ không theo toạ độ của ô: mọi ô dùng chung một bản mã, bước qua ranh giới không đổi hoa văn.
window.VLT = {
rieng: {
'ho-guom': `else if(id>15.5&&id<19.5){vec3 d=-Ve;const float MN=-1.30;float gr=clamp(-d.y,0.,1.),F=.04+.76*pow(1.-gr,4.6);vec3 al0=uSc*.20+(uHor+uZen)*.42,than=vec3(.056,.142,.024)*al0,nh=vec3(.74,.92,.70);vec3 lit=vec3(0.);bool gu=id<18.5||p1>.5;
 if(id==19.){vec4 t=texture(uLf,vUv);t.rgb*=vec3(.98,1.24,.84);float a=t.a*(1.+max(0.,log2(max(length(VX),length(VY))*1024.))*.30);if(a<.42)discard;vec3 n=normalize(vN);if(gu)n.y=-n.y;vec3 lc=pow(t.rgb,vec3(2.2))*pow(vC.rgb,vec3(2.2))*1.9;float nl=dot(n,uSun),sh=gu?1.:shadow(P,uSun*3.);vec4 v2=gu?vec4(0.,.3,0.,.7):vol(P,vec3(0.));
  vec3 sn=uSc*sh*(max(nl*.75+.25,0.)*.8+.75*pow(max(dot(d,uSun),0.),3.)*vec3(1.1,1.2,.45)+.14);float E1=max(v2.a*.5+dot(n,v2.xyz)*.8,0.)+.08*v2.a;lit=lc*(sn+mix(uHor,uZen,.5+.5*n.y)*E1+uGr*.12);
  #ifdef DEM
  for(int i=0;i<8;i++){vec3 l=uLp[i].xyz-P;if(gu)l.y=uLp[i].y-(2.*MN-P.y);float d2=dot(l,l),r2=uLp[i].w*uLp[i].w;if(d2<r2){float k=1.-d2/r2;lit+=lc*uLc[i]*uN*k*k*.6/(1.+d2*.12);}}
  #endif
 }else if(id==18.){float nl=max(dot(N,uSun),0.);lit=c*(uSc*nl*.8+mix(uHor,uZen,.5+.5*N.y)*.62+uGr*.2);
  #ifdef DEM
  for(int i=0;i<8;i++){vec3 l=uLp[i].xyz-vec3(P.x,2.*MN-P.y,P.z);float d2=dot(l,l),r2=uLp[i].w*uLp[i].w;if(d2<r2){float k=1.-d2/r2;lit+=c*uLc[i]*uN*k*k*(.3+.6*max(dot(N,l)/sqrt(d2),0.))/(1.+d2*.12);}}
  #endif
 }
 if(gu){float t=(MN-cameraPosition.y)/min(d.y,-1e-4);vec3 S=cameraPosition+d*t;float lo=log2(max(t*.0011/max(gr,.03),.0004)*256.);vec2 s1=S.xz*.62,s2=S.zx*1.9+.37;float a=textureLod(uNo,s1,lo+log2(.62)).r*.55+textureLod(uNo,s2,lo+log2(1.9)).g*.45;
  if(id==17.){if(a<.62||t>60.)discard;e=mix(than*1.06,sky(normalize(vec3(d.x,-d.y+.10,d.z)))*nh,min(F+.03,.95));}
  else if(id==16.){e=mix(than,sky(normalize(vec3(d.x,-d.y,d.z)))*nh,F);dist=t;e*=.93+.14*textureLod(uNo,S.xz*.011,0.).g;}
  else{if(a>.63)discard;e=mix(than,lit*.80,min(F*1.1+.10,.95));}
 }else e=lit;
 c=vec3(0.);tr=0.;rough=1.;N=vec3(0.,1.,0.);}`,
'nha-tho': `else if(id==17.){vec2 us=vec2(1.,-1.)/3.3,u=q*us+vC.rb*7.;vec3 a1=tx(5.,u,us)/uAv[5],nr=nm(5.,u,us);float lum=dot(a1,vec3(.33));c*=max(.55+.45*lum,.1)*(.86+.28*n0.r);bmp=(nr.xy*2.-1.)*1.1;rough=max(.75,nr.z);
 float s1=no(q,vec2(1.15,.04),vec2(vC.g*3.,0.)).r,s2=no(q,vec2(3.1,.10),vec2(0.,.4)).g,s3=no(q,vec2(.27,.05),vec2(.2,vC.b*2.)).r,led=0.;led=max(led,smoothstep(3.4,0.,7.35-P.y)*smoothstep(-.02,.02,7.35-P.y));led=max(led,smoothstep(3.4,0.,13.3-P.y)*smoothstep(-.02,.02,13.3-P.y));led=max(led,smoothstep(3.4,0.,18.95-P.y)*smoothstep(-.02,.02,18.95-P.y));led=max(led,smoothstep(3.4,0.,24.2-P.y)*smoothstep(-.02,.02,24.2-P.y));led=max(led,smoothstep(3.4,0.,29.35-P.y)*smoothstep(-.02,.02,29.35-P.y));led=max(led,smoothstep(3.4,0.,31.6-P.y)*smoothstep(-.02,.02,31.6-P.y));if(P.x<-7.)led=0.;
 float d=smoothstep(.40,.66,s1*.40+s2*.24+s3*.36+led*.13+.004*P.y);d=max(d,.8*smoothstep(.5,.95,N.y));d=max(d,.75*smoothstep(.45,.10,vo.a));d=max(d,.6*smoothstep(1.4,0.,P.y)*(.3+n3.r));
 c=mix(c,c*vec3(.205,.205,.20),clamp(d,0.,1.)*w*.93);c=mix(c,vec3(.50,.47,.40)*(.7+.5*n3.r),.45*w*(1.-d)*smoothstep(.52,.70,no(q,vec2(.5,.16),vec2(.7,.1)).g));c=mix(c,vec3(.07,.085,.045),.3*w*smoothstep(.60,.78,n3.g*.6+n0.g*.5)*smoothstep(3.,0.,P.y));
 // tối (như Giáng sinh 2026): đèn ấm giấu trong từng hốc cửa, tường chỉ hắt sáng nhẹ từ dưới lên
 if(P.x<3.&&P.y>.9){float mat=smoothstep(-9.,-3.,P.x),up=.4+.6*max(N.x,abs(N.z)*.7),h=(.30+.9*exp(-max(P.y-1.,0.)*.12))*mix(.35,1.,mat);vec3 am=vec3(1.,.62,.27);float t=fract((P.y-.9)/5.9);e+=c*uN*am*(up*h*.62+(p1>.2?(p1>.9?5.2:p1>.7?1.7:2.1)*exp(-t*2.1)*mix(.25,1.,mat):0.));}}`,
'ta-hien': `else if(id==16.){vec2 a=vec2(P.z/.215,P.x/.108);float ro=floor(a.y);a.x+=.5*mod(ro,2.)+(h2(vec2(ro,3.))-.5)*.14;vec2 i=vec2(floor(a.x),ro),f=fract(a),d=vec2(min(f.x,1.-f.x)*.215,min(f.y,1.-f.y)*.108);float fw=max(length(GX),length(GY)),mo=1.-smoothstep(.003,.008+fw*.8,min(d.x,d.y)+(n3.r-.5)*.006),fa=smoothstep(.10,.03,fw);mo=mix(.17,mo,smoothstep(.07,.025,fw));float v=mix(.5,h2(i+.3),fa);
 c=mix(vec3(.17,.155,.14),vec3(.40,.345,.285),v*v*.8+.12)*(.75+.5*n3.g)*mix(1.12,.72,uN);c=mix(c,vec3(.17,.095,.07),step(.86,h2(i+9.1))*fa*.7);c=mix(c,vec3(.035,.032,.03),mo*.85);c*=.78+.45*n0.r;float mid=smoothstep(2.4,.6,abs(P.z)),we=smoothstep(.30,.62,no(q,.16,.4).g*.7+n0.g*.35)*(1.-mo*.7);rough=mix(.8,mix(.5,.26,uN),we);c*=mix(1.,mix(.88,.72,uN),we);
 bmp=(vec2(h2(i+1.7),h2(i+5.1))-.5)*.10*fa+(n3.ba-.5)*.16;
 if(uN>0.){vec3 n2=normalize(N+T*bmp.x*.7+B*bmp.y*.7),r=reflect(-Ve,n2);r.y=abs(r.y)+.015;float zp=r.z>0.?3.:-3.,t=(zp-P.z)/(abs(r.z)<.01?.01:r.z);vec3 h=P+r*max(t,0.);float y=smoothstep(.15,.7,h.y)*smoothstep(3.3,2.2,h.y),k=h2(vec2(floor(h.x/2.4),zp)),F=.045+.8*pow(1.-max(dot(N,Ve),0.),4.);vec3 co=k<.40?vec3(1.,.60,.26):k<.56?vec3(1.,.20,.09):k<.62?vec3(1.,.85,.6):k<.67?vec3(.25,.9,.45):k<.84?vec3(1.,.22,.72):k<.93?vec3(.2,.7,1.):vec3(.55,.3,1.);co*=.35+.9*h2(vec2(floor(h.x/.55),zp+2.));
  e+=co*y*F*(.35+.65*we)*2.1*uN*step(-6.,h.x)*step(h.x,64.);}}`
},
// Nhà thờ Lớn bản gọn (khu/moc/nha-tho.js), nhìn từ những ô ở xa
mocNhaTho: `else if(id==17.){vec3 P0=P;vec2 q0=q;{vec2 q=q0-vec2(dot(vec3(-144.859,0.,576.876),T),0.);vec3 P=mat3(0.864,0.,0.504,0.,1.,0.,-0.504,0.,0.864)*(P0-(vec3(-144.859,0.,576.876)-uGk));vec4 n0=no(q,vec2(.11),vC.rg*3.),n3=no(q,.9);vec2 us=vec2(1.,-1.)/3.3,u=q*us+vC.rb*7.;vec3 a1=tx(5.,u,us)/uAv[5],nr=nm(5.,u,us);float lum=dot(a1,vec3(.33));c*=max(.55+.45*lum,.1)*(.86+.28*n0.r);bmp=(nr.xy*2.-1.)*1.1;rough=max(.75,nr.z);
 float s1=no(q,vec2(1.15,.04),vec2(vC.g*3.,0.)).r,s2=no(q,vec2(3.1,.10),vec2(0.,.4)).g,s3=no(q,vec2(.27,.05),vec2(.2,vC.b*2.)).r,led=0.;led=max(led,smoothstep(3.4,0.,7.35-P.y)*smoothstep(-.02,.02,7.35-P.y));led=max(led,smoothstep(3.4,0.,13.3-P.y)*smoothstep(-.02,.02,13.3-P.y));led=max(led,smoothstep(3.4,0.,18.95-P.y)*smoothstep(-.02,.02,18.95-P.y));led=max(led,smoothstep(3.4,0.,24.2-P.y)*smoothstep(-.02,.02,24.2-P.y));led=max(led,smoothstep(3.4,0.,29.35-P.y)*smoothstep(-.02,.02,29.35-P.y));led=max(led,smoothstep(3.4,0.,31.6-P.y)*smoothstep(-.02,.02,31.6-P.y));if(P.x<-7.)led=0.;
 float d=smoothstep(.40,.66,s1*.40+s2*.24+s3*.36+led*.13+.004*P.y);d=max(d,.8*smoothstep(.5,.95,N.y));d=max(d,.75*smoothstep(.45,.10,vo.a));d=max(d,.6*smoothstep(1.4,0.,P.y)*(.3+n3.r));
 c=mix(c,c*vec3(.205,.205,.20),clamp(d,0.,1.)*w*.93);c=mix(c,vec3(.50,.47,.40)*(.7+.5*n3.r),.45*w*(1.-d)*smoothstep(.52,.70,no(q,vec2(.5,.16),vec2(.7,.1)).g));c=mix(c,vec3(.07,.085,.045),.3*w*smoothstep(.60,.78,n3.g*.6+n0.g*.5)*smoothstep(3.,0.,P.y));
 // tối (như Giáng sinh 2026): đèn ấm giấu trong từng hốc cửa, tường chỉ hắt sáng nhẹ từ dưới lên
 if(P.x<3.&&P.y>.9){float mat=smoothstep(-9.,-3.,P.x),up=.4+.6*max((mat3(0.864,0.,0.504,0.,1.,0.,-0.504,0.,0.864)*N).x,abs((mat3(0.864,0.,0.504,0.,1.,0.,-0.504,0.,0.864)*N).z)*.7),h=(.30+.9*exp(-max(P.y-1.,0.)*.12))*mix(.35,1.,mat);vec3 am=vec3(1.,.62,.27);float t=fract((P.y-.9)/5.9);e+=c*uN*am*(up*h*.62+(p1>.2?(p1>.9?5.2:p1>.7?1.7:2.1)*exp(-t*2.1)*mix(.25,1.,mat):0.));}}}`,
doi: { 'ta-hien': 8, 'ho-guom': 9 }, // số hiệu trong khu + bấy nhiêu = số hiệu trong ô phố; Nhà thờ giữ nguyên 17, trùng với bản gọn vì cùng một công thức, cùng gốc toạ độ
chung(KT) { const f = v => v.toFixed(5); let r = ' ' + this.mocNhaTho; for (const k in this.doi) { const K = KT[k], d = this.doi[k], l = Math.hypot(...K.x), c = K.x[0] / l, s = K.x[1] / l, x = [...this.rieng[k].matchAll(/id([=><]=?)(\d+)(?:\.5)?/g)].map(m => +m[2]), a = Math.min(...x) + (k === 'ho-guom' ? 1 : 0) + d, b = (k === 'ho-guom' ? 19 : Math.max(...x)) + d;
  r += k === 'ho-guom' ? ` else if(id0>${a - .5}&&id0<${b + .5}){float id=id0-${d}.;if(id<0.){}${this.rieng[k].replace(/S\.(xz|zx)/g, '(S+uGk).$1')}}`
    : ` else if(id0==${a}.){float id=id0-${d}.;vec3 Oy=vec3(${f(K.o[0])},0.,${f(K.o[1])})-uGk;mat3 Ey=mat3(${f(c)},0.,${f(-s)},0.,1.,0.,${f(s)},0.,${f(c)});vec3 Px=P,Nx=N,Tx=T,Bx=B,Vx=Ve;vec2 qx=q;{vec3 P=Ey*(Px-Oy),N=Ey*Nx,T=Ey*Tx,B=Ey*Bx,Ve=Ey*Vx;vec2 q=qx-vec2(dot(Oy+uGk,Tx),0.);if(id<0.){}${this.rieng[k]}}}`; } return r; } };
window.TENTAY = {
'o-quan-chuong': (x, z) => { const abs = Math.abs; return abs(x) < 4.4 ? abs(z) < 1.7 ? 'Dưới vòm cửa ô' : abs(z) < 7.8 ? 'Lối đi bên cửa ô' : 'Ô Quan Chưởng' : x > 0 ? 'Phố Ô Quan Chưởng' : x < -15 ? 'Phố Hàng Chiếu' : z > 9.5 ? 'Phố Đào Duy Từ' : z < -10.5 ? 'Phố Thanh Hà' : 'Ô Quan Chưởng'; },
'nha-tho': (x, z) => x < 3 ? (z < -14 ? 'Phố Ấu Triệu' : z > 14 ? 'Sân bên Nhà thờ' : 'Nhà thờ Lớn') : x < 44 ? (z < -18 ? 'Phố Ấu Triệu' : 'Quảng trường Nhà thờ') : x > 53 && z > 10 ? 'Phố Nhà Thờ' : z < 4 ? 'Phố Lý Quốc Sư' : 'Phố Nhà Chung',
'ho-guom': (x, z) => z < -88 && x < 40 ? 'Phố Đinh Tiên Hoàng' : x > 91 && z > 61 ? 'Quảng trường phía Đông' : x > 88 && z < 61 ? 'Phố Hàng Dầu' : x > 30 && z < -58 ? 'Phố Lò Sũ' : x < -47 ? (z > 27 ? 'Đình Trấn Ba' : 'Đền Ngọc Sơn') : x < -1.5 && z > -4 && z < 8 ? 'Cầu Thê Húc' : z > -2 && z < 12 && x < 60 ? (x < 16 ? 'Đài Nghiên' : 'Lối vào đền Ngọc Sơn') : Math.hypot(x - 38, z - 18) < 12 ? 'Tháp Bút' : x > 62 ? 'Phố Đinh Tiên Hoàng' : 'Bờ hồ Hoàn Kiếm',
'dong-xuan': (x, z) => x < -1.2 && Math.abs(z) < 29.5 ? 'Trong chợ Đồng Xuân' : z > 50 ? (x > 22 ? 'Phố Hàng Giấy' : 'Phố Hàng Khoai') : z > 38 && x < 1 ? 'Phố Hàng Khoai' : z < -38 && x < 1 ? 'Phố Cầu Đông' : x > 26 && z > 34 ? 'Phố Hàng Khoai' : 'Phố Đồng Xuân',
'ta-hien': (x, z) => { const a = Math.abs; return a(x) < 5 && a(z) < 5 ? 'Ngã tư Tạ Hiện' : a(z) >= 5 && x < 40 && !(x < -8 && z < -1) ? 'Phố Lương Ngọc Quyến' : x > 56 && z > 4 ? 'Ngõ Đào Duy Từ' : 'Phố Tạ Hiện'; }
};
