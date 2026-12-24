import cv2,numpy as np
from npr import luces,ss
def go(i,o,k,sat,lift,b):
    x=cv2.imread(i)[...,::-1].astype(np.float32)/255; h=cv2.cvtColor(x,cv2.COLOR_RGB2HSV); h[...,1]*=sat; x=cv2.cvtColor(h,cv2.COLOR_HSV2RGB); x=x+lift*np.array([.55,.6,1.])*(1-x)**3
    br=np.clip(x-.72,0,1); q=cv2.resize(br,None,fx=.25,fy=.25); g=sum(cv2.resize(cv2.GaussianBlur(q,(0,0),s),(x.shape[1],x.shape[0])) for s in(4,14))
    x=1-(1-x.clip(0,1))*(1-np.clip(g*b,0,.9)); 
    if k: x=luces(x,k)
    cv2.imwrite(o,(np.clip(x,0,1)*255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,93])
go('out/g1.png','out/f1.jpg',.5,.86,.035,.7); go('out/g3.png','out/f3.jpg',0,1.06,0,.35)
