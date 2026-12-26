#!/usr/bin/env python3
"""Find new company reports and add them to apps/web/lib/company-reports.json.

  python3 scripts/company-reports.py          show what is new
  python3 scripts/company-reports.py --write  add it

Reads the official results and annual-report pages, never a login or a script-loaded page. It only
adds links, keeps every existing one, and adds a link only if it returns a PDF. The layout rules are
per company: when a site changes, its rule stops finding reports and the company is reported below.
"""
import datetime, html, json, pathlib, re, subprocess, sys
from urllib.parse import quote, unquote, urljoin

DATA = pathlib.Path(__file__).parent.parent / "apps/web/lib/company-reports.json"
KINDS = ["Results", "Presentation", "Transcript", "Press release"]
src = {
    ("RELIANCE", "results"): "https://www.ril.com/investors/financial-reporting",
    ("HDFCBANK", "results"): "https://www.hdfc.bank.in/about-us/investor-relations/financial-results",
    ("HDFCBANK", "annual"): "https://www.hdfc.bank.in/about-us/investor-relations/annual-reports",
    ("AXISBANK", "results"): "https://www.axis.bank.in/shareholders-corner/financial-results-and-other-presentation",
    ("AXISBANK", "annual"): "https://www.axis.bank.in/shareholders-corner/shareholders-information/annual-reports",
    ("BHARTIARTL", "results"): "https://www.airtel.in/about-bharti/equity/results",
    ("BHARTIARTL", "annual"): "https://www.airtel.in/about-bharti/equity/results/annual-results",
    ("SUNPHARMA", "results"): "https://sunpharma.com/quarterly-financials-transcripts-and-earnings-call-recordings/",
    ("SUNPHARMA", "annual"): "https://sunpharma.com/investors-annual-reports-presentations/",
    ("WIPRO", "results"): "https://www.wipro.com/investors/quarterly-results/",
    ("WIPRO", "annual"): "https://www.wipro.com/investors/annual-reports/",
    ("NTPC", "annual"): "https://ntpc.co.in/investors/financial-performance/annual-reports",
    ("NTPC", "results"): "https://ntpc.co.in/investors/financial-performance/financial-results",
    ("POWERGRID", "results"): "https://www.powergrid.in/en/annual-quarterly-results",
    ("POWERGRID", "annual"): "https://www.powergrid.in/en/annual-reports",
    ("ONGC", "annual"): "https://ongcindia.com/web/eng/investors/annual-reports",
    ("TECHM", "results"): "https://www.techmahindra.com/investors/quarterly-earnings/",
    ("TECHM", "annual"): "https://www.techmahindra.com/investors/annual-reports-filings/",
    ("EICHERMOT", "results"): "https://www.eicher.in/investors-overview/financial_and_reports/quarterly-results",
    ("EICHERMOT", "annual"): "https://www.eicher.in/investors-overview/financial_and_reports/annual-reports",
    ("ADANIENT", "results"): "https://www.adanienterprises.com/investors/investor-downloads",
    ("ADANIPORTS", "results"): "https://www.adaniports.com/Investors/Investor-Downloads",
}
PAGES = {}
TODAY = datetime.date.today()

def latest(q):
    """Start year of the most recent quarter q that has already ended."""
    end = lambda y: {1: (y, 6, 30), 2: (y, 9, 30), 3: (y, 12, 31), 4: (y + 1, 3, 31)}[q]
    return max(y for y in range(2000, TODAY.year + 1) if datetime.date(*end(y)) < TODAY)

def released(name):
    """A dated file such as press-release-november-13-2026 belongs to the quarter just before it."""
    m = re.search(r"(jan|feb|apr|may|jul|aug|oct|nov)[a-z]*-?(\d\d?)-(20\d\d)", name, re.I)
    if not m:
        return None
    month, year = m[1].lower(), int(m[3])
    if month in ("jul", "aug"): return 1, year
    if month in ("oct", "nov"): return 2, year
    return (3, year - 1) if month in ("jan", "feb") else (4, year - 1)

def walk(s,k):
    """(text since previous pdf link, label, url)"""
    t=html.unescape(PAGES[s,k]).replace('\\/','/'); u=src[(s,k)]
    t=re.sub(r'<!--.*?-->|<script.*?</script>|<style.*?</style>','',t,flags=re.S); e=0; seen=set()
    for m in re.finditer(r'<a\b[^>]*?href=["\']([^"\']+?\.pdf[^"\']*)["\'][^>]*>(.*?)</a>',t,re.S|re.I):
        c=lambda z:re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',z)).strip()
        b=c(t[e:m.start()]); e=m.end(); h=urljoin(u,m[1].strip())
        if h in seen: continue
        seen.add(h); yield b,c(m[2]),h
FY=lambda a:f"{a}-{(a+1)%100:02d}"         # start year
def qend(txt):
    m=re.search(r'(?:ended[- ]*)?(?:(30|31)(?:th|st)?[- ]*(?:of )?)?(mar|jun|sep|dec)[a-z]*[- ,]*(?:(?:30|31)[- ,]*)?-*(20\d\d)',txt,re.I)
    if not m: return
    mo=m[2].lower(); y=int(m[3]); q={'jun':1,'sep':2,'dec':3,'mar':4}[mo]
    return q,(y-1 if q==4 else y)
def qfy(txt):
    m=re.search(r'q([1-4])[- _]*fy[- _]*(?:20)?(\d\d)(?:\D|$)',txt,re.I) or re.search(r'()fy(\d\d)[-_ ]*q([1-4])',txt,re.I)
    if not m: return
    return (int(m[1]) if m[1] else int(m[3])),1999+int(m[2])
R = {}
def extract():
    global Y, Q, P, y, pq, st
    def add(s,q,y,kind,h):
        d=R.setdefault(s,{'q':{},'a':{}})['q'].setdefault((y,q),{}); d.setdefault(kind,h)
    def ann(s,y,h): R.setdefault(s,{'q':{},'a':{}})['a'].setdefault(y,h)
    def kind(z):
        z=z.lower()
        if 'transcript' in z: return 'Transcript'
        if 'presentation' in z: return 'Presentation'
        if 'press' in z or 'media' in z: return 'Press release'
        if 'result' in z or 'financial' in z: return 'Results'
    f=lambda h:unquote(h).split('/')[-1]
    yr=lambda z:(lambda m:int(m[1]) if m else None)(re.search(r'(20\d\d)\s*[-–_]\s*(?:20)?\d\d',z))
    for b,x,h in walk('RELIANCE','results'):
        if x.startswith('Annual Report for'): ann('RELIANCE',yr(x),h)
        elif 'Financial performance' in x and qend(x.split('ended')[-1]): add('RELIANCE',*qend(x.split('ended')[-1]),'Press release',h)
        elif 'Financial Presentation' in x: add('RELIANCE',int(re.search(r'Q(\d)',x)[1]),yr(x),'Presentation',h)
    for b,x,h in walk('HDFCBANK','results'):
        m=re.search(r'financial-results/(20\d\d)-20\d\d/quarter-(\d)/(.*)',unquote(h))
        if m and not re.search('key-param|invite|advances',m[3],re.I):
            n=m[3]; k='Transcript' if re.search('transcript|analyst',n,re.I) else 'Presentation' if re.search('presentation',n,re.I) else 'Press release' if 'press' in n.lower() else 'Results' if 'financial-results' in n else None
            if k: add('HDFCBANK',int(m[2]),int(m[1]),k,h)
    for b,x,h in walk('HDFCBANK','annual'):
        m=re.search(r'annual-reports/(20\d\d)-\d\d/',h)
        if m and re.search(r'^(integrated-annual-report|annual-report-20|HDFC_Bank_IR|HDFC_Bank_Annual)',f(h)): ann('HDFCBANK',int(m[1]),h)
    for b,x,h in walk('AXISBANK','results'):
        n=f(h)
        if re.search(r'/20\d\d-20\d\d/',h) and not re.search('media-conf|session',n):
            p=qfy(n) or qend(n)
            k='Transcript' if 'call' in n else kind(n.replace('axis-bank-announces','press')) 
            if p and k: add('AXISBANK',*p,k,h)
    for b,x,h in walk('AXISBANK','annual'):
        if x.startswith('Annual Report for the year'): ann('AXISBANK',yr(x),h)
    for b,x,h in walk('BHARTIARTL','results'):
        m=re.search(r'quarterly_results/(20\d\d)-\d\d/Q(\d)/',h)
        k={'Published Results':'Results','Press Release':'Press release','Earnings Call Transcript':'Transcript'}.get(x.replace('Bharti Airtel ',''))
        if m and k: add('BHARTIARTL',int(m[2]),int(m[1]),k,h)
    for b,x,h in walk('BHARTIARTL','annual'):
        m=re.search(r'annual_results_(20\d\d)[_-]\d\d',h)
        if m and x.startswith('Integrated Report and Annual'): ann('BHARTIARTL',int(m[1]),h)
    Y=Q=None
    for b,x,h in walk('SUNPHARMA','results'):
        for m in re.finditer(r'(20\d\d)\s*[-–]\s*\d\d\b|Quarter\s*(\d)',b):
            if m[1]: Y=int(m[1]); Q=None
            else: Q=int(m[2])
        k={'Financial Press Release':'Press release','Press Release':'Press release','Financial Results':'Results','Financials':'Results','Earnings Presentation':'Presentation','Earnings Call Transcript':'Transcript'}.get(x)
        if Y and Q and k: add('SUNPHARMA',Q,Y,k,h)
    Y=None
    for b,x,h in walk('SUNPHARMA','annual'):
        m=re.findall(r'(20\d\d)\s*[-–]\s*20\d\d',b)
        if m: Y=int(m[-1])
        if Y and (x=='Download Complete Annual Report' or (x=='' and m)): ann('SUNPHARMA',Y,h)
    for b,x,h in walk('WIPRO','results'):
        m=re.search(r'quarterly-results/20\d\d-20\d\d/q(\d)fy(\d\d)/',h)
        k='Results' if x.startswith('Regulation 33') else 'Transcript' if re.search('transcript.*earnings|earnings.*transcript',x,re.I) else 'Presentation' if 'Presentation to Investors' in x else 'Press release' if x.startswith('Press Release') else None
        if m and k: add('WIPRO',int(m[1]),1999+int(m[2]),k,h)
    for b,x,h in walk('WIPRO','annual'):
        if re.match(r'(Integrated Annual Report 20|Annual Report for FY)',x): ann('WIPRO',yr(x),h)
    Y=None
    for b,x,h in walk('NTPC','results'):
        m=re.findall(r'(20\d\d)-\d\d\b',b)
        if m: Y=int(m[-1])
        if re.fullmatch('Q[1-4]',x) and Y: add('NTPC',int(x[1]),Y,'Results',h)
    for b,x,h in walk('NTPC','annual'):
        n=f(h); m=re.search(r'(20)?(\d\d)\s*-\s*(?:20)?(\d\d)(?!\d)',n)
        if '/annual-report/' in h and m: ann('NTPC',2000+int(m[2]),h)
    y=None;pq=0
    for b,x,h in walk('POWERGRID','results'):
        m=re.search(r'files/quarter(\d)/',h)
        if m and 'Results' in x:
            q=int(m[1])
            if y is None: y=latest(q)
            elif q<=pq: y-=1
            pq=q; add('POWERGRID',q,y,'Results',h)
    for b,x,h in walk('POWERGRID','annual'):
        m=re.search(r'Annual Report (20\d\d)-\d\d$',b)
        if m: ann('POWERGRID',int(m[1]),h)
    for b,x,h in walk('ONGC','annual'):
        if x.startswith('Annual Report 20'): ann('ONGC',yr(x),h)
    P=None
    for b,x,h in walk('TECHM','results'):
        m=re.findall(r'Q(\d)\s*-\s*FY\s*(20\d\d)-20\d\d',b)
        if m: P=(int(m[-1][0]),int(m[-1][1]))
        k={'Consolidated Results':'Results','Earning Presentation':'Presentation','Press Release':'Press release','Earnings Call Transcript':'Transcript'}.get(x)
        if P and k: add('TECHM',*P,k,h)
    for b,x,h in walk('TECHM','annual'):
        m=re.search(r'(?:Integrated )?Annual Report,? ?(?:FY)? ?(20\d\d)-(?:20)?\d\d(?: Spread View| Single.*)?$',b)
        if m and 'ubsidiary' not in b[-60:]: ann('TECHM',int(m[1]),h)
    for b,x,h in walk('EICHERMOT','results'):
        n=f(h).lower()
        p=qfy(n) or released(n) or qend(n)
        k=None if 'concall' in n or n.startswith('q1fy26-27') or 'standalone' in n or 'sfs' in n else kind(n)
        if p and k: add('EICHERMOT',*p,k,h)
    for b,x,h in walk('EICHERMOT','annual'):
        if 'Integrated Annual Report' in x and yr(x): ann('EICHERMOT',yr(x),h)
    st={}
    for b,x,h in walk('ADANIENT','results'):
        m=re.search(r'/(financial|results-presentations|earnings-call-transcripts|result-press-release-dynamic)/',h)
        if m and re.fullmatch('Q[1-4]',x):
            q=int(x[1]); y,p=st.get(m[1],(latest(q),9))
            if q>=p and m[1] in st: y-=1
            st[m[1]]=(y,q); add('ADANIENT',q,y,{'f':'Results','results':'Presentation','e':'Transcript','result-':'Press release'}['f' if m[1]=='financial' else 'results' if m[1].startswith('results') else 'e' if m[1][0]=='e' else 'result-'],h)
    for s in('ADANIENT','ADANIPORTS'):
      for b,x,h in walk(s,'results'):
        if '/annual-report/' in h:
            m2=re.match(r'AR FY(\d\d)-\d\d',x)
            if m2: ann(s,2000+int(m2[1]),h); continue
            if 'integrated-annual-report-fy20' in h: ann(s,2019,h); continue
            m=re.search(r'(?:FY|Report)\s*\'?(?:(20\d\d)\s*-\s*(?:20)?\d\d|(\d\d)\b)',x)
            if m and not re.search('subsid|notice|brsr',x,re.I): ann(s,int(m[1]) if m[1] else 1999+int(m[2]),h)
    for b,x,h in walk('ADANIPORTS','results'):
        m=re.fullmatch(r'Q(\d) FY ?(\d\d)',x)
        if m: 
            k='Results' if '/quarterly-results/' in h else 'Transcript' if 'transcript' in h else 'Presentation' if 'presentation' in h and 'press' not in h.split('/')[-1] else None
            if k: add('ADANIPORTS',int(m[1]),1999+int(m[2]),k,h)

def fetch(url, *extra):
    return subprocess.run(["curl", "-sSL", "-g", "-m", "60", *extra, url], capture_output=True).stdout

def is_pdf(url):
    return fetch(url, "-r", "0-7").lstrip().startswith(b"%PDF")

def main():
    write = "--write" in sys.argv
    for key, url in src.items():
        PAGES[key] = fetch(url).decode("utf8", "ignore")
    extract()
    data = json.loads(DATA.read_text())
    safe = "%/:=&?~#+!$,;'@()*[]"
    added = 0
    for symbol, old in data["companies"].items():
        found = R.get(symbol, {"q": {}, "a": {}})
        if not found["a"] and not found["q"]:
            print("NOTHING FOUND", symbol, "- the page may have changed")
            continue
        years = {p: u for p, u in old["annual"]}
        for y, url in found["a"].items():
            period = "FY" + FY(y) if y else ""
            if y and 2016 <= y <= TODAY.year and period not in years and is_pdf(quote(url, safe=safe)):
                years[period] = quote(url, safe=safe)
                added += 1
                print("NEW", symbol, period, "annual report", years[period])
        quarters = {p: dict(f) for p, f in old["quarters"]}
        for (y, q), files in found["q"].items():
            if y < 2024 or y > latest(q):
                continue
            period = f"Q{q} FY{FY(y)}"
            for kind, url in files.items():
                url = quote(url, safe=safe)
                if kind not in quarters.get(period, {}) and is_pdf(url):
                    quarters.setdefault(period, {})[kind] = url
                    added += 1
                    print("NEW", symbol, period, kind, url)
        old["annual"] = [[p, years[p]] for p in sorted(years, reverse=True)]
        order = sorted(quarters, key=lambda p: p[3:] + p[:2], reverse=True)
        old["quarters"] = [[p, {k: quarters[p][k] for k in KINDS if k in quarters[p]}] for p in order]
    print(added, "new links")
    if write:
        data["asOf"] = TODAY.isoformat()
        block = lambda rows: ",\n".join(json.dumps(r) for r in rows)
        DATA.write_text('{"asOf":"%s","companies":{\n' % data["asOf"] + ",\n".join(
            '"%s":{"annual":[\n%s\n],"quarters":[\n%s\n]}' % (s, block(v["annual"]), block(v["quarters"]))
            for s, v in data["companies"].items()) + "\n}}\n")

if __name__ == "__main__":
    main()
