/* Martial RUMBLE - shared simulation. Runs on the server (online) and in the browser (practice). */
(function(){
'use strict';
const R=280,TAU=Math.PI*2;
const S={
kyo:{n:'Kyokushin',c:'#ef4444',hair:'#1b1b1b',band:'#fff',hp:125,sp:135,g:.6,id:50,
 L:{n:'Low Kick',dmg:8,rng:52,arc:1.3,w:.14,a:.06,r:.2,kb:140,stun:.18,slow:1.4},
 H:{n:'Mawashi',dmg:24,rng:66,arc:1.8,w:.38,a:.08,r:.5,kb:420,stun:.5,gb:.5,lg:160}},
box:{n:'Boxing',c:'#3b82f6',hair:'#3a2a1c',band:'#dc2626',hp:100,sp:172,g:.7,id:42,
 L:{n:'Jab',dmg:6,rng:46,arc:1,w:.06,a:.05,r:.1,kb:90,stun:.12},
 H:{n:'Hook',dmg:15,rng:50,arc:1.5,w:.2,a:.06,r:.34,kb:260,stun:.4,lg:140}},
tai:{n:'Tai Chi',c:'#10b981',hair:'#d9d9d9',band:'#065f46',hp:115,sp:125,g:.8,id:55,
 L:{n:'Palm',dmg:8,rng:54,arc:1.4,w:.14,a:.08,r:.2,kb:230,stun:.2},
 H:{n:'Push Hands',dmg:7,rng:84,arc:6.3,w:.3,a:.08,r:.5,kb:520,stun:.45,lg:1,ring:1}},
mt:{n:'Muay Thai',c:'#f59e0b',hair:'#2a1b12',band:'#fde68a',hp:110,sp:150,g:.6,id:50,
 L:{n:'Kick',dmg:9,rng:58,arc:1.3,w:.12,a:.06,r:.22,kb:190,stun:.2},
 H:{n:'Clinch',dmg:0,rng:52,arc:1.5,w:.18,a:.06,r:.25,clinch:1,lg:60}}};
const ORDER=['kyo','box','tai','mt'],DEF=['ken','bob','susie','tom'];
S.shl={n:'Shaolin Fist',c:'#d4a017',hair:'#ececec',band:'#d4a017',hp:118,sp:128,g:.65,id:48,
 L:{n:'Iron Palm',dmg:11,rng:50,arc:1.2,w:.16,a:.06,r:.24,kb:210,stun:.22},
 H:{n:'Dragon Fist',dmg:34,rng:60,arc:1.3,w:.48,a:.08,r:.6,kb:540,stun:.6,gb:.7,lg:170}};
S.nin={n:'Ninjutsu',c:'#7c3aed',hair:'#101018',band:'#c62828',hp:104,sp:186,g:.6,id:44,
 L:{n:'Slash',dmg:6.5,rng:44,arc:1.1,w:.05,a:.04,r:.09,kb:70,stun:.1},
 H:{n:'Shadow Strike',dmg:19,rng:54,arc:1.3,w:.2,a:.06,r:.34,kb:260,stun:.4,lg:200}};
S.rob={n:'Robotics',c:'#38bdf8',hair:'#4b5563',band:'#38bdf8',hp:140,sp:108,g:.75,id:60,
 L:{n:'Pulse Shot',dmg:6,rng:280,arc:.5,w:.12,a:.04,r:.32,kb:90,stun:.12,pj:{k:0,dmg:6,sp:640,r:8,life:.9,kb:110,stun:.12}},
 H:{n:'Piston Slam',dmg:30,rng:58,arc:1.3,w:.55,a:.08,r:.62,kb:520,stun:.55,gb:.7,lg:120}};
S.reg={n:'Regeneration',c:'#34d399',hair:'#16a34a',band:'#065f46',hp:115,sp:160,g:.65,id:46,regen:3,
 L:{n:'Flicker',dmg:6,rng:44,arc:1.1,w:.03,a:.035,r:.05,kb:60,stun:.09},
 H:{n:'Rising Palm',dmg:17,rng:50,arc:1.3,w:.18,a:.06,r:.3,kb:300,stun:.4,lg:120}};
const CM={kyo:{n:['Low Kick','Mid Kick','Axe Kick'],f:{dmg:1.9,kb:2,stun:.3}},box:{n:['Jab','Jab','Cross'],f:{dmg:2,kb:2,stun:.3}},tai:{n:['Palm','Palm','Wave Push'],f:{dmg:1.3,kb:2.6,stun:.25}},mt:{n:['Kick','Knee','Elbow'],f:{dmg:1.8,kb:1.2,stun:.5}},shl:{n:['Iron Palm','Tiger Claw','Dragon Fist'],f:{dmg:1.7,kb:2,stun:.35}},
 nin:{n:['Slash','Cross Slash','Rising Slash'],f:{dmg:1.8,kb:1.5,stun:.35}},rob:{n:['Pulse Shot','Pulse Shot','Pulse Shot'],f:{dmg:1,kb:1,stun:.1}},
 reg:{n:['Flicker','Flicker','Flurry','Burst Palm'],f:{dmg:2.6,kb:1.4,stun:.3},len:4,sp:.1}};
for(const k of ORDER.concat(['shl','nin','rob','reg'])){S[k].b=k;S[k].cm=CM[k]}
const mod=(b,o)=>Object.assign({},S[b],{b},o);
S.ken=mod('kyo',{n:'Ken',t:'Balanced karate'});
S.bob=mod('box',{n:'Bob',t:'Fast boxer'});
S.susie=mod('tai',{n:'Susie',t:'Parry and push'});
S.tom=mod('mt',{n:'Tom',t:'Knees and elbows'});
S.guyou=mod('kyo',{n:'Guyou',t:'Iron body: tough, slow',c:'#a855f7',hair:'#2b1b3a',band:'#e9d5ff',hp:150,sp:120,dm:.95});
S.tanya=mod('box',{n:'Tanya',t:'Speedster: fast, fragile',c:'#ec4899',hair:'#5b1d3b',band:'#fff',hp:88,sp:195,dm:1.05});
const AB={ken:{id:'lunge',n:'Rising Fist',cd:7,r:[50,170],dmg:24,kb:520,stun:.55,t:.25,d:'Lunge forward and land a heavy punch'},
bob:{id:'od',n:'Overdrive',cd:10,r:[0,170],dur:3,d:'3s: faster movement and attacks, 20% more damage'},
susie:{id:'push',n:'Cloud Push',cd:9,r:[0,110],d:'Shove nearby foes back and slow them, heal a little'},
tom:{id:'knee',n:'Flying Knee',cd:8,r:[60,170],dmg:20,kb:480,stun:.7,t:.22,d:'Leap at the nearest foe with a knee'},
guyou:{id:'iron',n:'Iron Stance',cd:12,r:[0,140],dur:2.5,d:'2.5s: take 60% less damage and no knockback'},
tanya:{id:'step',n:'Flash Step',cd:9,r:[60,250],dmg:12,kb:300,stun:.45,d:'Teleport behind the nearest foe and strike'},
rugof:{id:'slam',n:'Ground Slam',cd:11,r:[0,90],dmg:20,kb:560,stun:.8,rad:95,d:'Slam the ground: area damage and stun'}};
S.rugof=mod('mt',{n:'Rugof',t:'Heavy clincher',c:'#14b8a6',hair:'#0f2b2a',band:'#5eead4',hp:128,sp:140,dm:1.15});
// ---- arenas: solid obstacles (circles). Every layout repeats every 90 degrees, so no player gets a better position.
const sym4=l=>{const o=[];for(const[x,y,r,t]of l)for(let k=0;k<4;k++){const c=Math.cos(k*Math.PI/2),s=Math.sin(k*Math.PI/2);o.push({x:Math.round((x*c-y*s)*10)/10,y:Math.round((x*s+y*c)*10)/10,r,t})}return o};
const ARENAS={
 dojo:{n:'Training Dojo',obs:sym4([[105,0,24,'crate']])},
 cyber:{n:'Cyber Alley',hz:{zap:1},obs:[{x:0,y:0,r:30,t:'pillar'}].concat(sym4([[185,0,16,'pillar']]))},
 sky:{n:'Sky Temple',hz:{cliff:1,wind:1},obs:sym4([[135,0,14,'pillar'],[75,75,14,'pillar']])},
 rooftop:{n:'Urban Rooftop',hz:{vent:1},obs:sym4([[70,70,22,'crate'],[0,165,15,'barrel']])},
 club:{n:'Fight Club',hz:{shrink:1},obs:sym4([[60,0,18,'barrel'],[155,0,17,'barrel']])}};
AB.genzo={id:'aura',n:'Dragon Aura',cd:14,r:[0,150],dur:4,d:'4s: golden fists hit 35% harder and light hits cannot stagger you, but you move 10% slower'};
AB.meso={id:'smoke',n:'Smoke Step',cd:11,r:[0,170],dur:1.6,d:'Vanish for 1.6s: untargetable, untouchable and 40% faster'};
AB.abf={id:'salvo',n:'Rocket Salvo',cd:10,r:[80,330],d:'Fire three rockets in a spread'};
AB.xion={id:'regen',n:'Regeneration',cd:15,r:[0,400],dur:3,d:'Heal 30 HP over 3s and shake off slows'};
S.genzo=mod('shl',{n:'Emperor Genzo',t:'Shaolin fist: slow, devastating',dm:1.2});
S.meso=mod('nin',{n:'Meso',t:'Ninja: fast, evasive, deadly from behind'});
S.abf=mod('rob',{n:'ABF-10',t:'Robot: heavy hits and plasma shots'});
S.xion=mod('reg',{n:'Xion',t:'Healing factor, the fastest combos'});
Object.assign(AB,{kyo:AB.ken,box:AB.bob,tai:AB.susie,mt:AB.tom,shl:AB.genzo,nin:AB.meso,rob:AB.abf,reg:AB.xion});for(const k in AB)S[k].ab=AB[k];

// ---- ROSTER (stats are exact: HP, Light = light-attack damage, Heavy = heavy-attack damage).
// [key, name, fighting style, move kit, HP, Light, Heavy, special, tagline, colour, hair, band, light move, heavy move]
const ROSTER=[
['alex','Alex Wit','Improvised Combat','box',300,15,30,'bob','Scrapper: fast and fragile','#f97316','#2a1b12','#fdba74','Scrap Jab','Pipe Swing'],
['viktor','Viktor Vilkov','Combat Sambo','mt',375,25,60,'rugof','Sambo: throws and clinch','#dc2626','#2b2118','#fecaca','Sambo Strike','Sambo Clinch'],
['mia','Mia Tahaa','Muay Thai','mt',525,45,50,'tom','Knees and elbows','#f59e0b','#2a1b12','#fde68a','Teep','Clinch Knees'],
['dante','Dante Wyni','Taekwondo','kyo',750,65,80,'tom','Tall and tough, kicks','#38bdf8','#1b1b1b','#e0f2fe','Front Kick','Spinning Hook'],
['mudiy','Mudiy Moriyama','Judo','tai',600,25,50,'susie','Parry and throw','#e5e7eb','#1b1b1b','#9ca3af','Grip Strike','Judo Throw'],
['riku','Riku Hayashi','Kickboxing','kyo',375,85,100,'tanya','Glass cannon kicker','#ef4444','#1b1b1b','#fff','Low Kick','High Kick'],
['marcus','Marcus Valez','Boxing','box',300,45,110,'bob','One big punch','#3b82f6','#3a2a1c','#dc2626','Jab','Haymaker'],
['brendon','Brendon Yeleys','Freestyle Wrestling','mt',900,25,50,'rugof','Huge HP, takedowns','#84cc16','#4a3520','#d9f99d','Shove','Takedown'],
['sussie','Sussie Oliveira','Brazilian Jiu-Jitsu','mt',700,35,70,'susie','Grappler','#a855f7','#1a1220','#e9d5ff','Strike','Guard Pull'],
['tanya','Tanya Ziko','Kickboxing','kyo',650,65,70,'tanya','Quick, balanced kicker','#ec4899','#5b1d3b','#fff','Low Kick','Roundhouse'],
['bob','Bob Kowalski','Boxing','box',350,65,70,'bob','Fast hands','#2563eb','#120d0a','#dc2626','Jab','Hook'],
['tom','Tom Nkosi','Muay Thai','mt',600,45,110,'tom','Knees and elbows, heavy hitter','#d97706','#1c120a','#fde68a','Kick','Clinch Knees'],
['guyou','Guyou Sanada','Samurai-inspired Kenjutsu','shl',850,65,150,'guyou','Blade master: slow, devastating','#a855f7','#2b1b3a','#e9d5ff','Quick Slash','Iai Cut'],
['rugof','Rugof Petrov','Greco-Roman Wrestling (Heavy Clincher)','mt',650,55,120,'rugof','Heavy clincher','#14b8a6','#0f2b2a','#5eead4','Collar Tie','Suplex'],
['ryuken','Ryuken Nern','Kyokushin Karate','kyo',900,75,100,'ken','Iron karate','#ef4444','#1b1b1b','#fff','Low Kick','Mawashi'],
['raiken','Raiken Nern','Kyokushin Karate','kyo',900,65,120,'ken','Iron karate, harder heavy','#f87171','#1b1b1b','#fff','Low Kick','Mawashi'],
['daigo','Daigo - The Emperor','MMA','shl',1000,55,410,'genzo','The Emperor: crushing heavy','#eab308','#101010','#fde047','Combo Strike','Emperor Strike'],
// NPC boss (not selectable in the hero grid)
['dking','Dragon King','??','shl',2000,65,610,'genzo','NPC boss','#b91c1c','#7f1d1d','#fca5a5','Claw','Dragon Fist']];
const ROSTER_KEYS=ROSTER.filter(r=>r[0]!=='dking').map(r=>r[0]);
for(const[k,n,st,b,hp,l,h,abk,t,c,hair,band,ln,hn]of ROSTER){
 const B=S[b],ab=Object.assign({},AB[abk]),L=Object.assign({},B.L,{dmg:l,n:ln}),H=Object.assign({},B.H,{dmg:h,n:hn});
 if(H.clinch){H.cd=h;H.dmg=0}
 if(ab.dmg)ab.dmg=Math.round(h*(ab.id==='step'?.6:.8));
 if(ab.id==='push'){ab.dmg=Math.round(h*.35);ab.heal=Math.round(hp*.01)}
 S[k]=mod(b,{n,style:st,t,c,hair,band,hp,L,H,ab,dm:1});
}
// Meso and Xion keep their original kits. HP is double the original; Light/Heavy are randomised.
for(const[k,st,hp,l,h]of[['meso','Ninjutsu',208,22,128],['xion','Regeneration',230,46,111]]){
 const c=S[k];c.style=st;c.hp=hp;c.L=Object.assign({},c.L,{dmg:l});c.H=Object.assign({},c.H,{dmg:h});c.dm=1}
// Dragons: Daigo's low-level road fighters for Story mode (not selectable).
for(const[k,hp,l,h]of[['dragon',150,10,25],['dragon2',300,20,45],['dragon3',450,30,60]]){
 const B=S.box;S[k]=mod('box',{n:'Dragon',style:'Dragon grunt',t:'Daigo\u2019s fighter',c:'#b91c1c',hair:'#111',band:'#7f1d1d',hp,L:Object.assign({},B.L,{dmg:l,n:'Strike'}),H:Object.assign({},B.H,{dmg:h,n:'Heavy Strike'}),dm:1})}
const DEF2=['alex','bob','mia','tom'];for(let i=0;i<4;i++)DEF[i]=DEF2[i];
const ad=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
const r1=v=>Math.round(v*10)/10;

function createSim(){
 const sim={F:[],ev:[],ph:'lobby',pt:0,msg:'',rd:0,aiFill:true,dmgM:1,paused:false,hs:0,wins:[0,0,0,0],names:['','','',''],human:[0,0,0,0],chars:DEF.slice(),dummy:[0,0,0,0],away:[0,0,0,0],arena:'dojo',obs:ARENAS.dojo.obs,nextAr:null,mode:'ffa',team:[0,0,1,1],tw:[0,0],nextMd:null,fastCd:false,clock:0,god:[0,0,0,0],pj:[],hz:[],zt:4,vt:3,wn:{s:0,t:7,dx:0,dy:0},rr:R,stats:[0,1,2,3].map(()=>({d:0,t:0,h:0,s:0,k:0})),dev:false,target:3,maxRd:7,rt:60,ft:0};
 const E=o=>sim.ev.push(o);
 const nm=i=>sim.human[i]||sim.away[i]?sim.names[i]:(sim.dummy[i]?'Dummy':'CPU');
 function foe(a,b){return a!==b&&!(sim.mode==='team'&&sim.team[a.i]===sim.team[b.i])}   // teammates are never targets and never take damage
 function near(f){let b=null,bd=1e9;for(const e of sim.F)if(foe(f,e)&&!e.ko&&!(e.buff>0&&e.bf==='smoke')){const d=Math.hypot(e.x-f.x,e.y-f.y);if(d<bd){bd=d;b=e}}return b}
 function mk(i,k){const s=S[k],a=i*TAU/4+TAU/8;
  return{i,k,s,x:Math.cos(a)*170,y:Math.sin(a)*170,vx:0,vy:0,dx:0,dy:0,face:a+Math.PI,hp:s.hp,max:s.hp,stun:0,slow:0,inv:0,dashT:0,dashCd:0,lock:0,atk:null,gT:-1,combo:0,comboT:0,cs:0,cT:0,cc:0,ccT:0,fell:0,lh:null,clinch:null,ko:false,off:false,buf:null,bufT:0,limb:1,spCd:3,buff:0,bf:0,sa:null,in:{mx:0,my:0,guard:false},
  ai:{t:.8+Math.random(),sw:0,sd:1,gu:0,sk:.3+Math.random()*.4,ag:.7+Math.random()*.5}}}
 function build(all){sim.F=ORDER.map((_,i)=>{const f=mk(i,sim.chars[i]);if(!inSet(i)||(!all&&!sim.human[i]&&!sim.away[i]&&!sim.aiFill&&!sim.dummy[i]))f.off=f.ko=true;return f})}
 const inSet=i=>!sim.only||sim.only.indexOf(i)>=0;
 const active=()=>ORDER.filter((k,i)=>inSet(i)&&(sim.human[i]||sim.away[i]||sim.aiFill||sim.dummy[i])).length;
 function round(){if(active()<2){sim.lobby();return}sim.rd++;sim.ft=0;resetHz();build(false);sim.ph='count';sim.pt=3;sim.msg=''}
 function check(){if(sim.ph!=='fight'||sim.mode==='train')return;const al=sim.F.filter(f=>!f.off&&!f.ko);
  if(sim.mode==='team'){const alive=t=>al.filter(f=>sim.team[f.i]===t);
   if(!alive(0).length||!alive(1).length)endRound(alive(0)[0]||alive(1)[0]||null,false);
   else if(sim.ft>=sim.rt){const h=t=>alive(t).reduce((n,f)=>n+f.hp,0),a=h(0),b=h(1);endRound(a>b+.001?alive(0)[0]:b>a+.001?alive(1)[0]:null,true)}
   return}
  if(al.length<=1)endRound(al[0],false);
  else if(sim.ft>=sim.rt){const b=al.slice().sort((x,y)=>y.hp/y.max-x.hp/x.max);endRound(b[0].hp/b[0].max>b[1].hp/b[1].max+.001?b[0]:null,true)}}
 // Ends the round; ends the whole match when someone reaches the target or the round cap is hit.
 function endRound(w,timeUp){sim.ph='end';sim.pt=4;
  if(sim.mode==='team'){
   if(w){const t=sim.team[w.i];sim.tw[t]++;sim.msg=TN[t]+(timeUp?' wins on time!':' wins the round!')}else sim.msg=timeUp?'Time up: draw':'Draw';
   for(let i=0;i<4;i++)sim.wins[i]=sim.tw[sim.team[i]];
   const top=Math.max(...sim.tw);
   if(top>=sim.target||sim.rd>=sim.maxRd){const ch=top>0&&sim.tw[0]!==sim.tw[1]?(sim.tw[0]>sim.tw[1]?0:1):-1;sim.ph='over';sim.pt=0;sim.msg=ch>=0?TN[ch]+' wins the match!':'Match drawn'}
   return}
  if(w){sim.wins[w.i]++;sim.msg=nm(w.i)+(timeUp?' wins on time!':' wins the round!')}else sim.msg=timeUp?'Time up: draw':'Draw';
  const top=Math.max(...sim.wins);
  if(top>=sim.target||sim.rd>=sim.maxRd){const ch=top>0&&sim.wins.filter(x=>x===top).length===1?sim.wins.indexOf(top):-1;
   sim.ph='over';sim.pt=0;sim.msg=ch>=0?nm(ch)+' wins the match!':'Match drawn'}}
 function hurt(a,v,dmg,kb,stun,slow,blk){
  if(sim.god[v.i])return;
  {const hv=a.atk&&a.atk.d===a.s.H;E({e:'sx',k:blk?'block':(a.s.b==='kyo'||(a.s.b==='mt'&&!hv)?'kick':'punch'),h:(hv||dmg>16)?1:0,c:a.cc|0})}
  dmg*=sim.dmgM;if(v.buff>0&&v.bf==='iron'){dmg*=.4;kb*=.2;stun=0;slow=0}else if(v.buff>0&&v.bf==='aura'&&dmg<14){stun=0;kb*=.4}
  {const rd=Math.min(Math.max(v.hp,0),dmg),A=sim.stats[a.i],V=sim.stats[v.i];if(A){A.d+=rd;A.h++}if(V)V.t+=rd}
  v.cc=0;v.ccT=0;v.cT=0;v.cs=0;v.lh={by:a.i,t:sim.clock};
  v.hp-=dmg;v.stun=Math.max(v.stun,stun);if(slow)v.slow=Math.max(v.slow,slow);
  const an=Math.atan2(v.y-a.y,v.x-a.x);v.vx+=Math.cos(an)*kb;v.vy+=Math.sin(an)*kb;
  if(stun>=.3){v.atk=null;v.clinch=null;v.sa=null}
  E({e:'p',x:v.x,y:v.y,c:blk?'#8ecbff':'#ffd27a',n:blk?6:8+(dmg/2|0)});
  E({e:'t',x:v.x,y:v.y-18,s:blk?'Block':Math.round(dmg),c:blk?'#8ecbff':'#fff'});
  E({e:'sh',v:dmg/3});sim.hs=Math.max(sim.hs,dmg>14?.09:.04);
  if(v.hp<=0){v.hp=0;v.ko=true;v.atk=null;v.clinch=null;v.sa=null;if(sim.stats[a.i])sim.stats[a.i].k++;v.vx+=Math.cos(an)*300;v.vy+=Math.sin(an)*300;
   E({e:'t',x:v.x,y:v.y-34,s:'KO!',c:'#ff5a4d'});E({e:'sh',v:16});sim.hs=.15;check()}}
 function hit(a,v,d,dist){
  let dmg=d.dmg*(a.s.dm||1)*(a.buff>0?(a.bf==='od'?1.2:a.bf==='aura'?1.35:1):1),lab=d.n,kb=d.kb,stun=d.stun;
  if(a.s.b==='mt'&&d===a.s.L&&dist<34){dmg*=1.5;lab='Elbow'}
  // combo chain: light, light, light-finisher (or light then heavy as an ender). Landing the finisher ends the chain and knocks the foe away.
  const A0=a.atk,st=A0?A0.st|0:0,isL=d===a.s.L;let fin=false;
  const LAST=(a.s.cm.len||3)-1;if(isL){lab=a.s.cm.n[Math.min(LAST,st)];if(st>=LAST){const F=a.s.cm.f;dmg*=F.dmg;kb*=F.kb;stun=Math.max(stun,F.stun);fin=true}}
  else if(st>=1){dmg*=1.35;lab='Chain '+d.n}
  if(v.atk&&!v.atk.hit&&v.atk.t<v.atk.d.w){dmg*=1.25;stun+=.08;E({e:'t',x:v.x,y:v.y-46,s:'Counter!',c:'#fda4af'})}   // hitting someone who is winding up
  if(a.s.b==='nin'&&Math.abs(ad(Math.atan2(a.y-v.y,a.x-v.x),v.face))>2.2){dmg*=1.5;E({e:'t',x:v.x,y:v.y-58,s:'Backstab!',c:'#c4b5fd'})}
  const nC=(a.ccT>0?a.cc:0)+1;if(nC>=4)dmg*=Math.max(.5,1-.12*(nC-3));                                                  // long combos do less and less
  const fa=Math.atan2(a.y-v.y,a.x-v.x);
  if(v.gT>=0&&Math.abs(ad(fa,v.face))<1.3){
   if(v.s.b==='tai'&&v.gT<.3){a.stun=.9;a.atk=null;a.clinch=null;a.vx+=Math.cos(fa)*380;a.vy+=Math.sin(fa)*380;v.hp=Math.min(v.max,v.hp+5);
    E({e:'sx',k:'block',h:1});E({e:'t',x:v.x,y:v.y-26,s:'Parry!',c:'#6ee7b7'});E({e:'p',x:v.x,y:v.y,c:'#6ee7b7',n:14});E({e:'sh',v:8});sim.hs=.07;return}
   hurt(a,v,dmg*(1-v.s.g*(d.gb||1)),kb*.3,0,0,true);return}
  a.cc=nC;a.ccT=1.2;if(A0)A0.ld=true;
  if(fin||!isL){a.cT=0;a.cs=0}else{a.cs=st;a.cT=.55}
  hurt(a,v,dmg,kb,stun,d.slow||0);
  if(nC>=8){v.inv=Math.max(v.inv,.45);a.cc=0;a.ccT=0;a.cT=0;a.cs=0;E({e:'t',x:v.x,y:v.y-46,s:'Combo break!',c:'#a5f3fc'})}   // no combo can go on for ever
  if(lab!==d.n||d===a.s.H||st>=1)E({e:'t',x:v.x,y:v.y-34,s:lab,c:'#ffd27a'})}
 function resolve(f,d){
  E({e:'w',x:f.x,y:f.y,a:f.face,r:d.rng,arc:d.arc,c:f.s.c,k:f.s.b,h:d===f.s.H?1:0});
  if(d.clinch){let b=null,bd=1e9;for(const e of sim.F){if(!foe(f,e)||e.ko||e.inv>0)continue;const dx=e.x-f.x,dy=e.y-f.y,dd=Math.hypot(dx,dy);
   if(dd<d.rng+13&&Math.abs(ad(Math.atan2(dy,dx),f.face))<d.arc/2&&dd<bd){bd=dd;b=e}}
   if(b){f.clinch={v:b,t:0,n:0};b.atk=null;b.stun=.4;f.atk=null;E({e:'t',x:b.x,y:b.y-26,s:'Clinch',c:'#f59e0b'})}return}
  for(const e of sim.F){if(!foe(f,e)||e.ko||e.inv>0)continue;const dx=e.x-f.x,dy=e.y-f.y,dd=Math.hypot(dx,dy);
   if(dd<d.rng+13&&Math.abs(ad(Math.atan2(dy,dx),f.face))<d.arc/2)hit(f,e,d,dd)}}
 function clampA(f){const d=Math.hypot(f.x,f.y),m=R-16;if(d>m){f.x*=m/d;f.y*=m/d}}
 // ---- special abilities: all rules (cooldown, range, damage) run here, on the server ----
 function strike(a,v,dmg,kb,stun,slow){const fa=Math.atan2(a.y-v.y,a.x-v.x);
  if(v.gT>=0&&Math.abs(ad(fa,v.face))<1.3)hurt(a,v,dmg*(1-v.s.g*.6),kb*.3,0,0,true);else hurt(a,v,dmg,kb,stun,slow||0)}
 function doSpecial(f){const ab=f.s.ab;if(!ab||f.spCd>0||f.ko)return;const t=near(f),d=t?Math.hypot(t.x-f.x,t.y-f.y):1e9,id=ab.id;
  if(id==='lunge'){f.sa={id,t:0,hit:false};f.dx=Math.cos(f.face);f.dy=Math.sin(f.face)}
  else if(id==='knee'){if(d>ab.r[1])return;f.sa={id,t:0,hit:false}}
  else if(id==='smoke'){f.bf='smoke';f.buff=ab.dur;f.inv=Math.max(f.inv,1);E({e:'p',x:f.x,y:f.y,c:'#a78bfa',n:18})}
  else if(id==='regen'){f.bf='regen';f.buff=ab.dur;f.slow=0;E({e:'p',x:f.x,y:f.y,c:'#4ade80',n:16})}
  else if(id==='salvo'){for(const o of[-.2,0,.2])spawnP(f,f.face+o,{k:1,dmg:12,sp:520,r:10,life:1.4,kb:260,stun:.3})}
  else if(id==='od'||id==='iron'||id==='aura'){f.bf=id;f.buff=ab.dur;E({e:'p',x:f.x,y:f.y,c:id==='od'?'#fb923c':id==='aura'?'#ffc107':'#fcd34d',n:14})}
  else if(id==='push'){for(const e of sim.F)if(foe(f,e)&&!e.ko&&e.inv<=0&&Math.hypot(e.x-f.x,e.y-f.y)<125)strike(f,e,ab.dmg||8,640,.5,1.8);f.hp=Math.min(f.max,f.hp+(ab.heal||6));E({e:'p',x:f.x,y:f.y,c:'#6ee7b7',n:18})}
  else if(id==='step'){if(!t||d>ab.r[1])return;f.x=t.x-Math.cos(t.face)*38;f.y=t.y-Math.sin(t.face)*38;solve(f);solve(f);f.face=Math.atan2(t.y-f.y,t.x-f.x);f.inv=.25;E({e:'p',x:f.x,y:f.y,c:f.s.c,n:12});strike(f,t,ab.dmg*(f.s.dm||1),ab.kb,ab.stun,0)}
  else if(id==='slam')f.sa={id,t:0};
  E({e:'sx',k:'sp_'+id});sim.stats[f.i].s++;f.spCd=ab.cd*(sim.fastCd?.2:1);f.gT=-1;f.buf=null;E({e:'t',x:f.x,y:f.y-34,s:ab.n,c:f.s.c})}
 function spec(f,dt){const A=f.sa,ab=f.s.ab;A.t+=dt;let m=[0,0];
  if(A.id==='lunge'||A.id==='knee'){let dx=f.dx,dy=f.dy;const t=near(f);
   if(A.id==='knee'&&t){const a=Math.atan2(t.y-f.y,t.x-f.x);dx=Math.cos(a);dy=Math.sin(a);f.face=a}
   const v=A.id==='knee'?720:560;m=[dx*v,dy*v];
   if(!A.hit)for(const e of sim.F){if(!foe(f,e)||e.ko||e.inv>0)continue;if(Math.hypot(e.x-f.x,e.y-f.y)<36){A.hit=true;strike(f,e,ab.dmg*(f.s.dm||1),ab.kb,ab.stun,0);E({e:'p',x:e.x,y:e.y,c:f.s.c,n:12});break}}
   if(A.hit||A.t>=ab.t){f.sa=null;f.lock=.2}}
  else if(A.id==='slam'&&A.t>=.45){for(const e of sim.F){if(!foe(f,e)||e.ko||e.inv>0)continue;if(Math.hypot(e.x-f.x,e.y-f.y)<ab.rad)strike(f,e,ab.dmg*(f.s.dm||1),ab.kb,ab.stun,0)}
   E({e:'sx',k:'sp_slam2'});E({e:'p',x:f.x,y:f.y,c:'#fbbf24',n:26,sp:420});sim.hs=Math.max(sim.hs,.1);E({e:'sh',v:10});f.sa=null;f.lock=.35}
  return m}
 function aiSpec(f,dt){const ab=f.s.ab,t=near(f);if(!ab||!t||f.buf||f.spCd>0||f.stun>0||f.atk||f.sa)return;if(ab.id==='regen'&&f.hp>f.max*.7)return;const d=Math.hypot(t.x-f.x,t.y-f.y);if(d>=ab.r[0]&&d<=ab.r[1]&&Math.random()<dt*.7){f.buf='special';f.bufT=.25}}
 // ---- obstacles: fighters slide around them and can never end up inside one ----
 const TN=['Blue Team','Red Team'];
 function tRevive(dt){for(const f of sim.F){if(f.off)continue;if(f.ko){f.kot=(f.kot||0)+dt;if(f.kot>1.6){const n=mk(f.i,sim.chars[f.i]);n.spCd=0;Object.assign(f,n);f.kot=0}}else f.kot=0}}
 // ---- arena hazards. Everything runs here (on the server online), so every player sees and suffers the same thing.
 function spawnP(f,ang,p){if(sim.pj.length>24)return;sim.pj.push({x:f.x+Math.cos(ang)*20,y:f.y+Math.sin(ang)*20,vx:Math.cos(ang)*p.sp,vy:Math.sin(ang)*p.sp,r:p.r,dmg:p.dmg,kb:p.kb,stun:p.stun,life:p.life,own:f.i,k:p.k||0})}
 function projs(dt){const keep=[];for(const p of sim.pj){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||Math.hypot(p.x,p.y)>R+20)continue;
   if(sim.obs.some(o=>Math.hypot(p.x-o.x,p.y-o.y)<o.r+p.r)){E({e:'p',x:p.x,y:p.y,c:p.k?'#fb923c':'#38bdf8',n:5});continue}
   const own=sim.F[p.own];let hit=false;
   for(const v of sim.F){if(v.ko||v.off||v.inv>0||!own||!foe(own,v))continue;if(Math.hypot(v.x-p.x,v.y-p.y)<15+p.r){strike(own,v,p.dmg*(own.s.dm||1)*(own.buff>0&&own.bf==='od'?1.2:1),p.kb,p.stun,0);E({e:'p',x:p.x,y:p.y,c:p.k?'#fb923c':'#38bdf8',n:8});hit=true;break}}
   if(!hit)keep.push(p)}sim.pj=keep}
 function resetHz(){sim.pj=[];sim.hz=[];sim.zt=4;sim.vt=3;sim.wn={s:0,t:7,dx:0,dy:0};sim.rr=R}
 function koEnv(f,txt){f.hp=0;f.ko=true;f.atk=null;f.sa=null;f.clinch=null;const l=f.lh;if(l&&sim.clock-l.t<3&&sim.stats[l.by])sim.stats[l.by].k++;
  E({e:'t',x:f.x,y:f.y-34,s:txt,c:'#ff5a4d'});E({e:'sh',v:14});sim.hs=.12;check()}
 function envHit(f,dmg,stun,kx,ky){if(f.ko||f.off||sim.god[f.i])return;const V=sim.stats[f.i];if(V)V.t+=Math.min(f.hp,dmg);f.hp-=dmg;f.stun=Math.max(f.stun,stun);f.atk=null;f.sa=null;f.clinch=null;f.vx+=kx;f.vy+=ky;f.cc=0;f.ccT=0;f.cT=0;f.cs=0;
  E({e:'t',x:f.x,y:f.y-18,s:Math.round(dmg),c:'#fde047'});E({e:'sh',v:dmg/3});if(f.hp<=0)koEnv(f,'KO!')}
 function fall(f){f.fell=1;E({e:'sx',k:'fall'});E({e:'fall',x:f.x,y:f.y,i:f.i});koEnv(f,'Ring out!')}
 // the edge: normally a wall. On a cliff arena a fighter who is being knocked back (or flying) past the rim falls off; walking never does.
 function edge(f){const H=ARENAS[sim.arena].hz||{},d=Math.hypot(f.x,f.y);if(f.fell)return;
  if(H.cliff&&!f.ko&&(f.stun>0||f.dashT>0||f.sa||Math.hypot(f.vx,f.vy)>140)){if(d>R+14&&!sim.god[f.i]){fall(f);return}const lim=R+40;if(d>lim){f.x*=lim/d;f.y*=lim/d}return}
  const rim=Math.min(R-16,sim.rr-16);if(d>rim){f.x*=rim/d;f.y*=rim/d}}
 function hazards(dt){const H=ARENAS[sim.arena].hz||{};
  if(H.shrink)sim.rr=R-65*Math.max(0,Math.min(1,(sim.ft-40)/20));        // sudden death: after 40s the ring closes in
  if(H.zap){sim.zt-=dt;if(sim.zt<=0){sim.zt=6+Math.random()*2;const a=Math.random()*TAU,r=40+Math.random()*180;sim.hz.push({k:'zap',x:Math.cos(a)*r,y:Math.sin(a)*r,r:44,t:1.1,T:1.1});E({e:'sx',k:'hz_warn'})}}
  if(H.vent){sim.vt-=dt;if(sim.vt<=0){sim.vt=4;sim.vp=(sim.vp|0)^1;for(const[x,y]of sim.vp?[[100,0],[-100,0]]:[[0,100],[0,-100]])sim.hz.push({k:'vent',x,y,r:40,t:1,T:1});E({e:'sx',k:'hz_warn'})}}
  if(H.wind){const w=sim.wn;w.t-=dt;
   if(w.s===0&&w.t<=0){const a=Math.floor(Math.random()*8)*Math.PI/4;w.s=1;w.t=1.3;w.dx=Math.cos(a);w.dy=Math.sin(a);E({e:'sx',k:'gust'})}
   else if(w.s===1&&w.t<=0){w.s=2;w.t=2.2}
   else if(w.s===2){for(const f of sim.F)if(!f.ko&&!f.off){f.vx+=w.dx*560*dt;f.vy+=w.dy*560*dt}if(w.t<=0){w.s=0;w.t=8+Math.random()*3}}}
  for(const o of sim.hz){o.t-=dt;if(o.t<=0&&!o.done){o.done=true;
   for(const f of sim.F){if(f.ko||f.off||f.inv>0)continue;const dx=f.x-o.x,dy=f.y-o.y,d=Math.hypot(dx,dy);if(d>=o.r)continue;
    if(o.k==='zap')envHit(f,80,.45,0,0);else{const n=d>1?1/d:0;envHit(f,30,.25,(n?dx*n:1)*640,(n?dy*n:0)*640)}}
   E({e:'sx',k:o.k==='zap'?'zap':'vent'})}}
  sim.hz=sim.hz.filter(o=>o.t>-.35)}
 function aiChain(f,dt){if(f.buf||f.stun>0||!f.atk||!f.atk.ld)return;if(f.cT>0&&Math.random()<dt*7){const r=Math.random();f.buf=f.cs>=1&&r<.35?'heavy':(f.spCd<=0&&f.s.ab&&r<.2?'special':'light');f.bufT=.3}}
 function applyAr(){if(sim.nextMd){sim.mode=sim.nextMd;sim.nextMd=null}if(sim.nextAr){sim.arena=sim.nextAr;sim.obs=ARENAS[sim.arena].obs;sim.nextAr=null}}
 function solve(f){for(const o of sim.obs){const dx=f.x-o.x,dy=f.y-o.y,m=o.r+15,d=Math.hypot(dx,dy);
   if(d<m){const nx=d>1e-3?dx/d:1,ny=d>1e-3?dy/d:0;f.x=o.x+nx*m;f.y=o.y+ny*m;const vn=f.vx*nx+f.vy*ny;if(vn<0){f.vx-=vn*nx;f.vy-=vn*ny}}}
  edge(f)}
 // CPU fighters steer around obstacles so they don't get stuck behind them
 function aiAvoid(f){const i=f.in;let mx=i.mx,my=i.my;if(!mx&&!my)return;
  let near=false;
  for(const o of sim.obs){const dx=f.x-o.x,dy=f.y-o.y,d=Math.hypot(dx,dy),m=o.r+15+34;
   if(d<m&&d>1e-3){const w=(m-d)/34,nx=dx/d,ny=dy/d,dot=mx*nx+my*ny;
    if(dot<0){near=true;const tx=-ny,ty=nx;if(!f.avs)f.avs=(mx*tx+my*ty)>=0?1:-1;   // pick a side once and keep going round it
     mx+=nx*w*.6*(-dot)+tx*f.avs*w*1.6;my+=ny*w*.6*(-dot)+ty*f.avs*w*1.6}}}
  if(!near)f.avs=0;
  const l=Math.hypot(mx,my)||1;i.mx=mx/l;i.my=my/l}
 function upd(f,dt){
  if(f.ko){f.x+=f.vx*dt;f.y+=f.vy*dt;const q=Math.pow(.02,dt);f.vx*=q;f.vy*=q;return}
  for(const k of['stun','slow','inv','dashCd','lock','comboT','spCd','buff','cT','ccT'])f[k]=Math.max(0,f[k]-dt);
  f.bufT-=dt;if(f.bufT<=0)f.buf=null;if(f.ccT<=0)f.cc=0;
  if(!f.ko&&!f.off){if(f.s.regen&&(!f.lh||sim.clock-f.lh.t>3))f.hp=Math.min(f.max,f.hp+f.s.regen*dt);if(f.buff>0&&f.bf==='regen'){f.hp=Math.min(f.max,f.hp+10*dt);f.slow=0}}
  const I=f.in,t=near(f);let mvx=0,mvy=0;
  if(f.clinch){const c=f.clinch,v=c.v;
   if(v.ko||f.stun>0)f.clinch=null;
   else{c.t+=dt;v.stun=Math.max(v.stun,.2);v.atk=null;v.x=f.x+Math.cos(f.face)*30;v.y=f.y+Math.sin(f.face)*30;v.vx=v.vy=0;
    if(c.t>=(c.n+1)*.26){if(c.n<3){c.n++;hurt(f,v,f.s.H.cd?f.s.H.cd*.2:7,0,.2,0);E({e:'t',x:v.x,y:v.y-34,s:'Knee',c:'#f59e0b'})}else{hurt(f,v,f.s.H.cd?f.s.H.cd*.4:9,460,.5,0);f.clinch=null;f.lock=.3}}}}
  let want=f.face;if(t)want=Math.atan2(t.y-f.y,t.x-f.x);else if(Math.hypot(I.mx,I.my)>.2)want=Math.atan2(I.my,I.mx);
  if(!f.atk||f.atk.t<f.atk.d.w){const m=14*dt;f.face+=Math.max(-m,Math.min(m,ad(want,f.face)))}
  // cancels: once an attack has landed you may cut its recovery short into a dash, a special or (from a light) a heavy
  if(f.atk&&f.atk.ld&&f.stun<=0&&f.buf&&f.atk.t>=f.atk.d.w+f.atk.d.a*.5){const b=f.buf;
   if((b==='dash'&&f.dashCd<=0)||(b==='special'&&f.spCd<=0&&f.s.ab)||(b==='heavy'&&f.atk.d===f.s.L)||(b==='light'&&f.atk.d===f.s.L&&f.cT>0&&f.atk.t>=f.atk.d.w+f.atk.d.a+f.atk.d.r*.6)){f.atk=null;f.lock=0}}
  const free=f.stun<=0&&!f.atk&&!f.clinch&&f.dashT<=0&&f.lock<=0&&!f.sa;
  if(free){
   if(I.guard)f.gT=f.gT<0?0:f.gT+dt;else f.gT=-1;
   const g=f.gT>=0,sp=f.s.sp*(f.slow>0?.55:1)*(g?.5:1)*(f.buff>0&&f.bf==='od'?1.35:1)*(f.buff>0&&f.bf==='aura'?.9:1)*(f.buff>0&&f.bf==='smoke'?1.4:1);mvx=I.mx*sp;mvy=I.my*sp;
   if(f.buf&&(!g||f.buf==='dash'||f.buf==='special')){const b=f.buf;f.buf=null;
    if(b==='dash'){if(f.dashCd<=0){E({e:'sx',k:'dash'});f.dashT=.18;f.inv=.22;f.dashCd=.9;f.gT=-1;let dx=I.mx,dy=I.my;if(Math.hypot(dx,dy)<.2){dx=-Math.cos(f.face);dy=-Math.sin(f.face)}
     const l=Math.hypot(dx,dy);f.dx=dx/l;f.dy=dy/l;E({e:'p',x:f.x,y:f.y,c:'#ffffff77',n:5,sp:80})}}
    else if(b==='special')doSpecial(f);
    else{const lt=b==='light',stg=lt?(f.cT>0?Math.min((f.s.cm.len||3)-1,f.cs+1):0):(f.cT>0?Math.max(1,f.cs):0),mv=lt?f.s.L:f.s.H;
     f.atk={d:mv,t:stg>=1&&lt?mv.w*(f.s.cm.sp||.45):0,hit:false,st:stg,ld:false};f.limb*=-1;f.gT=-1}}
  }else if(!f.atk||f.stun>0)f.gT=-1;
  if(f.dashT>0){f.dashT=Math.max(0,f.dashT-dt);mvx=f.dx*480;mvy=f.dy*480}
  if(f.sa){const m=spec(f,dt);mvx=m[0];mvy=m[1]}
  if(f.atk&&f.stun<=0){const A=f.atk,d=A.d;A.t+=dt*(f.buff>0&&f.bf==='od'?1.3:1);
   if(!A.hit&&A.t>=d.w&&d.pj){A.hit=true;spawnP(f,f.face,d.pj);E({e:'sx',k:'shot'})}
   if(!A.hit&&A.t>=d.w){A.hit=true;const lg=d.lg||90;f.vx+=Math.cos(f.face)*lg;f.vy+=Math.sin(f.face)*lg;resolve(f,d)}
   if(f.atk&&A.t>=d.w+d.a+d.r){if(!A.ld)f.cT=0;f.atk=null}}
  f.x+=(mvx+f.vx)*dt;f.y+=(mvy+f.vy)*dt;const q=Math.pow(.004,dt);f.vx*=q;f.vy*=q}
 function ai(f,dt){const a=f.ai,i=f.in;i.mx=i.my=0;i.guard=false;const t=near(f);if(!t)return;
  const dx=t.x-f.x,dy=t.y-f.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;a.t-=dt;a.sw-=dt;a.gu-=dt;
  if(a.sw<=0){a.sd=Math.random()<.5?1:-1;a.sw=.8+Math.random()*1.5}
  const id=f.s.id;
  if(d>id+10){i.mx=ux;i.my=uy}else if(d<id-16){i.mx=-ux*.7;i.my=-uy*.7}else{i.mx=-uy*a.sd*.6;i.my=ux*a.sd*.6}
  for(const e of sim.F){if(!foe(f,e)||e.ko||!e.atk||e.atk.hit)continue;if(Math.hypot(e.x-f.x,e.y-f.y)>e.atk.d.rng+34)continue;
   const key='r'+f.i;if(e.atk[key]===undefined)e.atk[key]=Math.random()<a.sk;
   if(e.atk[key]&&(f.s.b!=='tai'||e.atk.d.w-e.atk.t<.2))a.gu=.38}
  if(a.gu>0)i.guard=true;
  if(!i.guard&&a.t<=0&&d<f.s.L.rng+4){a.t=(.35+Math.random()*.7)/a.ag;let hv=Math.random()<.3;
   if(f.s.b==='tai')hv=sim.F.filter(e=>e!==f&&!e.ko&&Math.hypot(e.x-f.x,e.y-f.y)<85).length>=2||Math.random()<.12;
   f.buf=hv?'heavy':'light';f.bufT=.3}
  if(f.hp<f.max*.35&&d<70&&Math.random()<dt*.7){i.mx=-ux;i.my=-uy;f.buf='dash';f.bufT=.2}}

 sim.setChar=(i,k)=>{sim.chars[i]=(S[k]&&S[k].b)?k:DEF[i];if(sim.ph==='lobby')build(true)};
 sim.resetCd=()=>{for(const f of sim.F){f.spCd=0;f.dashCd=0}};
 sim.heal=()=>{for(const f of sim.F)if(!f.off&&!f.ko)f.hp=f.max};
 sim.lobby=()=>{sim.ph='lobby';sim.msg='';applyAr();build(true)};
 sim.setArena=id=>{if(!ARENAS[id])return;if(sim.ph==='lobby'){sim.arena=id;sim.obs=ARENAS[id].obs}else sim.nextAr=id};
 sim.setMode=id=>{if(id!=='ffa'&&id!=='team'&&id!=='train')return;if(sim.ph==='lobby')sim.mode=id;else sim.nextMd=id};
 sim.start=()=>{if(active()<2)return false;applyAr();
  {const on=i=>inSet(i)&&(sim.human[i]||sim.away[i]||sim.aiFill||sim.dummy[i]);if(sim.mode==='team'&&!((on(0)||on(1))&&(on(2)||on(3))))return false;
   const tr=sim.mode==='train';sim.target=tr?999:3;sim.maxRd=tr?999:7;sim.rt=tr?1e9:60;if(sim.duel){sim.target=2;sim.maxRd=3;sim.rt=sim.duel===2?90:60;if(sim.duel===3){sim.target=1;sim.rt=40}}sim.tw=[0,0];sim.stats=[0,1,2,3].map(()=>({d:0,t:0,h:0,s:0,k:0}))}sim.wins=[0,0,0,0];sim.rd=0;round();return true};
 sim.input=(i,mx,my,g)=>{const f=sim.F[i];if(!f||!sim.human[i]||f.ko)return;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}f.in.mx=mx;f.in.my=my;f.in.guard=!!g};
 sim.press=(i,k)=>{const f=sim.F[i];if(!f||!sim.human[i]||sim.ph!=='fight'||f.ko)return;if(k==='special'&&!f.s.ab)return;f.buf=k;f.bufT=.25};
 sim.step=dt=>{
  if(sim.paused)return;
  if(sim.hs>0){sim.hs-=dt;return}
  const fight=sim.ph==='fight';
  for(const f of sim.F){if(f.ko)continue;
   if(!fight){f.in.mx=f.in.my=0;f.in.guard=false;f.buf=null}
   else if(!sim.human[f.i]){if(sim.dummy[f.i]){f.in.mx=f.in.my=0;f.in.guard=sim.dummy[f.i]===2}else{ai(f,dt);aiAvoid(f);aiSpec(f,dt);aiChain(f,dt)}}}
  for(const f of sim.F)upd(f,dt);
  const F=sim.F;
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=F[i],b=F[j];if(a.ko||b.ko||(a.clinch&&a.clinch.v===b)||(b.clinch&&b.clinch.v===a))continue;
   let dx=b.x-a.x,dy=b.y-a.y;const d=Math.hypot(dx,dy)||1;if(d<30){const p=(30-d)/2;dx/=d;dy/=d;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p}}
  for(const f of F){solve(f);solve(f)}
  if(sim.ph==='count'){sim.pt-=dt;if(sim.pt<=0){sim.ph='fight';sim.ft=0}}
  else if(sim.ph==='fight'){sim.ft+=dt;sim.clock+=dt;check();if(sim.mode==='train')tRevive(dt);else hazards(dt);projs(dt)}
  else if(sim.ph==='end'){sim.pt-=dt;if(sim.pt<=0)round()}};
 sim.snapshot=()=>{const s={p:sim.ph,pt:r1(Math.max(0,sim.pt)),m:sim.msg,rd:sim.rd,pa:sim.paused?1:0,ai:sim.aiFill?1:0,dm:sim.dmgM,dv:sim.dev?1:0,tl:r1(Math.max(0,sim.rt-sim.ft)),tg:sim.target,ar:sim.arena,gd:sim.god,pj:sim.ph==='fight'?sim.pj.map(p=>[Math.round(p.x),Math.round(p.y),Math.round(p.vx),Math.round(p.vy),p.k]):0,hz:sim.hz.map(o=>[o.k==='zap'?0:1,Math.round(o.x),Math.round(o.y),o.r,Math.round(o.t*100)/100,o.T]),wd:sim.wn.s?[sim.wn.s,sim.wn.dx,sim.wn.dy]:0,rr:Math.round(sim.rr),md:sim.mode,st:sim.ph==='over'?sim.stats.map(x=>[Math.round(x.d),Math.round(x.t),x.h,x.s,x.k]):0,tm:sim.mode==='team'?sim.team:0,dz:sim.dummy,w:sim.wins,
  f:sim.F.map(f=>({k:f.k,n:nm(f.i),h:sim.human[f.i]?1:0,x:r1(f.x),y:r1(f.y),a:Math.round(f.face*100)/100,hp:Math.round(f.hp),mx:f.max,
   ko:f.ko?1:0,off:f.off?1:0,st:f.stun>0?1:0,sl:f.slow>0?1:0,iv:f.inv>0?1:0,sc:r1(f.spCd),aw:sim.away[f.i]?1:0,fl:f.fell?1:0,cc:f.ccT>0&&f.cc>1?f.cc:0,bf:f.buff>0?f.bf:0,sa:f.sa?f.sa.id:0,g:f.gT>=0?Math.round(f.gT*100)/100:-1,
   at:f.atk?{d:f.atk.d===f.s.H?'H':'L',t:Math.round(f.atk.t*1000)/1000,l:f.limb}:0})),e:sim.ev};
  sim.ev=[];return s};
 sim.lobby();
 return sim}

const API={S,ORDER,R,createSim,ARENAS,ROSTER_KEYS:ROSTER_KEYS.concat(['meso','xion'])};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else window.Rumble=API;
})();
