from PIL import Image
import glob,base64,json,io
def images(pattern,size):
 data=[]
 for p in sorted(glob.glob('prev/'+pattern+'*.ppm')):
  b=io.BytesIO();im=Image.open(p);im.thumbnail(size)
  im.save(b,format='WEBP',quality=87,method=5)
  data.append('data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode())
 return data
json.dump({'thumb':images('thumb',(160,90)),'fallback':images('still',(1064,600))},open('images.json','w'))
