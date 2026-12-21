"""Pack the six indexed Higgsfield sheets after the baseline JS generators."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageOps, ImageChops

root = Path('public/assets')
def original(name):
    return Image.open(root / (name+'.png')).convert('RGBA')

def save(im, name):
    im.save(root / (name+'.png'), optimize=True)

def blank(w,h):
    return Image.new('RGBA',(w,h))

def source(n):
    return Image.open(Path(__file__).with_name(str(n)+'.png')).convert('RGB')

def grid(n,cols,rows):
    im=source(n)
    # Key the green matte before filtering. Each result uses hard alpha.
    r,g,b=im.split()
    mask=ImageChops.subtract(g,ImageChops.lighter(r,b)).point(lambda p: 0 if p>36 else 255)
    im.putalpha(mask)
    frames=[]
    for row in range(rows):
        for col in range(cols):
            cell=im.crop((round(im.width*col/cols),round(im.height*row/rows),
                          round(im.width*(col+1)/cols),round(im.height*(row+1)/rows)))
            frames.append(cell.crop(cell.getbbox()))
    return frames

def fit(sprite,w,h):
    im=sprite.resize((w,h),Image.Resampling.LANCZOS)
    alpha=im.getchannel('A').point(lambda a:255 if a>=120 else 0)
    rgb=ImageEnhance.Contrast(im.convert('RGB')).enhance(1.19)
    rgb=ImageEnhance.Sharpness(rgb).enhance(1.55)
    return Image.composite(rgb.convert('RGBA'),blank(w,h),alpha)

bots=grid(0,3,3)
items=grid(1,4,4)
plants=grid(2,3,3)
views=grid(3,3,2)
robots=blank(960,144)
for row in range(3):
    for f in range(16):
        state,phase=divmod(f,4)
        wave=[0,1,0,-1][phase]
        sprite=bots[3*row+[0,0,1,2][state]]
        w,h=[(35,23),(21,32),(35,25)][row]
        x=24
        base=[36,37,36][row]
        if row==0:
            # The tread stays planted as the cab rocks.
            h+=wave
        elif row==1:
            h+=wave*3
            if state==2: w+=6
            if state==1: h-=6
        else:
            base+=wave*2
            w+=wave*2
        if state==3: h-=3
        if state==1 and phase%2:
            sprite=ImageEnhance.Brightness(sprite).enhance(1.55)
        tile=fit(sprite,w,h)
        if row==0:
            tread=tile.crop((16,h-4,w-2,h-1))
            tile.paste(ImageChops.offset(tread,-phase*2,0),(16,h-4))
        robots.paste(tile,(48*f+x-w//2,row*48+base-h))
    for f,size in enumerate([15,30,41,46]):
        burst=fit(items[13+row],size,size)
        if f>=2:
            ImageDraw.Draw(burst).ellipse((6,6,size-7,size-7),fill=(0,0,0,0))
        robots.paste(burst,((16+f)*48+24-size//2,row*48+24-size//2))
save(robots,'characters/robots')

objects=blank(18*48,48)
def put(frame,sprite,w,h,x=24,bottom=None):
    objects.paste(fit(sprite,w,h),(frame*48+x-w//2,bottom-h if bottom else 24-h//2))
for f in range(4): put(f,items[f],15,15)
put(4,items[4],19,17)
for f in range(5,8): put(f,items[f],32,46,33,48)
for i in range(3): put(i+8,bots[i*3],*[ (32,21),(20,31),(34,24) ][i])
put(11,items[8],36,17)
put(12,plants[8],36,43,24,48)
put(13,plants[3],36,29,24,48)
put(14,items[9],35,36,24,48)
put(15,items[10],17,17)
put(16,items[11],36,36)
put(17,items[8].crop((items[8].width//3,0,items[8].width*2//3,items[8].height)).transpose(Image.Transpose.FLIP_TOP_BOTTOM),18,25)
save(objects,'ui/coast')
hud=blank(48,16)
heart=fit(items[4],16,15)
hud.paste(heart,(0,1))
empty=ImageOps.colorize(ImageOps.grayscale(heart),'#9bd4ff','#183455')
empty.putalpha(heart.getchannel('A'))
hud.paste(empty,(16,1))
hud.paste(fit(items[0],16,16),(32,0))
save(hud,'ui/vitals')
save(fit(items[12],7,9),'ui/glint')

shore=blank(512,256)
for i,(w,h) in enumerate([(31,24),(29,28),(45,46),(40,44),(42,61),(33,41),(40,36),(49,23)]):
    for phase,dx in enumerate([0,1,0,-1]):
        tile=fit(plants[i],w,h)
        if i in (0,1,4,5,6):
            tile=tile.transform((w,h),Image.Transform.AFFINE,(1,-dx/h,dx,0,1,0))
        elif phase==1 and i!=7:
            tile=ImageEnhance.Brightness(tile).enhance(1.12)
        shore.paste(tile,(i*64+32-w//2,phase*64+62-h))
save(shore,'backgrounds/shore')
vistas=original('backgrounds/vistas')
for i,sprite in enumerate(views,1):
    vistas.paste(fit(sprite,192,152),(192*i,8))
save(vistas,'backgrounds/vistas')

# Use the original sky, mountain and sea scroll rates. Separate the horizon
# from the distant peaks and extend the sky behind their silhouette.
pan=source(4).resize((448,240),Image.Resampling.BOX)
sky=pan.crop((0,0,448,96))
sky=sky.resize((448,110),Image.Resampling.BILINEAR)
back=Image.new('RGB',(448,240))
back.paste(sky)
# Blend to a uniform horizon instead of stretching cloud pixels into streaks.
haze=Image.new('L',(1,240))
haze.putdata([min(255,max(0,(y-86)*12)) for y in range(240)])
back.paste('#c3eef4',(0,0,448,240),haze.resize(back.size))
save(back,'backgrounds/sky')
ridge=[(0,147),(24,132),(33,139),(62,138),(96,112),(105,119),(113,114),(143,136),(151,131),(168,140),(187,139),(208,150),(232,136),(251,148),(276,141),(295,124),(303,131),(343,104),(354,97),(365,99),(393,125),(405,122),(432,141),(448,146)]
mask=Image.new('L',pan.size)
ImageDraw.Draw(mask).polygon(ridge+[(448,184),(0,184)],255)
peaks=blank(448,240)
peaks.paste(pan,(0,0),mask)
save(peaks,'backgrounds/peaks')
sea=blank(448,240)
sea.paste(pan.crop((0,184,448,240)),(0,184))
save(sea,'backgrounds/coast')

ice=source(5).resize((256,160),Image.Resampling.BOX)
# Match the existing deep ice colours at the join to the flood fill.
cliffs=Image.new('RGB',(256,480))
for i,hue in enumerate([0,-18,32]):
    h,s,v=ice.convert('HSV').split()
    tile=Image.merge('HSV',(h.point(lambda k:(k+hue)%256),s,v)).convert('RGB')
    tile=ImageEnhance.Color(tile).enhance(1.45)
    # Keep a bright lip above the darker running surface.
    shade=Image.new('L',(1,160))
    shade.putdata([max(0,min(96,(y-8)*4)) for y in range(160)])
    tile.paste(['#1155ad','#13598d','#461e90'][i],(0,0,256,160),shade.resize(tile.size))
    fade=Image.new('L',(1,160))
    fade.putdata([max(0,min(255,(y-104)*5)) for y in range(160)])
    tile.paste('#122759' if i==1 else '#142756',(0,0,256,160),fade.resize(tile.size))
    cliffs.paste(tile,(0,i*160))
save(cliffs,'backgrounds/cliffs')

# Keep the portrait's original footing and the ledge's silhouette.
ledge=original('backgrounds/ledge')
for x in range(235,424):
    ys=[y for y in range(240) if ledge.getpixel((x,y))[3]]
    if not ys: continue
    for y in ys:
        if ledge.getpixel((x,y))[0]<65 and y>=max(185,min(ys)+11):
            ledge.putpixel((x,y),ice.getpixel((x%256,min(159,16+(y-185)*2)))+(255,))
save(ledge,'backgrounds/ledge')
