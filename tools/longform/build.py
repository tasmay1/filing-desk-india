"""Lay the lines on a timeline: tl.json (timing), narr.wav, mix.m4a (voice + music at -14 LUFS), chapters.txt."""
import json,hashlib,subprocess,numpy as np,soundfile as sf,os
from scipy.signal import butter,sosfilt
from script import S,CHAPTERS
V='hm_omega';T=1.1;SR=48000;os.makedirs('b',exist_ok=True);out=[];t=.6;aud=[]
for s,bs in S:
  sc=dict(id=s,start=t-.35,beats=[]);t+=.25
  for h,r in bs:
    m=hashlib.md5((V+h).encode()).hexdigest()[:12];g=f'b/{m}.wav'
    if not os.path.exists(g): subprocess.run(['ffmpeg','-v','error','-y','-i',f'a/{m}.wav','-af',f'atempo={T},highpass=f=70,aresample={SR}',g],check=True)
    x,_=sf.read(g);d=len(x)/SR;sc['beats'].append(dict(s=round(t,3),e=round(t+d,3),r=r,h=h));aud.append((t,x));t+=d+.26
  t+=.4;sc['end']=t-.35;out.append(sc)
out[-1]['end']=t+2.5;tot=out[-1]['end'];N=int((tot+.1)*SR);v=np.zeros(N)
for a,x in aud: i=int(a*SR);v[i:i+len(x)]+=x
sf.write('narr.wav',v,SR);json.dump(out,open('tl.json','w'),ensure_ascii=False)
f=lambda m:440*2**((m-69)/12);D=8.;q=np.arange(int((D+2)*SR))/SR;env=np.minimum(1,q/2)*np.minimum(1,(D+2-q)/2);loop=np.zeros(int(4*D*SR)+2*SR)
for i,c in enumerate([[38,57,60,65],[34,58,62,65],[41,57,60,64],[36,55,60,64]]):
  x=sum(np.sin(2*np.pi*f(m)*q+.6*np.sin(2*np.pi*f(m)*q))*(1.1 if k==0 else .5) for k,m in enumerate(c))*env;a=int(i*D*SR);loop[a:a+len(x)]+=x
  for b in range(16): p=np.arange(int(.45*SR))/SR;z=np.sin(2*np.pi*f(c[1+b%3]+12)*p)*np.exp(-p*9)*np.minimum(1,p/.004)*.28;a2=a+int(b*.5*SR);loop[a2:a2+len(z)]+=z
L=int(4*D*SR);loop[:2*SR]+=loop[L:L+2*SR];m=np.tile(loop[:L],N//L+1)[:N];m=sosfilt(butter(2,2600,fs=SR,output='sos'),m);m/=np.abs(m).max()
e=np.clip(sosfilt(butter(1,2.5,fs=SR,output='sos'),np.abs(v))/.04,0,1);m*=.13*(1-.55*e)
for s in out[1:]:
  n=int(.35*SR);w=np.random.default_rng(1).normal(size=n)*np.sin(np.linspace(0,np.pi,n))**2;w=sosfilt(butter(2,[500,2500],btype='band',fs=SR,output='sos'),w)*.05;a=int(s['start']*SR);m[a:a+n]+=w
fd=int(2.5*SR);m[:SR]*=np.linspace(0,1,SR);m[-fd:]*=np.linspace(1,0,fd);x=v*(.12/np.sqrt(np.mean(v[np.abs(v)>.01]**2)))+m;sf.write('mix.wav',x/max(1,np.abs(x).max()/.95),SR)
subprocess.run('ffmpeg -v error -y -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k mix.m4a',shell=True,check=True)
st={o['id']:o['start']+.35 for o in out};C=[('0:00' if i==0 else '%d:%02d'%divmod(int(st[k]),60))+' '+n for i,(k,n) in enumerate(CHAPTERS)];open('chapters.txt','w').write('\n'.join(C))
print('LENGTH %d:%02d (target 9:30 to 11:00)'%divmod(int(tot),60));[print(o['id'],[round(b['e']-b['s'],1) for b in o['beats']]) for o in out]
