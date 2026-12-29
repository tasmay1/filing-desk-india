import{T,C,cl,E3,EIO,lerp,T2,rr}from'./kit.js';import*as P from'./props.js';
const R='₹',L=[],S=(s,b,f,set,p,o={})=>L.push({s,b,f,set,p,...o});export const SHOTS=L;
let K='';const s=(...a)=>{a[5]={tick:K,...(a[5]||{})};S(...a)};
const RB='RBI, 15 June 2026',BS='Business Standard, 2 July 2025',IR='IRDAI Annual Report 2024-25, Outlook Money',HY='Outlook Money, 6 September 2026',LL='LiveLaw, 12 May 2026',OM='RBI Ombudsman FAQ, 2026',FL='IRDAI circulars, 2024';
const M='Misaal ke liye',H='Hisaab: 8.75%, 20 saal, rate wahi rahe',G=0x0f5a3c,RD=0x6a1522;
const st=(n,c)=>P.coinStack(n,c,.4,.1);
const still=g=>{g.u=()=>{};return g},temple=(n,k=.92)=>still(P.temple(n,k)),tower=(n,c=0x1d2a52,h=4.3)=>still(P.tower(n,c,h));
const TC={cam:[[3,1.6,13],[.6,2.4,11.6]],look:[0,1.9,0]},TC2={cam:[[-3,1.6,13],[-.6,2.4,11.6]],look:[0,1.9,0]};
const HO={look:[0,2,0],cam:[[-2.4,2.6,11.6],[.5,2.5,10.4]]},HO2={look:[0,2,0],cam:[[2.6,2.4,12],[-.4,2.6,10.8]]};
const bub=(x,w,y,h,p=1,c='#f7f3ea')=>rr(x,.14,y+(1-p)*.3,w-.28,h,.12,c);
const ph=draw=>()=>P.phone({live:1,draw});
const GV={look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]};
const DD={cam:[[-2,4.6,8.8],[.2,4.5,7.2]],look:[0,2.1,-.4]},DM={cam:[[-2,4.4,9.6],[-.4,4.2,8.6]],look:[0,1.7,0]},DS={cam:[[2,4.6,9.4],[.2,4.1,8.2]],look:[0,1.55,0]};
const EN={cam:[[2,3.4,10.6],[.2,3,9.4]],look:[0,1.9,0]};
const B2={look:[0,1.9,0],cam:[[-2,3,12.4],[.6,2.7,11.4]]};
const FM={look:[0,1.85,0],cam:[[-1.9,3,10.8],[.4,2.7,9.8]]},FM2={look:[0,1.85,0],cam:[[1.9,3,10.8],[-.4,2.7,9.8]]};
const BK={look:[0,1.7,0],cam:[[-2.2,3.6,11],[.5,3.1,10]]},BA={look:[0,2,0],cam:[[-1.8,2.8,11.6],[.5,2.4,10.4]]},SHD={look:[0,1.9,0],cam:[[1.8,2.8,11.6],[-.5,2.5,10.6]]};
const SC={look:[0,2.05,0],cam:[[-1.8,3,12.4],[.7,2.6,11.4]]},VS={cam:[[1.5,2.6,13],[0,2.4,11.6]],look:[0,2.1,0]};
// HOOK
K='Loan ke saath insurance?';
s('hook',0,0,'city',()=>temple('BANK'),{k:'Loan pass karana hai?',h:'"Policy leni padegi"',ht:1.6,hc:'red',...TC});
s('hook',0,.55,'trade',()=>P.form({title:'LOAN FORM',rows:[{s:'HOME LOAN',on:-1,c:'#0f7a50'},{s:'INSURANCE',on:1.1},{s:'CREDIT CARD',on:1.9}]}),{k:'Kaagaz mein kya kya?',note:M,...FM});
s('hook',1,0,'dawn',()=>P.house({price:R+'50 LAKH'}),{k:'Home loan',note:M,...HO});
s('hook',1,.5,'lib',()=>P.basket({name:'AAPKA LOAN',items:[{s:['HOME','LOAN'],t:-1,c:0x24407e},{s:['POLICY',R+'1.5 L'],t:.5,c:0xb5162a}]}),{k:'Chupchaap jod di',note:M,...BK});
s('hook',2,0,'slats',()=>P.counter({title:R+'1.5 LAKH KI POLICY',sub:'20 SAAL MEIN CHUKAYA',s:R+'3,18,000',foot:'KAREEB',neg:1,t0:.8}),{src:H,cam:[[-1.7,2.9,13],[.7,2.5,11.8]]});
s('hook',3,0,'dawn',()=>P.cal({mon:'JANUARY 2027',day:1,foot:'NAYA NIYAM'}),{k:'RBI ka naya niyam',src:RB});
s('hook',3,.5,'hall',()=>P.safe({mode:'open',label:'POORA PAISA'}),{k:'Galat bikri saabit, toh',h:'Paisa wapas',ht:1.6,hc:'gold',src:RB,look:[0,2,0],cam:[[-2.6,3,13],[.4,2.7,12]]});
s('hook',4,0,'lib',()=>P.doc({title:'BAAREEK SHART',sub:'DHYAAN SE PADHIYE',mag:1}),{k:'Ek shart',note:M,...DM});
s('hook',4,.48,'city',()=>P.stairs({items:['1','2','3','4','5'],every:.55}),{k:'Aakhir mein',h:'5 sawaal',ht:1.4,hc:'gold',look:[0,1.8,0]});
// RULE
K='Khabar kya hai';
s('rule',0,0,'hall',()=>temple('RBI'),{h:'15 June 2026',ht:1.4,hc:'gold',src:RB,...TC2});
s('rule',0,.55,'lib',()=>P.doc({title:'RBI DIRECTIONS',sub:'15 JUNE 2026',hl:['BIKRI KE','NAYE NIYAM']}),{k:'Niyam ka saar',note:'Saar hai, page ki copy nahi',src:RB,...DD});
s('rule',1,0,'dawn',()=>P.cal({mon:'DECEMBER 2026',day:31,foot:'PURANA',flips:[[1.2,'JANUARY 2027',1,'LAAGU']]}),{k:'Is din se laagu',src:RB});
s('rule',2,0,'city',()=>P.cards({w:2.4,items:[{s:'BANK',i:'1',t:.3,z:.44},{s:'NBFC',i:'2',t:1.7,z:.44,c:G},{s:['HOUSING','FINANCE'],i:'3',t:3.1,z:.36,c:RD}]}),{k:'Kin par laagu',src:RB});
s('rule',3,0,'trade',()=>P.basket({name:'BANK KI DUKAAN',items:[{s:['INSUR-','ANCE'],t:1.6,c:0xb5162a},{s:['MUTUAL','FUND'],t:2.6,c:0x24407e},{s:'PENSION',t:3.3,c:0x2a6b54},{s:['CREDIT','CARD'],t:4,c:0x8a5a12}]}),{k:'Sirf insurance nahi',src:RB,...BK});
// WHY
K='Zaroorat kyun padi';
s('why',0,0,'city',()=>P.banks({line:99}),{k:'Bank ek dukaan bhi hai',cam:[[3,4.4,11.6],[-.6,3.6,10.4]],look:[0,1.4,0]});
s('why',1,0,'hall',()=>temple('BANK'),{k:'FY 2023-24',h:'Insurance bechkar kamai',ht:1.2,hc:'gold',src:BS,...TC});
s('why',1,.5,'lib',()=>P.goldbars({s:R+'14,500 CRORE',sz:.95}),{k:'Insurance se commission, FY24',src:BS});
s('why',2,0,'slats',()=>P.scales({l:{o:st(4,C.green),s:'ZAROORAT',c:0x5fe3a4,z:.32},r:{o:st(14,C.red),s:'TARGET',c:0xff7a88,z:.34},tilt:t=>lerp(0,.2,EIO((t-2.4)/1.6))+Math.sin(t*1.6)*.012}),{k:'Policy kisliye biki?',...SC});
s('why',3,0,'trade',()=>P.doc({title:'IRDAI REPORT',sub:'2024-25',mag:1}),{k:'Regulator ki report',src:IR,...DM});
s('why',3,.3,'slats',()=>P.bars({items:[{l:'2023-24',h:2.1,v:'23,335',c:0xffa63d,t:1.2},{l:'2024-25',h:2.4,v:'26,667',c:0xff4058,t:4.4}],w:1.8,gap:2.1,lz:.38}),{k:'Jeevan beema: galat bikri ki shikayatein',src:IR,...B2});
s('why',4,0,'dawn',()=>P.crowd({n:40,cols:10,dx:.95,dz:1,z0:2.4,fn:(i,t)=>i%4==0&&t>1?0xc4182c:0x2a6b54}),{k:'Har tarah ke bechne wale',src:IR,cam:[[2.2,3.2,11],[0,3.6,10.4]],look:[0,1,0]});
// BUNDLE
K='Niyam 1: zabardasti band';
s('bundle',0,0,'lib',()=>P.versus({a:P.tower('LOAN',0x1d2a52,3.6),b:P.tower('POLICY',0x5a1a26,3.6),s:'+'}),{k:'Compulsory bundling',src:RB,...VS});
s('bundle',0,.55,'trade',()=>P.bait({s:'LOAN',sub:'+ MAJBOORI WALI POLICY'}),{k:'Ek ke saath doosri',...BA});
s('bundle',1,0,'hall',()=>P.gavel({hits:[1.8,2.8],name:'AISA NAHI KEH SAKTE'}),{k:'"Policy lo, tabhi loan"',src:RB,...GV});
s('bundle',2,0,'lib',()=>P.doc({title:'BAAREEK SHART',sub:'LOAN KI SURAKSHA',hl:['BEEMA MAANG','SAKTA HAI']}),{k:'Par ek shart',note:'Saar hai, page ki copy nahi',src:RB,...DD});
s('bundle',3,0,'dawn',()=>P.house({}),{k:'Ghar girvi hai',h:'Ghar ka beema',ht:1.4,hc:'gold',...HO2});
s('bundle',3,.5,'trade',()=>P.cards({w:2.4,items:[{s:['COMPANY','A'],i:'?',t:.2,z:.36},{s:['COMPANY','B'],i:'✓',t:.9,z:.36,c:G},{s:['COMPANY','C'],i:'?',t:1.5,z:.36}]}),{k:'Company aap chunenge',src:RB});
s('bundle',4,0,'slats',()=>P.console2({title:'INSURANCE',b:[{s:['BANK KI','MARZI'],i:'×',c:C.red},{s:['AAPKI','MARZI'],i:'✓',c:C.green}],press:[[1.4,0],[4.4,1]]}),{k:'Dukaan kiski?'});
s('bundle',5,0,'hall',()=>P.envelope({name:'PACKAGE OFFER',letter:[['LOAN + POLICY',.38],['MARZI SE HAAN?',.36,'#c4182c']],t0:1}),{k:'Marzi se li, toh zabardasti nahi',src:RB,note:M,...EN});
s('bundle',5,.62,'lib',()=>P.shield({s:'SOCHIYE',z:.5,c:0x8a5a12}),{k:'Haan kehne se pehle',...SHD});
// MATH
K='Paison ka hisaab';
s('math',0,0,'sea',()=>P.iceberg({top:'PREMIUM',bottom:'BYAAJ',t1:1,t2:3.6}),{k:'Asli nuksaan kahan',cam:[[-1.6,3.9,12.4],[.7,2.9,11.6]],look:[.3,3.0,0],look2:[.3,2.1,0]});
s('math',1,0,'dawn',()=>P.house({price:R+'50 LAKH',t0:.3}),{k:'8.75%, 20 saal',note:M,...HO});
s('math',1,.55,'lib',()=>P.coins({st:[{n:20,x:-1.7,c:C.blue,v:'LOAN',lc:0x8cc8ff,t:-1,d:.2,vz:.5},{n:3,x:1.7,c:C.red,v:'+'+R+'1.5 LAKH',lc:0xff7a88,t:.4,d:.5,vz:.5}]}),{k:'Premium bhi loan mein',note:'Dher ka size naap ke mutabik nahi',look:[0,1.8,0],cam:[[-2,2.8,12],[.6,2.6,11]]});
s('math',2,0,'trade',ph((x,w,h,t)=>{T2(x,'EMI',w/2,.66,.28,'#ffe3a0',{ls:3});bub(x,w,1.0,1.1);T2(x,'BINA POLICY',w/2,1.24,.17,'#4a5272');T2(x,R+'44,186',w/2,1.7,.42,'#141a30',{max:w-.5});const p=E3((t-1.2)/.4);if(p>0){bub(x,w,2.4,1.25,p,'#c4182c');T2(x,'POLICY JUDI',w/2,2.64,.17,'#ffd9de');T2(x,'+'+R+'1,326',w/2,3.15,.46,'#fff',{max:w-.5})}}),{k:'Har mahine',src:H});
s('math',3,0,'slats',()=>P.bars({items:[{l:'POLICY',h:2.1,v:R+'1.50 LAKH',c:0x67b4ff,t:.3},{l:'US PAR BYAAJ',h:2.36,v:R+'1.68 LAKH',c:0xff4058,t:2.6}],w:1.8,gap:2.4,lz:.33}),{k:'Byaaj policy se bada',src:H,...B2});
s('math',4,0,'hall',()=>P.coins({st:[{n:12,x:-1.8,c:C.gold,v:R+'30,000',lc:0xffd873,t:1.8,d:.8,vz:.55},{n:17,x:1.8,c:C.red,v:R+'41,900',lc:0xff7a88,t:6.6,d:1,vz:.55}]}),{k:'Personal loan mein judi policy',note:'14%, 5 saal, misaal ke liye',look:[0,1.8,0],cam:[[2,2.8,12],[-.6,2.6,11]]});
s('math',5,0,'lib',()=>P.safe({mode:'shut',label:'LOAN'}),{k:'Manzoori ke bina kharch nahi',src:RB,look:[0,2,0],cam:[[-2.6,3,13],[.4,2.7,12]]});
// CONSENT
K='Saaf manzoori';
s('consent',0,0,'trade',()=>P.cards({w:2.4,items:[{s:'SIGN',i:'1',t:1.5,z:.46},{s:'OTP',i:'2',t:2.8,z:.5,c:G},{s:['RECORD KI','HUI HAAN'],i:'3',t:3.5,z:.34,c:RD}]}),{k:'Manzoori ke roop',src:RB});
s('consent',1,0,'lib',()=>P.form({title:'EK FORM, 5 CHEEZEIN',c:'#0f7a50',rows:[{s:'LOAN',on:4},{s:'INSURANCE'},{s:'CREDIT CARD'},{s:'MUTUAL FUND'},{s:'PENSION'}]}),{k:'Ek chuniye, baaki chhodiye',src:RB,...FM2});
s('consent',2,0,'slats',ph((x,w,h,t)=>{T2(x,'INSURANCE?',w/2,.8,.26,'#ffe3a0',{max:w-.3});const p=E3((t-1.8)/.4);bub(x,w,1.3,.9,1,'#59607c');T2(x,'HAAN',w/2,1.76,.34,'#c9cfe2');bub(x,w,2.4,.9,1,p>.5?'#1fb673':'#59607c');T2(x,p>.5?'✓ NAA':'NAA',w/2,2.86,.38,'#fff');T2(x,'SHURUAAT YAHAN SE',w/2,3.7,.17,'#cfd8ef')}),{k:'Pehle se tick nahi',src:RB});
s('consent',3,0,'dawn',()=>P.bait({s:'OTP?',sub:'BINA PADHE MAT BATAIYE'}),{k:'Sambhal kar',...BA});
s('consent',3,.5,'hall',()=>P.doc({title:'MANZOORI',sub:'RECORD',stamp:{s:'HAAN',t:1.1}}),{k:'Yahi saboot banta hai',note:M,...DS});
// DARK
K='App ki chaalakiyan';
s('dark',0,0,'trade',()=>P.radar({name:'DARK PATTERN'}),{k:'Chhupe hue jaal',cam:[[-1.8,4.2,10.4],[.6,3.7,9]],look:[0,1.4,0]});
s('dark',0,.55,'slats',()=>P.daywall({n:11,cols:6,s:.95,when:i=>.1+i*.12}),{k:'RBI ne ginaye',h:'11 tareeke',ht:1.4,hc:'red',src:RB,look:[0,1.5,0],cam:[[-1.8,2.7,11.4],[.6,2.4,10.4]]});
s('dark',1,0,'lib',()=>P.basket({name:'BASKET SNEAKING',items:[{s:'LOAN',t:-1,c:0x24407e},{s:['INSUR-','ANCE'],t:2.6,c:0xb5162a}]}),{k:'Apne aap jud gaya',src:RB,...BK});
s('dark',2,0,'hall',()=>P.clock({secs:[{a:0,b:2,c:0xe0213a}],from:0,to:2,dur:3}),{k:'False urgency: nakli ghadi',src:RB,look:[0,1.8,0]});
s('dark',3,0,'trade',ph((x,w,h,t)=>{T2(x,'LOAN SURAKSHA',w/2,.72,.22,'#ffe3a0',{max:w-.3});bub(x,w,1.15,1.0,1,'#1fb673');T2(x,'HAAN, CHAHIYE',w/2,1.66,.26,'#fff',{max:w-.5});const p=E3((t-2)/.4);bub(x,w,2.5,1.1,1,p>.5?'#c4182c':'#3a4060');T2(x,'NAHI, MUJHE',w/2,2.86,.2,'#fff');T2(x,'SURAKSHA NAHI CHAHIYE',w/2,3.18,.19,'#fff',{max:w-.45})}),{k:'Confirm shaming',src:RB,note:M});
s('dark',4,0,'city',()=>P.console2({title:'SUBSCRIPTION TRAP',b:[{s:'LENA',f:'',i:'1',c:C.green},{s:['BAND','KARNA'],i:'?',c:C.red}],press:[[1.8,0],[3.2,1],[3.8,1]]}),{k:'Andar aasaan, baahar mushkil',src:RB});
s('dark',5,0,'dawn',()=>P.shield({s:'MANA HAI',z:.52}),{k:'1 January 2027 se',src:RB,...SHD});
// FIT
K='Niyam 2: aapke laayak';
s('fit',0,0,'lib',()=>P.scales({l:{o:st(6,C.gold),s:'AAPKI HAAN',z:.28},r:{o:st(6,C.green),s:'AAPKE LAAYAK',c:0x5fe3a4,z:.26},tilt:t=>.14*Math.sin(t*1.6)*Math.exp(-t*.3)}),{k:'Dono zaroori',src:RB,...SC});
s('fit',1,0,'hall',()=>P.doc({title:'JAANCH',sub:'BECHNE SE PEHLE',mag:1}),{k:'Bank ko dekhna hoga',src:RB,...DM});
s('fit',1,.42,'trade',()=>P.cards({w:2.1,items:[{s:'UMAR',i:'1',t:.2,z:.4},{s:'AAMDANI',i:'2',t:1.1,z:.36,c:G},{s:'SAMAJH',i:'3',t:2.1,z:.38,c:RD},{s:'JOKHIM',i:'4',t:3.1,z:.4,c:0x5a3a10}]}),{k:'4 cheezein',src:RB});
s('fit',2,0,'dawn',()=>P.crowd({n:1,cols:1,s:1.7,z0:.4,fn:()=>0x8d1424}),{k:'70 saal ke pensioner',h:'Har saal premium?',ht:2.6,hc:'red',note:M,look:[0,1.6,0],cam:[[-1.6,2.4,10],[.4,2.2,9.2]]});
s('fit',2,.6,'lib',()=>P.doc({title:'POLICY FORM',sub:'SIGN HO GAYA',stamp:{s:'SAWAAL?',t:.6}}),{k:'Sign ke baad bhi',note:M,...DS});
s('fit',3,0,'hall',()=>P.envelope({name:'INAAM',letter:[['BAAHAR KI COMPANY SE',.3],['BANK KARMCHARI KO',.3]],t0:.8}),{k:'Bechne ka inaam?',src:RB,...EN});
s('fit',3,.6,'slats',()=>P.cards({w:2.8,gap:.8,items:[{s:'SEEDHE',i:'1',t:-1,z:.44,no:.6},{s:'GHUMAKAR',i:'2',t:-1,z:.4,no:1.4}]}),{k:'Dono band',src:RB});
// CASE
K='Hyderabad ka maamla';
s('case',0,0,'city',()=>temple('UPBHOKTA AAYOG',.92),{k:'Hyderabad',src:HY,...TC2});
s('case',1,0,'dawn',()=>P.cal({mon:'SEPTEMBER 2023',day:4,foot:'BANK KI SHAAKHA'}),{k:'73 saal ki retired professor',src:HY});
s('case',2,0,'lib',()=>P.coins({st:[{n:14,x:-1.7,c:C.gold,v:R+'10 LAKH',lc:0xffd873,t:.6,d:.8,vz:.55},{n:14,x:1.7,c:C.red,v:'HAR SAAL?',lc:0xff7a88,t:4.2,d:.9,vz:.5}]}),{k:'Bataya: ek baar. Nikla: har saal',tick:'Unka aarop',src:HY,look:[0,1.8,0],cam:[[-2,2.8,12],[.6,2.6,11]]});
s('case',3,0,'trade',()=>P.cards({w:2.9,gap:.8,items:[{s:R+'1 CRORE',f:'FORM MEIN AAMDANI',i:'?',t:1.4,z:.5,c:RD},{s:R+'57,000',f:'PENSION, MAHINA',i:'✓',t:4,z:.5,c:G}]}),{k:'Aamdani ka fark',tick:'Unka aarop',src:HY});
s('case',4,0,'city',()=>P.versus({a:P.temple('BANK',.8),b:P.tower('BEEMA COMPANY',0x5a1a26,3.8),s:'+'}),{k:'Dono ka jawaab',src:HY,...VS});
s('case',5,0,'hall',()=>P.gavel({hits:[1.4,2.6],name:'27 AUGUST 2026'}),{k:'Zila aayog ka aadesh',src:HY,...GV});
s('case',5,.55,'lib',()=>P.goldbars({s:R+'10 LAKH WAPAS',sz:.85}),{k:'Upar se '+R+'60,000 muawza aur kharch',src:HY});
s('case',6,0,'slats',()=>P.versus({a:P.shield({s:'SIGN',z:.7,c:0x8a5a12}),b:P.shield({s:'SAMAJH',z:.6}),s:'VS'}),{k:'Aayog ki baat',src:HY,cam:[[1.5,2.8,13],[0,2.5,12]],look:[0,1.9,0]});
s('case',6,.55,'dawn',()=>P.doc({title:'APPEAL?',sub:'JAANKARI NAHI MILI',mag:1}),{k:'29 December 2026 tak',...DM});
// REFUND
K='Paisa wapas kaise';
s('refund',0,0,'lib',()=>P.safe({mode:'open',label:'REFUND'}),{look:[0,2,0],cam:[[2.6,3,13],[-.4,2.7,12]]});
s('refund',1,0,'hall',()=>P.cards({w:2.4,items:[{s:['POORI','RAKAM'],i:'1',t:2.4,z:.4,c:G},{s:['SAUDA','RADD'],i:'2',t:5,z:.4},{s:['NUKSAAN KI','BHARPAI'],i:'3',t:6.8,z:.34,c:RD}]}),{k:'Galat bikri saabit hui, toh',src:RB});
s('refund',2,0,'slats',()=>P.gavel({hits:[1.6],name:'SAABIT'}),{k:'Sabse bhaari shabd',...GV});
s('refund',2,.5,'trade',ph((x,w,h,t)=>{T2(x,'SABOOT',w/2,.68,.28,'#ffe3a0',{ls:2});['POLICY KI COPY','SMS / EMAIL','CALL KI TAREEKH','SHIKAYAT NUMBER'].forEach((q,i)=>{const p=E3((t-.3-i*.5)/.35);if(p<=0)return;bub(x,w,1.05+i*.72,.6,p);T2(x,'✓ '+q,w/2,1.35+i*.72+(1-p)*.3,.19,'#141a30',{max:w-.45})})}),{k:'Sambhal kar rakhiye'});
s('refund',3,0,'lib',()=>P.daywall({n:30,cols:10,s:.84,col:i=>i<20?C.green:C.red,when:i=>.3+i*.09}),{k:'Sign kaagaz milne ke baad',h:'30 din',ht:3.4,hc:'red',note:'Jahan regulator ne alag samay nahi diya',src:RB,look:[0,1.6,0],cam:[[-1.8,2.7,12],[.6,2.4,11]]});
s('refund',4,0,'dawn',ph((x,w,h,t)=>{T2(x,'INCOMING CALL',w/2,.72,.2,'#cfd8ef',{max:w-.3});const z=.62+.05*Math.sin(t*9);x.fillStyle='#1fb673';x.beginPath();x.arc(w/2,1.9,z,0,7);x.fill();T2(x,'BANK',w/2,1.92,.32,'#fff');T2(x,'FEEDBACK',w/2,3.0,.3,'#ffe3a0');T2(x,'SACH BATAIYE',w/2,3.5,.22,'#fff')}),{k:'Bikri ke 30 din mein',src:RB,note:M});
// FREE
K='Free look period';
s('free',0,0,'hall',()=>P.chess(),{k:'Ek aur hathiyar',cam:[[3.2,4.6,9.6],[1.4,3.6,8.2]],look:[-.2,1.35,0]});
s('free',1,0,'lib',()=>P.envelope({name:'AAPKI POLICY',letter:[['PADHIYE',.46],['YA LAUTAIYE',.4,'#c4182c']],t0:1.4}),{k:'Jeevan beema: 30 din',src:FL,...EN});
s('free',2,0,'slats',()=>P.cards({w:2.4,items:[{s:['JOKHIM KA','HISSA'],i:'1',t:3,z:.34},{s:['MEDICAL','JAANCH'],i:'2',t:4.6,z:.36,c:G},{s:['STAMP','KHARCH'],i:'3',t:5.8,z:.38,c:RD}]}),{k:'Itna kat sakta hai',src:'IRDAI, policyholder.gov.in'});
s('free',3,0,'trade',()=>P.doc({title:'GROUP POLICY',sub:'FREE LOOK: KITNE DIN?',mag:1}),{k:'Kaagaz mein dekhiye',...DM});
s('free',4,0,'dawn',()=>P.cal({mon:'POLICY MILI',day:'?',foot:'TAREEKH LIKHIYE'}),{k:'Ghadi yahin se chalti hai'});
// OLD
K='Purani policy';
s('old',0,0,'hall',()=>P.cal({mon:'PEHLE BIKI',day:2026,foot:'PURANI POLICY',flips:[[3.4,'NAYE NIYAM',2027,'AAGE KI BIKRI']]}),{k:'Niyam aage ke liye'});
s('old',1,0,'city',()=>temple('UPBHOKTA AAYOG',.92),{k:'Raasta band nahi',h:'Bikri 2023 ki thi',ht:2,hc:'gold',src:HY,...TC});
s('old',2,0,'trade',ph((x,w,h,t)=>{T2(x,'LOAN KHAATA',w/2,.68,.23,'#cfd8ef',{max:w-.3});bub(x,w,1.15,1.7);T2(x,'DEBIT',w/2,1.45,.24,'#4a5272');T2(x,'-'+R+'2,00,000',w/2,1.98,.36,'#c4182c',{max:w-.45});T2(x,'POLICY',w/2,2.5,.22,'#141a30');if(t>1.8)T2(x,'MANZOORI?',w/2,3.4,.28,'#ff8f9c')}),{k:'Doosra maamla',src:LL,note:'Screen misaal ke liye'});
s('old',2,.45,'lib',()=>P.counter({title:'AAYOG KA AADESH',sub:'WAPAS LAUTAO',s:R+'2,00,000',foot:'+ 8% BYAAJ',t0:1.4}),{src:LL,cam:[[-1.7,2.9,13],[.7,2.5,11.8]]});
s('old',3,0,'hall',()=>temple('BANK',.92),{k:'Pesh nahi hua',h:'Ek tarfa sunwai',ht:.8,hc:'red',src:LL,...TC2});
s('old',4,0,'dawn',()=>P.house({price:'LOAN BAND'}),{k:'Loan jaldi khatam',...HO2});
s('old',4,.45,'slats',()=>P.coins({st:[{n:20,x:-1.7,c:C.gold,v:'PREMIUM',lc:0xffd873,t:-1,d:.2,vz:.5},{n:6,x:1.7,c:C.green,v:'WAPAS',lc:0x5fe3a4,t:1.4,d:.6,vz:.5}]}),{k:'Surrender: thoda hissa',note:M+'. Asli rakam policy se tay',look:[0,1.8,0],cam:[[-2,2.8,12],[.6,2.6,11]]});
// STEPS
K='Shikayat ke 4 kadam';
s('steps',0,0,'city',()=>P.stairs({items:['1','2','3','4'],every:.5}),{look:[0,1.6,0]});
s('steps',1,0,'lib',()=>P.envelope({name:'LIKHIT SHIKAYAT',letter:[['BANK + BEEMA COMPANY',.32],['SHIKAYAT NO. ____',.32,'#c4182c']],t0:1.2}),{k:'Kadam 1',...EN});
s('steps',2,0,'hall',()=>temple('RBI OMBUDSMAN',.92),{k:'Kadam 2: 30 din baad, ya jawaab se asehmat',src:OM,...TC});
s('steps',2,.6,'trade',ph((x,w,h,t)=>{T2(x,'SHIKAYAT',w/2,.75,.26,'#ffe3a0');bub(x,w,1.2,.9);T2(x,'cms.rbi.org.in',w/2,1.66,.25,'#141a30',{max:w-.45});bub(x,w,2.4,1.1,1,'#1fb673');T2(x,'FEES',w/2,2.68,.2,'#fff');T2(x,R+'0',w/2,3.12,.46,'#fff')}),{k:'Online shikayat',src:OM});
s('steps',3,0,'slats',()=>P.cal({mon:'DER MAT KIJIYE',day:90,foot:'DIN KE ANDAR'}),{k:'30 din ke baad, ya aakhri jawaab ke baad',src:OM});
s('steps',4,0,'trade',()=>P.counter({title:'BIMA BHAROSA',sub:'IRDAI HELPLINE',s:'155255',foot:'BEEMA SHIKAYAT',t0:2.6}),{k:'Kadam 3',src:'policyholder.gov.in',cam:[[1.7,2.9,12.4],[-.7,2.5,11.2]]});
s('steps',5,0,'hall',()=>P.gavel({hits:[1.2],name:'UPBHOKTA AAYOG'}),{k:'Kadam 4',...GV});
// ASK
K='Sign se pehle 5 sawaal';
s('ask',0,0,'lib',()=>P.envelope({name:'TO: AAPKA BANK',letter:[['5 SAWAAL',.46,'#c4182c'],['JAWAAB LIKHIT MEIN DEIN',.28]],t0:1.6}),{k:'Email par poochhiye',...EN});
s('ask',1,0,'trade',()=>P.console2({title:'LOAN KE LIYE ZAROORI?',b:[{s:'HAAN',i:'✓',c:C.blue},{s:'NAHI',i:'×',c:C.red}],press:[[1.4,0],[2.2,1]]}),{k:'Sawaal 1',h:'Likhkar dijiye',ht:3,hc:'gold'});
s('ask',2,0,'city',()=>P.versus({a:P.tower('BANK KI COMPANY',0x5a1a26,3.8),b:P.tower('MERI PASAND',0x0f5a3c,3.8)}),{k:'Sawaal 2',...VS});
s('ask',3,0,'slats',()=>P.basket({name:'LOAN',items:[{s:'LOAN',t:-1,c:0x24407e},{s:['PREMIUM','?'],t:1.4,c:0xb5162a}]}),{k:'Sawaal 3',...BK});
s('ask',4,0,'dawn',()=>P.cal({mon:'PREMIUM',day:'1x?',foot:'EK BAAR',flips:[[1.7,'PREMIUM','HAR SAAL?','SAWAAL 4']]}),{k:'Sawaal 4'});
s('ask',5,0,'lib',()=>P.house({price:'LOAN KHATAM'}),{k:'Sawaal 5: policy ka kya?',...HO});
// ANSWER
K='Seedha jawaab';
s('answer',0,0,'hall',()=>P.console2({title:'BANK KI HI POLICY ZAROORI?',b:[{s:'NAHI',i:'×',c:C.red}],press:[[3.6,0]]}),{src:RB});
s('answer',1,0,'dawn',()=>P.house({}),{k:'Insurance bekaar bhi nahi',...HO2});
s('answer',1,.5,'city',()=>P.shield({s:'SURAKSHA',z:.46}),{k:'Zaroorat ho, toh kaam ki cheez',...SHD});
s('answer',2,0,'slats',()=>P.cards({w:2.9,gap:.8,items:[{s:['AAP','KHAREEDEIN'],i:'✓',t:.8,z:.4,c:G},{s:['BECHI','JAAYE'],i:'×',t:2.2,z:.4,c:RD}]}),{k:'Fark bas itna'});
s('answer',3,0,'lib',()=>P.cal({mon:'DECEMBER 2026',day:29,foot:'IS DIN TAK'}),{});
// OUTRO
K='Aapki rai';
s('outro',0,0,'trade',()=>P.form({title:'AAPKE LOAN MEIN?',rows:[{s:'HAAN, JODI GAYI',on:2,off:3.2},{s:'NAHI JODI',on:3.4,off:4.6},{s:'PATA NAHI',on:4.8,off:6}],foot:'COMMENT'}),{k:'Comment mein likhiye, policy number nahi',...FM});
s('outro',1,0,'city',ph((x,w,h,t)=>{const N=[['RBI','Rate aur niyam'],['IPO','Open aur upcoming'],['FILINGS','Company disclosures'],['NEWS','Aasaan bhasha mein']];T2(x,'Filing Desk',w/2,.62,.27,'#fff');T2(x,'INDIA',w/2,.86,.13,'#5fe3b4',{ls:4});N.forEach((n,i)=>{const p=E3((t-.4-i*.5)/.4);if(p<=0)return;rr(x,.14,1.1+i*.74+(1-p)*.3,w-.28,.64,.1,'#f4efe2');T2(x,n[0],.28,1.33+i*.74,.2,['#b5162a','#14699b','#0f7a50','#8a5a12'][i],{a:'left'});T2(x,n[1],.28,1.57+i*.74,.13,'#4a5272',{a:'left',w:700})})}),{k:'RBI, IPO, market news'});
s('outro',1,.6,'slats',()=>P.logo3({}),{look:[0,1.15,0],cam:[[-1.8,2.7,11.8],[.4,2.3,10.8]]});
s('outro',2,0,'trade',ph((x,w,h,t)=>{x.fillStyle='#1fb673';[[0,.3],[1,.45],[2,.6],[3,.78]].forEach(([i,q])=>x.fillRect(w/2-.42+i*.22,1.5-q,.16,q));T2(x,'Filing Desk India',w/2,1.95,.24,'#fff',{max:w-.3});const on=t>4;rr(x,.3,2.4,w-.6,.56,.28,on?'#f4efe2':'#e0213a');T2(x,on?'✓ Subscribed':'Subscribe',w/2,2.69,.23,on?'#141a30':'#fff');T2(x,'filingdeskindia.net',w/2,3.4,.17,'#ffe3a0')}),{k:'Loan lene walon ko bhejiye'});
s('outro',3,0,'lib',()=>P.logo3({s:'Filing Desk India'}),{k:'Sirf jaankari ke liye, nivesh ki salah nahi',look:[0,1.15,0],cam:[[1.8,2.9,11.4],[-.3,2.5,10.2]],tick:'Milte hain agli khabar mein'});
