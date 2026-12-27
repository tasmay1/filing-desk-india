"""Join shots + sound -> full.mp4, one frame per shot -> F0.jpg..., and yt.mp4 (two passes, under 98 MB for the upload tool)."""
import subprocess,glob,cv2,numpy as np,json,os,sys
R=lambda c:subprocess.run(c,shell=True,check=True);L=sorted(glob.glob('sh/[0-9]*.mp4'));tl=json.load(open('tl.json'));N=round(tl[-1]['end']*30)
n=sum(int(cv2.VideoCapture(f).get(7)) for f in L);assert n==N,f'frames {n} but expected {N}: some shots are missing'
open('l.txt','w').write(''.join(f"file '{f}'\n" for f in L));R('ffmpeg -v error -y -f concat -safe 0 -i l.txt -i mix.m4a -map 0:v -map 1:a -c copy -movflags +faststart full.mp4')
ims=[]
for f in L: v=cv2.VideoCapture(f);v.set(1,int(v.get(7)*.6));ok,i=v.read();ims.append(cv2.resize(i,(480,270),interpolation=cv2.INTER_AREA))
while len(ims)%56: ims.append(np.zeros((270,480,3),np.uint8))
for j in range(0,len(ims),56): cv2.imwrite(f'F{j//56}.jpg',np.vstack([np.hstack(ims[j+q:j+q+7]) for q in range(0,56,7)]))
print('full.mp4 and contact sheets ready; compressing',flush=True)
k=min(2500,int(93e6*8/1000/tl[-1]['end']-132));o=f'-c:v libx264 -preset medium -b:v {k}k -maxrate 4000k -bufsize 8000k'
R(f'ffmpeg -v error -y -i full.mp4 {o} -pass 1 -an -f null /dev/null');R(f'ffmpeg -v error -y -i full.mp4 {o} -pass 2 -c:a aac -b:a 128k -movflags +faststart tmp_yt.mp4');os.rename('tmp_yt.mp4','yt.mp4')
print('DONE yt.mp4 %.1f MB'%(os.path.getsize('yt.mp4')/1e6))
