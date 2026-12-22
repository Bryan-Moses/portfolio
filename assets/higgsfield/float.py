# python3 float.py <raw.mp4> <hero keyframe> <out dir>   (needs opencv-python-headless and numpy)
# Makes the hero loop. The raw clip slides the whole arch up and out of the picture, so only its light is used: every
# frame is lined up with the keyframe, then each tile gets its own slow rise and fall. Play it at 30 frames a second.
import sys, os, shutil, numpy as np, cv2
src,key,out=sys.argv[1:4]; W,H=1920,1080; N=240; LOCK=16
RISE,TILT,DROP=10,1.2,12 # pixels, degrees, and pixels to move it all down so the top tile stays in the picture
# Middle and half-width of each tile, clockwise from the laptop.
TILES=np.float32([(331,426,95),(475,272,78),(652,151,100),(860,104,78),(1066,99,95),(943,213,80),(785,333,68),(485,409,64),(643,395,73),(567,525,66),
    (1118,324,71),(1265,180,85),(1445,265,95),(1244,392,71),(1416,402,64),(1567,421,78),(1343,518,71)])
c=cv2.VideoCapture(src); F=[]
while True:
    ok,f=c.read()
    if not ok: break
    F.append(f)
k=cv2.imread(key); s=max(W/k.shape[1],H/k.shape[0]); k=cv2.resize(k,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); y,x=(k.shape[0]-H)//2,(k.shape[1]-W)//2; k=k[y:y+H,x:x+W].astype(np.float32)
X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
top=np.maximum(np.exp(-(np.maximum(abs(X-TILES[4,0]),Y-TILES[4,1])/(TILES[4,2]*1.2))**6)*(Y<TILES[4,1]+150),np.clip(1.5-Y/24,0,1))[...,None] # the raw clip cuts the shield off, so it and the top edge come from the keyframe
TILES[:,1]+=DROP
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); gray=lambda f:cv2.resize(cv2.cvtColor(f.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY),(960,540),interpolation=cv2.INTER_AREA); gk=gray(k)
w=np.stack([np.exp(-(np.maximum(abs(X-x),abs(Y-y))/(r*1.03))**8) for x,y,r in TILES]); w/=np.maximum(w.sum(0),1); w=np.stack([cv2.GaussianBlur(m,(0,0),4) for m in w])
along=(TILES[:,0]-TILES[:,0].min())/np.ptp(TILES[:,0]); deep=np.hypot(TILES[:,0]-960,TILES[:,1]-560); phase=2*np.pi*(along*1.4+(deep-deep.min())/np.ptp(deep)*.08) # a wave along the arch, so touching tiles nearly keep together
t0,t1=(k-F[0]).mean((0,1)),(k-F[-1]).mean((0,1)); shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
for n in range(N):
    at=n/N*(len(F)-1); i=int(at); t=at-i; f=F[i].astype(np.float32)*(1-t)+F[min(i+1,len(F)-1)].astype(np.float32)*t; s=n/N; f=f+t0*(1-s)+t1*s
    v=cv2.resize(cv2.GaussianBlur(dis.calc(gk,gray(f),None),(0,0),3),(W,H))*2; f=cv2.remap(f,X+v[...,0],Y+v[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)*(1-top)+k*top
    d=min(n,N-n)
    if d<LOCK: m=.5+.5*np.cos(np.pi*d/LOCK); f=f*(1-m)+k*m
    a=2*np.pi*n/N+phase; up=np.sin(a)*RISE*TILES[:,2]/85; turn=np.radians(TILT)*np.cos(a)
    dx=sum(m*(Y-t[1])*r for m,t,r in zip(w,TILES,turn)); dy=sum(m*(u-(X-t[0])*r) for m,t,u,r in zip(w,TILES,up,turn))
    cv2.imwrite(f'{out}/{n+1:04d}.png',cv2.remap(f,X+dx.astype(np.float32),Y-DROP+dy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).clip(0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
print(N,'frames')
