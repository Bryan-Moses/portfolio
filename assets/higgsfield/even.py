# python3 even.py <in.mp4> <out dir>   (needs opencv-python-headless and numpy)
# Drops repeated frames and fills in the skipped ones, halfway along the optical flow between their
# neighbours, so the movement is even from frame to frame. Play the result at 30 frames a second.
import sys, os, shutil, numpy as np, cv2
src,out=sys.argv[1:3]; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
c=cv2.VideoCapture(src); F=[]
while True:
    ok,f=c.read()
    if not ok: break
    F.append(f)
small=[cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(640,360),interpolation=cv2.INTER_AREA).astype(np.float32) for f in F]
d=[float(abs(b-a).mean()) for a,b in zip(small,small[1:])]
keep=[0]+[i+1 for i,x in enumerate(d) if x>.6]
dk=[float(abs(small[b]-small[a]).mean()) for a,b in zip(keep,keep[1:])]
jump=[x>1.35*np.median(dk[max(0,i-6):i+7]) for i,x in enumerate(dk)]
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def flow(a,b):
    f=dis.calc(cv2.resize(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),(960,540)),cv2.resize(cv2.cvtColor(b,cv2.COLOR_BGR2GRAY),(960,540)),None)
    return cv2.resize(cv2.GaussianBlur(f,(0,0),2),(a.shape[1],a.shape[0]))*(a.shape[1]/960)
def half(a,b):
    h,w=a.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); ab,ba=flow(a,b),flow(b,a)
    A=cv2.remap(a,X-ab[...,0]/2,Y-ab[...,1]/2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); B=cv2.remap(b,X-ba[...,0]/2,Y-ba[...,1]/2,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(A,.5,B,.5,0)
n=0
def put(f):
    global n; n+=1; cv2.imwrite(f'{out}/{n:04d}.png',f,[cv2.IMWRITE_PNG_COMPRESSION,1])
filled=[]
for k,i in enumerate(keep):
    put(F[i])
    if k<len(jump) and jump[k]: put(half(F[i],F[keep[k+1]])); filled.append(n)
print('frames',len(F),'-> repeats dropped',len(F)-len(keep),', filled in',len(filled),', now',n,'e.g.',filled[8:12])
