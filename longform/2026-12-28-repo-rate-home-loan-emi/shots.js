import{T,C,cl,E3,EIO,lerp,T2,rr}from'./kit.js';import*as P from'./props.js';
const R='₹',L=[],S=(s,b,f,set,p,o={})=>L.push({s,b,f,set,p,...o});export const SHOTS=L;
let K='';const s=(...a)=>{a[5]={tick:K,...(a[5]||{})};S(...a)};
const MP='RBI, 4 December 2026',RS='RBI circular, 18 August 2023',EB='RBI circular, 4 September 2019',BT='Business Today, 8 December 2026',SB='ETV Bharat, 16 December 2026',AM='RBI, 29 September 2025',CP='PIB, CPI November 2026';
const M='Misaal ke liye',H='Hisaab: '+R+'50 lakh, 20 saal, rate wahi rahe',H3='Hisaab: '+R+'50 lakh, 30 saal',G=0x0f5a3c,RD=0x6a1522;
const st=(n,c)=>P.coinStack(n,c,.4,.1);
const temple=(n,k=.92)=>{const g=P.temple(n,k);g.u=()=>{};return g},tower=(n,c=0x1d2a52,h=4.3)=>{const g=P.tower(n,c,h);g.u=()=>{};return g};
const TC={cam:[[3,1.6,13],[.6,2.4,11.6]],look:[0,1.9,0]},TC2={cam:[[-3,1.6,13],[-.6,2.4,11.6]],look:[0,1.9,0]},TW={cam:[[3.8,1.8,14.4],[1.6,2.4,13]],look:[0,2.35,0]};
const HO={look:[0,2,0],cam:[[-2.4,2.6,11.6],[.5,2.5,10.4]]},HO2={look:[0,2,0],cam:[[2.6,2.4,12],[-.4,2.6,10.8]]};
const bub=(x,w,y,h,p,c='#f7f3ea')=>rr(x,.14,y+(1-p)*.3,w-.28,h,.12,c);
const ph=(draw)=>()=>P.phone({live:1,draw});
const GV={look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]};
const DD={cam:[[-2,4.6,8.8],[.2,4.5,7.2]],look:[0,2.1,-.4]},DM={cam:[[-2,4.4,9.6],[-.4,4.2,8.6]],look:[0,1.7,0]},DS={cam:[[2,4.6,9.4],[.2,4.1,8.2]],look:[0,1.55,0]};
const EN={cam:[[2,3.4,10.6],[.2,3,9.4]],look:[0,1.9,0]};
const B2={look:[0,1.9,0],cam:[[-2,3,12.4],[.6,2.7,11.4]]};
// HOOK
K='Ek misaal';
s('hook',0,0,'dawn',()=>P.house({price:R+'50 LAKH'}),{k:'Home loan',note:M,...HO});
s('hook',0,.55,'trade',ph((x,w,h,t)=>{T2(x,'HOME LOAN',w/2,.6,.18,'#cfd8ef',{ls:3});bub(x,w,1.0,1.1,1);T2(x,'NAYA RATE',w/2,1.25,.16,'#4a5272');T2(x,'8.75% ↑',w/2,1.68,.4,'#c4182c');const p=E3((t-1.2)/.4);if(p>0){bub(x,w,2.35,1.3,p,'#1d3a35');T2(x,'AAPKI EMI',w/2,2.62,.16,'#a9d8c5');T2(x,R+'41,822',w/2,3.02,.4,'#7ff0c4',{max:w-.5});T2(x,'WAHI KI WAHI',w/2,3.42,.15,'#fff')}}),{k:'EMI nahi badhi?',note:M});
s('hook',1,0,'slats',()=>P.bait({s:'EMI WAHI',sub:'KHUSHKHABRI?'}),{k:'Achhi khabar?',look:[0,2.0,0],cam:[[-1.8,2.8,11.6],[.5,2.4,10.4]]});
s('hook',2,0,'lib',()=>P.cal({mon:'LOAN',day:'+43',foot:'MAHINE'}),{k:'3 saal 7 mahine',src:H});
s('hook',2,.55,'lib',()=>P.counter({title:'ZYADA BYAAJ',sub:'EMI NA BADHANE PAR',s:R+'12,18,000',foot:'KAREEB',neg:1,t0:.3}),{src:H,cam:[[-1.7,2.9,13.6],[.7,2.5,12.4]]});
K='Is video mein';
s('hook',3,0,'hall',()=>P.cards({items:[{s:'KITNI?',i:'1',t:.9},{s:'KAB?',i:'2',t:2.1},{s:['HAQ','KISKA?'],i:'3',t:3.3}]}),{k:'Poora hisaab'});
s('hook',4,0,'city',()=>P.stairs({items:['1','2','3','4','5'],every:.6}),{k:'Aakhir mein',h:'5 sawaal',ht:1.6,hc:'gold',look:[0,1.8,0]});
// REPO
K='Khabar kya hai';
s('repo',0,0,'hall',()=>temple('RBI'),{h:'4 December 2026',ht:1.2,hc:'gold',src:MP,...TC});
s('repo',0,.45,'lib',()=>P.counter({title:'REPO RATE',sub:'PEHLE 5.50%',s:'6.00%',foot:'4 DECEMBER 2026 SE',t0:.8}),{src:MP});
s('repo',1,0,'city',()=>P.versus({a:P.temple('RBI',.8),b:P.tower('BANK',0x1d2a52,3.8),s:'%'}),{k:'Bank yahan se udhaar lete hain',cam:[[1.5,2.6,13],[0,2.4,11.6]],look:[0,2.1,0]});
s('repo',2,0,'slats',()=>P.series({pts:[['JAN 25',6.5],['FEB',6.25],['APR',6],['JUN',5.5],['DEC 25',5.25],['OCT 26',5.5],['DEC 26',6]],min:4.9,marks:[0,4,6],fmt:v=>v.toFixed(2)+'%',c:0x5fe3b4,dur:4}),{k:'Repo rate',h:'4 baar ghata',ht:1.2,hc:'mint',note:'Axis 0 se shuru nahi hota',src:'RBI, Business Standard',look:[0,1.7,0]});
s('repo',3,0,'dawn',()=>P.cal({mon:'OCTOBER 2026',day:7,foot:'+0.25%',flips:[[2.4,'DECEMBER 2026',4,'+0.50%']]}),{k:'Phir badhna shuru',src:'RBI, 7 October aur 4 December 2026'});
s('repo',4,0,'lib',()=>P.stairs({items:['5.25%','5.50%','6.00%'],every:1,w:2.1}),{k:'2 mahine',h:'+0.75%',ht:2.2,hc:'red',look:[0,1.4,0],cam:[[-1.8,2.8,10.6],[.5,2.5,9.8]]});
s('repo',4,.45,'dawn',()=>P.house({}),{k:'20 saal ka loan',h:'Lakhon ka fark',ht:1,hc:'gold',...HO2});
// WHY
K='Rate kyun badha';
s('why',0,0,'dawn',()=>P.mandi({flip:1.6}),{k:'Mehngai',note:M,cam:[[2.4,2.9,11],[.4,2.5,9.6]],look:[0,1.8,0]});
s('why',1,0,'slats',()=>P.bars({items:[{l:'UPARI SEEMA',h:2.36,v:'6%',c:0x67b4ff,t:.2},{l:'OCTOBER',h:2.4,v:'6.1%',c:0xffa63d,t:1.6}],w:1.7,gap:1.9,lz:.33}),{k:'Khudra mehngai (CPI)',src:MP,...B2});
s('why',2,0,'lib',()=>P.counter({title:'KHUDRA MEHNGAI',sub:'NOVEMBER 2026',s:'6.17%',foot:'CPI',t0:.6}),{src:CP,cam:[[1.7,2.9,12.4],[-.7,2.5,11.2]]});
s('why',2,.55,'trade',()=>P.bars({items:[{l:'KUL',h:1.71,v:'6.17%',c:0xffa63d,t:-1,d:.2},{l:'KHAANA PEENA',h:2.5,v:'9.04%',c:0xff4058,t:.4}],w:1.7,gap:2.0,lz:.33}),{k:'November 2026',src:CP,look:[0,2,0],cam:[[2.2,3,12.4],[-.6,2.7,11.4]]});
s('why',3,0,'hall',()=>P.scales({l:{o:st(3,C.green),s:'KHARCH',c:0x5fe3a4,z:.34},r:{o:st(14,C.red),s:'KARZ',c:0xff7a88,z:.34},tilt:t=>lerp(0,.2,EIO((t-1)/1.6))+Math.sin(t*1.6)*.012}),{k:'Karz mehnga, kharch kam',look:[0,2.05,0],cam:[[-1.8,3,12.4],[.7,2.6,11.4]]});
s('why',4,0,'lib',()=>P.crowd({n:6,cols:6,dx:1.25,s:1.15,z0:.8,fn:(i,t)=>i==5?(t>4.6?0xc88a2c:0x474f70):(t>2.2+i*.2?0x17a563:0x474f70)}),{k:'Monetary Policy Committee',h:'5 : 1',ht:4.8,hc:'gold',src:MP,look:[0,1.5,0],cam:[[-2,2.4,11.6],[.5,2.2,10.6]]});
// LINK
K='Apna loan pehchaniye';
s('link',0,0,'city',()=>P.banks({line:99}),{k:'RBI se aapke ghar tak',cam:[[3,4.4,11.6],[-.6,3.6,10.4]],look:[0,1.4,0]});
s('link',1,0,'lib',()=>P.cal({mon:'OCTOBER 2019',day:1,foot:'SE NAYE LOAN'}),{k:'Bank ke floating home loan',src:EB});
s('link',1,.5,'slats',()=>P.coins({st:[{n:27,x:-1.8,c:C.blue,v:'68.2%',lc:0x8cc8ff,t:.2,d:1.2,vz:.6},{n:12,x:1.8,c:C.gold,v:'29.6%',lc:0xffd873,t:1.4,d:.9,vz:.5}]}),{k:'Bahari benchmark vs MCLR',note:'Floating loan, June 2026 ke ant tak',src:'Business Standard, 8 October 2026',look:[0,2,0],cam:[[-2,2.8,12.6],[.6,2.6,11.6]]});
s('link',2,0,'trade',()=>P.console2({title:'AAPKA RATE',b:[{s:'REPO RATE',i:'1',c:C.blue},{s:'+ SPREAD',i:'2',c:C.red}],press:[[2.4,0],[3.6,1]]}),{k:'Do hisse'});
s('link',3,0,'lib',()=>P.coins({st:[{n:16,x:-1.8,c:C.blue,v:'8.00%',lc:0x8cc8ff,t:1.6,d:1,vz:.6},{n:18,x:1.8,c:C.red,v:'8.75%',lc:0xff7a88,t:4.4,d:1,vz:.6}]}),{k:'Repo + 2.75%',note:'Spread misaal ke liye. Baayein: September, daayein: ab',look:[0,1.9,0],cam:[[-2,2.8,12],[.6,2.6,11]]});
s('link',4,0,'hall',()=>P.doc({title:'PURANA LOAN',sub:'MCLR SE JUDA',mag:1}),{k:'Asar dheema',...DM});
s('link',4,.45,'slats',()=>P.bars({items:[{l:'REPO',h:2.5,v:'+0.50%',c:0xff4058,t:.2},{l:'SBI 1 SAAL MCLR',h:.5,v:'+0.10%',c:0xffa63d,t:1.6}],w:1.7,gap:2.2,lz:.31}),{k:'December 2026',src:SB,...B2});
s('link',5,0,'lib',()=>P.shield({s:'FIXED',z:.62,c:0x1f5f9e}),{k:'Fixed avadhi mein EMI wahi',look:[0,1.9,0],cam:[[1.8,2.8,11.6],[-.5,2.5,10.6]]});
// EMI
K='Asli hisaab';
s('emi',0,0,'city',()=>P.house({price:R+'50 LAKH'}),{k:'20 saal baaki',note:M,...HO2});
s('emi',1,0,'trade',ph((x,w,h,t)=>{T2(x,'EMI',w/2,.7,.28,'#ffe3a0',{ls:3});bub(x,w,1.15,1.5,1);T2(x,'8.00% PAR',w/2,1.45,.2,'#4a5272');T2(x,R+'41,822',w/2,2.0,.44,'#141a30',{max:w-.5});T2(x,'240 KISTEIN',w/2,3.2,.2,'#fff')}),{k:'September 2026 ka rate',src:H});
s('emi',2,0,'slats',()=>P.bars({items:[{l:'8.00%',h:2.27,v:R+'41,822',c:0x25d07e,t:-1,d:.2},{l:'8.75%',h:2.4,v:R+'44,186',c:0xff4058,t:1.4}],w:1.8,gap:2.0,lz:.4,}),{k:'Har mahine ki EMI',src:H,...B2});
s('emi',2,.55,'lib',()=>P.counter({title:'HAR MAHINE',sub:'KITNA ZYADA',s:R+'2,364',foot:'8% SE 8.75%',neg:1,t0:.4}),{src:H});
s('emi',3,0,'hall',()=>P.goldbars({s:'+'+R+'5.67 LAKH',sz:.95,n:20}),{k:'20 saal ka zyada byaaj',src:H});
s('emi',4,0,'trade',()=>P.console2({title:'HAR '+R+'1 LAKH KE LOAN PAR',b:[{s:R+'47 / MAHINA',i:'+',c:C.red}],press:[[4.6,0]]}),{k:'Jaldi wala hisaab',note:'20 saal baaki, 8% se 8.75%'});
s('emi',5,0,'lib',()=>P.coins({st:[{n:22,x:-1.7,c:C.green,v:R+'25,093',lc:0x5fe3a4,t:-1,d:.2,vz:.5},{n:23,x:1.7,c:C.red,v:R+'26,511',lc:0xff7a88,t:.7,d:1,vz:.5}]}),{k:R+'30 lakh ka loan, 20 saal',note:'Baayein 8%, daayein 8.75%',look:[0,2,0],cam:[[-2,2.8,12],[.6,2.6,11.2]]});
// TRAP
K='Wo jaal';
s('trap',0,0,'lib',()=>P.envelope({name:'BANK KA MESSAGE',letter:[['EMI WAHI RAHEGI',.36],['LOAN LAMBA HOGA',.36,'#c4182c']],t0:2.2}),{k:'Chhoti si line',note:M,...EN});
s('trap',1,0,'trade',ph((x,w,h,t)=>{T2(x,'KISTEIN BAAKI',w/2,.65,.19,'#cfd8ef',{ls:2});bub(x,w,1.0,1.1,1);T2(x,'PEHLE',w/2,1.24,.16,'#4a5272');T2(x,'240',w/2,1.7,.56,'#141a30');const p=E3((t-4)/.4);if(p>0){bub(x,w,2.4,1.25,p,'#c4182c');T2(x,'AB',w/2,2.64,.17,'#ffd9de');T2(x,'283',w/2,3.15,.68,'#fff')}}),{k:'EMI '+R+'41,822 hi rakhi',src:H});
s('trap',2,0,'dawn',()=>P.daywall({n:43,cols:11,s:.74,when:i=>.2+i*.045}),{k:'43 mahine zyada',h:'3 saal 7 mahine',ht:2.2,hc:'red',src:H,look:[0,1.75,0],cam:[[-1.8,2.7,12],[.6,2.4,11]]});
s('trap',3,0,'slats',()=>P.bars({items:[{l:'EMI BADHAYI',h:2.05,v:R+'56 LAKH',c:0x25d07e,t:1.6},{l:'LOAN LAMBA KIYA',h:2.5,v:R+'68 LAKH',c:0xff4058,t:4.4}],w:1.8,gap:2.3,lz:.31}),{k:'Kul byaaj',src:H,...B2});
s('trap',4,0,'lib',()=>P.goldbars({s:R+'12 LAKH KA FARK',sz:.8,brick:1,n:20}),{k:'Zyada byaaj',src:H});
s('trap',4,.45,'hall',()=>P.scales({l:{o:st(2,C.green),s:R+'2,364',c:0x5fe3a4,z:.34},r:{o:st(17,C.red),s:R+'12 LAKH',c:0xff7a88,z:.34},tilt:t=>lerp(0,.2,EIO((t-.6)/1.4))+Math.sin(t*1.6)*.012}),{k:'Mahine ki bachat, saalon ka byaaj',src:H,look:[0,2.05,0],cam:[[1.9,3,12.4],[-.6,2.6,11.4]]});
s('trap',5,0,'city',()=>P.shield({s:'RAAHAT',z:.56,c:0x12734a}),{k:'Mushkil samay mein',look:[0,1.9,0],cam:[[-1.8,2.8,11.6],[.5,2.5,10.6]]});
s('trap',6,0,'trade',()=>P.console2({title:'FAISLA KAUN KARE?',b:[{s:'AAP',i:'✓',c:C.green},{s:'CHUPCHAAP',i:'×',c:C.red}],press:[[.9,0],[2.2,1]]}),{});
// INSIDE
K='EMI ke andar kya hai';
s('inside',0,0,'lib',()=>P.clock({secs:[],from:1,to:11.5,dur:3}),{look:[0,1.8,0],k:'Itna lamba kyun?'});
s('inside',1,0,'slats',()=>P.bars({items:[{l:'BYAAJ',h:2.5,v:R+'36,458',c:0xff4058,t:2.6},{l:'MOOLDHAN',h:.53,v:R+'7,728',c:0x25d07e,t:5.4}],w:1.8,gap:2.0,lz:.34}),{k:'Pehli EMI '+R+'44,186',note:'8.75%, 20 saal',src:H,...B2});
K='30 saal ka loan';
s('inside',2,0,'dawn',()=>P.house({price:R+'36,688'}),{k:'30 saal, 8%: EMI',src:H3,...HO});
s('inside',3,0,'lib',()=>P.counter({title:'PEHLE MAHINE KA BYAAJ',sub:'8.75% PAR',s:R+'36,458',foot:'EMI '+R+'36,688 MEIN SE',neg:1,t0:.8}),{src:H3});
s('inside',3,.62,'trade',()=>P.coins({st:[{n:1,x:0,r:.95,hh:.24,c:C.green,v:R+'230',lc:0x5fe3a4,t:.2,vz:.9}]}),{k:'Mooldhan mein gaya',src:H3,look:[0,1.3,0],cam:[[-1.4,2.4,9.4],[.4,2.1,8.6]]});
s('inside',4,0,'hall',()=>P.cal({mon:'LOAN KHATAM',day:30,foot:'SAAL',flips:[[1.7,'LOAN KHATAM',58,'SAAL']]}),{k:'EMI na badhayi, toh',note:'Kaagaz ka hisaab, rate 8.75% bana rahe',src:H3});
s('inside',5,0,'slats',()=>P.bars({items:[{l:'EMI',h:2.35,v:R+'36,688',c:0x67b4ff,t:.2},{l:'BYAAJ, 9% PAR',h:2.45,v:R+'37,500',c:0xff4058,t:1.6}],w:1.8,gap:2.1,lz:.32}),{k:'Kist se bada byaaj',src:H3,look:[0,1.9,0],cam:[[2.2,3,12.4],[-.6,2.7,11.4]]});
s('inside',6,0,'sea',()=>P.iceberg({top:'EMI',bottom:'BADHTA KARZ',t1:.5,t2:1.4}),{k:'Negative amortisation',cam:[[-1.6,3.9,12.4],[.7,2.9,11.6]],look:[.3,3.0,0],look2:[.3,2.1,0]});
s('inside',6,.5,'hall',()=>P.gavel({hits:[1.4],name:'AISA NAHI HONA CHAHIYE'}),{k:'RBI ka niyam',src:RS,...GV});
// RIGHTS
K='Haq kiska hai';
s('rights',0,0,'lib',()=>P.doc({title:'RBI CIRCULAR',sub:'18 AUGUST 2023',hl:['EMI YA AVADHI:','CHUNNA AAPKO HAI']}),{k:'Niyam ka saar',src:RS,note:'Saar hai, page ki copy nahi',...DD});
s('rights',1,0,'hall',()=>P.cards({w:2.4,items:[{s:['EMI','BADHAO'],i:'1',t:1.8,z:.34,c:G},{s:['AVADHI','BADHAO'],i:'2',t:3.2,z:.34},{s:['DONO','THODA'],i:'3',t:4.4,z:.34}]}),{k:'Reset par 3 vikalp',src:RS});
s('rights',2,0,'trade',ph((x,w,h,t)=>{T2(x,'BANK SE',w/2,.62,.2,'#cfd8ef',{ls:3});const p=E3((t-.6)/.4);if(p>0){bub(x,w,1.0,2.1,p);T2(x,'SOOCHNA',w/2,1.3,.26,'#c4182c');T2(x,'NAYI EMI: ...',w/2,1.8,.2,'#141a30');T2(x,'NAYI AVADHI: ...',w/2,2.2,.2,'#141a30',{max:w-.5});T2(x,'TURANT',w/2,2.7,.24,'#0f7a50')}}),{k:'Badhe toh batana zaroori',note:M,src:RS});
s('rights',3,0,'lib',()=>P.doc({title:'STATEMENT',sub:'HAR TIMAHI',mag:1}),{k:'3 cheezein dekhiye',src:RS,...DM});
s('rights',3,.45,'slats',()=>P.cards({w:2.4,items:[{s:'MOOLDHAN',i:'1',t:.1,z:.32},{s:'BYAAJ',i:'2',t:1.0,z:.36},{s:['KISTEIN','BAAKI'],i:'3',t:1.8,z:.34}]}),{k:'Har timahi ka statement',src:RS});
s('rights',4,0,'city',()=>P.versus({a:P.temple('BANK',.8),b:P.tower('HOUSING FINANCE',0x5a1a26,3.8),s:'+'}),{k:'Dono par laagu',src:RS,cam:[[1.5,2.6,13],[0,2.4,11.6]],look:[0,2.1,0]});
// BANKS
K='Bankon ne kya kiya';
s('banks',0,0,'city',()=>tower('ICICI BANK',0x5a2c17,3.5),{k:'Benchmark rate',h:'8.65% se 9.15%',ht:3.4,hc:'red',src:BT,...TW});
s('banks',1,0,'slats',()=>P.bars({items:[{l:'PNB',h:2.45,v:'8.85%',c:0xffa63d,t:.4},{l:'BANK OF BARODA',h:2.39,v:'8.65%',c:0x67b4ff,t:3.0}],w:1.8,gap:2.4,lz:.31}),{k:'Naya benchmark rate',src:BT,...B2});
s('banks',2,0,'lib',()=>P.counter({title:'SBI  /  EBLR',sub:'PEHLE 8.15%',s:'8.65%',foot:'15 DECEMBER 2026 SE',t0:1.4}),{src:SB,cam:[[1.7,2.9,12.4],[-.7,2.5,11.2]]});
s('banks',3,0,'trade',()=>P.console2({title:'BENCHMARK = AAPKA RATE?',b:[{s:'NAHI',i:'×',c:C.red}],press:[[1.2,0]]}),{});
s('banks',3,.45,'hall',()=>P.cards({w:2.8,gap:.8,items:[{s:'SPREAD',i:'1',t:.2,z:.44},{s:['CREDIT','PROFILE'],i:'2',t:1.1,z:.4}]}),{k:'Aapka rate inse bhi'});
// RESET
K='EMI kab badhegi';
s('reset',0,0,'lib',()=>P.clock({secs:[{a:0,b:3,c:0xffb52e}],from:0,to:3,dur:4}),{look:[0,1.8,0],k:'3 mahine mein kam se kam 1 baar',src:EB});
s('reset',1,0,'dawn',()=>P.cal({mon:'JANUARY',day:2027,foot:'KISI KA',flips:[[3.0,'FEBRUARY',2027,'KISI KA'],[4.2,'MARCH',2027,'KISI KA']]}),{k:'December ki badhat kab dikhegi'});
s('reset',1,.68,'hall',()=>P.doc({title:'LOAN AGREEMENT',sub:'RESET DATE',hl:['RESET DATE:','YAHAN DEKHIYE']}),{k:'Tareekh yahan hai',note:M,...DD});
K='Ek jaanch';
s('reset',2,0,'hall',()=>P.cal({mon:'JANUARY 2025',day:'6.50%',foot:'REPO RATE',flips:[[3.4,'28 DEC 2026','6.00%','REPO RATE']]}),{k:'Tab aur ab',src:'RBI, Business Standard'});
s('reset',3,0,'lib',()=>P.arb({a:['6.50%','TAB REPO','2025'],b:['6.00%','AB REPO','2026'],gain:'-0.50%'}),{k:'Spread wahi, toh rate 0.50% kam',cam:[[-2.2,3.4,12],[.6,3,11]],look:[0,1.7,0]});
s('reset',3,.7,'trade',()=>P.console2({title:'RATE KAM NAHI HUA?',b:[{s:['BANK SE','POOCHHIYE'],i:'?',c:C.blue}],press:[[.9,0]]}),{});
// PREPAY
K='Ilaaj 1: part prepayment';
s('prepay',0,0,'hall',()=>P.chess(),{k:'Sabse taakatvar chaal',cam:[[3.2,4.6,9.6],[1.4,3.6,8.2]],look:[-.2,1.35,0]});
s('prepay',0,.55,'lib',()=>P.safe({mode:'in',label:'LOAN'}),{k:'Mooldhan seedha ghatta hai',look:[0,2.0,0],cam:[[-2.6,3,13],[.4,2.7,12]]});
s('prepay',1,0,'trade',ph((x,w,h,t)=>{T2(x,'PART PAYMENT',w/2,.65,.19,'#fff',{ls:2});bub(x,w,1.0,1.1,1);T2(x,'ABHI CHUKAYA',w/2,1.24,.15,'#4a5272');T2(x,R+'1,00,000',w/2,1.68,.38,'#141a30',{max:w-.5});const p=E3((t-4.4)/.4);if(p>0){bub(x,w,2.4,1.25,p,'#1d3a35');T2(x,'LOAN KHATAM',w/2,2.66,.17,'#a9d8c5');T2(x,'12 MAHINE',w/2,3.06,.3,'#7ff0c4',{max:w-.5});T2(x,'PEHLE',w/2,3.4,.2,'#fff')}}),{k:'EMI wahi rakhi',src:H+', 8.75%'});
s('prepay',2,0,'lib',()=>P.coins({st:[{n:4,x:-1.8,c:C.gold,v:R+'1 LAKH',lc:0xffd873,t:-1,d:.2,vz:.5},{n:18,x:1.8,c:C.green,v:R+'4.5 LAKH',lc:0x5fe3a4,t:.6,d:1.2,vz:.55}]}),{k:'Diya vs byaaj ki bachat',src:H+', 8.75%',look:[0,1.8,0],cam:[[-2,2.8,12],[.6,2.6,11]]});
s('prepay',3,0,'dawn',()=>P.daywall({n:20,cols:10,s:.86,col:i=>i<17?0x2f74d8:C.green,when:i=>i<17?.2+i*.08:4.2+(i-17)*.25}),{k:'Har saal 1 EMI extra',h:'16 saal 8 mahine',ht:4.6,hc:'mint',note:'Har dabba ek saal',src:H+', 8.75%',look:[0,1.4,0],cam:[[-1.8,2.6,11.4],[.6,2.3,10.4]]});
s('prepay',4,0,'hall',()=>P.shield({s:'CHARGE '+R+'0',z:.46}),{k:'Floating, vyakti, ghar ke liye',src:'RBI Pre-payment Charges Directions, 2025',look:[0,1.9,0],cam:[[1.8,2.8,11.6],[-.5,2.5,10.6]]});
s('prepay',5,0,'city',()=>P.scales({l:{o:st(8,C.gold),s:'LOAN',z:.34},r:{o:st(8,C.green),s:'EMERGENCY',c:0x5fe3a4,z:.3},tilt:t=>.14*Math.sin(t*1.6)*Math.exp(-t*.3)}),{k:'Dono zaroori',look:[0,2.05,0],cam:[[-1.8,3,12.4],[.7,2.6,11.4]]});
// SWITCH
K='Ilaaj 2: kam rate';
s('switch',0,0,'city',()=>tower('AAPKA BANK'),{k:'Pehle yahan poochhiye',...TW});
s('switch',1,0,'lib',()=>P.bars({items:[{l:'SPREAD',h:2.4,v:'2.75%',c:0xffa63d,t:.2,d:.8,to:.8,tt:4.6}],w:2,gap:1,lz:.4}),{k:'Bank chahe toh ghata sakta hai',note:M,src:AM,look:[0,1.9,0],cam:[[-1.8,2.9,11.4],[.5,2.6,10.4]]});
s('switch',1,.72,'trade',()=>P.console2({title:'BANK KE LIYE ZAROORI?',b:[{s:'NAHI',i:'×',c:C.red},{s:['POOCHHNA','MUFT'],i:R+'0',c:C.green}],press:[[.3,0],[1.5,1]]}),{src:AM});
s('switch',2,0,'dawn',()=>P.versus({a:P.tower('PURANA BANK',0x5a1a26,3.8),b:P.tower('NAYA BANK',0x0f5a3c,3.8)}),{k:'Balance transfer',cam:[[1.5,2.6,13],[0,2.4,11.6]],look:[0,2.1,0]});
s('switch',2,.6,'lib',()=>P.counter({title:'8.75% SE 8.25%',sub:'HAR MAHINE BACHAT',s:R+'1,582',foot:R+'50 LAKH, 20 SAAL',t0:.3}),{src:H});
s('switch',3,0,'hall',()=>P.cards({w:2.4,items:[{s:['PROCESSING','FEES'],i:'1',t:.9,z:.3},{s:['KAANOONI','JAANCH'],i:'2',t:1.9,z:.32},{s:['STAMP','DUTY'],i:'3',t:2.8,z:.34}]}),{k:'Transfer ka kharch',src:BT});
s('switch',3,.55,'slats',()=>P.coins({st:[{n:16,x:0,r:.8,c:C.gold,v:'16 MAHINE',lc:0xffd873,t:.3,d:2,vz:.6}]}),{k:R+'25,000 vasool hone mein',note:M,look:[0,1.8,0]});
s('switch',4,0,'trade',()=>P.radar({name:'AGLI BADHAT'}),{k:'Naya loan bhi repo se juda',cam:[[-1.8,4.2,10.4],[.6,3.7,9]],look:[0,1.4,0]});
// FIXED
K='Fixed rate ka sach';
s('fixed',0,0,'lib',()=>P.doc({title:'PURANA NIYAM',sub:'VIKALP DENA HOGA',stamp:{s:'BADAL GAYA',t:3}}),{k:'Fixed rate ka vikalp',src:AM,...DS});
s('fixed',1,0,'hall',()=>P.cal({mon:'OCTOBER 2025',day:1,foot:'BANK KI MARZI'}),{k:'Is din se',src:AM});
s('fixed',2,0,'trade',()=>P.cards({w:2.8,gap:.8,items:[{s:'RATE',f:'KITNA OONCHA?',i:'1',t:1.2,z:.5},{s:'SAAL',f:'KITNE FIXED?',i:'2',t:2.8,z:.5}]}),{k:'2 cheezein dekhiye'});
// SAVER
K='Bachat walon ke liye';
s('saver',0,0,'dawn',()=>P.crowd({n:40,cols:10,dx:.95,dz:1,z0:2.4,fn:(i,t)=>i%3==0&&t>1.6?0xf0a836:0x2a6b54}),{k:'Loan nahi, bachat hai',cam:[[2.2,3.2,11],[0,3.6,10.4]],look:[0,1,0]});
s('saver',1,0,'lib',()=>P.goldbars({s:'6.50%',sz:1.1}),{k:'SBI FD: 1 se 2 saal',h:'Pehle 6.25%',ht:2.4,src:SB});
s('saver',2,0,'slats',()=>P.coins({st:[{n:22,x:-1.8,c:C.red,v:'+0.50%',lc:0xff7a88,t:.3,d:1,vz:.55},{n:11,x:1.8,c:C.green,v:'+0.25%',lc:0x5fe3a4,t:3.0,d:.8,vz:.55}]}),{k:'SBI: loan benchmark vs 1 saal ki FD',note:'Baayein loan, daayein FD',src:SB,look:[0,1.9,0],cam:[[-2,2.8,12],[.6,2.6,11]]});
// ASK
K='Bank se 5 sawaal';
s('ask',0,0,'lib',()=>P.envelope({name:'TO: AAPKA BANK',letter:[['5 SAWAAL',.46,'#c4182c'],['JAWAAB LIKHIT MEIN DEIN',.28]],t0:1.6}),{k:'Email par poochhiye',...EN});
s('ask',1,0,'hall',()=>P.cards({w:2.8,gap:.8,items:[{s:'BENCHMARK?',i:'1',t:.5,z:.36},{s:'SPREAD?',i:'1',t:2.6,z:.42}]}),{k:'Sawaal 1'});
s('ask',2,0,'dawn',()=>P.cal({mon:'RESET DATE',day:'?',foot:'SAWAAL 2'}),{k:'Sawaal 2'});
s('ask',3,0,'trade',()=>P.console2({title:'KYA BADHA?',b:[{s:'EMI',i:'?',c:C.blue},{s:'AVADHI',i:'?',c:C.red}],press:[[1.4,0],[2.2,1]]}),{k:'Sawaal 3'});
s('ask',4,0,'city',()=>P.crowd({n:2,cols:2,dx:1.8,s:1.5,z0:.6,fn:(i,t)=>i?(t>.8?0x17a563:0x474f70):0x8d1424}),{k:'Sawaal 4: naya vs purana grahak',h:'Mera spread ghatega?',ht:3,hc:'gold',look:[0,1.7,0],cam:[[-1.6,2.4,10.4],[.4,2.2,9.6]]});
s('ask',5,0,'lib',()=>P.doc({title:'PART PREPAYMENT',sub:'SAWAAL 5',hl:['EMI WAHI,','AVADHI KAM']}),{k:'Sawaal 5',note:M,...DD});
// ANSWER
K='Seedha jawaab';
s('answer',0,0,'hall',()=>P.house({price:'+'+R+'2,364',t0:4}),{k:R+'50 lakh, 20 saal, spread 2.75%',src:H,...HO});
s('answer',1,0,'trade',ph((x,w,h,t)=>{T2(x,'EMI WAHI HAI?',w/2,.68,.21,'#ffe3a0',{ls:1});bub(x,w,1.1,1.7,1);T2(x,'KISTEIN GINIYE',w/2,1.4,.19,'#4a5272');T2(x,String(Math.round(lerp(240,283,E3((t-.8)/2)))),w/2,2.05,.8,'#c4182c');T2(x,'240 THI',w/2,3.25,.24,'#fff')}),{k:'Baaki kistein',note:M});
s('answer',2,0,'lib',()=>P.cal({mon:'FEBRUARY 2027',day:'3-5',foot:'RBI KI BAITHAK'}),{k:'Agla faisla: pakka koi nahi jaanta',src:MP});
s('answer',3,0,'dawn',()=>P.cal({mon:'DECEMBER 2026',day:28,foot:'IS DIN TAK'}),{});
// OUTRO
K='Aapki rai';
s('outro',0,0,'trade',()=>P.console2({title:'AAP KYA CHUNENGE?',b:[{s:['ZYADA','EMI'],i:'↑',c:C.blue},{s:['LAMBA','LOAN'],i:'→',c:C.red}],press:[[2.6,0],[3.8,1]]}),{k:'Comment mein likhiye'});
s('outro',1,0,'city',ph((x,w,h,t)=>{const N=[['RBI','Rate aur niyam'],['IPO','Open aur upcoming'],['FILINGS','Company disclosures'],['NEWS','Aasaan bhasha mein']];T2(x,'Filing Desk',w/2,.62,.27,'#fff');T2(x,'INDIA',w/2,.86,.13,'#5fe3b4',{ls:4});N.forEach((n,i)=>{const p=E3((t-.4-i*.5)/.4);if(p<=0)return;rr(x,.14,1.1+i*.74+(1-p)*.3,w-.28,.64,.1,'#f4efe2');T2(x,n[0],.28,1.33+i*.74,.2,['#b5162a','#14699b','#0f7a50','#8a5a12'][i],{a:'left'});T2(x,n[1],.28,1.57+i*.74,.13,'#4a5272',{a:'left',w:700})})}),{k:'RBI, IPO, market news'});
s('outro',1,.6,'slats',()=>P.logo3({}),{look:[0,1.15,0],cam:[[-1.8,2.7,11.8],[.4,2.3,10.8]]});
s('outro',2,0,'trade',ph((x,w,h,t)=>{x.fillStyle='#1fb673';[[0,.3],[1,.45],[2,.6],[3,.78]].forEach(([i,q])=>x.fillRect(w/2-.42+i*.22,1.5-q,.16,q));T2(x,'Filing Desk India',w/2,1.95,.24,'#fff',{max:w-.3});const on=t>4;rr(x,.3,2.4,w-.6,.56,.28,on?'#f4efe2':'#e0213a');T2(x,on?'✓ Subscribed':'Subscribe',w/2,2.69,.23,on?'#141a30':'#fff');T2(x,'filingdeskindia.net',w/2,3.4,.17,'#ffe3a0')}),{k:'Home loan walon ko bhejiye'});
s('outro',3,0,'lib',()=>P.logo3({s:'Filing Desk India'}),{k:'Sirf jaankari ke liye, nivesh ki salah nahi',look:[0,1.15,0],cam:[[1.8,2.9,11.4],[-.3,2.5,10.2]],tick:'Milte hain agli khabar mein'});
