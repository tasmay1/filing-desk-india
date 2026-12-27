"""Record every line of script.py with the free Kokoro voice. Cached, so only changed lines are recorded again."""
import os,hashlib,numpy as np,soundfile as sf
from script import S
from kokoro_onnx import Kokoro
V='hm_omega';os.makedirs('a',exist_ok=True);k=None;tot=0
for s,bs in S:
  for h,r in bs:
    f='a/'+hashlib.md5((V+h).encode()).hexdigest()[:12]+'.wav'
    if not os.path.exists(f):
      k=k or Kokoro('kokoro.onnx','voices.bin');x,sr=k.create(h,voice=V,speed=1.0,lang='hi');nz=np.where(np.abs(x)>.008)[0];sf.write(f,x[max(0,nz[0]-600):nz[-1]+1800],sr)
    tot+=sf.info(f).duration
print(sum(len(b) for _,b in S),'lines, raw speech %.0f s'%tot)
