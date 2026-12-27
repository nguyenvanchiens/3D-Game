import sys;from PIL import Image
ra,cot,*L=sys.argv[1:];cot=int(cot);w=1000 if cot==2 else 1600//cot
I=[Image.open(f'anh-thu/{n}.png').convert('RGB') for n in L];h=int(I[0].height*w/I[0].width)
o=Image.new('RGB',(w*cot,h*((len(I)+cot-1)//cot)))
for k,i in enumerate(I):o.paste(i.resize((w,h)),(k%cot*w,k//cot*h))
o.save(f'anh-thu/{ra}.jpg',quality=88)
