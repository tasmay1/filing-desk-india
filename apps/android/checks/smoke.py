"""Exercise the installed APK on a disposable emulator. Never log financial records."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET


def adb(*args):
    return subprocess.check_output(['adb', 'shell', *map(str, args)], timeout=30).decode()


def screen():
    for _ in range(3):
        try:
            adb('uiautomator', 'dump', '/sdcard/view.xml')
            return list(ET.fromstring(adb('cat', '/sdcard/view.xml')).iter('node'))
        except (subprocess.CalledProcessError, ET.ParseError):
            time.sleep(1)
    raise RuntimeError('Could not inspect Android view hierarchy')


def lookup(label, tries=3):
    for i in range(tries):
        for node in screen():
            if any(' '.join(label.split()) == ' '.join(node.get(k,'').split()) for k in ['text','content-desc']):
                return node
        time.sleep(.5)
    crashes=adb('logcat','-b','crash','-d')
    for line in crashes.splitlines():
        if 'Exception:' in line or 'at in.filingdesk.' in line:
            print(line[:170])
    print('Foreground package:', {x.get('package') for x in screen()})
    raise RuntimeError('Missing UI: ' + label)


def tap(node):
    x, y, r, b = map(int, re.findall(r'\d+', node.get('bounds')))
    adb('input', 'tap', (x+r)//2, (y+b)//2)
    time.sleep(.45)


def settle_system():
    # A fresh AOSP image may still be starting System UI after sys.boot_completed.
    # Only interact with the system process's own startup dialogs. Never accept
    # permission requests or dismiss an app failure to make assertions pass.
    for _ in range(6):
        nodes = screen()
        packages = {n.get("package") for n in nodes}
        if packages != {"android"}:
            return
        labels = {n.get("text", "") for n in nodes}
        if any("Filing Desk" in s or "filingdesk.beta" in s for s in labels):
            raise RuntimeError("Android reported an app failure")
        waiting = next((n for n in nodes if n.get("resource-id") == "android:id/aerr_wait"), None)
        if waiting is not None and any("system" in s.lower() for s in labels):
            tap(waiting)
        else:
            adb("input", "keyevent", "KEYCODE_BACK")
        time.sleep(3)
    raise RuntimeError("Android system still covering the launcher")


def start():
    adb("wm", "dismiss-keyguard")
    adb("input", "keyevent", "KEYCODE_HOME")
    time.sleep(2)
    settle_system()
    adb('am', 'start', '-W', '-n', 'in.filingdesk.beta/.MainActivity')
    time.sleep(2)
    settle_system()
    assert "in.filingdesk.beta" in adb("dumpsys", "activity", "top"), "Reader did not launch"


start()
for item in ['News', 'IPOs', 'Filings', 'Calendar', 'Home']:
    target = lookup(item)
    assert target.get('clickable') == 'true'
    tap(target)
    assert lookup(item).get('selected') == 'true', item
print('PASS launcher, five named navigation targets and selected states', flush=True)
tap(lookup('Library and account'))
lookup('Saved news   ·   0')
lookup('Tracked IPOs   ·   0')
adb('input', 'keyevent', '4')
tap(lookup('News'))
views = screen()
heads = [x for x in views if x.get('class')=='android.widget.TextView' and len(x.get('text',''))>40]
if heads and not any(x.get('text')=='Try again' for x in views):
    tap(heads[0])
    lookup('Article')
    tap(lookup('Save'))
    lookup('Unsave')
    tap(lookup('Back'))
    print('PASS native article and local save', flush=True)
else:
    print('No article rendered, reader test skipped', flush=True)
tap(lookup('IPOs'))
buttons = [x for x in screen() if x.get('text') == 'Compare']
if len(buttons) >= 2:
    tap(lookup('Track'))
    lookup('Untrack')
    tap(lookup('Compare'))
    tap(lookup('Compare'))
    tap(lookup('Compare (2)'))
    lookup('Compare IPOs')
    lookup('Price band')
    tap(lookup('Back'))
    print('PASS tracking and comparing two public IPOs', flush=True)
else:
    print('Fewer than two visible offers, comparison skipped', flush=True)
adb('cmd','uimode','night','yes')
adb('settings','put','system','font_scale','1.3')
time.sleep(2)
lookup('Library and account')
print('PASS library, larger font and night mode',flush=True)
adb('cmd','connectivity','airplane-mode','enable')
adb('svc','wifi','disable')
adb('svc','data','disable')
adb('am','force-stop','in.filingdesk.beta')
start()
lookup('Try again', 10)
tap(lookup('Library and account'))
lookup('On this device')
assert 'FATAL EXCEPTION' not in adb('logcat','-b','crash','-d')
print('PASS offline cold start, retry and library',flush=True)
