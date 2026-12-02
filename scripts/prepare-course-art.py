from pathlib import Path
import numpy as np
from PIL import Image, ImageStat

source = Path("build-source/course-art")
out = Path("build/course-art")
out.mkdir(parents=True,exist_ok=True)
landscape = Image.open(source/"paysages.png").convert("RGB")
w,h = landscape.size
for n in range(8):
    col,row = n%4,n//4
    cell=landscape.crop((round(w*col/4)+1,round(h*row/2)+1,round(w*(col+1)/4)-1,round(h*(row+1)/2)-1))
    if n==7:
        cell.thumbnail((144,144),Image.Resampling.LANCZOS)
        cell.save(out/"baie.webp","WEBP",quality=81,method=6)
    else:
        cell.save(out/f"chapitre-{n+1}.webp","WEBP",quality=83,method=6)

anchors=[
    [0,.17,.318,.463,.618,.749,.878,1],
    [0,.15,.300,.457,.592,.727,.864,1],
]
objects = []
for k,name in enumerate(["objets-a","objets-b"]):
    src=Image.open(source/(name+".png")).convert("RGB")
    pixels=np.array(src,dtype="int16")
    ink=(pixels.mean(axis=2)<169)|((pixels.max(axis=2)-pixels.min(axis=2)>61)&(pixels.mean(axis=2)<218))
    height,width=ink.shape
    def divider(density,anchor,spread):
        guess=round(anchor*len(density))
        lo,hi=max(0,guess-spread),min(len(density),guess+spread+1)
        smooth=np.convolve(density,np.ones(3)/3,mode="same")
        penalty=abs(np.arange(lo,hi)-guess)*.10
        return lo+int(np.argmin(smooth[lo:hi]+penalty))
    for row in range(7):
        a,b=anchors[k][row:row+2]
        ma,mb=round((a+.13*(b-a))*height),round((b-.13*(b-a))*height)
        density=ink[ma:mb].sum(axis=0)
        bounds=[0]+[divider(density,j/5,round(.019*width)) for j in range(1,5)]+[width]
        for col in range(5):
            left,right=bounds[col:col+2]
            density=ink[:,left+4:right-4].sum(axis=1)
            top=0 if row==0 else divider(density,a,round(.019*height))
            bottom=height if row==6 else divider(density,b,round(.019*height))
            tile=src.crop((left,top,right,bottom))
            mask=ink[top:bottom,left:right]
            iy=np.flatnonzero(mask.sum(axis=1)>max(2,(right-left)*.012))
            ix=np.flatnonzero(mask.sum(axis=0)>max(2,(bottom-top)*.012))
            assert len(ix)>24 and len(iy)>24,(row,col)
            paper=np.median(np.asarray(tile)[~mask],axis=0).astype("uint8") if (~mask).sum()>20 else (255,246,223)
            inner=tile.crop((max(0,int(ix[0])-2),max(0,int(iy[0])-2),min(tile.width,int(ix[-1])+3),min(tile.height,int(iy[-1])+3)))
            inner.thumbnail((114,114),Image.Resampling.LANCZOS)
            square=Image.new("RGB",(128,128),tuple(map(int,paper)))
            square.paste(inner,((128-inner.width)//2,(128-inner.height)//2))
            objects.append(square)
assert len(objects)==70
for chapter in range(7):
    sheet=Image.new("RGB",(640,256))
    for j in range(10):
        sheet.paste(objects[chapter*10+j],((j%5)*128,(j//5)*128))
    sheet.save(out/f"missions-{chapter+1}.webp","WEBP",method=6,quality=86)
parts=list(out.glob("*.webp"))
assert len(parts)==15 and all(1000<p.stat().st_size<160000 for p in parts)
print("QA_ART",len(objects),"objects, 7 distinct landscapes,",sum(p.stat().st_size for p in parts),"bytes")
