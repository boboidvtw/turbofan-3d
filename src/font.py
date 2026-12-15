from PIL import Image,ImageDraw,ImageFont
from glob import glob
import json,struct
items=json.load(open('type.json'));meta=[]
ping=glob('/System/Library/AssetsV2/com_apple_MobileAsset_Font*/**/PingFang*.ttc',recursive=True)[0]
paths={'tw':(ping,10),'regular':(ping,6),'en':('/System/Library/Fonts/Avenir Next.ttc',2),'num':('/System/Library/Fonts/Supplemental/DIN Alternate Bold.ttf',0),'mono':('/System/Library/Fonts/Menlo.ttc',0)}
with open('type.dat','wb') as f:
 f.write(struct.pack('i',len(items)))
 for i,(txt,size,fam,tracking) in enumerate(items):
  path,idx=paths[fam];scale=2
  font=ImageFont.truetype(path,size*scale,index=idx)
  p=Image.new('L',((size+tracking+3)*(len(txt)+3)*2,size*4));d=ImageDraw.Draw(p);x=3
  for t in txt:
   d.text((round(x),round(size*.3)),t,255,font=font)
   x+=d.textlength(t,font)+tracking*scale
  p=p.crop(p.getbbox());w,h=map(lambda x:round(x/scale),p.size);p=p.resize((w,h),Image.Resampling.LANCZOS)
  f.write(struct.pack('ii',w,h));f.write(p.tobytes());meta.append((w,h))
json.dump(meta,open('type-metrics.json','w'))
