"""Render every shot to sh/NNN.mp4. Run two at once. Resumable: finished shots are skipped. Optional argument: stop after N shots."""
import json,sys,subprocess,os,time,math,base64
from playwright.sync_api import sync_playwright
import srv
stop=int(sys.argv[1]) if len(sys.argv)>1 else 10**6;F=30;port=srv.start();tl=json.load(open('tl.json'));os.makedirs('sh',exist_ok=True)
with sync_playwright() as p:
  g=srv.page(p,port,False);S=g.evaluate('([a,b])=>init(a,b)',[tl,{}]);N=round(tl[-1]['end']*F);st=[0]+[math.ceil(a*F-.5) for _,a,_ in S[1:]]+[N]
  for i in range(min(len(S),stop)):
    a,b=st[i],st[i+1];o=f'sh/{i:03d}.mp4'
    if os.path.exists(o): continue
    try: os.close(os.open(f'sh/{i:03d}.lock',os.O_CREAT|os.O_EXCL))
    except FileExistsError: continue
    t0=time.time();tmp=f'sh/t{i:03d}.mp4'
    ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','19','-g','60','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360',tmp],stdin=subprocess.PIPE)
    for f in range(a,b): ff.stdin.write(base64.b64decode(g.evaluate('t=>{frame(t);return grab(.92)}',(f+.5)/F)))
    ff.stdin.close();assert ff.wait()==0;os.rename(tmp,o);print(i,len(S),S[i][0],b-a,round((time.time()-t0)/max(1,b-a),3),flush=True)
