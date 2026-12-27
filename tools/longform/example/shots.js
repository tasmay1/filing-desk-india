import{T,C,cl,E3,EIO,lerp,T2,rr}from'./kit.js';import*as P from'./props.js';
const R='₹',L=[],S=(s,b,f,set,p,o={})=>L.push({s,b,f,set,p,...o});export const SHOTS=L;
const O='SEBI interim order, ',tk={};const wide=[[2.2,3.1,12.4],[-1,2.6,11.4]];
const ch=o=>()=>P.chart(o),CN='Line samjhane ke liye. Open, 9:23 level aur close order se.';
let K='17 January 2024';const s=(...a)=>{a[5]={tick:K,...(a[5]||{})};S(...a)};
// HOOK
s('hook',0,0,'lib',()=>P.cal({mon:'JANUARY 2024',day:17,foot:'EXPIRY DAY',flips:[]}),{k:'Bank Nifty',tick:'Ek din ki kahani'});
s('hook',1,0,'city',()=>P.trader({}),{k:'US trading firm',cam:[[2.6,3.1,8.6],[.9,2.9,7.4]],look:[0,1.9,-.4]});
s('hook',1,.45,'lib',()=>P.counter({title:'BANK NIFTY OPTIONS',sub:'EK DIN KA MUNAFA',s:R+'735',foot:'CRORE',t0:.5}),{k:'17 January 2024',src:O+'para 15.49'});
s('hook',2,0,'trade',()=>P.phone({live:1,draw:(x,w,h,t)=>{T2(x,'P&L  /  17 JAN',w/2,.62,.17,'#cfd8ef');T2(x,'JANE STREET',w/2,.98,.27,'#fff');rr(x,.14,1.3,w-.28,1.1,.12,'#f7f3ea');T2(x,'SHARES + FUTURES',w/2,1.52,.145,'#4a5272');T2(x,'−'+R+'62 Cr',w/2,1.98,.46*Math.min(1,.4+t),'#c4182c');rr(x,.14,2.6,w-.28,1.1,.12,'#1d3a35');T2(x,'OPTIONS',w/2,2.82,.145,'#a9d8c5');T2(x,'+'+R+'735 Cr',w/2,3.26,.4,'#7ff0c4')}}),{k:'Usi din',src:O+'para 15.43'});
s('hook',3,0,'lib',()=>P.chess(),{k:'SEBI ka aarop',h:'Nuksaan = plan?',tick:'SEBI ka aarop',cam:[[3.2,4.6,9.6],[1.4,3.6,8.2]],look:[-.2,1.35,0]});
s('hook',4,0,'dawn',()=>P.versus({a:P.temple('SEBI',.86),b:P.tower('JANE STREET')}),{tick:'SEBI vs Jane Street',cam:[[1.5,2.6,13],[0,2.4,11.6]],look:[0,2.1,0]});
s('hook',5,0,'lib',()=>P.doc({stamp:{s:'105 PAGES',t:1.2}}),{k:'SEBI ka order',tick:'Aasaan bhasha mein',cam:[[2.2,4.6,9.6],[.4,4.1,8.4]],look:[0,1.55,0]});
s('hook',5,.5,'slats',()=>P.cards({items:[{s:'KYA HUA',i:'1',t:.1},{s:'KAISE HUA',i:'2',t:.9},{s:['CASE AAJ','KAHAN HAI'],i:'3',t:1.7}]}),{tick:'Is video mein'});
s('hook',6,0,'lib',()=>P.doc({title:'SEBI ORDER',sub:'KHUD KAISE PADHEIN',mag:1}),{k:'Last mein',tick:'Aakhir tak rukiye',cam:[[-2,4.4,9.6],[-.4,4.2,8.6]],look:[0,1.7,0]});
// WHO
K='Jane Street kaun hai';const BS='Business Standard, 4 July 2025';
s('who',0,0,'city',()=>{const g=P.tower('JANE STREET',0x1d2a52,4.6);g.u=()=>{};return g},{k:'New York ki proprietary trading firm',cam:[[3.8,1.8,14.4],[1.6,2.4,13]],look:[0,2.35,0]});
s('who',0,.5,'lib',()=>P.console2({title:'KISKA PAISA?',b:[{s:['CLIENT KA','PAISA'],i:'×',c:C.red},{s:['APNA','PAISA'],i:'✓',c:C.blue}],press:[[1.9,1]]}));
s('who',1,0,'lib',()=>P.goldbars({s:'$20.5 BILLION',sz:.92}),{k:'Net trading revenue 2024',src:BS});
s('who',2,0,'hall',()=>P.gavel({hits:[1.6,2.5],name:'NEW YORK COURT'}),{k:'April 2024',look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]});
// LAWSUIT
K='Kahani khuli kaise';
s('lawsuit',0,0,'city',()=>P.versus({a:P.tower('JANE STREET',0x1d2a52,4.3,.95),b:P.tower('MILLENNIUM',0x5a1a26,3.7,.95)}),{k:'New York, April 2024',cam:[[1.5,2.4,12.8],[0,2.3,11.6]],look:[0,2.0,0]});
s('lawsuit',0,.52,'lib',()=>P.envelope({name:'SECRET STRATEGY',letter:[['SECRET',.4,'#c4182c'],['TRADING STRATEGY',.32]],t0:1.0}),{k:'Aarop: do purane traders le gaye',cam:[[2,3.4,10.6],[.2,3,9.4]],look:[0,1.9,0]});
s('lawsuit',1,0,'trade',()=>P.phone({draw:(x,w,h)=>{T2(x,'COURT HEARING',w/2,.62,.18,'#ffe3a0');T2(x,'INDIAN',w/2,1.5,.42,'#fff');T2(x,'OPTIONS',w/2,1.95,.42,'#ffcf5c');let p=3.2;for(let i=0;i<15;i++){const d=.05+Math.sin(i*2.1)*.09;x.fillStyle=d>0?'#19c06a':'#e4243f';x.fillRect(.24+i*.115,Math.min(p,p-d*1.6),.07,Math.abs(d)*1.6+.05);p-=d*1.2}}}),{k:'Sunwai mein khulasa'});
s('lawsuit',1,.48,'lib',()=>P.goldbars({s:'~$1 BILLION',sz:1,brick:1,n:18}),{k:'Ek strategy, 2023 mein',src:'Bloomberg, April 2024'});
s('lawsuit',2,0,'slats',()=>P.radar({name:'JANE STREET'}),{k:'SEBI ka radar',tick:'April 2024: jaanch shuru',src:O+'para 1',cam:[[-1.8,4.2,10.4],[.6,3.7,9]],look:[0,1.4,0]});
// PROFIT
K='Paisa kahan se aaya';
s('profit',0,0,'lib',()=>P.cal({mon:'JANUARY',day:2023,foot:'SE',flips:[[1.7,'JANUARY',2024,'...'],[2.3,'MARCH',2025,'TAK']]}),{k:'27 mahine ka data'});
s('profit',0,.5,'lib',()=>P.counter({title:'KUL MUNAFA',sub:'JAN 2023 - MAR 2025',s:R+'36,502',foot:'CRORE',t0:.4}),{src:O+'Table 4',cam:[[-1.7,2.9,12.4],[.7,2.5,11.2]]});
s('profit',1,0,'slats',()=>P.bars({items:[{l:'INDEX OPTIONS',h:2.55,v:'+'+R+'43,289',c:0x25d07e,t:.6,d:1.5,vz:.44},{l:'STOCK FUTURES',h:-.5,v:'−'+R+'7,208',c:0xff4058,t:5.5,vz:.44},{l:'BAAKI',h:.03,v:'+'+R+'421',c:0x67b4ff,t:7,vz:.36}],w:1.5,gap:1.7,lz:.29}),{k:R+' crore',src:O+'Table 4',cam:[[-2.6,3.3,12.8],[1.2,2.8,12]],look:[0,2.3,0]});
s('profit',3,0,'city',()=>P.console2({title:'POORA MUNAFA GALAT?',b:[{s:'HAAN',i:'×',c:0x4a5168},{s:'NAHI',i:'✓',c:C.green}],press:[[1.6,1]]}));
s('profit',3,.55,'lib',()=>P.daywall({n:21,s:.94}),{k:'Sawaal sirf 21 dinon par',src:O+'Table 44'});
// BASICS
K='Teen basics';
s('basics',0,0,'lib',()=>P.cards({items:[{s:'BANK NIFTY',i:'1',t:.2,z:.28},{s:'OPTIONS',i:'2',t:.7},{s:'EXPIRY',i:'3',t:1.2}]}));
s('basics',1,0,'dawn',()=>P.banks({line:4.6}),{k:'12 bank, ek index',h:'Bank Nifty',tick:'1. Bank Nifty',cam:[[3,4.4,11.6],[-.6,3.6,10.4]],look:[0,1.7,0]});
s('basics',2,0,'trade',()=>P.console2({title:'OPTION KHARIDNA',b:[{s:['CALL','index upar jaaye'],i:'↑',c:C.green},{s:['PUT','index neeche aaye'],i:'↓',c:C.red}],press:[[1.6,0],[5.0,1]]}),{tick:'2. Options'});
s('basics',3,0,'lib',()=>P.cal({mon:'JANUARY 2024',day:16,foot:'...',flips:[[1.1,'JANUARY 2024',17,'EXPIRY']]}),{k:'Aakhri hisaab',tick:'3. Expiry'});
s('basics',3,.42,'slats',()=>P.bars({items:[{l:'INDEX',h:.35,v:'chhota',c:0x67b4ff,t:.4},{l:'OPTION KI KEEMAT',h:2.6,v:'BADA',c:0xffa63d,t:1.6,d:.9}],w:1.6,gap:2.0,lz:.3}),{k:'Expiry ke din',tick:'3. Expiry',look:[0,1.85,0]});
// SCALE
K='Chhota bazaar, bada bazaar';
s('scale',0,0,'lib',()=>P.discs({t1:99,t2:99}),{k:'Cash market, 17 Jan',h:R+'29,225 crore',ht:5.2,hc:'gold',src:O+'Table 2',cam:[[3.2,1.5,5.4],[3.8,1.1,4.3]],look:[3.85,.5,.6]});
s('scale',1,0,'lib',()=>P.discs({t1:.7,t2:99}),{k:'Options, cash-equivalent',h:R+'103 lakh crore',ht:2.6,hc:'mint',src:O+'Table 3',cam:[[3.6,1.4,6],[1.0,3.0,14.6]],look:[3.5,.6,0],look2:[.4,2.35,0]});
s('scale',2,0,'lib',()=>P.discs({t1:-2,t2:1.3}),{k:'Options vs cash',note:'Size turnover ke hisaab se',src:O+'Tables 2 aur 3',cam:[[1.8,2.8,12.6],[.4,2.6,11.8]],look:[.5,2.0,0]});
// MANDI
K='Ek chhoti si misaal';
s('mandi',0,0,'dawn',()=>P.mandi({}),{k:'Chhoti si mandi',cam:[[2.4,2.9,11],[.4,2.5,9.6]],look:[0,1.8,0]});
s('mandi',0,.45,'dawn',()=>P.mandi({people:1}),{k:'Bahar: usi rate par shart',cam:[[3,4,13],[0,3.4,11.6]],look:[.4,1.4,0]});
s('mandi',1,0,'dawn',()=>P.mandi({flip:1.3}),{k:'Rate hila, shart jeeti',tick:'SEBI ka aarop aisa hi hai',cam:[[-1.6,2.8,8.6],[.5,2.6,7.4]],look:[0,2.0,.4]});
// DAY
K='17 January 2024';
s('day',0,0,'city',()=>P.trader({v:1}),{k:'Subah 9:15',cam:[[-2.6,3.1,8.8],[-1.2,2.9,7.8]],look:[0,1.9,-.4]});
s('day',1,0,'trade',ch({from:555,to:557.5,dur:.1,t0:0,gap:3.6,labels:[{s:'OPEN 46,574',m:557,v:46574,t:4.6,dx:1.75,dy:-.45},{s:'−1,551',m:557,v:47350,t:6.6,dx:1.5,c:0xff5a6e,z:.62}]}),{k:'Bank Nifty',note:CN,src:O+'Table 5',cam:[[-3.2,3,10.6],[-1.4,3,10.2]],look:[-1.6,2.7,0],look2:[-.6,2.7,0]});
s('day',2,0,'lib',()=>P.clock({secs:[{a:9.25,b:11.78,c:0x37c98a},{a:11.82,b:15.5,c:0xff6b79}],from:9.25,to:15.5,dur:3.2}),{look:[0,1.8,0],k:'Patch 1 aur Patch 2'});
s('day',3,0,'trade',ch({from:555,to:563,t0:1.2,dur:1.6,zones:[{a:555,b:707,c:0x37c98a,s:'PATCH 1',t:.2}],labels:[]}),{k:'9:15 se 11:47',tick:'Patch 1',note:CN,src:O+'para 15.3',cam:[[-2.4,3,11.4],[-1.2,2.9,10.6]],look:[-.8,2.6,0]});
s('day',4,0,'trade',()=>P.phone({live:1,draw:(x,w,h,t)=>{T2(x,'ORDERS',w/2,.6,.2,'#fff',{ls:3});['BANK SHARES','BANK FUTURES','BANK SHARES','BANK FUTURES','BANK SHARES'].forEach((s,i)=>{const p=E3((t-.5-i*.55)/.35);if(p<=0)return;rr(x,.14+(1-p)*.6,.9+i*.62,w-.28,.52,.1,'#f4efe2');T2(x,s,.28,1.16+i*.62,.155,'#141a30',{a:'left'});rr(x,w-.72,1.0+i*.62,.5,.32,.08,'#17a563');T2(x,'BUY',w-.47,1.17+i*.62,.16,'#fff')})}}),{k:'Gire hue bazaar mein kharidari',tick:'Patch 1'});
s('day',4,.55,'lib',()=>P.counter({title:'NET KHARIDARI',sub:'SHARES + FUTURES',s:R+'4,370',foot:'CRORE',t0:.4}),{tick:'Patch 1',src:O+'para 15.3'});
s('day',5,0,'trade',ch({from:555,to:707,t0:.2,dur:3.2,zones:[{a:555,b:707,c:0x37c98a,s:'PATCH 1',t:-1}],labels:[{s:'+600',m:575,v:47250,t:2,dx:.35,dy:.35,c:0x5fe3a4,z:.55}]}),{k:'Pehle 8 minute mein 600+ points upar',tick:'Patch 1',note:CN,src:O+'para 15.16',cam:[[-2.8,2.8,9.6],[-1.6,2.9,8.9]],look:[-2.0,2.8,0],look2:[-1.4,2.7,0]});
// TWOHANDS
K='Patch 1: doosra haath';const TI=()=>P.coinStack(5,C.green,.34,.09),MD=()=>P.coinStack(16,C.red,.42,.1);
s('twohands',0,0,'hall',()=>P.scales({l:{o:TI(),s:'TEZI',c:0x5fe3a4},r:{o:MD(),s:'MANDI',c:0xff7a88},tilt:t=>lerp(0,.2,EIO((t-1)/1.6))+Math.sin(t*1.6)*.012}),{k:'Usi samay, ulta khel',look:[0,1.95,0],cam:[[-1.8,3,12],[.7,2.6,10.9]]});
s('twohands',0,.55,'trade',()=>P.console2({title:'OPTIONS MEIN',b:[{s:['CALL','bechna'],i:'↓',c:C.red},{s:['PUT','kharidna'],i:'↓',c:C.red}],press:[[.8,0],[2.0,1]]}));
s('twohands',1,0,'lib',()=>P.coins({st:[{n:4,x:-.3,c:C.green,v:'4,370',lc:0x5fe3a4,t:-3,vz:.45},{n:29,x:2.4,c:C.red,v:'32,115',lc:0xff6b79,t:.9,d:2.4,vz:.62}]}),{k:'Mandi ki position, '+R+' crore',note:'Cash-equivalent',src:O+'para 15.27',look:[0,2.0,0],cam:[[-2,3,12.4],[.6,2.7,11.4]]});
s('twohands',2,0,'lib',()=>P.coins({st:[{n:4,x:-.3,c:C.green,v:'TEZI',lc:0x5fe3a4,t:-3,vz:.4},{n:29,x:2.4,c:C.red,v:'7.3×',lc:0xffd873,t:-3,vz:1.0}]}),{k:'Shares ki kharidari se',src:O+'para 15.27',look:[.8,2.1,0],cam:[[3.4,1.7,11],[2.2,2.0,11]]});
s('twohands',3,0,'hall',()=>P.scales({l:{o:TI(),s:'CHHOTI TEZI',c:0x5fe3a4,z:.24},r:{o:MD(),s:'BADI MANDI',c:0xff7a88,z:.24},tilt:t=>.2+Math.sin(t*1.8)*.015}),{k:'Ek haath tezi, doosra mandi',look:[0,1.95,0],cam:[[1.9,2.2,11.4],[-.6,2.6,10.8]]});
// PATCH2
K='Patch 2: dopahar';
s('patch2',0,0,'lib',()=>P.clock({secs:[{a:11.82,b:15.5,c:0xff6b79}],from:11.82,to:15.5,t0:1,dur:3}),{look:[0,1.8,0],k:'11:49 se 3:30'});
s('patch2',1,0,'lib',()=>P.counter({title:'BIKWALI',sub:'SHARES + FUTURES',s:R+'5,372',foot:'CRORE',neg:1,t0:1.9}),{src:O+'paras 15.35, 15.49'});
s('patch2',2,0,'trade',ch({from:707,to:930,t0:.3,dur:4.4,pre:707,zones:[{a:709,b:930,c:0xff4058,s:'PATCH 2',t:-1}],labels:[{s:'46,064',m:930,v:46064,t:4.9,dx:-3.5,dy:.1,c:0xff7a88,z:.55}]}),{k:'Bank Nifty',note:CN,src:O+'Table 5',cam:[[2.8,3,11.6],[1.2,2.8,11]],look:[.9,2.25,0]});
s('patch2',3,0,'slats',()=>P.bars({items:[{l:'KHARIDA HUA PUT',h:2.3,v:'↑',c:0x25d07e,t:-2,d:.1,to:1,tt:0},{l:'BECHA HUA CALL',h:2.3,v:'↓',c:0xff4058,t:-2,d:.1,to:.16,tt:2.6}].map((o,i)=>i?o:{...o,t:1.0,d:1.4,to:undefined}),w:1.6,gap:1.9,lz:.28}),{k:'Value',h:'Dono taraf se fayda',ht:4.4,hc:'mint',look:[0,2.0,0],cam:[[-2,3.1,12.6],[.6,2.8,11.8]]});
// MATH
K='Din ka hisaab';
s('math',0,0,'slats',()=>P.bars({items:[{l:'SHARES + FUTURES',h:-.218,v:'−'+R+'62 Cr',c:0xff4058,t:1.4},{l:'OPTIONS',h:2.6,v:'+'+R+'735 Cr',c:0x25d07e,t:5.6,d:1.6}],w:1.7,gap:2,lz:.3}),{k:'17 January 2024',src:O+'paras 15.43, 15.49',look:[0,2.4,0],cam:[[-2.6,3.2,12.8],[1,2.9,12]]});
s('math',2,0,'lib',()=>P.coins({st:[{n:1,x:-.6,v:R+'1',lc:0xff7a88,c:C.red,t:.2,r:.85,hh:.2,vz:.7},{n:12,x:2.3,v:R+'12',c:C.gold,lc:0xffd873,t:1.6,r:.85,hh:.2,vz:.9}]}),{k:'Nuksaan vs munafa',look:[0,1.9,0]});
s('math',3,0,'lib',()=>P.doc({title:'SEBI ORDER',sub:'PARA 21',hl:['KOI THOS ECONOMIC','WAJAH NAHI DIKHTI']}),{k:'SEBI ne likha',src:'Order ka saar, page ki copy nahi',cam:[[-2,4.6,8.6],[.2,4.5,6.9]],look:[0,2.2,-.4]});
s('math',4,0,'lib',()=>P.daywall({n:15,cols:5,s:.92,when:i=>1.2+i*.22}),{k:'Yahi pattern',h:'15 expiry din',ht:4.8,src:O+'para 20',look:[0,1.9,0],cam:[[-2.2,2.9,12],[.8,2.6,11]]});
// RETAIL
K='Doosri taraf kaun tha';
s('retail16',0,0,'trade',()=>P.crowd({n:170,cols:17,dx:.78,dz:.82,z0:3.6}),{k:'Bank Nifty options, ek din',h:'16 lakh+',ht:1.6,hc:'gold',src:O+'Table 3',cam:[[2.6,3.4,10.5],[0,5.2,12.5]],look:[0,.6,0]});
s('retail16',1,0,'trade',()=>P.crowd({n:78,cols:13,dx:.8,dz:.85,z0:4,screen:{from:560,to:930,labels:[]}}),{k:'Sab ek hi index dekh rahe the',h:'Asli chaal?',ht:5.4,cam:[[-2,3,11.8],[.4,2.6,10.4]],look:[0,1.9,-2]});
// CLOSE
K='Doosra pattern';
s('close',0,0,'lib',()=>P.clock({secs:[{a:14.5,b:15.5,c:0xff6b79}],from:14.5,to:15.5,dur:3.5}),{look:[0,1.8,0],k:'Extended Marking the Close'});
s('close',1,0,'trade',()=>P.trader({v:2}),{k:'Aakhri ghanton ka khel',cam:[[2.8,3.1,8.8],[1.2,2.8,7.8]],look:[0,1.9,-.4]});
s('close',1,.45,'lib',()=>P.clock({secs:[{a:15,b:15.5,c:0xffb52e}],from:15,to:15.5,dur:4}),{look:[0,1.8,0],k:'Settlement: aakhri 30 minute ka average',cam:[[1.8,2.8,9.6],[-.5,2.5,8.6]],look:[0,2.1,0]});
s('close',2,0,'lib',()=>P.cal({mon:'JULY 2024',day:10,foot:'EXPIRY'}),{k:'Bank Nifty'});
s('close',2,.36,'slats',()=>P.bars({items:[{l:'CASH',h:.22,v:'163',c:0x67b4ff,t:.4},{l:'STOCK FUTURES',h:2.6,v:'1,901',c:0xff4058,t:.8,d:1.2},{l:'INDEX FUTURES',h:1.0,v:'736',c:0xffa63d,t:1.7}],w:1.5,gap:1.5,lz:.27}),{k:'2:30 se 3:30 ki bikwali',h:'~'+R+'2,800 crore',ht:3,hc:'red',src:O+'para 16.12',look:[0,2.1,0],cam:[[-2,3.1,12.8],[.8,2.8,12]]});
s('close',3,0,'lib',()=>P.counter({title:'MANDI KI POSITION',sub:'BANK NIFTY OPTIONS',s:R+'44,154',foot:'CRORE',neg:1,t0:2.2}),{src:O+'para 16.31',cam:[[1.7,2.9,12.4],[-.7,2.5,11.4]]});
s('close',4,0,'lib',()=>P.goldbars({s:R+'225 CRORE',n:14,sz:.85}),{k:'SEBI ke hisaab se us din ka munafa',src:O+'Table 44'});
// 21 DAYS
K='SEBI ki ginti';
s('days21',0,0,'lib',()=>P.daywall({n:21,s:.94,col:i=>i<15?C.red:i<18?0x2f74d8:C.green,when:i=>i<15?3.0+i*.13:i<18?5.6+(i-15)*.2:8+(i-18)*.2}),{k:'15 intraday  /  3 close pattern  /  3 Nifty, May 2025',src:O+'Table 44',look:[0,1.85,0],cam:[[-2.4,3,12],[.8,2.6,10.6]]});
// TIMELINE
K='Timeline';
s('timeline',0,0,'hall',()=>P.cal({mon:'APRIL',day:2024,foot:'JAANCH SHURU',flips:[[1.6,'NOVEMBER',2024,'NSE KI REPORT'],[2.3,'FEBRUARY',2025,'CHETAVNI'],[3.0,'JULY',2025,'ORDER']]}),{k:'Chetavni, phir order'});
s('timeline',1,0,'hall',()=>P.cards({items:[{s:['APRIL','2024'],f:'JAANCH SHURU',t:.3},{s:['JULY','2024'],f:'NSE KO KAAM',t:3.0},{s:['NOVEMBER','2024'],f:'NSE KI REPORT',t:6.2}]}),{src:O+'Table 1',cam:[[-3.4,2.6,10.4],[1.6,2.5,10.4]],look:[-1.2,1.6,0],look2:[.6,1.6,0]});
s('timeline',2,0,'lib',()=>P.envelope({name:'NSE  /  6 FEB 2025',letter:[['CAUTION',.46,'#c4182c'],['LETTER',.46,'#c4182c']],t0:2.6}),{k:'SEBI ke kehne par',src:O+'para 17.1',cam:[[2,3.4,11],[.2,3,9.6]],look:[0,1.9,0]});
s('timeline',2,.62,'lib',()=>P.console2({title:'AISE TRADING PATTERN SE',b:[{s:'DOOR RAHEIN',i:'×',c:C.red}],press:[[.9,0]]}));
s('timeline',3,0,'city',()=>P.trader({v:4}),{k:'May 2025',h:'Is baar Nifty',ht:4.2,cam:[[-2.8,3.3,9.2],[-.6,3.0,7.9]],look:[0,2.1,-.4]});
s('timeline',4,0,'slats',()=>P.bars({items:[{l:'SUBAH',h:-.94,v:'−'+R+'17,126',c:0xff4058,t:1.9,vz:.46},{l:'SHAAM',h:2.1,v:'+'+R+'38,297',c:0x25d07e,t:5.0,d:1.5,vz:.52}],w:1.7,gap:2.1,lz:.32}),{k:'15 May 2025, Nifty position, '+R+' crore',src:O+'para 17.24',look:[0,2.0,0],cam:[[-2.6,3.2,12.6],[1,2.9,11.8]]});
s('timeline',5,0,'hall',()=>P.doc({stamp:{s:'3 JULY 2025',t:1.5}}),{k:'Interim order jaari',cam:[[2,4.6,9.4],[.2,4.1,8.2]],look:[0,1.55,0]});
// ORDER
K='SEBI ka order';
s('order',0,0,'hall',()=>P.cards({w:2.15,items:[{s:['JSI','INVESTMENTS'],z:.25,t:.8,no:3.3},{s:['JSI2','INVESTMENTS'],z:.25,t:1.0,no:3.5},{s:['JANE STREET','SINGAPORE'],z:.25,t:1.2,no:3.7},{s:['JANE STREET','ASIA TRADING'],z:.25,t:1.4,no:3.9}]}),{k:'1. Trading par rok',src:O+'para 62.2',cam:[[-2,2.9,12.6],[.6,2.5,11.6]]});
s('order',1,0,'lib',()=>P.safe({mode:'in'}),{k:'2. Escrow mein jama karo',h:R+'4,843.57 crore',ht:1.2,hc:'gold',src:O+'para 62.1',look:[0,2.0,0],cam:[[-2.6,3,13],[.4,2.7,12]]});
s('order',2,0,'lib',()=>P.safe({mode:'shut'}),{k:'14 July 2025',h:'Poori rakam jama',ht:2,look:[0,2.0,0],cam:[[2.4,3,12.6],[.4,2.6,11.8]]});
s('order',2,.6,'hall',()=>P.scales({l:{o:TI(),s:'JANE STREET',z:.26},r:{o:TI(),s:'SEBI',z:.3},tilt:t=>Math.sin(t*1.5)*.05}),{k:'Chunauti ka adhikaar bacha hai',look:[0,1.95,0]});
s('order',3,0,'lib',()=>P.cal({mon:'JULY 2025',day:14,foot:'JAMA',flips:[[.7,'JULY 2025',21,'ROK HATI']]}),{k:'SEBI press release 45/2025'});
s('order',3,.55,'hall',()=>P.console2({title:'WAHI PATTERN DOBARA?',b:[{s:'NAHI CHALEGA',i:'×',c:C.red}],press:[[1.2,0]]}),{k:'Shart',src:O+'para 62.12'});
// DEFENCE
K='Jane Street ka paksh';const BD='Business Standard, 8 July 2025';
s('defence',0,0,'hall',()=>P.scales({l:{o:TI(),s:'SEBI',z:.32},r:{o:TI(),s:'JANE STREET',z:.26},tilt:t=>.16*Math.exp(-t*.7)*Math.cos(t*3)}),{k:'Doosra paksh',look:[0,1.95,0]});
s('defence',1,0,'lib',()=>P.envelope({name:'TO: EMPLOYEES',letter:[['SEBI KA ORDER',.32],['"FUNDAMENTALLY',.36,'#c4182c'],['MISTAKEN"',.36,'#c4182c']],t0:1.4}),{src:BD,cam:[[-2,3.4,10.6],[0,3,9.2]],look:[0,1.9,0]});
s('defence',2,0,'trade',()=>P.arb(),{k:'"Basic index arbitrage"',note:'Misaal ke liye',src:BD,cam:[[-2.2,3.4,12],[.6,3,11]],look:[0,1.7,0]});
s('defence',3,0,'lib',()=>P.cards({w:2.7,items:[{s:['NSE SE','MEETING'],i:'✓',t:1.5,c:0x0f5a3c},{s:['TRADING MEIN','BADLAAV'],i:'✓',t:3.0,c:0x0f5a3c,z:.29}]}),{k:'Jane Street ka daava',src:BD});
s('defence',3,.55,'hall',()=>P.cards({w:2.6,items:[{s:['SEBI SE BAAT'],i:'1',t:.2,no:1.4,z:.29},{s:['PHIR KOSHISH'],i:'2',t:.7,no:2.1,z:.29},{s:['PHIR KOSHISH'],i:'3',t:1.2,no:2.8,z:.29}]}),{k:'Jane Street ka daava',src:BD});
s('defence',4,0,'hall',()=>P.console2({title:'APNE AAP MEIN KANOONI',b:[{s:'ARBITRAGE',i:'✓',c:C.green},{s:'HEDGING',i:'✓',c:C.green}],press:[[1.3,0],[2.1,1]]}),{k:'SEBI bhi maanti hai',src:O+'para 46'});
s('defence',5,0,'trade',()=>P.console2({title:'BHAAV KA FARK / BHAAV KO',b:[{s:'PAKADNA?',i:'?',c:C.blue},{s:'HILANA?',i:'?',c:C.red}],press:[[2.3,0],[3.7,1]]}),{k:'Asli sawaal'});
// TODAY
K='Case aaj kahan hai';const BT='Business Standard, 9 December 2026';
s('today',0,0,'lib',()=>P.cal({mon:'DECEMBER 2026',day:23,foot:'IS DIN TAK'}),{});
s('today',1,0,'hall',()=>{const g=P.temple('SAT',.92);g.u=()=>{};return g},{k:'September 2025',h:'Appellate Tribunal',ht:3.2,src:BT,cam:[[3,1.6,13],[.6,2.4,11.6]],look:[0,1.9,0]});
s('today',1,.62,'lib',()=>P.cards({w:2.5,items:[{s:'DOCUMENTS',i:'?',t:.1,c:C.white,z:.29},{s:'TRADE DATA',i:'?',t:.5,c:C.white,z:.29},{s:'ORDER LOGS',i:'?',t:.9,c:C.white,z:.29}]}),{k:'Jane Street: poore nahi mile'});
s('today',2,0,'hall',()=>P.gavel({hits:[2.2],name:'9 DECEMBER 2026'}),{k:'SAT ka order',h:'Aadhi raahat',ht:2.4,hc:'gold',src:BT,look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]});
s('today',3,0,'lib',()=>P.cards({w:2.5,items:[{s:'TRADE DATA',i:'✓',t:.3,c:0x0f5a3c},{s:'ORDER LOGS',i:'✓',t:1.4,c:0x0f5a3c},{s:'NAAM CHHUPAKAR',i:'✓',t:3.2,c:0x0f5a3c,z:.26}]}),{k:'Milega',src:BT});
s('today',4,0,'hall',()=>P.cards({w:2.5,items:[{s:['SEBI-NSE','BAATCHEET'],t:.3,no:1.5,z:.3},{s:['COMPLAINTS'],t:2.3,no:3.0,z:.3},{s:['SURVEILLANCE','ALERTS'],t:3.2,no:4.1,z:.29}]}),{k:'Nahi milega',src:BT});
s('today',5,0,'hall',()=>P.gavel({}),{k:'Final faisla',h:'Abhi nahi',ht:1.6,hc:'red',look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]});
s('today',5,.55,'lib',()=>P.doc({title:'JAANCH JAARI',sub:'AAROP SAABIT NAHI HUE',mag:1}),{k:'Aarop saabit nahi hue',cam:[[-2,4.4,9.6],[-.4,4.2,8.6]],look:[0,1.7,0]});
s('today',6,0,'hall',()=>P.cards({w:2.7,gap:.9,items:[{s:['CASE BAND'],i:'1',t:1.0},{s:['SHOW CAUSE','NOTICE'],i:'2',t:2.8,c:0x6a1522}]}),{k:'Jaanch ke baad do raaste',src:BT});
// LESSONS
K='Retail ke liye seekh';
s('lessons',0,0,'city',()=>P.trader({v:6}),{k:'Kaam ki baat',h:'3 seekh',ht:1.6,hc:'gold',cam:[[2.4,3.1,8.8],[1.0,2.9,8]],look:[0,2,-.4]});
s('lessons',1,0,'trade',ch({from:640,to:905,t0:.4,dur:4.5,pre:640,labels:[{s:'KYUN?',m:890,v:47350,t:3.4,z:.7,c:0xffcf5c}]}),{k:'Seekh 1',tick:'Expiry ke din',note:'Misaal ke liye chart',cam:[[2.6,3,11],[1,2.9,10.2]],look:[.8,2.6,0]});
s('lessons',1,.58,'lib',()=>P.console2({title:'INDEX KYUN HILA?',b:[{s:'KHABAR?',c:C.blue,i:'?'},{s:'BADE ORDERS?',c:C.red,i:'↑'}],press:[[1.4,1]]}),{k:'Seekh 1'});
s('lessons',2,0,'sea',()=>P.iceberg(),{k:'Seekh 2',tick:'Bade player ka peechha mat karo',cam:[[-1.6,3.9,12.4],[.7,2.9,11.6]],look:[.3,3.0,0],look2:[.3,2.1,0]});
// STUDY
K='Seekh 3: SEBI ki study';const ST='SEBI study, August 2026, Table 5';
s('study',0,0,'slats',()=>P.crowd({n:100,cols:20,dx:.86,dz:.95,z0:3.2,s:.58,fn:(i,t)=>i<88&&t>4.2+((i*37)%88)*.025?0xd01a32:0x2fae74}),{k:'F&O mein loss, FY26',h:'88%',ht:4.8,hc:'red',note:'Sample: 4,995 individual traders',src:ST,cam:[[-2.4,4.6,11.5],[.4,4.2,10.8]],look:[0,.9,0]});
s('study',1,0,'slats',()=>P.crowd({n:10,cols:10,dx:1.02,s:.98,z0:1.0,fn:(i,t)=>i<9&&t>1.8+i*.16?0xd01a32:0x2fae74}),{k:'Do saal loss ke baad',h:'10 mein se 9 phir loss',ht:3.0,src:ST,cam:[[-2.2,2.4,12],[.6,2.2,11]],look:[0,1.35,0]});
// READ
K='Order khud padhein';const Z=(n)=>({pages:10,zones:[{y:.22,h:1.05,t:n==1?.6:1e9},{y:2.02,h:.98,t:n==3?.6:1e9},{y:3.08,h:.72,t:n==4?.6:1e9}]});
s('read',0,0,'lib',()=>P.doc({title:'SEBI ORDER',sub:'4 CHEEZEIN DEKHIYE',mag:1}),{k:'4 steps',cam:[[2.2,4.6,10.2],[.4,4.2,8.8]],look:[0,1.65,0]});
s('read',1,0,'lib',()=>P.doc(Z(1)),{k:'1. Order ka type',cam:[[-1.6,4.7,8.6],[.2,4.7,6.8]],look:[0,2.3,-1.0]});
s('read',1,.42,'hall',()=>P.cards({w:2.8,gap:.8,items:[{s:'INTERIM',f:'SHURUAATI KADAM',t:.1,z:.42},{s:'FINAL',f:'FAISLA',t:1.3,c:0x0f5a3c,z:.42}]}),{k:'1. Order ka type'});
s('read',2,0,'hall',()=>P.cards({w:2.15,items:[{s:['JSI','INVESTMENTS'],z:.25,t:.4,c:C.white},{s:['JSI2','INVESTMENTS'],z:.25,t:.8,c:C.white},{s:['JANE STREET','SINGAPORE'],z:.25,t:1.2,c:C.white},{s:['JANE STREET','ASIA TRADING'],z:.25,t:1.6,c:C.white}]}),{k:'2. Naam: kaun si entity?',cam:[[2,2.9,12.6],[-.6,2.5,11.4]]});
s('read',3,0,'lib',()=>P.doc(Z(3)),{tick:'3. Aarop aur saboot',cam:[[1.8,4.6,8.4],[.1,4.6,6.6]],look:[0,1.35,.1]});
s('read',4,0,'lib',()=>P.doc(Z(4)),{tick:'4. Directions',cam:[[-1.8,4.0,8.4],[0,4.2,6.7]],look:[0,1.0,.5]});
s('read',4,.55,'hall',()=>P.gavel({hits:[1.2],name:'KISE KYA KARNA HAI'}),{k:'4. Directions',look:[.7,1.95,0],cam:[[-1.2,2.8,13.2],[1.2,2.5,12.4]]});
// OUTRO
K='Aapki rai';
s('outro',0,0,'trade',()=>P.console2({title:'AAPKO KYA LAGTA HAI?',b:[{s:'ARBITRAGE',i:'?',c:C.blue},{s:'MANIPULATION',i:'?',c:C.red}],press:[[2.0,0],[3.2,1]]}),{k:'Comment mein batao'});
s('outro',1,0,'city',()=>P.phone({live:1,draw:(x,w,h,t)=>{const N=[['IPO','Aaj ke open IPO'],['FILINGS','Company disclosures'],['MARKETS','Sensex, Nifty'],['NEWS','Aasaan bhasha mein']];T2(x,'Filing Desk',w/2,.62,.27,'#fff');T2(x,'INDIA',w/2,.86,.13,'#5fe3b4',{ls:4});N.forEach((n,i)=>{const p=E3((t-.4-i*.5)/.4);if(p<=0)return;rr(x,.14,1.1+i*.74+(1-p)*.3,w-.28,.64,.1,'#f4efe2');T2(x,n[0],.28,1.33+i*.74,.2,['#b5162a','#14699b','#0f7a50','#8a5a12'][i],{a:'left'});T2(x,n[1],.28,1.57+i*.74,.13,'#4a5272',{a:'left',w:700})})}}),{k:'IPO, filings, market news'});
s('outro',1,.6,'slats',()=>P.logo3({}),{look:[0,1.15,0],cam:[[-1.8,2.7,11.8],[.4,2.3,10.8]]});
s('outro',2,0,'trade',()=>P.phone({live:1,draw:(x,w,h,t)=>{x.fillStyle='#1fb673';[[0,.3],[1,.45],[2,.6],[3,.78]].forEach(([i,q])=>x.fillRect(w/2-.42+i*.22,1.5-q,.16,q));T2(x,'Filing Desk India',w/2,1.95,.24,'#fff',{max:w-.3});const on=t>1.9;rr(x,.3,2.4,w-.6,.56,.28,on?'#f4efe2':'#e0213a');T2(x,on?'✓ Subscribed':'Subscribe',w/2,2.69,.23,on?'#141a30':'#fff');T2(x,'filingdeskindia.net',w/2,3.4,.17,'#ffe3a0')}}),{k:'Channel ko'});
s('outro',3,0,'lib',()=>P.logo3({s:'Filing Desk India'}),{k:'Sirf jaankari ke liye, nivesh ki salah nahi',look:[0,1.15,0],cam:[[1.8,2.9,11.4],[-.3,2.5,10.2]],tick:'Milte hain agli filing mein'});
