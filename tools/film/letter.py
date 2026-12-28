"""Put "night shift" into the glass: strokes wiped through the condensation, moving with the tracked window."""
import cv2,numpy as np,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080
PLACE={'wide':(1148,196,118),'phone':(1146,446,80)}   # x, y, size, in the first frame of the window
def strokes(x,y,s,opening=False):
    f=ImageFont.truetype('caveat.ttf',s); L=[]
    for t,dx,dy in (('night',0,0),('shift',.42*s,.72*s))+((('starting now',.16*s,1.70*s),) if opening else ()):
        f=ImageFont.truetype('caveat.ttf',int(s*.5) if t[0:2]=='st' else s); im=Image.new('L',(W,H)); ImageDraw.Draw(im).text((x+dx,y+dy),t,font=f,fill=255,stroke_width=max(1,s//80),stroke_fill=255); L.append((np.array(im),x+dx,x+dx+f.getlength(t)))
    im=np.zeros((H,W),np.uint8); a=(x+.80*s,y+2.20*s); b=(x+1.06*s,y+2.46*s); c=(x+1.56*s,y+1.98*s)
    return L,(a,b,c),max(5,int(s*.075))
def turn(m,x,y,s): return cv2.warpAffine(m,cv2.getRotationMatrix2D((x+s,y+s),5,1),(W,H),flags=cv2.INTER_AREA)
def wipe(m,x0,x1,p):
    if p>=1: return m
    if p<=0: return np.zeros_like(m)
    e=x0-10+(x1-x0+40)*p; r=np.clip((e-np.arange(W))/14,0,1).astype(np.float32); return (m*r[None]).astype(np.uint8)
def tick(pts,w,p):
    m=np.zeros((H,W),np.uint8)
    if p<=0: return m
    a,b,c=[np.array(q) for q in pts]; l1,l2=np.linalg.norm(b-a),np.linalg.norm(c-b); d=p*(l1+l2)
    P=[a,a+(b-a)*min(1,d/l1)]
    if d>l1: P.append(b+(c-b)*min(1,(d-l1)/l2))
    cv2.polylines(m,[np.round(np.array(P)*16).astype(np.int32)],False,255,w,cv2.LINE_AA,4); return m
def drips(x,y,s,t,rng):   # water gathers at the foot of a few strokes and runs
    m=np.zeros((H,W),np.uint8)
    for (dx,dy,L,t0) in ((.20,.98,.34,1.6),(1.02,1.70,.26,2.3),(1.62,1.66,.28,2.8)):
        q=min(1,max(0,(t-t0)/3.0)); q=1-(1-q)**2
        if q<=0: continue
        X,Y=x+dx*s,y+dy*s; n=int(L*s*q); cv2.line(m,(int(X*16),int(Y*16)),(int(X*16),int((Y+n)*16)),255,max(1,s//45),cv2.LINE_AA,4); cv2.ellipse(m,(int(X),int(Y+n)),(max(2,s//36),max(3,s//26)),0,0,360,255,-1,cv2.LINE_AA)
    return m
def run(src,kind,mode):
    x,y,s=(1150,215,100) if (mode,kind)==('night','phone') else PLACE[kind]; L,pts,w=strokes(x,y,s,mode=='night'); T=np.load(src+'.npy'); cap=cv2.VideoCapture(src+'.mp4'); out=f'{src}_{kind}.mp4'
    ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv444p',out],stdin=subprocess.PIPE)
    for k in range(len(T)):
        ok,f=cap.read(); t=k/24; k0=.80
        if mode=='night': p=[(t-.15)/.35,(t-.45)/.35,(t-.85)/.6]; tk=0; dt=0; k0=.66*(1-min(1,max(0,(t-2.65)/.6)))   # the mist closes over it as the lamp comes on
        elif kind=='wide': p=[(t-2.55)/.4,(t-2.9)/.4]; tk=(t-3.7)/.45; dt=t-2.3   # waits for the last big words to clear
        else: p=[1,1]; tk=(t-3.7)/.45; dt=9
        m=np.zeros((H,W),np.uint8)
        for (a,x0,x1),q in zip(L,p): m=np.maximum(m,wipe(a,x0,x1,q))
        m=np.maximum(m,tick(pts,w,min(1,tk))); m=np.maximum(m,drips(x,y,s,dt,None)); m=turn(m,x,y,s)
        m=cv2.warpAffine(m,T[k].astype(np.float32),(W,H),flags=cv2.INTER_LINEAR); m=cv2.GaussianBlur(m,(0,0),1.1)
        bx,by,bw,bh=cv2.boundingRect((m>4).astype(np.uint8))
        if bw:
            x0,y0,x1,y1=max(0,bx-30),max(0,by-30),min(W,bx+bw+30),min(H,by+bh+30)
            r=f[y0:y1,x0:x1].astype(np.float32); a=m[y0:y1,x0:x1].astype(np.float32)/255
            clear=cv2.GaussianBlur(r,(0,0),7)                       # no mist: the soft dark city shows through
            clear=clear*np.array([.60,.52,.47],np.float32)
            foot=np.clip(cv2.GaussianBlur(np.roll(a,3,0),(0,0),1.3)-a,0,1); head=np.clip(np.roll(a,-2,0)-a,0,1)
            lum=clear.mean()+40
            res=r*(1-a[...,None]*k0)+clear*(a[...,None]*k0)
            res+= (foot*lum*.425*k0)[...,None]*np.array([1.05,1,.94],np.float32) - (head*lum*.125*k0)[...,None]   # a bead of water along the lower edge
            f[y0:y1,x0:x1]=np.clip(res,0,255).astype(np.uint8)
        ff.stdin.write(f.tobytes())
    ff.stdin.close(); ff.wait()
for kind in PLACE: run('A',kind,'night'); run('C',kind,'dawn')
