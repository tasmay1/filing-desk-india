"""Thumbnail from a 3D shot: python3 thumb.py <shot name> <seconds into shot> "BIG YELLOW TEXT" "white line" ["small red tag"] -> thumb.jpg (1280x720)"""
import json,base64,sys,subprocess
from playwright.sync_api import sync_playwright
import srv
shot,sec,big,small=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4];tag=sys.argv[5] if len(sys.argv)>5 else '';port=srv.start();tl=json.load(open('tl.json'))
with sync_playwright() as p:
  g=srv.page(p,port);S=g.evaluate('([a,b])=>init(a,b)',[tl,{}]);t=next(a for n,a,b in S if n==shot)
  d=g.evaluate('''([t,big,small,tag])=>{frame(t);const o=document.getElementById('out'),X=o.getContext('2d'),q=__gl();X.filter='brightness(1.18) saturate(1.2)';X.drawImage(q,200,70,1200,800,0,-150,1920,1280);X.filter='none';
   let G=X.createLinearGradient(0,480,0,1080);G.addColorStop(0,'rgba(4,6,15,0)');G.addColorStop(.42,'rgba(4,6,15,1)');X.fillStyle=G;X.fillRect(0,480,1920,600);X.textAlign='center';X.lineJoin='round';
   const T=(s,y,z,c)=>{let k=z;do{X.font=`900 ${k}px Fig,FigX`;k-=4}while(X.measureText(s).width>1800&&k>40);X.strokeStyle='#04060f';X.lineWidth=26;X.strokeText(s,960,y);X.fillStyle=c;X.fillText(s,960,y)};
   T(big,880,230,'#ffe500');T(small,1030,120,'#fff');if(tag){X.font='900 58px Fig,FigX';const w=X.measureText(tag).width+70;X.fillStyle='#e0142c';X.beginPath();X.roundRect(50,46,w,96,14);X.fill();X.fillStyle='#fff';X.fillText(tag,50+w/2,114)}return grab(.94)}''',[t+sec,big,small,tag])
  open('th_full.jpg','wb').write(base64.b64decode(d))
subprocess.run('ffmpeg -v error -y -i th_full.jpg -vf scale=1280:720:flags=lanczos -q:v 2 thumb.jpg',shell=True,check=True);print('thumb.jpg')
