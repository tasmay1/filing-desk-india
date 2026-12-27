"""Local web server and headless Chrome for the 3D film page. Run everything from the work folder."""
import http.server,threading,functools,os,shutil,socket
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):0
def start():
  s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.getcwd()));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_address[1]
def page(p,port,log=True):
  exe=next((shutil.which(c) for c in('google-chrome','chromium','chromium-browser','chrome') if shutil.which(c)),None)
  b=p.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport=dict(width=1920,height=1080))
  if log: g.on('console',lambda m:None if 'GPU stall' in m.text or '404' in m.text else print('LOG',m.text[:300]))
  g.on('pageerror',lambda m:print('PAGE ERROR',str(m)[:600]))
  g.goto(f'http://127.0.0.1:{port}/film.html');g.wait_for_function('window.ok',timeout=60000);return g
