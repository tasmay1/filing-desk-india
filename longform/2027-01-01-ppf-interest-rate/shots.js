import{T,C,cl,E3,EIO,lerp,T2,rr}from'./kit.js';import*as P from'./props.js';
const R='₹',L=[],S=(s,b,f,set,p,o={})=>L.push({s,b,f,set,p,...o});export const SHOTS=L;
let K='';const s=(...a)=>{a[5]={tick:K,...(a[5]||{})};S(...a)};
const OM='Finance Ministry, 31 December 2026',MP='RBI, October 2026 report, Table II.9',PS='PPF Scheme, 2019',BT='Business Today, 31 December 2026',HI='PPF rate history, stableinvestor.com',SB='SBI, 15 December 2026',DH='Deccan Herald, 1 April 2021',CP='PIB, CPI November 2026';const H='Hisaab: 7.1%, har saal April mein '+R+'1.5 lakh';
const M='Misaal ke liye',G=0x0f5a3c,RD=0x6a1522,BR=0x8a5a12;
const st=(n,c)=>P.coinStack(n,c,.4,.1);
const still=g=>{g.u=()=>{};return g},temple=(n,k=.92)=>still(P.temple(n,k));
const TC={cam:[[3,1.6,13],[.6,2.4,11.6]],look:[0,1.9,0]},TC2={cam:[[-3,1.6,13],[-.6,2.4,11.6]],look:[0,1.9,0]};
const HO={look:[0,2,0],cam:[[-2.4,2.6,11.6],[.5,2.5,10.4]]},HO2={look:[0,2,0],cam:[[2.6,2.4,12],[-.4,2.6,10.8]]};
const bub=(x,w,y,h,p=1,c='#f7f3ea')=>rr(x,.14,y+(1-p)*.3,w-.28,h,.12,c);
const ph=draw=>()=>P.phone({live:1,draw});
const GV={look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]};
const DD={cam:[[-2,4.6,8.8],[.2,4.5,7.2]],look:[0,2.1,-.4]},DM={cam:[[-2,4.4,9.6],[-.4,4.2,8.6]],look:[0,1.7,0]},DS={cam:[[2,4.6,9.4],[.2,4.1,8.2]],look:[0,1.55,0]};
const EN={cam:[[2,3.4,10.6],[.2,3,9.4]],look:[0,1.9,0]},B2={look:[0,1.9,0],cam:[[-2,3,12.4],[.6,2.7,11.4]]};
const FM={look:[0,1.85,0],cam:[[-1.9,3,10.8],[.4,2.7,9.8]]};
const BA={look:[0,2,0],cam:[[-1.8,2.8,11.6],[.5,2.4,10.4]]},SHD={look:[0,1.9,0],cam:[[1.8,2.8,11.6],[-.5,2.5,10.6]]};
const SC={look:[0,2.05,0],cam:[[-1.8,3,12.4],[.7,2.6,11.4]]},VS={cam:[[1.5,2.6,13],[0,2.4,11.6]],look:[0,2.1,0]};
const PL={look:[0,1.9,0],cam:[[-2,3,11.4],[.5,2.5,10.2]]},PL2={look:[0,1.9,0],cam:[[2,2.8,11.2],[-.5,2.5,10.2]]};
const DR={look:[0,2,0],cam:[[2.8,2.6,11.4],[.2,2.4,10.2]]},DR2={look:[0,2,0],cam:[[-2.6,2.7,11.4],[.3,2.4,10]]};
const TP={look:[0,1.9,0],cam:[[-2,2.9,11],[.4,2.5,9.8]]},IC={look:[0,2.1,0],cam:[[1.8,2.6,10.8],[-.3,2.4,9.6]]};
const TR={look:[0,2.1,0],cam:[[-2.2,2.8,12],[.5,2.5,10.8]]},PB={look:[0,1.8,0],cam:[[-1.9,3.4,11],[.4,3,9.8]]},SF={look:[0,2.0,0],cam:[[-2.6,3,13],[.4,2.7,12]]};
// HOOK
K='Ek misaal';
s('hook',0,0,'lib',()=>P.safe({mode:'in',label:'PPF'}),{k:'Har saal '+R+'1.5 lakh',...SF});
s('hook',0,.5,'dawn',()=>P.tree({s:R+'40.68 LAKH',t0:-.6,dur:2}),{k:'15 saal baad',src:H,...TR});
K='31 December ka faisla';
s('hook',1,0,'hall',()=>P.envelope({name:'FINANCE MINISTRY',letter:[['PPF KI DAR',.38],['JAN - MARCH 2027',.34,'#c4182c']],t0:1.2}),{k:'Naya aadesh',src:OM,...EN});
s('hook',2,0,'lib',()=>P.counter({title:'PPF KI BYAAJ DAR',sub:'JANUARY SE MARCH 2027',s:'7.10%',foot:'KOI BADLAAV NAHI',t0:.4}),{src:OM});
s('hook',2,.5,'slats',()=>P.bars({items:[{l:'PPF',h:.04,v:'0',c:0x67b4ff,t:.2,vz:.6},{l:'RBI REPO',h:2.4,v:'+0.75%',c:0xff4058,t:.8,vz:.6}],w:1.7,gap:2.1,lz:.36}),{k:'October se December 2026 ka badlaav',src:'RBI, 4 December 2026',...B2});
s('hook',3,0,'hall',()=>P.scales({l:{o:st(9,C.blue),s:'MIL RAHA',c:0x8cc8ff,z:.32},r:{o:st(12,C.gold),s:'FORMULA',z:.32},tilt:t=>lerp(0,.12,EIO((t-1.4)/1.4))+Math.sin(t*1.6)*.01}),{k:'Sarkar ka apna paimaana',...SC});
K='Is video mein';
s('hook',4,0,'dawn',()=>P.cal({mon:'WO EK TAAREEKH',day:'?',foot:'AAKHIR MEIN'}),{k:'Aakhir tak rukiye'});
s('hook',4,.42,'lib',()=>P.counter({title:'TAAREEKH CHOOKE TOH',sub:'15 SAAL MEIN',s:R+'2,70,000',foot:'KAREEB, KAM',neg:1,t0:.3}),{src:H,cam:[[-1.7,2.9,13.4],[.7,2.5,12.2]]});
// NEWS
K='Khabar kya hai';
s('news',0,0,'hall',()=>temple('FINANCE MINISTRY'),{k:'Dar yahan tay hoti hai',...TC});
s('news',0,.5,'lib',()=>P.cal({mon:'APR - JUN',day:'Q1',foot:'TIMAHI',flips:[[.6,'JUL - SEP','Q2','TIMAHI'],[1.3,'OCT - DEC','Q3','TIMAHI'],[2,'JAN - MAR','Q4','TIMAHI']]}),{k:'Har 3 mahine'});
s('news',1,0,'lib',()=>P.doc({title:'OFFICE MEMO',sub:'31 DECEMBER 2026',stamp:{s:'UNCHANGED',t:3.2}}),{k:'Sab darein wahi',src:OM,note:'Namoona, asli page ki copy nahi',...DS});
s('news',2,0,'slats',()=>P.cards({w:2.4,items:[{s:['SUKANYA','SAMRIDDHI'],i:'8.2%',t:.3,z:.29},{s:['SENIOR','CITIZEN'],i:'8.2%',t:1.5,z:.32},{s:'NSC',i:'7.7%',t:4.6,z:.42}]}),{k:'January se March 2027',src:BT});
s('news',3,0,'trade',()=>P.bars({items:[{l:'KISAN VIKAS PATRA',h:2.47,v:'7.5%',c:0xffa63d,t:.3},{l:'PPF',h:2.34,v:'7.1%',c:0x67b4ff,t:2}],w:1.8,gap:2.4,lz:.32,}),{k:'January se March 2027',src:BT,...B2});
s('news',4,0,'dawn',()=>P.cal({mon:'APRIL',day:2020,foot:'7.1%',flips:[[2.8,'MARCH ANT',2027,'AGLI SAMEEKSHA']]}),{k:'Tab se wahi dar',src:BT});
// FORMULA
K='Dar aati kahan se hai';
s('formula',0,0,'trade',()=>P.console2({title:'7.1% KAHAN SE AAYA?',b:[{s:'ANDAAZA',i:'×',c:C.red},{s:'FORMULA',i:'✓',c:C.green}],press:[[1.6,0],[2.8,1]]}));
s('formula',1,0,'city',()=>P.versus({a:P.temple('SARKAR',.8),b:P.tower('BAZAAR',0x1d2a52,3.8),s:'%'}),{k:'Sarkar bhi udhaar leti hai',...VS});
s('formula',1,.5,'lib',()=>P.doc({title:'SARKARI BOND',sub:'BYAAJ = AADHAAR',mag:1}),{k:'Aadhaar',note:M,...DM});
s('formula',2,0,'hall',()=>P.stairs({items:['BOND','+0.25%'],every:1.4,w:2.5}),{k:'PPF ke liye',src:MP,look:[0,1.3,0],cam:[[-1.8,2.6,9.8],[.5,2.3,9]]});
s('formula',3,0,'lib',()=>P.doc({title:'RBI REPORT',sub:'OCTOBER 2026  /  TABLE II.9',zones:[{y:2.02,h:.98,t:1.6}]}),{k:'Yahan chhapa hai',note:'Namoona, asli page ki copy nahi',...DS});
s('formula',4,0,'slats',()=>P.bars({items:[{l:'BOND AVERAGE',h:2.3,v:'6.97%',c:0x67b4ff,t:.4},{l:'FORMULA',h:2.38,v:'7.22%',c:0xffcf5c,t:5}],w:1.8,gap:2.2,lz:.34}),{k:'6.97% + 0.25% = 7.22%',src:MP,...B2});
s('formula',5,0,'lib',()=>P.cards({w:2.8,gap:.8,items:[{s:'FORMULA',i:'7.22%',t:-.5,z:.38},{s:'MIL RAHA HAI',i:'7.1%',t:.5,c:RD,z:.34}]}),{k:'October se December 2026',src:MP});
// GAP
K='Formule se neeche';
s('gap',0,0,'dawn',()=>P.coins({st:[{n:20,x:-1.7,c:C.blue,v:R+'10 LAKH',lc:0x8cc8ff,t:.2,d:1,vz:.5},{n:1,x:1.8,c:C.gold,v:R+'1,200',lc:0xffd873,t:3,d:.3,vz:.55}]}),{k:'0.12% ka fark, 1 saal',note:'Dher bilkul anupaat mein nahi',src:MP,look:[0,1.8,0],cam:[[-2,2.8,12],[.6,2.6,11]]});
s('gap',1,0,'lib',()=>P.crowd({n:11,cols:11,dx:.98,s:.95,z0:1,fn:(i,t)=>i==5?(t>2.2?0xd01a32:0x474f70):(t>1+i*.08?0x2fae74:0x474f70)}),{k:'Report ki 11 yojanayein',h:'PPF akela',ht:2.6,hc:'red',src:MP,look:[0,1.35,0],cam:[[-2.2,2.4,12],[.6,2.2,11]]});
s('gap',1,.58,'slats',()=>P.bars({items:[{l:'NSC',h:2.1,v:'+0.85',c:0x25d07e,t:-.4,vz:.42},{l:'SENIOR',h:1.88,v:'+0.76',c:0x25d07e,t:-.2,vz:.42},{l:'SUKANYA',h:1.19,v:'+0.48',c:0x25d07e,t:0,vz:.42},{l:'PPF',h:-.3,v:'-0.12',c:0xff4058,t:.5,vz:.46}],w:1.25,gap:.95,lz:.28}),{k:'Formule se fark (%)',src:MP,look:[0,2.3,0],cam:[[-2.2,3.1,12.6],[.8,2.8,11.8]]});
s('gap',2,0,'trade',()=>P.passbook({title:'NSC',rows:[['FORMULA','6.85%',1.8],['MILTA HAI','7.7%',4.4,'#0f7a50'],['FARK','+0.85%',5.6,'#0f7a50']]}),{k:'Yahan ulta hai',src:MP,...PB});
s('gap',3,0,'hall',()=>P.gavel({hits:[4.4],name:'AAKHRI FAISLA: SARKAR'}),{k:'Formula paimaana hai, hukm nahi',src:BT,...GV});
s('gap',4,0,'city',()=>P.versus({a:P.tower('CHHOTI BACHAT',0x0f5a3c,3.8),b:P.tower('BANK JAMA',0x1d2a52,3.8)}),{k:'Dono ki darein judi hain',src:'RBI, October 2026 report',...VS});
s('gap',4,.6,'trade',()=>P.scales({l:{o:st(8,C.green),s:'BACHAT',c:0x5fe3a4,z:.32},r:{o:st(8,C.blue),s:'BANK',c:0x8cc8ff,z:.34},tilt:t=>.12*Math.sin(t*1.5)}),{k:'Dono taraf dekhna padta hai',...SC});
s('gap',5,0,'lib',()=>P.cal({mon:'OCT - DEC 2026',day:'✓',foot:'AANKDA HAI',flips:[[3.6,'JAN - MARCH 2027','?','NAHI MILA']]}),{k:'Kis timahi ka hisaab'});
// STORY
K='Ek ajeeb kissa';
s('story',0,0,'dawn',()=>P.cal({mon:'MARCH 2021',day:31,foot:'SAAL KA AAKHRI DIN'}),{k:'Financial year ka aakhri din',src:DH});
s('story',1,0,'hall',()=>P.envelope({name:'AADESH',letter:[['PPF: 7.1% SE',.38],['6.4%',.56,'#c4182c']],t0:.8}),{k:'31 March 2021',src:DH,...EN});
s('story',2,0,'lib',()=>P.doc({title:'AADESH',sub:'31 MARCH 2021',stamp:{s:'WAPAS',t:3}}),{k:'1 April 2021: "galti se jaari"',src:DH,note:'Namoona',...DS});
s('story',3,0,'trade',()=>P.scales({l:{o:st(8,C.green),s:'UPAR',c:0x5fe3a4,z:.34},r:{o:st(8,C.red),s:'NEECHE',c:0xff7a88,z:.34},tilt:t=>.15*Math.sin(t*1.3)}),{k:'Har timahi badal sakti hai',...SC});
// HISTORY
K='12% ka zamaana';
s('history',0,0,'dawn',()=>P.crowd({n:24,cols:8,dx:1,dz:1,z0:2.2,fn:(i,t)=>[0xc88a2c,0x474f70,0x8d1424,0x2a6b54][i%4]}),{k:'"Hamare zamaane mein..."',h:'12%',ht:3.4,hc:'gold',cam:[[2.2,3,10.6],[0,3.3,9.8]],look:[0,1.1,0]});
s('history',1,0,'lib',()=>P.goldbars({s:'12%',sz:1.3}),{k:'1986 se January 2000',src:HI});
s('history',2,0,'slats',()=>P.series({pts:[['1986',12],['2000',11],['2001',9.5],['2003',8],['2012',8.8],['2018',7.6],['2019',7.9],['2020',7.1],['2027',7.1]],min:1.6,marks:[0,3,8],fmt:v=>v+'%',c:0xffcf5c,dur:3,t0:.1}),{k:'PPF ki dar',note:'Chune hue saal, doori barabar nahi',src:HI,look:[0,1.7,0]});
s('history',3,0,'trade',()=>P.bars({items:[{l:'MARCH 2020',h:2.45,v:'7.9%',c:0xffa63d,t:.2},{l:'APRIL 2020',h:2.2,v:'7.1%',c:0xff4058,t:2.2}],w:1.8,gap:2.2,lz:.34}),{k:'Ek jhatke mein',src:'Business Standard, 1 April 2020',...B2});
// MATH
K='Aapka hisaab';
s('math',0,0,'lib',()=>P.cal({mon:'APRIL',day:'1-5',foot:'HAR SAAL'}),{k:R+'1.5 lakh, saal mein ek baar',note:M});
s('math',0,.55,'hall',()=>P.passbook({title:'PPF PASSBOOK',rows:[['SAAL 1',R+'1,50,000',0],['SAAL 2',R+'1,50,000',.5],['SAAL 3',R+'1,50,000',1],['SAAL 15',R+'1,50,000',1.8,'#c4182c']]}),{k:'15 baar',note:M,...PB});
s('math',1,0,'dawn',()=>P.coins({st:[{n:23,x:0,r:.8,c:C.blue,v:R+'22.5 LAKH',lc:0x8cc8ff,t:.2,d:2.2,vz:.65}]}),{k:'Aapki jeb se',src:H,look:[0,1.9,0]});
s('math',2,0,'slats',()=>P.bars({items:[{l:'JAMA',h:2.5,v:R+'22.5 LAKH',c:0x67b4ff,t:-1,d:.2,vz:.46},{l:'BYAAJ',h:2.02,v:R+'18.18 LAKH',c:0x25d07e,t:.8,vz:.46}],w:1.8,gap:2.3,lz:.36}),{k:'15 saal ka jod',src:H,...B2});
s('math',2,.6,'lib',()=>P.goldbars({s:R+'40.68 LAKH',sz:.95}),{k:'Kul rakam',src:H});
s('math',3,0,'trade',ph((x,w,h,t)=>{T2(x,'PPF MEIN JAMA',w/2,.65,.19,'#cfd8ef',{ls:2});bub(x,w,1.0,1.2);T2(x,'SAAL KE',w/2,1.26,.16,'#4a5272');T2(x,R+'60,000',w/2,1.74,.42,'#141a30',{max:w-.5});const p=E3((t-4)/.4);if(p>0){bub(x,w,2.5,1.2,p,'#1d3a35');T2(x,'MAHINE KE BARABAR',w/2,2.76,.14,'#a9d8c5',{max:w-.5});T2(x,R+'5,000',w/2,3.22,.42,'#7ff0c4')}}),{k:'Chhoti rakam',note:M});
s('math',4,0,'dawn',()=>P.coins({st:[{n:14,x:-1.8,c:C.blue,v:R+'9 LAKH',lc:0x8cc8ff,t:.1,d:.9,vz:.5},{n:25,x:1.8,c:C.green,v:R+'16.25 LAKH',lc:0x5fe3a4,t:1.5,d:1.4,vz:.5}]}),{k:'Jama vs milega',note:'7.1%, '+R+'60,000 har April, 15 saal',look:[0,2,0],cam:[[-2,2.8,12.4],[.6,2.6,11.4]]});
s('math',5,0,'hall',()=>P.console2({title:'15 SAAL TAK 7.1%?',b:[{s:'GUARANTEE',i:'×',c:C.red},{s:'MISAAL',i:'✓',c:C.blue}],press:[[1.8,0],[3.4,1]]}),{k:'Zaroori shart'});
// REAL
K='Mehngai ka asar';
s('real',0,0,'dawn',()=>P.mandi({flip:2}),{k:'Paise ki taakat kam hoti hai',note:M,cam:[[2.4,2.9,11],[.4,2.5,9.6]],look:[0,1.8,0]});
s('real',1,0,'slats',()=>P.bars({items:[{l:'MEHNGAI',h:2.1,v:'6.17%',c:0xff4058,t:1.6},{l:'PPF',h:2.41,v:'7.1%',c:0x25d07e,t:6}],w:1.8,gap:2.1,lz:.36}),{k:'November 2026 ki mehngai vs PPF',src:CP,...B2});
s('real',2,0,'sea',()=>P.iceberg({top:'ASLI BADHAT <1%',bottom:'MEHNGAI 6.17%',t1:1.8,t2:.6}),{k:'7.1% ka batwara',note:'Chitra samjhane ke liye',cam:[[-1.6,3.9,12.4],[.7,2.9,11.6]],look:[.3,3.0,0],look2:[.3,2.1,0]});
s('real',3,0,'lib',()=>P.coins({st:[{n:25,x:-1.9,c:C.gold,v:R+'40.68 LAKH',lc:0xffd873,t:.2,d:1,vz:.48},{n:12,x:1.9,c:C.red,v:R+'19.5 LAKH',lc:0xff7a88,t:5.6,d:1,vz:.48}]}),{k:'15 saal baad vs aaj ki keemat',note:'Maan kar: mehngai 5% har saal',src:H,look:[0,2,0],cam:[[-2,2.8,12.4],[.6,2.6,11.4]]});
s('real',4,0,'hall',()=>P.basket({name:'KHARIDNE KI TAAKAT',items:[{s:'RATION',t:.5,c:0x0f5a3c},{s:'FEES',t:1.3},{s:'DAWAI',t:2.1,c:0x8a5a12}]}),{k:'Rakam nahi, taakat dekhiye',look:[0,1.6,0],cam:[[-1.8,3,11],[.5,2.6,10]]});
// FD
K='PPF ya FD';
s('fd',0,0,'city',()=>P.versus({a:P.tower('BANK FD',0x5a1a26,3.8),b:P.temple('PPF',.8)}),{k:'Pehle tax dekhiye',...VS});
s('fd',1,0,'lib',()=>P.counter({title:'SBI FD: 5 SE 10 SAAL',sub:'AAM GRAHAK',s:'6.05%',foot:'15 DECEMBER 2026 SE',t0:1.4}),{src:SB});
s('fd',1,.7,'hall',()=>P.doc({title:'FD KA BYAAJ',sub:'AAMDANI MEIN JUDTA HAI',stamp:{s:'TAX LAGEGA',t:.5}}),{k:'Byaaj par tax',note:M,...DS});
s('fd',2,0,'slats',()=>P.bars({items:[{l:'FD',h:2.4,v:'6.05%',c:0xffa63d,t:-1,d:.2},{l:'30% TAX KE BAAD',h:1.68,v:'4.2%',c:0xff4058,t:1.6},],w:1.8,gap:2.3,lz:.31}),{k:'Haath mein kitna',note:'Cess alag se, yahan nahi joda',src:SB,...B2});
s('fd',3,0,'lib',()=>P.shield({s:'TAX-FREE',z:.5}),{k:'PPF ka byaaj',src:'Upstox, PPF tax',...SHD});
s('fd',3,.5,'trade',()=>P.cards({w:2.7,gap:.8,items:[{s:'BYAAJ',f:'TAX-FREE',i:'✓',t:-.3,c:G,z:.4},{s:'MATURITY',f:'TAX-FREE',i:'✓',t:.3,c:G,z:.38}]}),{k:'Purana aur naya, dono regime'});
s('fd',4,0,'hall',()=>P.console2({title:'JAMA KARNE PAR CHHOOT',b:[{s:['PURANA','REGIME'],i:'✓',c:C.green},{s:['NAYA','REGIME'],i:'×',c:C.red}],press:[[2.4,0],[4.2,1]]}),{k:R+'1.5 lakh tak ki chhoot',src:'Business Standard, section 123'});
s('fd',5,0,'city',()=>P.padlock({s:'FD KI DAR',shut:2.2,c:0x1f5f9e}),{k:'Pehle din se tay',...PL});
// FLOAT
K='Lock ya badalti dar';
s('float',0,0,'lib',()=>P.safe({mode:'shut',label:'NSC'}),{k:'Jama ke din ki dar',src:'Business Today, 30 December 2026',...SF});
s('float',0,.52,'hall',()=>P.cal({mon:'NSC: 5 SAAL',day:'7.7%',foot:'SAAL 1',flips:[[1.2,'NSC: 5 SAAL','7.7%','SAAL 3'],[2.4,'NSC: 5 SAAL','7.7%','SAAL 5']]}),{k:'Poori avadhi, ek hi dar',note:M});
s('float',1,0,'trade',()=>P.passbook({title:'PPF PASSBOOK',rows:[['PURANA BALANCE',R+'10,00,000',0],['PURANI DAR','7.1%',.8],['NAYI DAR','?',3,'#c4182c'],['LAAGU','POORE PAR',4,'#c4182c']]}),{k:'PPF mein aisa nahi',note:M,...PB});
s('float',2,0,'slats',()=>P.cards({w:2.8,gap:.8,items:[{s:'DAR BADHI',f:'SAB PAISE KO FAYDA',i:'↑',t:.1,c:G,z:.38},{s:'DAR GHATI',f:'SAB PAISE KO NUKSAAN',i:'↓',t:2.6,c:RD,z:.38}]}),{k:'Purane paise par bhi'});
// LOCKIN
K='Kya paisa phans jaata hai';
s('lockin',0,0,'lib',()=>P.padlock({s:'15 SAAL',open:3.6}),{k:'Poori tarah nahi',look:[0,2.3,0],cam:[[2,2.9,13],[-.5,2.7,12.2]]});
s('lockin',1,0,'dawn',()=>P.cal({mon:'JANUARY',day:2027,foot:'KHAATA KHOLA',flips:[[3.2,'APRIL',2028,'SE LOAN']]}),{k:'Misaal',src:PS});
s('lockin',2,0,'slats',()=>P.coins({st:[{n:24,x:-1.8,c:C.blue,v:'BALANCE',lc:0x8cc8ff,t:-.5,d:.6,vz:.42},{n:6,x:1.8,c:C.gold,v:'25% LOAN',lc:0xffd873,t:1.2,d:.7,vz:.45}]}),{k:'2 saal pehle ka balance',src:PS,look:[0,1.9,0],cam:[[-2,2.8,12.2],[.6,2.6,11.2]]});
s('lockin',2,.56,'hall',()=>P.counter({title:'LOAN KA BYAAJ',sub:'36 MAHINE MEIN LAUTAYA',s:'1%',foot:'SAALANA',t0:.6}),{src:PS,cam:[[-1.7,2.9,11.6],[.7,2.5,10.4]]});
s('lockin',3,0,'lib',()=>P.safe({mode:'open',label:'PPF'}),{k:'April 2032 se: saal mein 1 baar, 50% tak',src:PS,...SF});
s('lockin',4,0,'trade',()=>P.form({title:'KHAATA JALDI BAND',rows:[{s:'GAMBHEER BEEMARI',on:4.9},{s:'OONCHI PADHAI',on:6},{s:'RESIDENCY BADLI',on:6.9}],foot:'FORM 5'}),{k:'5 saal baad, khaas wajah se',src:PS,...FM});
s('lockin',4,.76,'slats',()=>P.bars({items:[{l:'DAR',h:2.4,v:'7.1%',c:0x25d07e,t:-1,d:.2},{l:'JALDI BAND',h:2.06,v:'6.1%',c:0xff4058,t:.4}],w:1.8,gap:2.1,lz:.34}),{k:'1% kam byaaj',src:PS,note:M,...B2});
s('lockin',5,0,'hall',()=>P.shield({s:'KURKI NAHI',z:.44,c:0x1f5f9e}),{k:'Karz ke liye adaalat bhi nahi',src:PS+', para 15',...SHD});
// EXTEND
K='15 saal ke baad';
s('extend',0,0,'city',()=>P.chess(),{k:'Agli chaal',cam:[[3.2,4.6,9.6],[1.4,3.6,8.2]],look:[-.2,1.35,0]});
s('extend',1,0,'lib',()=>P.cal({mon:'MARCH',day:2027,foot:'GINTI SHURU'}),{k:'January 2027 ka khaata',src:PS});
s('extend',1,.42,'dawn',()=>P.daywall({n:15,cols:5,s:.9,col:i=>i<14?0x2f74d8:C.green,when:i=>.2+i*.2}),{k:'15 poore financial year',h:'March 2042',ht:3.6,hc:'gold',src:PS,look:[0,1.9,0],cam:[[-2.2,2.9,12],[.8,2.6,11]]});
s('extend',2,0,'hall',()=>P.cards({w:2.4,items:[{s:['PAISA','NIKAALO'],i:'1',t:1.4,z:.32},{s:['BINA JAMA','CHALNE DO'],i:'2',t:3,z:.3},{s:['5 SAAL','BADHAO'],i:'3',t:5.1,z:.34,c:G}]}),{k:'3 raaste',src:PS});
s('extend',3,0,'trade',()=>P.form({title:'5 SAAL AUR',rows:[{s:'JAMA JAARI RAKHNA HAI',on:1.6},{s:'1 SAAL KE ANDAR DIYA',on:4.2}],foot:'FORM 4'}),{k:'Yaad rakhiye',src:PS,...FM});
s('extend',4,0,'dawn',()=>P.tree({s:R+'66.58 LAKH',t0:-.4,dur:3,k:1.08}),{k:'20 saal, jama jaari',note:'Maan kar: dar 7.1% hi rahe',src:H,...TR});
// OTHERS
K='Zyada dar wali 2 yojanayein';
s('others',0,0,'lib',()=>P.bars({items:[{l:'PPF',h:2.08,v:'7.1%',c:0x67b4ff,t:.1},{l:'SUKANYA',h:2.4,v:'8.2%',c:0x25d07e,t:.9},{l:'SENIOR',h:2.4,v:'8.2%',c:0xffa63d,t:1.6}],w:1.5,gap:1.3,lz:.3}),{k:'January se March 2027',src:BT,...B2});
s('others',1,0,'dawn',()=>P.house({price:'8.2%',t0:1}),{k:'Sukanya Samriddhi: beti ke naam',src:BT,...HO});
s('others',1,.48,'slats',()=>P.cards({w:2.4,items:[{s:['SAAL SE','CHHOTI'],i:'10',t:-.3,z:.3},{s:['SAAL','JAMA'],i:'15',t:.9,z:.34},{s:['SAAL MEIN','POORA'],i:'21',t:3,z:.32}]}),{k:'Sukanya ke niyam',src:'PIB, January 2026'});
s('others',2,0,'hall',()=>P.goldbars({s:R+'30 LAKH',sz:1}),{k:'Senior Citizen scheme, 60+',src:'SBI, SCSS'});
s('others',2,.6,'trade',ph((x,w,h,t)=>{T2(x,'HAR TIMAHI',w/2,.68,.22,'#ffe3a0',{ls:2});bub(x,w,1.15,1.6);T2(x,'BYAAJ AAYA',w/2,1.5,.18,'#4a5272');T2(x,'+'+R+'61,500',w/2,2.08,.4,'#0f7a50',{max:w-.5});T2(x,'8.2%, '+R+'30 LAKH PAR',w/2,3.25,.18,'#fff',{max:w-.3})}),{k:'Tax se pehle',note:M});
s('others',3,0,'lib',()=>P.console2({title:'BYAAJ PAR TAX?',b:[{s:['SENIOR','CITIZEN'],i:'%',c:C.red},{s:'PPF',i:'0',c:C.green}],press:[[.8,0],[2.6,1]]}),{src:'Central Bank of India, SCSS'});
// FIFTH
K='Wo ek taareekh';
s('fifth',0,0,'dawn',()=>P.cal({mon:'HAR MAHINE',day:5,foot:'TAK JAMA'}),{k:'Yaad rakhiye',src:PS});
s('fifth',1,0,'slats',()=>P.daywall({n:30,cols:10,s:.84,col:i=>i<5?C.green:0x2f74d8,when:i=>i<5?.2+i*.12:3+(i-5)*.07}),{k:'5 ke baad ka sabse kam balance gina jaata hai',src:PS+', para 7',look:[0,1.5,0],cam:[[-1.8,2.7,12],[.6,2.4,11]]});
s('fifth',2,0,'trade',ph((x,w,h,t)=>{T2(x,'JAMA',w/2,.65,.22,'#cfd8ef',{ls:3});bub(x,w,1.0,1.2);T2(x,'6 TAAREEKH',w/2,1.28,.2,'#c4182c');T2(x,R+'1,50,000',w/2,1.76,.36,'#141a30',{max:w-.5});const p=E3((t-3.6)/.4);if(p>0){bub(x,w,2.5,1.2,p,'#c4182c');T2(x,'IS MAHINE KA BYAAJ',w/2,2.76,.14,'#ffd9de',{max:w-.5});T2(x,'-'+R+'887',w/2,3.22,.44,'#fff')}}),{k:'Ek din ki deri',src:'Hisaab: 1.5 lakh x 7.1% / 12'});
s('fifth',3,0,'hall',()=>P.cards({w:2.3,items:[{s:'JANUARY',i:'✓',t:3.2,c:G,z:.34},{s:'FEBRUARY',i:'✓',t:3.9,c:G,z:.34},{s:'MARCH',i:'✓',t:4.6,c:G,z:.36}]}),{k:'5 January 2027 tak jama',src:PS});
s('fifth',4,0,'lib',()=>P.cal({mon:'APRIL',day:5,foot:'TAK'}),{k:'Asli khel April ka'});
s('fifth',4,.45,'slats',()=>P.bars({items:[{l:'5 APRIL TAK',h:2.5,v:R+'10,650',c:0x25d07e,t:-.4,d:.8,vz:.48},{l:'MARCH ANT',h:.04,v:R+'0',c:0xff4058,t:2.4,vz:.55}],w:1.8,gap:2.2,lz:.33}),{k:'Us saal ka byaaj, '+R+'1.5 lakh par',src:'Hisaab: 7.1%',...B2});
s('fifth',5,0,'hall',()=>P.coins({st:[{n:25,x:-1.9,c:C.green,v:R+'40.68 LAKH',lc:0x5fe3a4,t:-.3,d:.8,vz:.46},{n:23,x:1.9,c:C.red,v:R+'37.98 LAKH',lc:0xff7a88,t:1.6,d:1,vz:.46}]}),{k:'April mein vs March ant mein',src:'Hisaab: 7.1%, 15 saal',look:[0,2,0],cam:[[-2,2.8,12.4],[.6,2.6,11.4]]});
s('fifth',5,.55,'lib',()=>P.counter({title:'SIRF TAAREEKH KA FARK',sub:'15 SAAL MEIN',s:R+'2,69,695',foot:'KAREEB '+R+'2.70 LAKH',neg:1,t0:.1}),{src:'Hisaab: 7.1%',cam:[[1.7,2.9,13.4],[-.7,2.5,12.2]]});
s('fifth',6,0,'dawn',()=>P.clock({secs:[{a:9,b:12,c:0xffb52e}],from:9,to:11.9,dur:3.5}),{look:[0,1.8,0],k:'Aakhri din par mat chhodiye'});
// CHECK
K='4 zaroori baatein';
s('check',0,0,'city',()=>P.stairs({items:['1','2','3','4'],every:.5}),{k:'Paisa daalne se pehle',look:[0,1.6,0],cam:[[-1.8,2.8,10.6],[.5,2.5,9.8]]});
s('check',1,0,'lib',()=>P.padlock({s:'KHAATA BAND',shut:4.6}),{k:'1. Saal mein kam se kam '+R+'500',src:PS,...PL});
s('check',1,.6,'trade',()=>P.cards({w:2.8,gap:.8,items:[{s:R+'50',f:'FEES',t:-.2,z:.6},{s:R+'500',f:'HAR CHHOOTE SAAL KA',t:1.2,z:.6,c:RD}]}),{k:'Chaalu karane ka kharch',src:PS});
s('check',2,0,'hall',()=>P.basket({name:R+'1.5 LAKH KI SEEMA',items:[{s:['AAPKA','KHAATA'],t:.3},{s:['BETE KA','KHAATA'],t:2.4,c:0x0f5a3c},{s:['BETI KA','KHAATA'],t:3.1,c:0x8a5a12}]}),{k:'2. Bachchon ke khaate bhi',src:PS,look:[0,1.6,0],cam:[[-1.8,3,11],[.5,2.6,10]]});
s('check',3,0,'lib',()=>P.idcard({title:'PPF KHAATA',rows:['EK NAAM','EK KHAATA','NO JOINT']}),{k:'3. Ek insaan, ek khaata',src:PS,...IC});
s('check',4,0,'dawn',()=>P.door({s:'EMERGENCY',knock:[1,1.4,3]}),{k:'4. Emergency ka paisa alag rakhiye',...DR});
// ANSWER
K='Seedha jawaab';
s('answer',0,0,'lib',()=>P.counter({title:'PPF',sub:'JANUARY SE MARCH 2027',s:'7.10%',foot:'NAHI BADHI',t0:1}),{src:OM,cam:[[1.7,2.9,12.4],[-.7,2.5,11.2]]});
s('answer',0,.55,'slats',()=>P.bars({items:[{l:'FORMULA',h:2.44,v:'7.22%',c:0xffcf5c,t:-.2},{l:'PPF',h:2.4,v:'7.1%',c:0x67b4ff,t:.5}],w:1.8,gap:2.1,lz:.36}),{k:'October se December 2026',src:MP,...B2});
s('answer',1,0,'hall',()=>P.scales({l:{o:st(8,C.green),s:'TAX-FREE',c:0x5fe3a4,z:.32},r:{o:st(8,C.red),s:'INTEZAAR',c:0xff7a88,z:.32},tilt:t=>.12*Math.sin(t*1.5)*Math.exp(-t*.2)}),{k:'Taakat aur kamzori',...SC});
s('answer',2,0,'dawn',()=>P.cal({mon:'JANUARY 2027',day:1,foot:'IS DIN TAK'}),{});
// OUTRO
K='Aapki rai';
s('outro',0,0,'trade',()=>P.console2({title:'PPF KI DAR',b:[{s:['BADHNI','CHAHIYE'],i:'↑',c:C.blue},{s:['THEEK','HAI'],i:'✓',c:C.green}],press:[[2.6,0],[4.2,1]]}),{k:'Comment mein likhiye'});
s('outro',1,0,'city',ph((x,w,h,t)=>{const N=[['BACHAT','Dar aur niyam'],['IPO','Open aur upcoming'],['FILINGS','Company disclosures'],['NEWS','Aasaan bhasha mein']];T2(x,'Filing Desk',w/2,.62,.27,'#fff');T2(x,'INDIA',w/2,.86,.13,'#5fe3b4',{ls:4});N.forEach((n,i)=>{const p=E3((t-.4-i*.5)/.4);if(p<=0)return;rr(x,.14,1.1+i*.74+(1-p)*.3,w-.28,.64,.1,'#f4efe2');T2(x,n[0],.28,1.33+i*.74,.2,['#b5162a','#14699b','#0f7a50','#8a5a12'][i],{a:'left'});T2(x,n[1],.28,1.57+i*.74,.13,'#4a5272',{a:'left',w:700})})}),{k:'Bachat, IPO, market news'});
s('outro',1,.6,'slats',()=>P.logo3({}),{look:[0,1.15,0],cam:[[-1.8,2.7,11.8],[.4,2.3,10.8]]});
s('outro',2,0,'trade',ph((x,w,h,t)=>{x.fillStyle='#1fb673';[[0,.3],[1,.45],[2,.6],[3,.78]].forEach(([i,q])=>x.fillRect(w/2-.42+i*.22,1.5-q,.16,q));T2(x,'Filing Desk India',w/2,1.95,.24,'#fff',{max:w-.3});const on=t>5;rr(x,.3,2.4,w-.6,.56,.28,on?'#f4efe2':'#e0213a');T2(x,on?'✓ Subscribed':'Subscribe',w/2,2.69,.23,on?'#141a30':'#fff');T2(x,'filingdeskindia.net',w/2,3.4,.17,'#ffe3a0')}),{k:'March mein PPF bharne walon ko bhejiye'});
s('outro',3,0,'lib',()=>P.logo3({s:'Filing Desk India'}),{k:'Sirf jaankari ke liye, nivesh ki salah nahi',look:[0,1.15,0],cam:[[1.8,2.9,11.4],[-.3,2.5,10.2]],tick:'Milte hain agli khabar mein'});
