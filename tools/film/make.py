import subprocess
def ff(fc,out,crf,rate):
    k=out[:-4]
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'A_{k}.mp4','-i','B.mp4','-i',f'C_{k}.mp4','-i','A.mp4','-filter_complex',fc,'-map','[v]','-an','-c:v','libx264','-preset','slow','-crf',str(crf),'-maxrate',rate,'-bufsize','6M','-profile:v','high','-movflags','+faststart',out],check=True)
GA="trim=0:3.3,setpts=PTS-STARTPTS,fps=24,settb=1/24,eq=brightness=-0.02:saturation=0.95"
GB="fps=24,settb=1/24,eq=saturation=0.82,colorbalance=rs=-0.04:bs=0.06:rm=-0.03:bm=0.03,curves=all='0/0 0.25/0.24 0.5/0.46 0.75/0.65 1/0.78'"
GC="fps=24,settb=1/24,curves=all='0/0 0.4/0.33 0.7/0.54 1/0.72',eq=saturation=1.12"
X1="xfade=duration=0.5:offset=2.8"; END='[ab][{c}]xfade=duration=0.7:offset=23.1[abc];[3:v]trim=end_frame=1,tpad=stop_mode=clone:stop_duration=1,{G}{P}[n];[abc][n]xfade=duration=0.9:offset=32.2,format=yuv420p[v]'
ff(f"[0:v]{GA}[a];[1:v]{GB},split=3[b0][b1][b2];[b0]trim=0:4,setpts=PTS-STARTPTS[p0];[b1]trim=7:16,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1[p1];[b2]trim=start=16,setpts=PTS-STARTPTS[p2];[p0][p1][p2]concat=n=3,fps=24,settb=1/24[b];[2:v]{GC},tpad=stop_mode=clone:stop_duration=5.3[c];[a][b]{X1}[ab];"+END.format(c="c",G=GA,P=""),'wide.mp4',25,'3M')
def pan(e): return f"crop=608:1080:x='(iw-608)*({e})':y=0,scale=720:1280,setsar=1"
def seg(i,a,b,f): return f"[b{i}]trim={a}:{b},setpts=PTS-STARTPTS,{f}[q{i}];"
KEEP=(0,2,3,4,5,6) # the laptop shot (4 to 7) is left out: its words now sit under CUSTOM SOFTWARE
def fit(i,a,b,x,w,y,bottom=False,hold=0):
    al="255*min(1\\,Y/150)" if bottom else "255*min(1\\,min(Y/90\\,(H-Y)/90))"
    pos="0:H-h" if bottom else f"0:{y}"
    return (f"[b{i}]trim={a}:{b},setpts=PTS-STARTPTS,split[f{i}a][f{i}b];[f{i}a]crop=300:1080:0:0,scale=180:320,gblur=sigma=40,scale=720:1280,setsar=1[f{i}c];"
            f"[f{i}b]crop={w}:1080:{x}:0,scale=720:-2,setsar=1,format=yuva420p,geq=lum='p(X,Y)':cb='p(X,Y)':cr='p(X,Y)':a='{al}'[f{i}d];[f{i}c][f{i}d]overlay={pos},setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration={hold}[q{i}];")
ease="(1-cos(3.1416*min(max((t-1.0)/1.7\\,0)\\,1)))/2"
fc=(f"[0:v]{GA},{pan('0.86')}[a];[2:v]{GC},{pan('0.86')},tpad=stop_mode=clone:stop_duration=5.3[c];[1:v]{GB},split=6"+''.join(f"[b{i}]" for i in KEEP)+";"
 +seg(0,0,4,pan(f"0.06+0.46*{ease}"))
 +fit(2,7,10,420,1060,150)+seg(3,10,13,pan("0.36+0.40*min(t/2\\,1)"))
 +fit(4,13,16,380,1160,190,hold=1)+fit(5,16,19,230,1440,300)+fit(6,19,23.1,600,900,190)
 +''.join(f"[q{i}]" for i in KEEP)+"concat=n=6,fps=24,settb=1/24[d];[a]settb=1/24[a2];[c]settb=1/24[c2];"
 +f"[a2][d]{X1}[ab];"+END.format(c="c2",G=GA+",",P=pan('0.86')))
ff(fc,'phone.mp4',26,'2M')
