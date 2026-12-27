"""Stills of each shot near its end: python3 look.py [shot-name prefixes...] -> L0.jpg, L1.jpg ... (8 shots each)"""
import json,sys,base64,cv2,glob,os,numpy as np
from playwright.sync_api import sync_playwright
import srv
[os.remove(f) for f in glob.glob('L*.jpg')];port=srv.start();tl=json.load(open('tl.json'));pick=sys.argv[1:]
with sync_playwright() as p:
  g=srv.page(p,port);S=g.evaluate('([a,b])=>init(a,b)',[tl,{}]);D=[(round(b-a,1),n) for n,a,b in S];print(len(S),'shots; longest',sorted(D)[-4:],'; shortest',sorted(D)[:4]);ims=[]
  for n,a,b in S:
    if pick and not any(n.startswith(k) for k in pick): continue
    try: g.evaluate('t=>frame(t)',a+(b-a)*.86);d=g.evaluate('grab(.9)')
    except Exception as e: print('FAILED',n,str(e)[:400]);continue
    im=cv2.resize(cv2.imdecode(np.frombuffer(base64.b64decode(d),np.uint8),1),(960,540),interpolation=cv2.INTER_AREA);cv2.putText(im,n,(6,534),0,.6,(0,160,255),2);ims.append(im)
  for j in range(0,len(ims),8):
    c=ims[j:j+8]
    while len(c)%2:c.append(np.zeros_like(c[0]))
    cv2.imwrite(f'L{j//8}.jpg',np.vstack([np.hstack(c[q:q+2]) for q in range(0,len(c),2)]))
