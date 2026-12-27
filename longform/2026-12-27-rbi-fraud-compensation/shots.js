import{T,C,cl,E3,EIO,lerp,T2,rr}from'./kit.js';import*as P from'./props.js';
const R='₹',L=[],S=(s,b,f,set,p,o={})=>L.push({s,b,f,set,p,...o});export const SHOTS=L;
let K='';const s=(...a)=>{a[5]={tick:K,...(a[5]||{})};S(...a)};
const A='RBI Third Amendment Directions, 24 June 2026',PB='PIB, 11 February 2026',PF='PIB, 22 July 2026',BS='Business Standard, 9 December 2026',OLD='RBI circular, 6 July 2017';
const M='Misaal ke liye',G=0x0f5a3c;
const st=(n,c)=>P.coinStack(n,c,.4,.1);
const temple=(n,k=.92)=>{const g=P.temple(n,k);g.u=()=>{};return g},tower=(n,c=0x1d2a52,h=4.3)=>{const g=P.tower(n,c,h);g.u=()=>{};return g};
const TC={cam:[[3,1.6,13],[.6,2.4,11.6]],look:[0,1.9,0]},TW={cam:[[3.8,1.8,14.4],[1.6,2.4,13]],look:[0,2.35,0]};
// phone helpers
const bub=(x,w,y,h,p,c='#f7f3ea')=>rr(x,.14,y+(1-p)*.3,w-.28,h,.12,c);
const ph=(draw)=>()=>P.phone({live:1,draw});
// HOOK
K='Ek misaal';
s('hook',0,0,'trade',ph((x,w,h,t)=>{T2(x,'MESSAGES',w/2,.6,.18,'#cfd8ef',{ls:3});const p=E3((t-.5)/.4);if(p>0){bub(x,w,1.0,1.75,p);T2(x,'AAPKA BANK',.3,1.25,.16,'#4a5272',{a:'left'});T2(x,'−'+R+'40,000',w/2,1.75,.42,'#c4182c',{max:w-.5});T2(x,'KHAATE SE KATE',w/2,2.2,.17,'#141a30');T2(x,'ABHI',w/2,2.5,.13,'#8d1424')}}),{k:'Ek message',note:M});
s('hook',0,.56,'slats',()=>P.bait({s:'OTP',sub:'KHUD BATA DIYA'}),{k:'Aur OTP?',look:[0,2.0,0],cam:[[-1.8,2.8,11.6],[.5,2.4,10.4]]});
K='Ab tak ka niyam';
s('hook',1,0,'lib',()=>P.doc({title:'PURANA NIYAM',sub:'JULY 2017',hl:['REPORT KARNE TAK KA','NUKSAAN AAPKA']}),{k:'Laparwahi aapki, toh',src:OLD,cam:[[-2,4.6,8.8],[.2,4.5,7.2]],look:[0,2.1,-.4]});
K='Naya niyam';
s('hook',2,0,'dawn',()=>P.cal({mon:'DECEMBER 2026',day:31,foot:'PURANA',flips:[[1.6,'JANUARY 2027',1,'NAYA NIYAM']]}),{k:'RBI'});
s('hook',3,0,'lib',()=>P.counter({title:'CHHOTA FRAUD',sub:'LAPARWAHI AAPKI HO, TAB BHI',s:R+'25,000',foot:'TAK',t0:1.4}),{src:A+', para 76T'});
s('hook',4,0,'hall',()=>P.cards({items:[{s:'5 DIN',i:'1',t:.9,z:.42},{s:R+'50,000',i:'2',t:2.3,z:.38},{s:'1 BAAR',i:'3',t:3.8,z:.42}]}),{k:'Sakht shartein',src:A+', para 76T'});
s('hook',5,0,'city',()=>P.stairs({items:['1','2','3','4','5'],every:.75}),{k:'Last mein',h:'5 kadam',ht:2.4,hc:'gold',tick:'Aakhir tak rukiye',look:[0,1.8,0]});
// SCALE
K='Fraud kitna bada hai';
s('scale',0,0,'trade',()=>P.crowd({n:120,cols:15,dx:.86,dz:.9,z0:3.4}),{k:'Online fraud ki shikayatein',cam:[[2.6,3.4,10.5],[0,4.8,12]],look:[0,.8,0]});
s('scale',0,.42,'lib',()=>P.counter({title:'FRAUD KI SHIKAYATEIN',sub:'SAAL 2021',s:R+'551',foot:'CRORE',t0:.5}),{src:PB});
s('scale',1,0,'slats',()=>P.series({pts:[['2021',551],['2022',2290],['2023',7465],['2024',22848],['2025',22495]],min:3063,marks:[3],fmt:v=>R+v.toLocaleString('en-IN'),c:0xff6b79,dur:3.6}),{k:'Reported rakam, '+R+' crore',note:'Shikayaton mein batayi gayi rakam',src:PB,look:[0,1.7,0]});
s('scale',1,.58,'lib',()=>P.goldbars({s:R+'22,495 CRORE',sz:.85,brick:1,n:18}),{k:'Saal 2025',src:PB});
s('scale',2,0,'city',()=>P.counter({title:'SHIKAYATEIN',sub:'SAAL 2025',s:'24,02,579',foot:'NCRP PORTAL',t0:.3}),{src:PB,cam:[[-1.7,2.9,13],[.7,2.5,12]]});
s('scale',3,0,'hall',()=>temple('SARKAR'),{k:'Aur lauta kitna?',src:PF,...TC});
s('scale',3,.42,'lib',()=>P.coins({st:[{n:28,x:0,r:.85,c:C.red,v:R+'56,087 Cr',lc:0xff7a88,t:.3,d:1.8,vz:.6}]}),{k:'3 saal ki shikayatein',note:'FY 2023-24 se 2025-26',src:PF,look:[0,2,0],cam:[[-2,2.8,12.4],[.6,2.6,11.4]]});
s('scale',4,0,'slats',()=>P.bars({items:[{l:'SHIKAYAT',h:2.6,v:'56,087',c:0xff4058,t:-1,d:.2},{l:'ROKE GAYE',h:.42,v:'9,079',c:0xffa63d,t:.5},{l:'LAUTAYE',h:.02,v:'206',c:0x25d07e,t:3.6}],w:1.5,gap:1.3,lz:.29}),{k:R+' crore, 3 saal',note:'FY 2023-24 se 2025-26',src:PF,look:[0,2,0],cam:[[-2.2,3.1,12.6],[.8,2.8,11.6]]});
s('scale',5,0,'lib',()=>P.discs({t1:-2,t2:99,ratio:272,a:'LAUTA',b:'SHIKAYAT'}),{h:R+'100 par < 40 paise',ht:.8,hc:'red',note:'Gola rakam ke anupaat mein',src:PF,look:[.6,2.65,0],cam:[[2.6,2.6,14],[1.4,2.6,13.4]]});
// ORDER
K='RBI ke naye niyam';
s('order',0,0,'hall',()=>temple('RBI'),{h:'24 June 2026',ht:1.4,hc:'gold',src:'RBI press release 2026-2027/533',cam:[[-3,1.6,13],[-.6,2.4,11.6]],look:[0,1.9,0]});
s('order',1,0,'dawn',()=>P.banks({line:99}),{h:'7 tarah ke bank',ht:.8,src:'RBI press release 2026-2027/533',cam:[[3,4.4,11.6],[-.6,3.6,10.4]],look:[0,1.4,0]});
s('order',1,.4,'lib',()=>P.cards({w:2.15,items:[{s:['COMMERCIAL'],t:.1,z:.3},{s:['SMALL FINANCE','PAYMENTS'],t:.9,z:.27},{s:['GRAMIN'],t:2.6,z:.32},{s:['SAHKARI'],t:3.4,z:.32}]}),{k:'Sab shamil',cam:[[-2,2.9,12.6],[.6,2.5,11.6]]});
s('order',2,0,'dawn',()=>P.cal({mon:'JANUARY 2027',day:1,foot:'SE LAAGU'}),{k:'Is din ya uske baad',src:A+', para 3'});
s('order',2,.66,'trade',()=>P.console2({title:'PURANE FRAUD PAR?',b:[{s:'NAHI',i:'×',c:C.red}],press:[[.9,0]]}),{});
// FAULT
K='Galti kiski thi?';
s('fault',0,0,'lib',()=>P.cards({items:[{s:'BANK',i:'?',t:1.2,z:.42},{s:'TEESRA',i:'?',t:1.9,z:.42},{s:'AAP',i:'?',t:2.6,z:.42}]}),{k:'Ek sawaal, 3 jawaab'});
K='1. Bank ki galti';
s('fault',1,0,'city',()=>tower('AAPKA BANK'),{k:'Pehla jawaab',...TW});
s('fault',1,.27,'slats',()=>P.radar({name:'SENDH'}),{k:'System mein sendh, ya alert nahi',src:A+', para 4',cam:[[-1.8,4.2,10.4],[.6,3.7,9]],look:[0,1.4,0]});
s('fault',1,.6,'hall',()=>P.shield({s:'ZERO'}),{k:'Aapki zimmedari',src:A+', para 76L',look:[0,1.9,0]});
s('fault',2,0,'lib',()=>P.clock({secs:[{a:0,b:12,c:0xffb52e}],from:0,to:12,dur:4.5}),{look:[0,1.8,0],k:'24 ghante report ka raasta',src:A+', para 76G'});
K='2. Kisi teesre ki chook';
s('fault',3,0,'trade',()=>P.cards({w:2.4,items:[{s:['PAYMENT','APP'],i:'1',t:1.6,z:.32},{s:['PAYMENT','GATEWAY'],i:'2',t:2.4,z:.32},{s:['TELECOM','COMPANY'],i:'3',t:3.3,z:.32}]}),{k:'Third-party breach'});
s('fault',3,.55,'hall',()=>P.shield({s:'ZERO',c:0x1f5f9e}),{k:'5 din mein report karein, toh',src:A+', para 76M',look:[0,1.9,0],cam:[[1.8,2.8,11.6],[-.5,2.5,10.6]]});
K='3. Aapki laparwahi';
s('fault',4,0,'slats',()=>P.bait({s:'OTP / PIN',sub:'BATA DIYA'}),{src:A+', para 4',look:[0,2.0,0],cam:[[1.8,2.8,11.6],[-.5,2.4,10.4]]});
s('fault',4,.38,'trade',ph((x,w,h,t)=>{T2(x,'UNKNOWN APP',w/2,.75,.22,'#fff');rr(x,w/2-.45,1.15,.9,.9,.2,'#b5162a');T2(x,'!',w/2,1.62,.7,'#fff');T2(x,'APP KI FILE',w/2,2.4,.2,'#cfd8ef');rr(x,.3,2.8,w-.6,.2,.1,'#3a4566');rr(x,.3,2.8,(w-.6)*Math.max(.1,cl(t/2.2)),.2,.1,'#ff6b79');T2(x,t>2.2?'INSTALLED':'DOWNLOADING',w/2,3.35,.19,'#ffe3a0')}),{k:'Khatarnaak app',note:M});
s('fault',4,.66,'lib',()=>P.envelope({name:'BANK KI CHETAVNI',letter:[['SAAVDHAAN',.42,'#c4182c'],['YE SCAM HO SAKTA HAI',.3]],t0:.5}),{k:'Aur use andekha karna',cam:[[2,3.4,10.6],[.2,3,9.4]],look:[0,1.9,0]});
K='Saabit kaun karega?';
s('fault',5,0,'hall',()=>P.scales({l:{o:st(3,C.green),s:'AAP',c:0x5fe3a4,z:.34},r:{o:st(15,C.gold),s:'BANK',c:0xffd873,z:.34},tilt:t=>lerp(0,.2,EIO((t-1)/1.6))+Math.sin(t*1.6)*.012}),{h:'Bojh bank par',ht:2.8,hc:'gold',src:A+', para 76K',look:[0,2.1,0],cam:[[-1.8,3,12.6],[.7,2.6,11.6]]});
// FORMULA
K='Muawze ka formula';
s('formula',0,0,'lib',()=>P.goldbars({s:'MUAWZA',sz:1}),{k:'Jo pehle nahi tha'});
s('formula',1,0,'trade',()=>P.cards({w:2.8,gap:.8,items:[{s:'85%',f:'NET NUKSAAN KA',t:.6,z:.8},{s:R+'25,000',f:'LIMIT',t:2.3,z:.6,c:G}]}),{k:'Do numbers',src:A+', para 76T'});
s('formula',1,.6,'hall',()=>P.scales({l:{o:st(5,C.gold),s:'85%',z:.36},r:{o:st(5,C.gold),s:R+'25,000',z:.36},tilt:t=>.16*Math.sin(t*2.2)*Math.exp(-t*.3)}),{h:'Jo kam ho, wahi',ht:.7,hc:'gold',look:[0,2.1,0],cam:[[1.8,3,12.6],[-.5,2.6,11.6]]});
s('formula',2,0,'slats',()=>P.bars({items:[{l:'GAYA',h:2.4,v:R+'10,000',c:0xff4058,t:.1,d:.7},{l:'MILEGA',h:2.04,v:R+'8,500',c:0x25d07e,t:1.1,d:.7}],w:1.7,gap:1.8,lz:.36}),{k:'Udaharan 1',look:[0,1.9,0],cam:[[-1.6,2.9,12],[.4,2.6,11.4]]});
s('formula',3,0,'lib',()=>P.coins({st:[{n:24,x:-1.6,c:C.red,v:R+'40,000',lc:0xff7a88,t:.2,d:1.2,vz:.5},{n:20,x:1.7,c:C.gold,v:R+'34,000',lc:0xffd873,t:2.1,d:1.1,vz:.5}]}),{k:'Udaharan 2',look:[0,2,0],cam:[[-2,2.8,12],[.6,2.6,11.2]]});
s('formula',3,.57,'city',()=>P.counter({title:'LIMIT LAG GAYI',sub:'85% = '+R+'34,000, PAR MILENGE',s:R+'25,000',foot:'RUPAYE',t0:.5}),{src:A+', para 76T'});
K='Twist';
s('formula',4,0,'trade',ph((x,w,h,t)=>{T2(x,'CLAIM',w/2,.65,.22,'#ffe3a0',{ls:3});bub(x,w,1.0,1.1,1);T2(x,'KUL NUKSAAN',w/2,1.24,.15,'#4a5272');T2(x,R+'50,001',w/2,1.68,.44,'#141a30',{max:w-.5});const p=E3((t-3.2)/.4);if(p>0){bub(x,w,2.35,1.25,p,'#c4182c');T2(x,'IS SCHEME SE',w/2,2.62,.16,'#ffd9de');T2(x,R+'0',w/2,3.12,.66,'#fff')}}),{k:R+'50,000 se upar',note:M,src:A+', para 76T'});
s('formula',5,0,'sea',()=>P.iceberg({top:R+'50,000 TAK',bottom:'BADE CASE BAHAR',t1:.6,t2:2.8}),{k:'Scheme chhote fraud ke liye',cam:[[-1.6,3.9,12.4],[.7,2.9,11.6]],look:[.3,3.0,0],look2:[.3,2.1,0]});
K='Ek raahat';
s('formula',6,0,'hall',()=>P.console2({title:'GALTI KISKI?',b:[{s:'BANK KI',i:'✓',c:C.green},{s:'TEESRE KI',i:'✓',c:C.green}],press:[[1.5,0],[2.6,1]]}),{h:R+'50,000 ki seema nahi',ht:3.6,hc:'mint',src:A+', paras 76L, 76M'});
// NET
K='Net nuksaan';
s('net',0,0,'lib',()=>P.coins({st:[{n:20,x:-1.7,c:C.red,v:'JO GAYA',lc:0xff7a88,t:.3,d:1.2,vz:.5},{n:8,x:1.7,c:C.green,v:'− JO LAUTA',lc:0x5fe3a4,t:2.0,d:.9,vz:.5}]}),{k:'Net nuksaan = jo bacha',look:[0,1.8,0]});
K='RBI ka udaharan';
s('net',1,0,'hall',()=>P.doc({title:'RBI DIRECTIONS',sub:'UDAHARAN 1',mag:1}),{k:'RBI ka apna udaharan',src:A,cam:[[-2,4.4,9.6],[-.4,4.2,8.6]],look:[0,1.7,0]});
s('net',1,.36,'slats',()=>P.bars({items:[{l:'NUKSAAN',h:2.4,v:R+'40,000',c:0xff4058,t:.2},{l:'RECOVER',h:.9,v:R+'15,000',c:0x67b4ff,t:2.4}],w:1.7,gap:1.8,lz:.34}),{src:A,look:[0,1.9,0],cam:[[-2,3,12.2],[.6,2.7,11.4]]});
s('net',2,0,'lib',()=>P.counter({title:R+'25,000 KA 85%',sub:'MUAWZA',s:R+'21,250',foot:'RUPAYE',t0:2.2}),{src:A,cam:[[-1.7,2.9,12.4],[.7,2.5,11.2]]});
s('net',3,0,'trade',ph((x,w,h,t)=>{T2(x,'RECOVERY',w/2,.65,.22,'#ffe3a0',{ls:3});bub(x,w,1.05,1.3,1,'#1d3a35');T2(x,'POORA PAISA MILA',w/2,1.32,.15,'#a9d8c5');T2(x,R+'40,000',w/2,1.84,.46,'#7ff0c4',{max:w-.5});T2(x,'MUAWZE KE BAAD',w/2,2.8,.2,'#fff')}),{k:'Agar baad mein recovery ho',src:A+', udaharan 2'});
s('net',3,.4,'lib',()=>P.coins({st:[{n:20,x:-1.7,c:C.gold,v:R+'25,000',lc:0xffd873,t:.3,d:1.4,vz:.5},{n:12,x:1.7,c:C.green,v:'+'+R+'15,000',lc:0x5fe3a4,t:3.8,d:1,vz:.5}]}),{k:'Kul '+R+'40,000 aapko',src:A+', udaharan 2',look:[0,1.9,0],cam:[[2,2.8,12],[-.4,2.6,11.2]]});
// PAYER
K='Paisa kaun dega?';
s('payer',0,0,'dawn',()=>P.cards({w:2.4,items:[{s:'RBI',i:'?',t:.4,z:.42},{s:['AAPKA','BANK'],i:'?',t:.8,z:.34},{s:['DOOSRA','BANK'],i:'?',t:1.2,z:.34}]}),{k:'Muawza kiski jeb se?'});
s('payer',1,0,'slats',()=>P.bars({items:[{l:'RBI',h:2.6,v:R+'6,500',c:0xffa63d,t:3.4,d:1.2},{l:'AAPKA BANK',h:.4,v:R+'1,000',c:0x67b4ff,t:6.6}],w:1.7,gap:1.9,lz:.34}),{k:R+'8,500 ka bantwara',src:A+', para 76T',note:'Domestic fraud',look:[0,2,0],cam:[[-2.2,3,12.4],[.6,2.7,11.4]]});
s('payer',2,0,'city',()=>tower('DOOSRA BANK',0x5a1a26),{k:'Jahan paisa sabse pehle pahuncha',src:A+', para 76T',...TW});
s('payer',2,.55,'lib',()=>P.coins({st:[{n:13,x:-2.4,c:C.gold,v:'RBI',lc:0xffd873,t:-3,vz:.45},{n:2,x:0,c:C.blue,v:'AAPKA BANK',lc:0x8cc8ff,t:-3,vz:.32},{n:2,x:2.5,c:C.red,v:R+'1,000',lc:0xff7a88,t:.4,d:.6,vz:.5}]}),{k:'Beneficiary bank ka hissa',src:A+', para 76T',look:[0,1.5,0]});
s('payer',3,0,'slats',()=>P.radar({name:'THAGI'}),{k:'Us bank ka bhi hissa',cam:[[1.8,4.2,10.4],[-.4,3.7,9]],look:[0,1.4,0]});
s('payer',3,.62,'trade',()=>P.crowd({n:20,cols:10,dx:1.0,dz:1.2,s:.9,z0:1.6,fn:(i,t)=>i%10>8&&t>.5||i==8&&t>.5?0xd01a32:0x2fae74}),{h:'15% aapka nuksaan',ht:.5,hc:'red',cam:[[-2,3.6,12],[.4,3.2,11]],look:[0,1.0,0]});
// RULES
K='5 sakht shartein';
s('rules',0,0,'lib',()=>P.doc({title:'SHARTEIN',sub:'EK BHI CHHOOTI, TOH MUAWZA NAHI',mag:1}),{cam:[[2.2,4.6,10.2],[.4,4.2,8.8]],look:[0,1.65,0]});
s('rules',1,0,'dawn',()=>P.daywall({n:5,cols:5,when:i=>.4+i*.3}),{k:'Shart 1',h:'5 din, 2 report',ht:1.8,hc:'gold',src:A+', para 76T',look:[0,1.3,0],cam:[[-1.8,2.4,9.6],[.6,2.1,8.6]]});
s('rules',1,.4,'trade',()=>P.console2({title:'DONO JAGAH REPORT',b:[{s:['AAPKA','BANK'],i:'1',c:C.blue},{s:['1930 YA','PORTAL'],i:'2',c:C.red}],press:[[.5,0],[2.3,1]]}),{k:'Shart 1',src:A+', para 76T'});
s('rules',2,0,'lib',()=>P.cal({mon:'JANUARY 2027',day:8,foot:'SHUKRAVAR',flips:[[2.6,'JANUARY 2027',9,'SHANIVAR'],[3.4,'JANUARY 2027',10,'RAVIVAR'],[5.6,'JANUARY 2027',11,'SOMVAR']]}),{k:'Calendar din, working din nahi',note:M});
s('rules',3,0,'hall',()=>P.doc({title:'MUAWZA',sub:'ZINDAGI MEIN',stamp:{s:'EK BAAR',t:1.4}}),{k:'Shart 2',src:A+', para 76T',cam:[[2,4.6,9.4],[.2,4.1,8.2]],look:[0,1.55,0]});
s('rules',4,0,'trade',()=>P.crowd({n:2,cols:2,dx:1.5,s:1.5,z0:.6,fn:(i,t)=>i==0&&t>1.4?0x17a563:0x474f70}),{k:'Shart 3: joint account',h:'Sirf ek holder',ht:1.6,src:A+', para 76T',look:[0,1.7,0],cam:[[-1.6,2.4,10.4],[.4,2.2,9.6]]});
s('rules',5,0,'dawn',()=>P.mandi({}),{k:'Shart 4: aam log, chhote kaarobaar',src:A+', para 76T',cam:[[2.4,2.9,11],[.4,2.5,9.8]],look:[0,1.8,0]});
s('rules',5,.68,'city',()=>tower('COMPANY',0x3a4566),{k:'Companies nahi',...TW});
s('rules',6,0,'lib',()=>P.cal({mon:'JANUARY 2027',day:1,foot:'SE',flips:[[3.2,'AGLA',1,'SAAL']]}),{k:'Shart 5: scheme ek saal ki',src:A+', para 76U'});
s('rules',7,0,'hall',()=>P.doc({title:'CLAIM FORM',sub:'BANK KI JAANCH',mag:1}),{k:'Case asli hai?',src:A+', Annex II',cam:[[-2,4.4,9.6],[-.4,4.2,8.6]],look:[0,1.7,0]});
s('rules',7,.52,'trade',()=>P.console2({title:'JHOOTHA CLAIM?',b:[{s:['PAISA','WAPAS KARO'],i:'×',c:C.red}],press:[[1.5,0]]}),{});
s('rules',8,0,'hall',()=>temple('RBI'),{k:'Draft, 6 March 2026',h:'1 saal baad sameeksha',ht:2.6,src:'RBI press release 2025-2026/2224',...TC});
s('rules',8,.6,'slats',()=>P.bars({items:[{l:'RBI KA HISSA',h:2.2,v:'↓',c:0xffa63d,t:-2,d:.1,to:.4,tt:1.2},{l:'BANK KA HISSA',h:2.2,v:'↑',c:0x67b4ff,t:.4,d:2.2}],w:1.7,gap:1.9,lz:.3}),{k:'RBI ka iraada',note:'Iraada hai, abhi niyam nahi',src:'RBI press release 2025-2026/2224',look:[0,1.55,0]});
// SMS
K='Doosra badlaav: SMS';
s('sms',0,0,'city',ph((x,w,h,t)=>{T2(x,'MESSAGES',w/2,.62,.2,'#fff',{ls:3});rr(x,.14,1.1,w-.28,1.5,.12,'#1b2038');T2(x,'KOI NAYA',w/2,1.65,.26,'#8e98ab');T2(x,'MESSAGE NAHI',w/2,2.0,.26,'#8e98ab',{max:w-.45});const p=E3((t-3)/.4);if(p>0){bub(x,w,2.95,.95,p,'#c4182c');T2(x,'PATA KAISE',w/2,3.25,.22,'#fff');T2(x,'CHALEGA?',w/2,3.58,.22,'#fff')}}),{k:'Pata hi nahi chala, toh?'});
s('sms',1,0,'lib',()=>P.cards({w:2.8,gap:.8,items:[{s:R+'500 SE UPAR',i:'✓',f:'SMS ZAROORI',t:.8,z:.36,c:G},{s:R+'500 YA KAM',i:'?',f:'BANK TAY KAREGA',t:6.0,z:.36}]}),{src:A+', para 76D',cam:[[-1.7,2.9,11.2],[.4,2.45,10.2]]});
s('sms',2,0,'dawn',()=>P.cal({mon:'JANUARY 2027',day:1,foot:'HDFC BANK'}),{k:'Is din se',src:BS});
s('sms',2,.42,'trade',ph((x,w,h,t)=>{T2(x,'UPI PAYMENT',w/2,.65,.2,'#fff',{ls:2});bub(x,w,1.0,1.1,1);T2(x,R+'500 TAK',w/2,1.55,.42,'#141a30',{max:w-.5});const on=t>1.6;rr(x,.3,2.5,w-.6,.75,.2,on?'#c4182c':'#17a563');T2(x,on?'SMS BAND':'SMS ALERT',w/2,2.88,.24,'#fff')}),{k:'HDFC Bank',src:BS});
s('sms',3,0,'lib',()=>P.cal({mon:'JANUARY 2027',day:7,foot:'ICICI BANK'}),{k:R+'500 tak ke electronic transaction',src:BS});
s('sms',3,.32,'hall',()=>P.cards({w:2.8,gap:.8,items:[{s:R+'200+',i:'−',f:'DEBIT PAR SMS',t:1.2,z:.55},{s:R+'500+',i:'+',f:'CREDIT PAR SMS',t:3.4,z:.55}]}),{k:'Canara Bank',src:BS});
s('sms',4,0,'trade',ph((x,w,h,t)=>{T2(x,'DEBIT',w/2,.62,.2,'#fff',{ls:3});for(let i=0;i<5;i++){const p=E3((t-.6-i*.6)/.35);if(p<=0)continue;rr(x,.14+(1-p)*.6,.95+i*.6,w-.28,.5,.1,'#f4efe2');T2(x,'−'+R+'400',.3,1.2+i*.6,.24,'#c4182c',{a:'left'});T2(x,'SMS ×',w-.3,1.2+i*.6,.16,'#4a5272',{a:'right'})}}),{note:M});
s('sms',4,.58,'lib',()=>P.coins({st:[{n:5,x:0,r:.95,hh:.3,c:C.red,v:R+'2,000 GAAYAB',lc:0xff7a88,t:.2,vz:.6}]}),{note:M,look:[0,1.6,0]});
s('sms',5,0,'trade',ph((x,w,h,t)=>{T2(x,'SMS ALERT',w/2,.62,.2,'#fff',{ls:2});bub(x,w,.95,1.1,1);T2(x,'DEBIT '+R+'900',w/2,1.3,.28,'#141a30');T2(x,'AAPNE NAHI KIYA?',w/2,1.72,.15,'#8d1424');const p=E3((t-3.4)/.4);if(p>0){rr(x,.55,2.4+(1-p)*.3,w-.69,.7,.14,'#17a563');T2(x,'MAINE NAHI KIYA',.55+(w-.69)/2,2.76,.17,'#fff')}}),{k:'Alert mein reply ka number',note:M,src:A+', para 76G'});
s('sms',5,.6,'hall',()=>P.shield({s:'AAPATTI',z:.56,c:0x1f5f9e}),{k:'Wahin darj',look:[0,1.9,0]});
s('sms',6,0,'lib',()=>P.envelope({name:'EMAIL ALERT',letter:[['DEBIT '+R+'400',.42,'#c4182c'],['HAR TRANSACTION PAR',.28]],t0:1.0}),{k:'Iska ilaaj',src:A+', para 76E',cam:[[2,3.4,10.6],[.2,3,9.4]],look:[0,1.9,0]});
s('sms',6,.6,'dawn',()=>P.banks({line:99}),{k:'Bank ke liye zaroori',h:'Email alert: har baar',ht:.6,hc:'mint',src:A+', para 76E',cam:[[-3,4.4,11.8],[.6,3.6,10.8]],look:[0,1.4,0]});
// GAP
K='Jahan niyam saaf nahi';
s('gap',0,0,'lib',()=>P.chess(),{k:'Ek mushkil sawaal',cam:[[3.2,4.6,9.6],[1.4,3.6,8.2]],look:[-.2,1.35,0]});
s('gap',1,0,'trade',ph((x,w,h,t)=>{T2(x,'VIDEO CALL',w/2,.65,.2,'#cfd8ef',{ls:2});x.fillStyle='#3a4566';x.beginPath();x.arc(w/2,1.5,.42,0,7);x.fill();T2(x,'?',w/2,1.53,.55,'#fff');T2(x,'NAKLI OFFICER',w/2,2.25,.23,'#ff8f9b');T2(x,'"PAISA BHEJO"',w/2,2.65,.2,'#fff');const q=1+.08*Math.sin(t*9);x.fillStyle='#c4182c';x.beginPath();x.arc(w/2,3.4,.3*q,0,7);x.fill();T2(x,'×',w/2,3.4,.4,'#fff')}),{k:'Digital arrest',note:M});
s('gap',1,.3,'slats',()=>P.console2({title:'DARR AUR DABAAV MEIN',b:[{s:'APPROVE',i:'!',c:C.red}],press:[[1.2,0]]}),{});
s('gap',1,.62,'lib',()=>P.doc({title:'RBI DIRECTIONS',sub:'PARA 4(15A)',hl:['DABAAV MEIN APPROVAL','= FRAUDULENT']}),{k:'Niyam mein likha hai',src:'Niyam ka saar, page ki copy nahi',cam:[[-2,4.6,8.6],[.2,4.5,6.9]],look:[0,2.2,-.4]});
s('gap',2,0,'dawn',()=>P.bait({s:'PAISA DOUBLE',sub:'NAKLI SCHEME'}),{k:'Laalach mein, apni marzi se',note:M,look:[0,2.0,0],cam:[[-1.8,2.8,11.6],[.5,2.4,10.4]]});
s('gap',2,.62,'hall',()=>P.gavel({name:'SAAF NAHI'}),{k:'Seedhi baat nahi milti',src:A,look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]});
s('gap',3,0,'lib',()=>P.shield({s:'SATARK',z:.62,c:0xa8641a}),{k:'Muawze ke bharose mat rahiye',look:[0,1.9,0],cam:[[1.8,2.8,11.6],[-.5,2.5,10.6]]});
// OLDNEW
K='Purana vs naya';
s('oldnew',0,0,'hall',()=>P.cards({w:2.8,gap:.9,items:[{s:'2017',f:'PURANA',t:.5,z:.75,c:C.white},{s:'2027',f:'NAYA',t:1.2,z:.75,c:G}]}),{k:'Aamne saamne',src:OLD});
s('oldnew',1,0,'slats',()=>P.bars({items:[{l:'PEHLE',h:1.5,v:'3 WORKING DIN',c:0xffa63d,t:2.6,vz:.4},{l:'AB',h:2.5,v:'5 CALENDAR DIN',c:0x25d07e,t:4.8,vz:.4}],w:1.7,gap:2.4,lz:.36}),{k:'Teesre ki chook: zero nuksaan ke liye',src:'RBI 2017 aur 2026',look:[0,1.9,0],cam:[[-2,3,12.4],[.6,2.7,11.6]]});
s('oldnew',2,0,'lib',()=>P.coins({st:[{n:24,x:-1.7,c:C.red,v:'90 DIN',lc:0xff7a88,t:.6,d:1.2,vz:.6},{n:12,x:1.7,c:C.green,v:'45 DIN',lc:0x5fe3a4,t:4.0,d:1,vz:.6}]}),{k:'Shikayat niptane ki seema',src:'RBI 2017 aur 2026, para 76Q',look:[0,2,0],cam:[[-2,2.8,12],[.6,2.6,11.2]]});
s('oldnew',2,.7,'dawn',()=>P.cal({mon:'VIDESHI',day:60,foot:'DIN'}),{k:'Cross-border transaction',src:A+', para 76Q'});
s('oldnew',3,0,'trade',ph((x,w,h,t)=>{T2(x,'CREDIT CARD',w/2,.65,.22,'#fff',{ls:2});rr(x,.2,1.0,w-.4,1.1,.12,'#8d1424');rr(x,.35,1.2,.3,.22,.04,'#ffcf5c');T2(x,'•••• •••• ••••',w/2,1.75,.2,'#ffe3a0');const p=E3((t-2.6)/.4);if(p>0){bub(x,w,2.45,1.2,p,'#1d3a35');T2(x,'ASTHAYI CREDIT',w/2,2.75,.18,'#a9d8c5');T2(x,'5 DIN MEIN',w/2,3.2,.32,'#7ff0c4')}}),{k:'Shadow reversal',src:A+', para 76R'});
s('oldnew',3,.64,'hall',()=>P.shield({s:'BYAAJ NAHI',z:.42}),{k:'Jaanch ke dauraan',src:A+', para 4(25A)',look:[0,1.9,0]});
// STEPS
K='Fraud ke baad 5 kadam';
s('steps',0,0,'city',()=>P.stairs({items:[['BANK','CALL'],['1930'],['SABOOT'],['FORM'],['OMBUDS-','MAN']],every:.6}),{k:'Isi kram mein',look:[0,1.4,0]});
s('steps',1,0,'trade',ph((x,w,h,t)=>{T2(x,'CALLING...',w/2,.7,.18,'#a9d8c5');T2(x,'AAPKA BANK',w/2,1.15,.28,'#fff');T2(x,'24x7 FRAUD LINE',w/2,1.5,.16,'#ffe3a0');for(let i=0;i<3;i++){const q=(t*.7+i/3)%1;x.strokeStyle=`rgba(95,227,180,${1-q})`;x.lineWidth=.03;x.beginPath();x.arc(w/2,2.7,.35+q*.6,0,7);x.stroke()}x.fillStyle='#17a563';x.beginPath();x.arc(w/2,2.7,.34,0,7);x.fill();T2(x,'CALL',w/2,2.71,.19,'#fff')}),{k:'Kadam 1'});
s('steps',1,.5,'lib',()=>P.console2({title:'TURANT BLOCK',b:[{s:'CARD',i:'×',c:C.red},{s:'UPI',i:'×',c:C.red}],press:[[.4,0],[1.0,1]]}),{k:'Kadam 1',tick:'Shikayat number lijiye'});
s('steps',2,0,'dawn',()=>P.clock({secs:[],from:10,to:10.75,dur:6}),{look:[0,1.8,0],k:'Report ke baad ka nuksaan'});
s('steps',2,.45,'hall',()=>P.scales({l:{o:st(2,C.green),s:'AAP',c:0x5fe3a4,z:.34},r:{o:st(14,C.red),s:'BANK',c:0xff7a88,z:.34},tilt:t=>lerp(0,.2,EIO((t-.4)/1.2))+Math.sin(t*1.6)*.012}),{h:'Bank ka nuksaan',ht:1.0,hc:'mint',src:A+', para 76O',look:[0,2.1,0],cam:[[-1.8,3,12.6],[.7,2.6,11.6]]});
s('steps',3,0,'lib',()=>P.counter({title:'CYBER HELPLINE',sub:'USI DIN CALL',s:'1930',foot:'KADAM 2',t0:.5}),{src:'PIB, 22 December 2026'});
s('steps',3,.52,'trade',ph((x,w,h,t)=>{T2(x,'WEBSITE',w/2,.65,.18,'#cfd8ef',{ls:2});rr(x,.14,1.0,w-.28,.5,.25,'#f7f3ea');T2(x,'cybercrime.gov.in',w/2,1.26,.2,'#141a30',{max:w-.5});rr(x,.25,2.0,w-.5,.7,.14,'#c4182c');T2(x,'SHIKAYAT DARJ',w/2,2.36,.185,'#fff');T2(x,'NUMBER SAMBHALIYE',w/2,3.2,.16,'#ffe3a0')}),{k:'Kadam 2'});
s('steps',4,0,'hall',()=>P.cards({w:2.4,items:[{s:'SCREENSHOT',i:'1',t:1.0,z:.32},{s:['CALL KI','DETAIL'],i:'2',t:2.0,z:.34},{s:['SHIKAYAT','NUMBER'],i:'3',t:3.0,z:.34}]}),{k:'Kadam 3: saboot'});
s('steps',5,0,'lib',()=>P.doc({title:'MUAWZA FORM',sub:'BANK SE MILEGA',mag:1}),{k:'Kadam 4',src:A+', para 76T',cam:[[2.2,4.6,10.2],[.4,4.2,8.8]],look:[0,1.65,0]});
s('steps',5,.58,'dawn',()=>P.daywall({n:5,cols:5,col:()=>C.green,when:i=>.3+i*.25}),{k:'Bhara form milne ke',h:'5 din mein paisa',ht:1.4,hc:'mint',src:A+', para 76T',look:[0,1.3,0],cam:[[1.8,2.4,9.6],[-.4,2.1,8.6]]});
s('steps',6,0,'hall',()=>temple('RBI OMBUDSMAN'),{k:'Kadam 5',src:'RBI Ombudsman FAQ, 1 July 2026',...TC});
s('steps',6,.58,'trade',()=>P.console2({title:'CMS.RBI.ORG.IN',b:[{s:'MUFT',i:R+'0',c:C.green}],press:[[1.6,0]]}),{k:'Kadam 5',src:'RBI Ombudsman FAQ, 1 July 2026'});
s('steps',7,0,'slats',()=>P.bait({s:'MUAWZA',sub:'OTP BATAIYE?'}),{k:'Nayi thagi se bachiye',tick:'Chetavni',note:M,look:[0,2.0,0],cam:[[1.8,2.8,11.6],[-.5,2.4,10.4]]});
s('steps',7,.55,'lib',()=>P.shield({s:'RUKIYE',z:.62,c:0xb5162a,t0:.1}),{tick:'Chetavni',k:'OTP kisi ko nahi',look:[0,1.9,0]});
// PREP
K='Abhi ye 2 kaam';
s('prep',0,0,'hall',()=>P.stairs({items:[['MOBILE','+ EMAIL'],['APP','ALERT']],every:.8,w:2.2}),{look:[0,1.5,0],cam:[[-1.7,2.7,9.8],[.5,2.4,9]]});
s('prep',1,0,'trade',ph((x,w,h,t)=>{T2(x,'BANK PROFILE',w/2,.65,.2,'#fff',{ls:2});['MOBILE','EMAIL'].forEach((n,i)=>{bub(x,w,1.05+i*1.1,.9,1);T2(x,n,.3,1.5+i*1.1,.24,'#141a30',{a:'left'});const p=E3((t-1.2-i*.9)/.3);if(p>0){x.fillStyle='#17a563';x.beginPath();x.arc(w-.45,1.5+i*1.1,.23*p,0,7);x.fill();T2(x,'✓',w-.45,1.51+i*1.1,.27*p,'#fff')}})}),{k:'Kaam 1'});
s('prep',1,.45,'lib',()=>P.envelope({name:'NUMBER BADLA?',letter:[['BANK KO NAHI BATAYA',.32],['= LAPARWAHI',.44,'#c4182c']],t0:.8}),{k:'Kaam 1',src:A+', para 4(20C)',cam:[[-2,3.4,10.6],[0,3,9.4]],look:[0,1.9,0]});
s('prep',2,0,'trade',ph((x,w,h,t)=>{T2(x,'NOTIFICATIONS',w/2,.65,.19,'#fff',{ls:2});const on=t>1.6;rr(x,w/2-.55,1.1,1.1,.55,.275,on?'#17a563':'#4a5168');x.fillStyle='#fff';x.beginPath();x.arc(w/2+(on?.27:-.27),1.375,.22,0,7);x.fill();T2(x,on?'ON':'OFF',w/2,1.95,.24,on?'#7ff0c4':'#cfd8ef');bub(x,w,2.5,1.1,1);T2(x,'STATEMENT',w/2,2.85,.22,'#141a30');T2(x,'HAR HAFTE',w/2,3.2,.2,'#8d1424')}),{k:'Kaam 2'});
// MORE
K='1 January ke 3 aur badlaav';
s('more',0,0,'dawn',()=>P.cal({mon:'JANUARY 2027',day:1,foot:'3 AUR BADLAAV'}),{});
s('more',1,0,'lib',()=>P.clock({secs:[{a:8,b:19,c:0x37c98a}],from:8,to:19,dur:3.2,t0:1}),{look:[0,2.1,0],k:'Loan recovery agent',h:'Subah 8 se shaam 7',ht:1.6,src:'RBI, 6 August 2026',cam:[[-1.8,3,12.4],[.5,2.7,11.8]]});
s('more',2,0,'hall',()=>P.doc({title:'BANK PRODUCT',sub:'GALAT JAANKARI DEKAR BECHA',stamp:{s:'POORA REFUND',t:4.4}}),{k:'Mis-selling saabit hui, toh',src:'Business Standard, 15 June 2026',cam:[[2,4.6,9.4],[.2,4.1,8.2]],look:[0,1.55,0]});
s('more',3,0,'lib',()=>P.cal({mon:'DECEMBER 2026',day:31,foot:'BINA FEES',flips:[[3,'JANUARY 2027',1,'FEES LAGEGI']]}),{k:'Revised income tax return',src:'ClearTax, section 234-I'});
s('more',3,.46,'slats',()=>P.bars({items:[{l:R+'5 LAKH TAK AAY',h:.52,v:R+'1,000',c:0xffa63d,t:.5},{l:R+'5 LAKH SE UPAR',h:2.6,v:R+'5,000',c:0xff4058,t:2.8}],w:1.7,gap:2.1,lz:.29}),{k:'Revised return ki fees',src:'ClearTax, section 234-I',look:[0,1.6,0]});
// ANSWER
K='Seedha jawaab';
s('answer',0,0,'hall',()=>P.cards({w:2.5,items:[{s:'HAAN',i:'✓',t:2.0,z:.5,c:G},{s:['POORA','NAHI'],i:'×',t:3.0,z:.4,c:0x6a1522},{s:['SABKO','NAHI'],i:'×',t:4.0,z:.4,c:0x6a1522}]}),{k:'Fraud ka paisa wapas milega?'});
s('answer',1,0,'city',()=>P.stairs({items:['5 DIN',R+'50,000',R+'25,000'],every:1.5,w:2.1,t0:1}),{k:'3 number yaad rakhiye',src:A+', para 76T',look:[0,1.5,0],cam:[[-1.8,2.8,10.6],[.5,2.5,9.8]]});
s('answer',2,0,'lib',()=>P.cal({mon:'DECEMBER 2026',day:27,foot:'IS DIN TAK'}),{});
// OUTRO
K='Aapki rai';
s('outro',0,0,'trade',()=>P.console2({title:R+'50,000 KI SEEMA',b:[{s:'SAHI HAI',i:'✓',c:C.blue},{s:['ZYADA','HONI CHAHIYE'],i:'↑',c:C.red}],press:[[1.8,0],[3.2,1]]}),{k:'Comment mein bataiye'});
s('outro',1,0,'city',ph((x,w,h,t)=>{const N=[['IPO','Open aur upcoming'],['FILINGS','Company disclosures'],['MARKETS','Sensex, Nifty'],['NEWS','Aasaan bhasha mein']];T2(x,'Filing Desk',w/2,.62,.27,'#fff');T2(x,'INDIA',w/2,.86,.13,'#5fe3b4',{ls:4});N.forEach((n,i)=>{const p=E3((t-.4-i*.5)/.4);if(p<=0)return;rr(x,.14,1.1+i*.74+(1-p)*.3,w-.28,.64,.1,'#f4efe2');T2(x,n[0],.28,1.33+i*.74,.2,['#b5162a','#14699b','#0f7a50','#8a5a12'][i],{a:'left'});T2(x,n[1],.28,1.57+i*.74,.13,'#4a5272',{a:'left',w:700})})}),{k:'IPO, filings, market news'});
s('outro',1,.6,'slats',()=>P.logo3({}),{look:[0,1.15,0],cam:[[-1.8,2.7,11.8],[.4,2.3,10.8]]});
s('outro',2,0,'trade',ph((x,w,h,t)=>{x.fillStyle='#1fb673';[[0,.3],[1,.45],[2,.6],[3,.78]].forEach(([i,q])=>x.fillRect(w/2-.42+i*.22,1.5-q,.16,q));T2(x,'Filing Desk India',w/2,1.95,.24,'#fff',{max:w-.3});const on=t>3.6;rr(x,.3,2.4,w-.6,.56,.28,on?'#f4efe2':'#e0213a');T2(x,on?'✓ Subscribed':'Subscribe',w/2,2.69,.23,on?'#141a30':'#fff');T2(x,'filingdeskindia.net',w/2,3.4,.17,'#ffe3a0')}),{k:'Ghar ke badon ke saath share kijiye'});
s('outro',3,0,'lib',()=>P.logo3({s:'Filing Desk India'}),{k:'Sirf jaankari ke liye, nivesh ki salah nahi',look:[0,1.15,0],cam:[[1.8,2.9,11.4],[-.3,2.5,10.2]],tick:'Milte hain agli khabar mein'});
