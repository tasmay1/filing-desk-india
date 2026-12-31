import{T,C,cl,E3,EIO,lerp,T2,rr}from'./kit.js';import*as P from'./props.js';
const R='₹',L=[],S=(s,b,f,set,p,o={})=>L.push({s,b,f,set,p,...o});export const SHOTS=L;
let K='';const s=(...a)=>{a[5]={tick:K,...(a[5]||{})};S(...a)};
const RB='RBI, 6 August 2026',R22='RBI circular, 12 August 2022',OB='RBI Ombudsman report FY26, Moneylife',OM='RBI Ombudsman FAQ, 2026',BT='Business Today, 30 December 2026',PT='PTI, 29 December 2026',SA='SARFAESI Act, section 13';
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
const CK={look:[0,1.9,0]},CO={look:[0,1.8,0],cam:[[-2,2.8,12],[.6,2.6,11]]},CO2={look:[0,1.8,0],cam:[[2,2.8,12],[-.6,2.6,11]]};
const SF={look:[0,2,0],cam:[[-2.6,3,13],[.4,2.7,12]]},DW={look:[0,1.6,0],cam:[[-1.8,2.7,12],[.6,2.4,11]]};
const ring=(top,mid,bot,c='#c4182c')=>ph((x,w,h,t)=>{T2(x,top,w/2,.72,.2,'#cfd8ef',{max:w-.3});const z=.62+.05*Math.sin(t*10);x.fillStyle=c;x.beginPath();x.arc(w/2,1.9,z,0,7);x.fill();T2(x,mid,w/2,1.92,.32,'#fff',{max:1.05});[].concat(bot).forEach((q,i)=>T2(x,q,w/2,3.0+i*.42,i?.22:.3,i?'#fff':'#ffe3a0',{max:w-.25}))});
const lockScreen=(o)=>ph((x,w,h,t)=>{const p=o.lift?E3((t-o.lift)/.35):0;x.strokeStyle=p>.5?'#7ff0c4':'#ff8f9c';x.lineWidth=.12;x.beginPath();x.arc(w/2,1.35-p*.12,.32,Math.PI,0);x.stroke();if(p<.5){x.beginPath();x.moveTo(w/2-.32,1.35);x.lineTo(w/2-.32,1.5);x.moveTo(w/2+.32,1.35);x.lineTo(w/2+.32,1.5);x.stroke()}rr(x,w/2-.5,1.45,1,.8,.12,p>.5?'#1fb673':'#c4182c');T2(x,p>.5?o.b:o.a,w/2,2.68,.28,'#fff',{max:w-.25});bub(x,w,3.0,.8);T2(x,o.l,w/2,3.4,.24,'#141a30',{max:w-.45})});
// HOOK
K='Recovery agent ka phone';
s('hook',0,0,'lib',()=>P.clock({secs:[],from:6.5,to:6.5,dur:1}),{k:'Subah 6:30',note:M,...CK});
s('hook',0,.42,'trade',ring('INCOMING CALL','EMI?',['KAB DOGE?','OFFICE MEIN BHI']),{k:'Phir wahi phone',note:M});
s('hook',1,0,'dawn',()=>P.cal({mon:'JANUARY 2027',day:1,foot:'NAYE NIYAM'}),{k:'Loan vasooli par RBI',src:RB});
s('hook',2,0,'slats',()=>P.counter({title:'CALL KA SAMAY',sub:'SUBAH SE SHAAM',s:'8-7',foot:'BAS ITNA',t0:.3}),{src:RB,cam:[[-1.7,2.9,12.4],[.7,2.5,11.2]]});
s('hook',2,.42,'hall',()=>P.counter({title:'GALAT PHONE LOCK',sub:'MUAWZA',s:R+'250',foot:'HAR GHANTE',t0:1.6}),{src:RB,cam:[[1.7,2.9,12],[-.7,2.5,10.8]]});
s('hook',3,0,'city',()=>P.padlock({s:'PHONE LOCK',shut:1.2}),{k:'Loan par liya phone',...PL});
s('hook',3,.55,'trade',lockScreen({a:'LOCK?',l:'KAB? KITNA?'}),{k:'Sharton ke saath',note:M});
s('hook',4,0,'dawn',()=>P.door({s:'AAPKA GHAR',knock:[.6,.95,1.3]}),{k:'Aakhir mein: 5 sawaal',...DR});
// RULE
K='Khabar kya hai';
s('rule',0,0,'hall',()=>temple('RBI'),{h:'6 August 2026',ht:1,hc:'gold',src:RB,...TC2});
s('rule',0,.5,'lib',()=>P.doc({title:'RBI DIRECTIONS',sub:'6 AUGUST 2026',hl:['LOAN VASOOLI','KE NIYAM']}),{k:'Niyam ka saar',note:'Saar hai, page ki copy nahi',src:RB,...DD});
s('rule',1,0,'city',()=>P.cards({w:2.1,items:[{s:'BANK',i:'1',t:.2,z:.42},{s:'NBFC',i:'2',t:1.4,z:.42,c:G},{s:['HOUSING','FINANCE'],i:'3',t:3.3,z:.32,c:RD},{s:['CO-OP','BANK'],i:'4',t:4.9,z:.34,c:BR}]}),{k:'Kin par laagu',src:RB});
s('rule',2,0,'slats',()=>P.versus({a:P.shield({s:'AGENT',z:.56,c:BR}),b:P.shield({s:'STAFF',z:.56}),s:'+'}),{k:'Dono par ek jaisa samay',src:RB,cam:[[1.5,2.8,13],[0,2.5,12]],look:[0,1.9,0]});
s('rule',3,0,'dawn',()=>P.cal({mon:'AUGUST 2022',day:12,foot:'8 SE 7 KA NIYAM'}),{k:'Ye baat purani hai',src:R22});
s('rule',4,0,'trade',()=>P.stairs({items:['KAB','KAHAN','KYA','GALTI'],every:1.1,w:1.75}),{k:'Ab zyada baareek',src:RB,look:[0,1.6,0]});
// WHY
K='Aankde kya kehte hain';
s('why',0,0,'hall',()=>temple('RBI OMBUDSMAN'),{k:'RBI Ombudsman, yaani lokpal',...TC});
s('why',1,0,'slats',()=>P.counter({title:'KUL SHIKAYATEIN',sub:'FY26',s:'3,67,855',foot:'1 SAAL MEIN +24%',neg:1,t0:.8}),{src:OB,cam:[[-1.7,2.9,13],[.7,2.5,11.8]]});
s('why',2,0,'trade',()=>P.crowd({n:36,cols:9,dx:1,dz:1,z0:2.4,fn:(i,t)=>i%3==0&&t>1?0xc4182c:0x474f70}),{k:'Loan aur advances: 1,18,004',h:'Har teesri',ht:3.4,hc:'red',src:OB,cam:[[2.2,3.2,11.4],[0,3.6,10.8]],look:[0,1.3,0]});
s('why',3,0,'lib',()=>P.cards({w:2.4,items:[{s:'BYAAJ',i:'%',t:2.2,z:.42},{s:'CHARGE',i:R,t:3,z:.42,c:RD},{s:['LOAN BAND','KARANA'],i:'×',t:3.8,z:.33,c:G}]}),{k:'Sab vasooli ki nahi',src:OB});
// TIME
K='Niyam 1: samay';
s('time',0,0,'dawn',()=>P.clock({secs:[{a:8,b:19,c:0x1fb673}],from:8,to:19,t0:1.4,dur:3.4}),{k:'Subah 8 se shaam 7',src:RB,...CK});
s('time',1,0,'trade',ph((x,w,h,t)=>{T2(x,'MESSAGE',w/2,.68,.22,'#cfd8ef',{ls:2});bub(x,w,1.1,1.2,1,'#1fb673');T2(x,'RAAT 8 BAJE',w/2,1.48,.27,'#fff',{max:w-.45});T2(x,'BAAT KAR SAKTA HOON',w/2,1.9,.18,'#fff',{max:w-.45});const p=E3((t-2.6)/.4);if(p>0){bub(x,w,2.6,.9,p);T2(x,'AAPKI MARZI',w/2,3.06,.25,'#141a30',{max:w-.45})}}),{k:'Tabhi, jab aap kahein',src:RB,note:M});
s('time',2,0,'slats',()=>P.console2({title:'DOPAHAR MEIN CALL?',b:[{s:['MAT','KIJIYE'],i:'×',c:C.red},{s:['THEEK','HAI'],i:'✓',c:C.green}],press:[[1.4,0]]}),{k:'Aapki baat, saamanya haalaat mein',src:RB});
s('time',3,0,'hall',()=>P.cards({w:2.1,items:[{s:'SHOK',i:'1',t:.4,z:.42},{s:'SHAADI',i:'2',t:1.3,z:.42,c:RD},{s:'ASPATAAL',i:'3',t:2.3,z:.36,c:G},{s:'AAPDA',i:'4',t:3.6,z:.42,c:BR}]}),{k:'In maukon se bachna hai',src:RB});
s('time',4,0,'lib',()=>P.doc({title:'DIN MEIN KITNI CALL?',sub:'NUMBER NAHI LIKHA',mag:1}),{k:'Ek kami',src:BT,...DM});
s('time',4,.55,'trade',ph((x,w,h,t)=>{T2(x,'MISSED CALLS',w/2,.68,.22,'#cfd8ef',{max:w-.3});for(let i=0;i<5;i++){const p=E3((t-.2-i*.35)/.3);if(p<=0)continue;bub(x,w,1.0+i*.6,.5,p,'#c4182c');T2(x,'VASOOLI',w/2,1.26+i*.6+(1-p)*.3,.2,'#fff')}}),{k:'Had se zyada call = mana',src:RB,note:M});
// VISIT
K='Niyam 2: ghar aana';
s('visit',0,0,'dawn',()=>P.door({s:'AAPKA GHAR',knock:[1.2,1.5]}),{k:'Pehli baar aane se pehle',...DR2});
s('visit',0,.42,'lib',()=>P.envelope({name:'BANK KI JAANKARI',letter:[['KAM SE KAM',.32],['1 DIN PEHLE',.46,'#c4182c']],t0:.9}),{k:'Agency ka naam pehle batana hoga',src:RB,...EN});
s('visit',1,0,'hall',()=>P.idcard({}),{k:'Cheez 1: pehchaan patra',src:RB,...IC});
s('visit',1,.55,'slats',()=>P.cards({w:2.9,gap:.8,items:[{s:['ADHIKAAR','PATRA'],i:'2',t:.1,z:.38,c:G},{s:['NOTICE KI','COPY'],i:'3',t:1.3,z:.38,c:RD}]}),{k:'Baaki do cheezein',src:RB});
s('visit',2,0,'trade',ph((x,w,h,t)=>{T2(x,'BANK WEBSITE',w/2,.7,.23,'#ffe3a0',{max:w-.3});['AGENCY 1','AGENCY 2','AGENCY 3','AGENCY 4'].forEach((q,i)=>{const p=E3((t-.6-i*.5)/.35);if(p<=0)return;bub(x,w,1.05+i*.7,.58,p);T2(x,q,w/2,1.35+i*.7+(1-p)*.3,.23,'#141a30',{max:w-.45})})}),{k:'Vasooli agencies ki soochi',src:RB,note:M});
s('visit',2,.55,'city',()=>P.shield({s:'ASLI?',z:.62,c:BR}),{k:'Soochi mein naam dekhiye',...SHD});
s('visit',3,0,'dawn',()=>P.cards({w:2.4,items:[{s:'GHAR',i:'?',t:1.6,z:.46},{s:'DAFTAR',i:'?',t:2.2,z:.44,c:G},{s:['KOI AUR','JAGAH'],i:'?',t:2.9,z:.38,c:RD}]}),{k:'Jagah aap chunenge',src:RB});
s('visit',4,0,'hall',()=>P.crowd({n:18,cols:6,dx:1,dz:1,z0:1.8,fn:i=>[0x2a6b54,0x8d1424,0xc88a2c][i%3]}),{k:'Microfinance: tay jagah',src:RB,cam:[[-2.2,3.2,10.4],[0,3.2,9.4]],look:[0,1,0]});
s('visit',5,0,'slats',()=>P.cards({w:2.9,gap:.8,items:[{s:['PEHLI','MULAKAAT'],t:.3,z:.36,no:3.4},{s:['DOOSRI','MULAKAAT'],t:.8,z:.36,no:4.2}]}),{k:'Lagataar 2 baar nahi pahunche',src:RB});
s('visit',5,.62,'dawn',()=>P.door({s:'GHAR / DAFTAR',knock:[.5,.8,1.1]}),{k:'Tab agent aa sakta hai',src:RB,...DR});
s('visit',6,0,'lib',()=>P.chess(),{k:'Gaayab hona = kamzor chaal',cam:[[3.2,4.6,9.6],[1.4,3.6,8.2]],look:[-.2,1.35,0]});
// WORDS
K='Niyam 3: bartaav';
s('words',0,0,'hall',()=>P.gavel({hits:[1.4,2.4],name:'SAAF MANA'}),{k:'RBI ki soochi',src:RB,...GV});
s('words',1,0,'slats',()=>P.cards({w:2.4,items:[{s:'GAALI',t:-1,z:.46,no:.7,c:RD},{s:'DHAMKI',t:-1,z:.46,no:1.9,c:RD},{s:['BINA NAAM','KI CALL'],t:-1,z:.36,no:4,c:RD}]}),{k:'Teenon mana',src:RB});
s('words',2,0,'trade',ph((x,w,h,t)=>{T2(x,'SOCIAL MEDIA',w/2,.7,.22,'#cfd8ef',{max:w-.3});bub(x,w,1.05,1.9);x.fillStyle='#46507a';x.beginPath();x.arc(w/2,1.65,.3,0,7);x.fill();x.beginPath();x.arc(w/2,2.65,.52,Math.PI,0);x.fill();const p=E3((t-1.8)/.3);if(p>0){x.strokeStyle='#c4182c';x.lineWidth=.16*p;x.beginPath();x.moveTo(.4,1.2);x.lineTo(w-.4,2.8);x.moveTo(w-.4,1.2);x.lineTo(.4,2.8);x.stroke();T2(x,'POST KARNA MANA',w/2,3.4,.23,'#ff8f9c',{max:w-.3})}}),{k:'Photo, video, niji jaankari',src:RB,note:M});
s('words',3,0,'lib',()=>P.coins({st:[{n:8,x:-1.7,c:C.green,v:'ASLI',lc:0x5fe3a4,t:.6,d:.6,vz:.5},{n:17,x:1.7,c:C.red,v:'BATAYA',lc:0xff7a88,t:1.6,d:.8,vz:.5}]}),{k:'Bakaaya badhakar batana',note:M,src:RB,...CO});
s('words',4,0,'city',()=>P.safe({mode:'open',label:'MUAWZA'}),{k:'Bank ki neeti mein intezaam',src:RB,...SF});
s('words',4,.55,'slats',()=>P.scales({l:{o:st(9,C.red),s:'NUKSAAN',c:0xff7a88,z:.32},r:{o:st(9,C.gold),s:'MUAWZA',z:.34},tilt:t=>.14*Math.sin(t*1.6)*Math.exp(-t*.3)}),{k:'Niyam todkar vasooli hui, toh',src:RB,...SC});
// FAMILY
K='Rishtedaaron ko phone?';
s('family',0,0,'trade',ring('RISHTEDAAR KO CALL','?',['ALLOWED HAI?'],'#8a5a12'),{k:'Aam sawaal',note:M});
s('family',1,0,'dawn',()=>P.versus({a:P.shield({s:'BORROWER',z:.4}),b:P.shield({s:'GUARANTOR',z:.36,c:0x24407e}),s:'+'}),{k:'Sirf in do se bakaaya ki baat',src:RB,cam:[[1.5,2.8,13],[0,2.5,12]],look:[0,1.9,0]});
s('family',2,0,'slats',()=>P.cards({w:2.4,items:[{s:'RISHTEDAAR',t:-1,z:.36,no:2.9},{s:'DOST',t:-1,z:.46,no:3.3},{s:['OFFICE KE','SAATHI'],t:-1,z:.36,no:3.7}]}),{k:'Darana ya pareshaan karna mana',src:RB});
s('family',2,.6,'hall',()=>P.crowd({n:30,cols:10,dx:.95,dz:1,z0:2.2,fn:i=>i==4?0xc4182c:0x474f70}),{k:'Sabke saamne beizzati: mana',src:RB,cam:[[2.2,3.2,10.6],[0,3.4,9.8]],look:[0,1,0]});
s('family',3,0,'lib',()=>P.doc({title:'GUARANTOR',sub:'AAPKE DASTAKHAT',stamp:{s:'SIGN',t:1.2}}),{k:'Phone aapko bhi aa sakta hai',note:M,...DS});
// RECORD
K='Niyam 4: saboot';
s('record',0,0,'hall',()=>P.tape({s:'VASOOLI KI CALL',sub:'RECORD KARNI HOGI'}),{src:RB,...TP});
s('record',0,.52,'trade',ph((x,w,h,t)=>{T2(x,'CALL LOG',w/2,.68,.24,'#ffe3a0',{ls:2});['10:15','12:40','17:05'].forEach((q,i)=>{const p=E3((t-.3-i*.6)/.35);if(p<=0)return;bub(x,w,1.1+i*.85,.7,p);T2(x,q,w/2,1.46+i*.85+(1-p)*.3,.34,'#141a30')})}),{k:'Kitni call, kab',src:RB,note:M});
s('record',1,0,'slats',()=>P.daywall({n:6,cols:6,s:1.15,col:()=>C.green,when:i=>.4+i*.4}),{k:'Call ki taareekh se',h:'6 mahine',ht:3,hc:'mint',src:RB,look:[0,1.4,0],cam:[[-1.8,2.6,11.4],[.6,2.3,10.4]]});
s('record',2,0,'lib',()=>P.form({title:'SHIKAYAT',rows:[{s:'TAREEKH',on:2.2,c:'#0f7a50'},{s:'SAMAY',on:3,c:'#0f7a50'},{s:'KYA KAHA',on:3.7,c:'#0f7a50'}],foot:'AAPKE DASTAKHAT'}),{k:'Shikayat mein likhiye',...FM});
s('record',2,.65,'dawn',()=>P.cal({mon:'CALL HUI',day:1,foot:'MAHINA',flips:[[.6,'RUKIYE MAT',3,'MAHINA'],[1.5,'RECORD HATA?',7,'MAHINA']]}),{k:'Der mat kijiye',note:M});
// LOCK
K='Phone lock';
s('lock',0,0,'city',()=>P.padlock({s:'PHONE LOCK'}),{k:'Dhyan se samajhiye',...PL2});
s('lock',1,0,'trade',()=>P.cards({w:2.4,items:[{s:'PHONE',i:'1',t:.6,z:.46},{s:'TABLET',i:'2',t:1.3,z:.46,c:G},{s:'LAPTOP',i:'3',t:2,z:.46,c:RD}]}),{k:'Sirf usi loan se khareeda ho',src:RB});
s('lock',2,0,'slats',()=>P.versus({a:P.shield({s:'PERSONAL LOAN',z:.3,c:BR}),b:P.shield({s:'NO LOCK',z:.44}),s:'×'}),{k:'Doosre loan ke liye nahi',src:RB,cam:[[1.5,2.8,12.6],[0,2.5,11.6]],look:[0,1.9,0]});
s('lock',3,0,'lib',()=>P.doc({title:'LOAN AGREEMENT',sub:'PHONE LOAN',hl:['LOCK KI SHART','LIKHI HAI?']}),{k:'Shart saaf likhi ho',note:M,src:RB,...DD});
s('lock',3,.6,'hall',()=>P.envelope({name:'NOTICE',letter:[['PEHLE NOTICE',.4,'#c4182c'],['PHIR ROK',.34]],t0:.6}),{k:'Lock se pehle',src:RB,...EN});
// STAGE
K='30 din, 60 din';
s('stage',0,0,'dawn',()=>P.daywall({n:30,cols:10,s:.84,col:()=>C.green,when:i=>.2+i*.07}),{k:'Kist chookne ke baad',h:'Koi rok nahi',ht:2.6,hc:'mint',src:RB,...DW});
s('stage',1,0,'trade',ph((x,w,h,t)=>{T2(x,'30 DIN KE BAAD',w/2,.7,.24,'#ffe3a0',{max:w-.3});for(let i=0;i<9;i++){const off=[1,5,6].includes(i)&&t>2.6+[1,5,6].indexOf(i)*.6;rr(x,.24+(i%3)*.6,1.15+Math.floor(i/3)*.72,.48,.48,.1,off?'#3a4060':['#3f6bd8','#1fb673','#e0a63e'][i%3]);if(off)T2(x,'×',.48+(i%3)*.6,1.4+Math.floor(i/3)*.72,.4,'#ff8f9c')}T2(x,'DHEERE DHEERE',w/2,3.7,.22,'#fff',{max:w-.3})}),{k:'Kuch suvidhayein band',src:RB,note:M});
s('stage',2,0,'city',()=>P.padlock({s:'60 DIN',shut:1.3}),{k:'Poori rok, uske baad hi',src:RB,...PL});
s('stage',3,0,'slats',()=>P.cards({w:2.4,items:[{s:['AANE WALI','CALL'],i:'✓',t:1.4,z:.36,c:G},{s:'SMS',i:'✓',t:2.6,z:.5,c:G},{s:['EMERGENCY','SOS'],i:'✓',t:3.5,z:.36,c:G}]}),{k:'Kabhi band nahi',src:RB});
s('stage',4,0,'lib',()=>P.bars({items:[{l:'0-30 DIN',h:.35,v:'0',c:0x35d78c,t:1.4},{l:'30-60 DIN',h:1.3,v:'THODI',c:0xffa63d,t:3},{l:'60+ DIN',h:2.5,v:'POORI',c:0xff4058,t:4.4}],w:1.6,gap:1.5,lz:.34}),{k:'Rok kitni lag sakti hai',note:'Oonchai sirf samjhane ke liye',src:RB,...B2});
s('stage',5,0,'trade',()=>P.shield({s:'KAAM CHALU',z:.4}),{k:'Naukri ka istemaal na ruke',src:RB,...SHD});
s('stage',5,.38,'hall',()=>P.cards({w:2.4,items:[{s:'PHOTO',t:-1,z:.46,no:.5},{s:'CONTACT',t:-1,z:.44,no:1.1},{s:'MESSAGE',t:-1,z:.44,no:1.8}]}),{k:'Vasooli ke liye dekhna mana',src:RB});
// MONEY
K=R+'250 ka hisaab';
s('money',0,0,'dawn',()=>P.clock({secs:[{a:0,b:1,c:0x1fb673}],from:0,to:1,t0:2.2,dur:2.6}),{k:'Bakaaya chukaya',h:'1 ghante mein rok hate',ht:3,hc:'mint',src:RB,look:[0,2.2,0],cam:[[-1.6,2.8,12.4],[.4,2.6,11.6]]});
s('money',1,0,'trade',lockScreen({a:'GALAT LOCK',l:'+'+R+'250 / GHANTA'}),{k:'Galti lender ki, toh',src:RB,note:M});
s('money',2,0,'slats',()=>P.counter({title:'48 GHANTE × '+R+'250',sub:'2 DIN GALAT LOCK',s:R+'12,000',foot:'MUAWZA',t0:3.6}),{note:M,cam:[[-1.7,2.9,13],[.7,2.5,11.8]]});
s('money',3,0,'lib',()=>P.coins({st:[{n:16,x:-1.7,c:C.blue,v:'LOAN '+R+'20,000',lc:0x8cc8ff,t:3.4,d:.6,vz:.42},{n:16,x:1.7,c:C.gold,v:'80 GHANTE',lc:0xffd873,t:5.6,d:1.4,vz:.42}]}),{k:'Chhat: loan ki rakam tak',note:M,src:RB,...CO2});
s('money',4,0,'city',ph((x,w,h,t)=>{T2(x,'BHUGTAAN HO GAYA',w/2,.72,.21,'#cfd8ef',{max:w-.3});x.fillStyle='#1fb673';x.beginPath();x.arc(w/2,1.65,.5,0,7);x.fill();T2(x,'✓',w/2,1.68,.6,'#fff');bub(x,w,2.5,1.1);T2(x,'SAMAY',w/2,2.78,.2,'#4a5272');T2(x,'11:20',w/2,3.2,.42,'#141a30')}),{k:'Screenshot rakhiye',note:M});
// LIMIT
K='Doosra pehlu';
s('limit',0,0,'hall',()=>P.cards({w:3.6,h:2.6,items:[{s:'KARZ MAAF',i:'×',t:1.8,z:.56,c:RD}]}),{k:'Ye nahi hota',src:BT});
s('limit',1,0,'slats',()=>P.scales({l:{o:st(9,C.gold),s:'BANK KA HAQ',z:.28},r:{o:st(9,C.green),s:'AAPKI IZZAT',c:0x5fe3a4,z:.28},tilt:t=>.14*Math.sin(t*1.6)*Math.exp(-t*.3)}),{k:'Dono apni jagah',...SC});
s('limit',2,0,'dawn',()=>P.house({price:'3 MAHINE'}),{k:'Home loan ki kist nahi aayi',src:'IBC Laws, SARFAESI lekh',...HO});
s('limit',2,.5,'lib',()=>P.doc({title:'NOTICE',sub:'SARFAESI KAANOON',stamp:{s:'60 DIN',t:1}}),{k:'Uske baad kabze ki kaarrwai',note:M,src:SA,...DS});
s('limit',3,0,'trade',()=>P.envelope({name:'BANK KA NOTICE',letter:[['PADHIYE',.46],['JAWAAB DIJIYE',.36,'#c4182c']],t0:.8}),{k:'Daraaz mein mat rakhiye',...EN});
// TROUBLE
K='Paise ki dikkat ho toh';
s('trouble',0,0,'sea',()=>P.iceberg({top:'KIST CHOOKI',bottom:'ASLI PARESHAANI',t1:1,t2:2.6}),{cam:[[-1.6,3.9,12.4],[.7,2.9,11.6]],look:[.3,3.0,0],look2:[.3,2.1,0]});
s('trouble',1,0,'hall',()=>P.doc({title:'BANK KI NEETI',sub:'AARTHIK PARESHAANI',hl:['TAY TAREEKA','HONA CHAHIYE']}),{k:'Naye niyam ki kaam ki line',note:'Saar hai, page ki copy nahi',src:RB,...DD});
s('trouble',1,.62,'dawn',()=>P.stairs({items:['BAAT','PHIR AAGE'],every:1.2,w:2.4}),{k:'Pehle baat, phir kaarrwai',src:RB,look:[0,1.5,0]});
s('trouble',2,0,'trade',ph((x,w,h,t)=>{T2(x,'EMAIL: BANK KO',w/2,.7,.22,'#ffe3a0',{max:w-.3});['KAARAN: NAUKRI GAYI','KAB TAK: 3 MAHINE','VIKALP KYA HAI?'].forEach((q,i)=>{const p=E3((t-.8-i*1.6)/.4);if(p<=0)return;bub(x,w,1.1+i*.85,.7,p,i==2?'#1fb673':'#f7f3ea');T2(x,q,w/2,1.46+i*.85+(1-p)*.3,.2,i==2?'#fff':'#141a30',{max:w-.42})})}),{k:'Kist chookne se pehle likhiye',note:M});
s('trouble',3,0,'lib',()=>P.shield({s:'SABOOT',z:.52}),{k:'Raahat pakki nahi, record pakka',...SHD});
s('trouble',3,.6,'dawn',()=>P.house({}),{k:'Akele mat uthaiye',h:'Ghar mein baat kijiye',ht:.6,hc:'gold',...HO2});
// FAKE
K='Farzi vasooli';
s('fake',0,0,'trade',()=>P.bait({s:'BANK SE HOON',sub:'KAUN SA BANK?'}),{k:'Har koi asli nahi',...BA});
s('fake',1,0,'slats',()=>P.counter({title:'FARZI LOAN APP',sub:'30 NOVEMBER 2026 TAK',s:'674',foot:'BLOCK KIYE GAYE',neg:1,t0:2}),{src:PT,cam:[[1.7,2.9,12],[-.7,2.5,10.8]]});
s('fake',2,0,'hall',()=>P.radar({name:'LOAN APP'}),{k:'RBI ki soochi mein dekhiye',src:PT,cam:[[-1.8,4.2,10.4],[.6,3.7,9]],look:[0,1.4,0]});
s('fake',2,.58,'lib',()=>P.goldbars({s:'3,207 APP',sz:.95}),{k:'22 December 2026 tak soochi mein',src:PT});
s('fake',3,0,'city',()=>P.versus({a:P.shield({s:'NIJI KHAATA',z:.36,c:0xa01628}),b:P.shield({s:'LOAN KHAATA',z:.36})}),{k:'Paisa kahan?',cam:[[1.5,2.8,13],[0,2.5,12]],look:[0,1.9,0]});
s('fake',3,.6,'trade',()=>P.doc({title:'RASEED',sub:'BHUGTAAN KI',stamp:{s:'MILI',t:.8}}),{k:'Raseed dena zaroori hai',src:RB,note:M,...DS});
// STEPS
K='Shikayat ke 3 kadam';
s('steps',0,0,'city',()=>P.stairs({items:['1','2','3'],every:.6}),{look:[0,1.6,0]});
s('steps',1,0,'lib',()=>P.envelope({name:'SHIKAYAT ADHIKAARI',letter:[['BANK KO LIKHIT MEIN',.34],['SHIKAYAT NO. ____',.32,'#c4182c']],t0:1.2}),{k:'Kadam 1',src:RB,...EN});
s('steps',2,0,'hall',()=>temple('RBI OMBUDSMAN'),{k:'Kadam 2: 30 din baad, ya jawaab theek na lage',src:OM,...TC2});
s('steps',2,.55,'trade',ph((x,w,h,t)=>{T2(x,'SHIKAYAT',w/2,.75,.26,'#ffe3a0');bub(x,w,1.2,.9);T2(x,'cms.rbi.org.in',w/2,1.66,.25,'#141a30',{max:w-.45});bub(x,w,2.4,1.1,1,'#1fb673');T2(x,'FEES',w/2,2.68,.2,'#fff');T2(x,R+'0',w/2,3.12,.46,'#fff')}),{k:'Online shikayat',src:OM});
s('steps',3,0,'slats',()=>P.counter({title:'PARESHAANI KA MUAWZA',sub:'ZYADA SE ZYADA',s:R+'3,00,000',foot:'GUARANTEE NAHI',t0:1.6}),{src:OM,cam:[[-1.7,2.9,13.2],[.7,2.5,12]]});
s('steps',4,0,'dawn',()=>temple('POLICE',.92),{k:'Kadam 3: maarpeet ya jaan ki dhamki',...TC});
// ASK
K='Agent se 5 sawaal';
s('ask',0,0,'dawn',()=>P.door({s:'5 SAWAAL',knock:[.5,.8]}),{k:'Shaanti se poochhiye',...DR2});
s('ask',1,0,'hall',()=>P.idcard({title:'DIKHAIYE'}),{k:'Sawaal 1',...IC});
s('ask',2,0,'lib',()=>P.envelope({name:'BANK KA SANDESH',letter:[['AGENCY KA NAAM?',.36],['KAB BHEJA?',.36,'#c4182c']],t0:.8}),{k:'Sawaal 2',...EN});
s('ask',3,0,'slats',()=>P.cards({w:2.4,items:[{s:'MOOL',i:R,t:1.8,z:.46},{s:'BYAAJ',i:'%',t:2.4,z:.46,c:G},{s:'CHARGE',i:'+',t:3,z:.46,c:RD}]}),{k:'Sawaal 3: likhkar dijiye'});
s('ask',4,0,'trade',()=>P.console2({title:'PAISA KAHAN JAAYEGA?',b:[{s:['LOAN','KHAATA'],i:'✓',c:C.green},{s:['NIJI','KHAATA'],i:'×',c:C.red}],press:[[1.2,0]]}),{k:'Sawaal 4'});
s('ask',5,0,'city',ph((x,w,h,t)=>{T2(x,'SHIKAYAT ADHIKAARI',w/2,.72,.2,'#ffe3a0',{max:w-.3});['NAAM','EMAIL','PHONE'].forEach((q,i)=>{const p=E3((t-.4-i*.6)/.35);if(p<=0)return;bub(x,w,1.1+i*.85,.7,p);T2(x,q+' ____',w/2,1.46+i*.85+(1-p)*.3,.27,'#141a30',{max:w-.45})})}),{k:'Sawaal 5'});
// ANSWER
K='Seedha jawaab';
s('answer',0,0,'hall',()=>P.console2({title:'RECOVERY AGENT',b:[{s:'PAISA',i:'✓',c:C.green},{s:'IZZAT',i:'×',c:C.red}],press:[[1.9,0],[3.9,1]]}),{k:'Kya maang sakta hai?'});
s('answer',1,0,'slats',()=>P.cards({w:2.4,items:[{s:'SAMAY',i:'✓',t:.4,z:.44,c:G},{s:'JAGAH',i:'✓',t:1,z:.44,c:G},{s:'SABOOT',i:'✓',t:1.6,z:.44,c:G}]}),{k:'Aap ye maang sakte hain'});
s('answer',2,0,'lib',()=>P.cal({mon:'DECEMBER 2026',day:31,foot:'IS DIN TAK'}),{});
// OUTRO
K='Aapki rai';
s('outro',0,0,'trade',()=>P.form({title:'CALL KAB AAYI?',rows:[{s:'SUBAH 8 SE PEHLE',on:2,off:3.2},{s:'SHAAM 7 KE BAAD',on:3.4,off:4.6},{s:'KABHI NAHI',on:4.8,off:7}],foot:'COMMENT'}),{k:'Comment mein likhiye, loan number nahi',...FM});
s('outro',1,0,'city',ph((x,w,h,t)=>{const N=[['RBI','Rate aur niyam'],['IPO','Open aur upcoming'],['FILINGS','Company disclosures'],['NEWS','Aasaan bhasha mein']];T2(x,'Filing Desk',w/2,.62,.27,'#fff');T2(x,'INDIA',w/2,.86,.13,'#5fe3b4',{ls:4});N.forEach((n,i)=>{const p=E3((t-.4-i*.5)/.4);if(p<=0)return;rr(x,.14,1.1+i*.74+(1-p)*.3,w-.28,.64,.1,'#f4efe2');T2(x,n[0],.28,1.33+i*.74,.2,['#b5162a','#14699b','#0f7a50','#8a5a12'][i],{a:'left'});T2(x,n[1],.28,1.57+i*.74,.13,'#4a5272',{a:'left',w:700})})}),{k:'RBI, IPO, market news'});
s('outro',1,.6,'slats',()=>P.logo3({}),{look:[0,1.15,0],cam:[[-1.8,2.7,11.8],[.4,2.3,10.8]]});
s('outro',2,0,'trade',ph((x,w,h,t)=>{x.fillStyle='#1fb673';[[0,.3],[1,.45],[2,.6],[3,.78]].forEach(([i,q])=>x.fillRect(w/2-.42+i*.22,1.5-q,.16,q));T2(x,'Filing Desk India',w/2,1.95,.24,'#fff',{max:w-.3});const on=t>3.2;rr(x,.3,2.4,w-.6,.56,.28,on?'#f4efe2':'#e0213a');T2(x,on?'✓ Subscribed':'Subscribe',w/2,2.69,.23,on?'#141a30':'#fff');T2(x,'filingdeskindia.net',w/2,3.4,.17,'#ffe3a0')}),{k:'Kist bharne walon ko bhejiye'});
s('outro',3,0,'lib',()=>P.logo3({s:'Filing Desk India'}),{k:'Sirf jaankari ke liye, nivesh ki salah nahi',look:[0,1.15,0],cam:[[1.8,2.9,11.4],[-.3,2.5,10.2]],tick:'Milte hain agli khabar mein'});
