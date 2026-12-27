"""Transcribe the narration, to catch wrongly spoken numbers, years and names. Prints one block per scene."""
import soundfile as sf,numpy as np,json
from faster_whisper import WhisperModel
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=2);x,_=sf.read('narr.wav');y=x[:len(x)//3*3].reshape(-1,3).mean(1).astype(np.float32)
for sc in json.load(open('tl.json')):
  a=y[int(max(0,sc['start'])*16000):int(sc['end']*16000)]
  for i in range(0,len(a),28*16000): print(sc['id'],' '.join(s.text for s in m.transcribe(a[i:i+28*16000],language='hi',beam_size=1)[0]),flush=True)
