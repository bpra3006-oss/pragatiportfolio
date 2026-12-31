from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from pathlib import Path

source = Image.open(r"C:\Users\Dell\OneDrive\Desktop\WhatsApp Image 2026-12-22 at 10.34.28 PM.jpeg").convert("RGBA")
# Manually traced silhouette of the seated subject, in source coordinates.
points = [(637,316)]
def curve(a, b, c):
    x,y=points[-1]
    for i in range(1,25):
        t=i/24; u=1-t
        points.append((u**3*x+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0],
                       u**3*y+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1]))
scale=2
mask=Image.new("L",(source.width*scale,source.height*scale))
# Use the upper-body outline, ending above the desk and accessories.
curve((580,309),(531,357),(508,411))
curve((487,456),(487,515),(469,559))
curve((442,563),(412,566),(395,583))
curve((378,601),(376,652),(372,702))
points.extend([(394,706),(402,730),(411,767),(421,810),(867,810)])
curve((858,779),(847,746),(838,718))
curve((824,675),(813,622),(800,590))
curve((789,568),(766,553),(751,539))
curve((753,511),(745,469),(733,429))
curve((719,372),(684,318),(637,316))
ImageDraw.Draw(mask).polygon([(round(x*scale),round(y*scale)) for x,y in points],fill=255)
mask=mask.resize(source.size,Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(0.65))
# Remove pale wall pixels along the traced edge while retaining the interior.
inner=mask.filter(ImageFilter.MinFilter(61))
alpha=np.asarray(mask,dtype=float)/255
core=np.asarray(inner,dtype=float)/255
rgb=np.asarray(source.convert("RGB"),dtype=float)
luma=rgb @ np.array([.299,.587,.114])
dark=np.clip((155-luma)/55,0,1)
edge=np.maximum(core,dark)
# Preserve the face and the hair part within the silhouette.
protected=Image.new("L",source.size)
ImageDraw.Draw(protected).polygon([(565,402),(598,367),(628,349),(653,347),
    (684,372),(708,417),(699,469),(672,505),(630,527),(583,500),(559,452)],fill=255)
edge=np.maximum(edge,np.asarray(protected,dtype=float)/255)
alpha=alpha*edge
alpha[810:,:]=0
mask=Image.fromarray(np.uint8(np.clip(alpha*255,0,255)))
source.putalpha(mask)
source=source.crop(mask.getbbox())
source.save("images/pragati-studio-cutout.png",optimize=True)
preview=Image.new("RGBA",source.size,"#e9d6be")
preview.alpha_composite(source)
preview.thumbnail((600,800))
preview.convert("RGB").save("campaign-tools/cutout-preview.jpg",quality=90)
