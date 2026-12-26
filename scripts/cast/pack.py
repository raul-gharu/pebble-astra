"""Run from repo root with the fourteen Higgsfield masters in a local directory."""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import label

source = Path(sys.argv[1])
atlas = Image.new("RGBA", (112*4, 96*7))
ports = Image.new("RGB", (768,432*7))
for row in range(7):
    im = Image.open(source/f"villain{row}.png").convert("RGB")
    w,h = im.size
    frames=[]
    for i in range(4):
        x,y=i%2*w//2, i//2*h//2
        pixels=np.array(im.crop((x,y,x+w//2,y+h//2)),dtype=np.int16)
        r,g,b=pixels.transpose(2,0,1)
        mask = (g-np.maximum(r,b)<35)|(g<90)
        parts,n=label(mask)
        keep=np.bincount(parts.ravel())>mask.size*.00068
        keep[0]=False
        mask=keep[parts]
        pixels[:,:,1]=np.minimum(g,np.maximum(r,b)+18)
        rgba=np.dstack((pixels,mask*255)).astype('uint8')
        frame=Image.fromarray(rgba)
        frames.append(frame.crop(frame.getbbox()))
    # Uniform pixel size within each row. Ground the feet at y=75.
    scale=min((106 if row==6 else 98)/max(f.width for f in frames), 73/max(f.height for f in frames))
    for i,frame in enumerate(frames):
        tile=frame.resize(tuple(round(v*scale) for v in frame.size),Image.Resampling.LANCZOS)
        alpha=tile.getchannel("A").point(lambda v:255 if v>=116 else 0)
        tile=tile.convert("RGB").quantize(112,dither=Image.Dither.NONE).convert("RGBA")
        tile.putalpha(alpha)
        atlas.paste(tile,(112*i+56-tile.width//2,96*row+75-tile.height))
    print(row,[f.size for f in frames])
    if "--characters-only" in sys.argv: continue
    port=Image.open(source/f"port{row}.png").convert("RGB")
    port=port.resize((768,432),Image.Resampling.LANCZOS)
    ports.paste(port,(0,432*row))
atlas.save("public/assets/characters/rivals.png",optimize=True)
if "--characters-only" not in sys.argv: ports.save("src/render/harbours.webp",quality=94,method=6)
