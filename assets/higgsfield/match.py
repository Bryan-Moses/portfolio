# python3 match.py <in> <out.png> <empty side: left|right|bottom>   (needs numpy and pillow)
# Corrects a generated still for the page: teal back to cyan, raspberry back to magenta, then the backdrop
# to the page's gradient, measured on the side of the picture with nothing in it.
import sys, numpy as np
from PIL import Image
src,out,side=sys.argv[1:4]
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255
mx=im.max(2); mn=im.min(2); d=mx-mn; r,g,b=im[...,0],im[...,1],im[...,2]
m=d>1e-6; q=np.where(m,d,1)
h=np.where(mx==r,((g-b)/q)%6,np.where(mx==g,(b-r)/q+2,(r-g)/q+4))*60*m; s=np.where(mx>0,d/np.maximum(mx,1e-6),0)
def ramp(x,a,b): return np.clip((x-a)/(b-a),0,1)
teal=ramp(h,150,162)*(1-ramp(h,190,202))*ramp(s,.06,.18)
pink=ramp(h,305,315)*ramp(s,.12,.3)
h=h+teal*np.clip(189-h,0,40)*.92
h=h-pink*np.clip(h-300,0,60)*.9
s=np.clip(np.clip(s*(1+.38*teal),0,1)*(1-.10*pink),0,1); v=np.clip(mx*(1+.10*teal+.10*pink),0,1)
h=(h%360)/60; i=np.floor(h).astype(int)%6; f=h-np.floor(h)
p=v*(1-s); q=v*(1-f*s); t=v*(1-(1-f)*s)
a=np.stack([np.choose(i,[v,q,p,p,t,v]),np.choose(i,[t,v,v,q,p,p]),np.choose(i,[p,p,t,v,v,q])],2)
a=(a*255+.5).clip(0,255).astype(np.uint8).astype(np.float32); H,W,_=a.shape

top=np.array([0xeb,0xf3,0xfc],np.float32); bottom=np.array([0xb4,0xd6,0xfa],np.float32) # --mist-top, --mist-bottom
y=np.linspace(0,1,H)[:,None]
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); enc=lambda c:np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
target=enc(lin(top/255)*(1-y)+lin(bottom/255)*y)*255
empty={'left':slice(int(W*.03),int(W*.42)),'right':slice(int(W*.58),int(W*.97)),'bottom':slice(int(W*.02),int(W*.08))}[side]
med=np.median(a[:,empty],axis=1); u=np.linspace(-1,1,H)
gain=(target/np.stack([np.polyval(np.polyfit(u,med[:,c],3),u) for c in range(3)],1))[:,None,:]
k=np.clip((a.min(2,keepdims=True)-235)/20,0,1) # highlights keep their own white
o=a*gain*(1-k)+a*np.maximum(1,np.minimum(gain,1.02))*k+np.random.default_rng(1).normal(0,.6,(H,W,1))
Image.fromarray(o.clip(0,255).astype(np.uint8)).save(out)
