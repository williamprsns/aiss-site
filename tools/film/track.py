import cv2,numpy as np
for n in 'AC':
    c=cv2.VideoCapture(n+'.mp4'); ok,f=c.read(); g0=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); first=g0
    M=np.eye(3); out=[M[:2].copy()]; prev=g0
    while True:
        ok,f=c.read()
        if not ok: break
        g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)
        p=cv2.goodFeaturesToTrack(prev,900,0.01,9)
        q,s,_=cv2.calcOpticalFlowPyrLK(prev,g,p,None,winSize=(21,21))
        s=s.ravel()==1; T,i=cv2.estimateAffinePartial2D(p[s],q[s],ransacReprojThreshold=0.5)
        M=np.vstack([T,[0,0,1]])@M; out.append(M[:2].copy()); prev=g
    o=np.array(out); np.save(n+'.npy',o); print(n,len(o),'scale',round(float(np.hypot(o[-1,0,0],o[-1,1,0])),4),'shift',o[-1,:,2].round(1),'inliers',i.mean().round(2))
    # where does (1250,320) go, and check against a direct first-to-last match
    P=np.array([1250,320,1]); print([ (o[k]@P).round(1).tolist() for k in (0,len(o)//2,-1)])
