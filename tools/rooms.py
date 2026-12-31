# Joins the ten room pictures into one building with the green line, for components/Street.tsx. Originals: Figma file "AISS offices at night". "up" sharpens, anything else joins.
import sys,os,time,numpy as np
from PIL import Image,ImageDraw,ImageFilter
R="/home/claude/rooms/";OUT="/home/claude/aiss-site/public/hero/rooms/"
# name: roof top, sill bottom, inner glass left, right (px in the 1536x1024 originals)
G=dict(finance=(72,857,146,1394),insurance=(69,806,80,1450),property=(105,843,100,1444),healthcare=(102,831,104,1442),events=(94,838,99,1438),
 pr=(96,860,134,1404),hr=(67,872,97,1441),retail=(123,858,70,1462),tourism=(106,836,68,1464),farming=(112,872,84,1458))
S=2; H=1024*S; TOP=92*S; BASE=846*S; IN=1340*S; DIV=170*S; W=IN+DIV; LINE=266*S; BAR=600*S; APEX=TOP+6*S
if sys.argv[1]=="up":
    import torch; from spandrel import ModelLoader
    torch.set_num_threads(os.cpu_count()); m=ModelLoader().load_from_file(R+"gen.pth").model.eval()
    for n in G:
        t=time.time();a=torch.from_numpy(np.asarray(Image.open(R+n+".png").convert("RGB")).astype("float32")/255).permute(2,0,1)[None];_,_,h,w=a.shape;o=np.zeros((h*2,w*2,3),"uint8")
        for y in range(0,h,256):
            for x in range(0,w,256):
                y0,x0=max(0,y-16),max(0,x-16)
                with torch.inference_mode(): r=m(a[:,:,y0:y+272,x0:x+272])
                r=torch.nn.functional.avg_pool2d(r,2)[0].permute(1,2,0).clamp(0,1).numpy();e,f=min(h,y+256),min(w,x+256)
                o[y*2:e*2,x*2:f*2]=(r[(y-y0)*2:(e-y0)*2,(x-x0)*2:(f-x0)*2]*255).astype("uint8")
        src=Image.open(R+n+".png").convert("RGB").resize((w*2,h*2),Image.LANCZOS)
        Image.blend(src,Image.fromarray(o),0.6).save(R+n+"-2x.png");print(n,round(time.time()-t),flush=True)
    sys.exit()
os.makedirs(OUT,exist_ok=True)
# things the line passes behind, in finished 1x coordinates (x0,y0,x1,y1), measured from the room's left glass edge
HIDE=dict(property=[(655,250,663,280)],retail=[(345,232,440,300)])
def divider():
    s=Image.new("RGB",(DIV,H));d=ImageDraw.Draw(s)
    for y in range(H):
        c=(8,15,27) if TOP<=y<BASE else None
        if c: d.line((0,y,DIV,y),fill=c)
    k=3;b=Image.new("L",(DIV*k,H*k),0);e=ImageDraw.Draw(b);cx=DIV*k/2;t=19*S*k
    foot=DIV*k/2-12*S*k
    for sg in(-1,1): e.polygon([(cx+sg*0-t/2*(1) if sg<0 else cx-t/2,APEX*k),(cx+t/2,APEX*k),(cx+sg*foot+t/2,BASE*k),(cx+sg*foot-t/2,BASE*k)],fill=255)
    return s,b.resize((DIV,H),Image.LANCZOS)
def leg(y): return (DIV/2-12*S)*(y-APEX)/(BASE-APEX)
rooms=[];SK=[Image.open(R+n+"-2x.png") for n in("finance","insurance","retail")]
for n in G:
    im=Image.open(R+n+"-2x.png");r,b,l,rr=[v*2 for v in G[n]]
    im=im.crop((l,0,rr,2048));w=im.width
    # three bands so every roof, floor and pavement lines up
    j=len(rooms);q=SK[j%3];h0=[72,69,123][j%3]*2-6;sky=q.crop((0,h0-130,q.width,h0)).resize((IN,TOP),Image.LANCZOS);sky=sky.transpose(Image.FLIP_LEFT_RIGHT) if j%2 else sky
    v=np.asarray(sky).astype("float32");base=np.array([4,20,54],"float32")*np.linspace(0.75,1.15,TOP)[:,None,None];star=np.clip(v.max(2,keepdims=True)-95,0,255);sky=Image.fromarray((base+star).clip(0,255).astype("uint8"));mid=im.crop((0,r,w,b)).resize((IN,BASE-TOP),Image.LANCZOS);flo=im.crop((0,b,w,2048)).resize((IN,H-BASE),Image.LANCZOS)
    o=Image.new("RGB",(IN,H));o.paste(sky,(0,0));o.paste(mid,(0,TOP));o.paste(flo,(0,BASE));rooms.append(o)
N=list(G);strip=Image.new("RGB",(W*len(N),H),(11,21,36))
for i,o in enumerate(rooms): strip.paste(o,(i*W+DIV//2,0))
div,mask=divider();a=np.asarray(strip).astype("float32")
for i in range(len(N)+1):
    x=i*W-DIV//2
    x0,x1=max(0,x),min(strip.width,x+DIV)
    # sky and pavement carry on across the join: blend the two neighbours' edge columns, mirrored
    L=a[:,x0-DIV if x0>=DIV else x1:(x0 if x0>=DIV else x1+DIV)][:,::-1];Rr=a[:,x1:x1+DIV][:,::-1] if x1+DIV<=strip.width else L
    t=np.linspace(0,1,DIV)[None,:,None];fill=(L*(1-t)+Rr*t) if L.shape[1]==DIV and Rr.shape[1]==DIV else L
    seg=np.asarray(div).astype("float32");seg[:TOP]=0;yy=np.zeros((H,DIV,3),"float32");yy[:TOP]=fill[:TOP];yy[BASE:]=fill[BASE:]*0.55;yy[TOP:BASE]=seg[TOP:BASE]
    mm=np.asarray(mask).astype("float32")[...,None]/255;edge=np.asarray(mask.filter(ImageFilter.GaussianBlur(2.2*S))).astype("float32")[...,None]/255;steel=np.array([24,37,56],"float32")*(np.linspace(1.1,0.8,H)[:,None,None])*(1+1.1*np.clip(1-edge,0,1));yy=yy*(1-mm)+steel*mm
    a[:,x0:x1]=yy[:,x0-x:x1-x]
# the line: along the wall, down one leg, across the A, up the other
line=Image.new("L",strip.size,0);d=ImageDraw.Draw(line);th=4*S
for i in range(len(N)+1):
    c=i*W;q=leg(LINE);z=leg(BAR);pts=[(c-W+q,LINE),(c-q,LINE),(c-z,BAR),(c+z,BAR),(c+q,LINE)]
    d.line(pts,fill=255,width=th,joint="curve")
for i,n in enumerate(N):
    for x0,y0,x1,y1 in HIDE.get(n,[]):
        X=i*W+DIV//2;box=(X+x0*S,y0*S,X+x1*S,y1*S)
        if n=="retail":
            # the lamp's own shape: only its dark pixels hide the line
            p=np.asarray(line).copy();reg=a[box[1]:box[3],box[0]:box[2]].mean(2);p[box[1]:box[3],box[0]:box[2]][reg<62]=0;line=Image.fromarray(p);d=ImageDraw.Draw(line)
        else: d.rectangle(box,fill=0)
def glow(r,k): return np.asarray(line.filter(ImageFilter.GaussianBlur(r*S))).astype("float32")[...,None]/255*k
g=np.array([95,191,149],"float32")
a+=g*glow(5,1.0);a+=g*glow(26,1.5);a+=g*glow(90,1.4)
core=np.asarray(line.filter(ImageFilter.GaussianBlur(0.6*S))).astype("float32")[...,None]/255
a=a*(1-core)+np.array([140,236,190],"float32")*core
# faint reflection of the line in the wet pavement
f=np.asarray(strip.crop((0,BASE,strip.width,H))).mean(2)[...,None]/255;ry=np.exp(-((np.arange(H-BASE)-46*S)/(16*S))**2)[:,None,None];a[BASE:]+=g*ry*(0.10+0.5*f)
strip=Image.fromarray(a.clip(0,255).astype("uint8"))
for i,n in enumerate(N):
    p=strip.crop((i*W,0,(i+1)*W,H))
    p.resize((2200,round(2200*H/W)),Image.LANCZOS).save(OUT+n+"-2x.webp",quality=80,method=6);p.resize((1100,round(1100*H/W)),Image.LANCZOS).save(OUT+n+".webp",quality=80,method=6)
print("piece",W/S,H/S); strip.resize((strip.width//8,H//8),Image.LANCZOS).save(R+"strip.png")
x=int(W*4);strip.crop((x-DIV*3,0,x+DIV*3,H)).resize((DIV*3,H//2)).save(R+"join.png")
