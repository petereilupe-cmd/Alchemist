# Schneidet Requisiten aus den eigenen Waldbildern, damit gezeichnete Teile zum Rest passen.
#   python3 tools/make-props.py
import os,random
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
A=os.path.join(os.path.dirname(__file__),'..','dist','assets')
mist=Image.open(A+'/forest-mist.webp').convert('RGB');ruins=Image.open(A+'/forest-ruins.webp').convert('RGB')
random.seed(7)
# Zeichenstein: linker Stein der Dreiergruppe, das Sonnenzeichen wird zur leeren Fassung.
box=(1140,158,1272,372);st=mist.crop(box);w,h=st.size;K=4
mask=Image.new('L',(w*K,h*K),0);d=ImageDraw.Draw(mask)
poly=[(80,8),(68,14),(48,32),(36,60),(26,95),(16,135),(12,175),(14,200),(40,208),(80,206),(110,199),(110,150),(107,100),(102,60),(94,30),(88,14)]
d.polygon([(x*K,y*K) for x,y in poly],fill=255);mask=mask.resize((w,h),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7))
big=st.resize((w*K,h*K),Image.LANCZOS);d=ImageDraw.Draw(big);cx,cy,r=71*K,102*K,41*K
d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(52,52,48));d.ellipse((cx-r+7,cy-r+9,cx+r-5,cy+r-3),fill=(31,31,30))
for a,b,c in((0,(120,104,68),5),(6,(70,62,44),3)):d.ellipse((cx-r+a,cy-r+a,cx+r-a,cy+r-a),outline=b,width=c)
st=big.resize((w,h),Image.LANCZOS);st.putalpha(mask);st.save(A+'/prop-stone.webp',quality=90,method=6)
# Mauerrest: einzelne Quader aus der Steintextur des Archivs, oben Moos.
W,H=300,150;wall=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(wall)
rows=[(8,34,24,262),(42,34,8,282),(76,34,14,294),(110,36,2,298)]
for y,hh,x0,x1 in rows:
    x=x0
    while x<x1-14:
        ww=min(random.randrange(44,78),x1-x)
        if x1-x-ww<22: ww=x1-x
        sx,sy=random.randrange(420,1000-ww),random.randrange(480,640);b=ruins.crop((sx,sy,sx+ww,sy+hh)).filter(ImageFilter.GaussianBlur(.6))
        b=ImageEnhance.Brightness(b).enhance(random.uniform(.72,.98)*(1-.18*(y/H)));e=ImageDraw.Draw(b)
        e.line((1,1,ww-2,1),fill=(150,144,122),width=2);e.line((1,1,1,hh-2),fill=(118,112,94));e.line((1,hh-3,ww,hh-3),fill=(34,31,27),width=4);e.line((ww-2,1,ww-2,hh),fill=(40,37,32),width=3)
        m=Image.new('L',(ww,hh),0);ImageDraw.Draw(m).rounded_rectangle((0,0,ww-1,hh-1),5,fill=255);wall.paste((26,23,20,255),(x-1,y),m);wall.paste(b,(x,y),m);x+=ww
for i in range(260):
    x=random.randrange(14,276);y=8+int(abs(random.gauss(0,7)))+(34 if x<24 or x>258 else 0);rr=random.randrange(2,5);d.ellipse((x-rr,y-rr,x+rr,y+rr//2),fill=random.choice([(74,92,38),(96,112,48),(55,72,30),(118,132,60)])+(255,))
wall.save(A+'/prop-wall.webp',quality=90,method=6)
