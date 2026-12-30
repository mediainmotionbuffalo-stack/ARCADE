// GAME. Everything that changes during play sits in G, so a whole moment can be copied.
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=!matchMedia('(min-width:700px) and (hover:hover)').matches;
let S={open:0,lv:{},bank:0,own:[],met:0,tq:0,wear:{cooper:'',jigsaw:''},toys:0,mute:false,easy:false,intro:0,lives:5,last:0};
try{const o=JSON.parse(localStorage.getItem('cj2')||'null');if(o)Object.assign(S,o);else S.mute=!!JSON.parse(localStorage.getItem('cj-save')||'{}').mute}catch(e){}
const store=()=>{try{localStorage.setItem('cj2',JSON.stringify(S))}catch(e){}};
const pieces=()=>Object.values(S.lv).reduce((a,l)=>a+l.pc.reduce((x,y)=>x+y,0),0);
let G=null,L=null,mode='title',SIM=false,parts=[],texts=[],shake=0,egg=false,disco=false,scene=null,snapCam=true;
const keys={left:0,right:0,jump:0,down:0,skill:0};
const max=()=>S.easy?5:3,pace=()=>S.easy?.8:1.12;

// ---------- sound ----------
let ac,step=0,nextN=0;
function audio(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
function tone(f,d,type='square',v=.05,to=f,at=0){if(!ac||S.mute||SIM)return;const o=ac.createOscillator(),a=ac.createGain(),s=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(to,s+d);a.gain.setValueAtTime(v,s);a.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(a).connect(ac.destination);o.start(s);o.stop(s+d)}
const run=(fs,d,ty,v)=>fs.forEach((f,i)=>tone(f,d*1.4,ty,v,f,i*d));
const sfx={jump:()=>tone(300,.16,'triangle',.12,640),bis:()=>run([880,1320],.06,'square',.045),pop:()=>tone(420,.18,'square',.08,90),bed:()=>tone(180,.35,'sine',.2,820),spin:()=>tone(240,.26,'sawtooth',.05,760),smash:()=>{tone(170,.12,'square',.09,60);tone(90,.16,'sawtooth',.07,45,.03)},clank:()=>tone(900,.08,'square',.04,700),tick:()=>tone(700,.07,'square',.06),boom:()=>{tone(120,.5,'sawtooth',.14,35);tone(400,.4,'sine',.08,60)},swap:()=>run([520,780],.06,'triangle',.12),hurt:()=>tone(330,.4,'sawtooth',.07,110),growl:()=>{for(let i=0;i<11;i++)tone(78+(i%3)*13,.09,'sawtooth',.13,62+(i%2)*20,i*.065)},boing:n=>{tone(150+n*40,.3,'sine',.2,480+n*190);tone(300+n*60,.2,'triangle',.06,900,.05)},roll:()=>{for(let i=0;i<5;i++)tone(150+i*22,.08,'triangle',.1,240+i*30,i*.06)},bark:()=>{tone(260,.09,'sawtooth',.08,150);tone(280,.1,'sawtooth',.08,150,.15)},howl:()=>tone(330,1.1,'triangle',.16,560),dig:()=>{for(let i=0;i<4;i++)tone(140,.07,'sawtooth',.06,80,i*.09)},win:()=>run([523,659,784,1047,784,1047],.13,'triangle',.13),power:()=>run([440,554,659,880],.07,'square',.05),piece:()=>run([659,784,988,1319],.09,'triangle',.13),life:()=>run([659,784,1319,1047,1175,1568],.08,'square',.05),bonk:()=>{tone(200,.2,'square',.12,70);tone(520,.2,'triangle',.1,900,.05)}};
const MEL=[[12,0,16,19,0,16,14,0,12,0,9,12,0,9,7,0,5,0,9,12,0,9,14,0,11,0,14,17,16,14,11,0],[7,12,0,14,16,0,12,0,9,14,0,16,17,0,14,0,16,0,19,0,16,14,12,0,14,12,9,0,7,0,0,0],[12,0,0,15,0,14,12,0,8,0,0,12,0,11,8,0,5,0,8,12,0,8,5,0,7,0,11,14,0,17,14,11]],BAS=[[0,-3,5,7],[0,-3,-7,-5],[0,-4,5,7]],TUNE={yard:[0,0,.15],park:[1,-2,.145],beach:[1,3,.15],snow:[0,5,.16],vet:[2,0,.15],home:[2,-3,.145],dream:[1,7,.17],cave:[2,-5,.18]};
function music(){if(!ac||S.mute||mode!='play'){nextN=0;return}if(!nextN||nextN<ac.currentTime-.3)nextN=ac.currentTime+.05;const boss=G.boss&&G.boss.dead==null,[m,k,sp]=boss?[2,-1,.115]:G.ch?[2,2,.11]:TUNE[theme()],b=G.P.zoom>0||G.P.mega>0?.1:sp;
 while(nextN<ac.currentTime+.15){const at=nextN-ac.currentTime,i=step%32,n=MEL[m][i],F=q=>261.6*2**((q+k)/12);if(n)tone(F(n),b*.9,'triangle',.045,F(n),at);if(i%4==0||boss&&i%2==0)tone(F(BAS[m][i>>3]-12),b*1.3,'triangle',.07,F(BAS[m][i>>3]-12),at);if(i%8==4)tone(1800,.03,'square',.012,900,at);step++;nextN+=b}}

// ---------- little helpers ----------
const theme=()=>G.reg[0]>=L.cave[0]?'cave':L.th;
let tt;function toast(s){if(SIM)return;$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function puff(x,y,n,c){if(SIM)return;for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*340,vy:-Math.random()*300,l:.5+Math.random()*.35,r:4+Math.random()*6,c:Array.isArray(c)?c[i%c.length]:c})}
function say(x,y,s){if(!SIM)texts.push({x,y,s,l:.9})}
const snd=(n,a)=>{if(!SIM)sfx[n](a)};const quake=v=>{if(!SIM&&!calm)shake=v};
const isG=x=>!!L.g[x];
const solid=(x,y)=>x<G.reg[0]||x>=G.reg[1]||(y>=9?isG(x):!!G.cr[x+','+y]);
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const POW={ball:'Fetch balls: spin to throw',beanie:'Propeller beanie: hold jump to float, tap to flap',cone:'Cone of Protection: blocks one hit',cup:'Pup cup zoomies!',treat:'Mega treat: BIG DOG!',magnet:'Biscuit magnet!'};
const KIND={squirrel:[44,54,75],slinger:[44,54,0],cat:[64,46,55],hedge:[56,36,48],crab:[62,34,125],gull:[52,30,85],penguin:[42,52,45],thrower:[42,52,0],pill:[42,56,60],robo:[66,26,130],dust:[42,36,95]};

function load(i){
 L=build(i);G={t:0,q:[],foes:[],items:L.items.map(a=>({...a})),cr:L.cr,plats:L.plats.map(p=>({...p})),ices:L.ices,shots:[],gone:[],reg:[0,L.w],hearts:max(),bis:0,pc:[0,0,0],broke:0,ck:2*T,safe:2*T,ckOn:-1,mark:0,combo:0,pw:i,win:0,over:0,howl:0,toy:0,boss:null,ch:null,chOff:0,tq:S.tq,tk:null,resc:0,
  P:{dog:G&&S.lead||'cooper',pow:'',cone:0}};
 for(const f of L.foes){const[w,h,v]=KIND[f.k];G.foes.push({k:f.k,th:f.th,x:f.x,y:GY-f.up*T+T-h,oy:GY-f.up*T+T-h,w,h,vx:-v*pace(),v:v*pace(),vy:0,cd:f.th?1.5:1,on:true})}
 if(i==4||i==8)G.items.push({k:'nap',x:(L.cave[0]+15)*T,y:GY-24});
 S.last=i;parts=[];texts=[];spawn(2*T);mode='play';snapCam=true;if(!SIM){ui('hud pad');hud();toast(L.id+'  '+L.name)}}
function spawn(x){const D=DOG[G.P.dog];Object.assign(G.P,{x,y:GY-D.h,w:D.w,h:D.h,vx:0,vy:0,f:1,on:true,coy:0,buf:0,hurt:0,inv:1.6,zoom:0,mega:0,mag:0,spin:0,scd:0,flop:0,d:0,idle:0,flaps:0,pl:-1,roll:0,rt:0,rcd:0,bn:0,bt:0,wl:0});tail()}
function tail(){const P=G.P;G.q=[];for(let i=0;i<40;i++)G.q.push({x:P.x-50+i*2,y:P.y+P.h,f:1,on:true,m:0,d:0});snapCam=true}
function hud(){if(SIM)return;const J=G.P.dog=='jigsaw';$('kSkill').textContent=J?'Roll':'Bounce';$('kSkill').style.background=J?'#cfd6e0f0':'#f0a06af0';$('hp').textContent=G.hearts;$('bis').textContent=G.bis;$('lv').textContent=S.lives;$('pcs').textContent=G.pc.reduce((a,b)=>a+b,0)+'/3';const b=G.boss;$('bossbar').hidden=!b||b.dead!=null;if(b)$('bossbar').innerHTML=`<b>${b.name}</b><span>${Array.from({length:b.max},(_,i)=>`<i class="${i<Math.ceil(b.hp-.01)?'on':''}"></i>`).join('')}</span>`}
function addBis(n,x,y){const a=G.bis;G.bis+=n;charge(n);if(x!=null&&n>1)say(x,y,'+'+n);if(Math.floor(G.bis/50)>Math.floor(a/50)){G.hearts=Math.min(G.hearts+1,max()+2);toast('50 biscuits: extra heart!');snd('power')}hud()}
const NEED=70;
function charge(n){if(!S.met||G.tk)return;const was=G.tq;G.tq=Math.min(NEED,G.tq+n);if(was<NEED&&G.tq>=NEED){snd('growl');toast('Tequila is ready! '+(touch?'Tap his face':'Press T'))}}
function life(){if(!SIM){S.lives=Math.min(99,S.lives+1);store()}snd('life');toast('Extra life!');hud()}

// ---------- getting hurt ----------
function ouch(){const P=G.P;if(P.inv>0||P.zoom>0||P.mega>0||P.roll>0||G.win)return;P.hurt=.45;P.bn=0;P.inv=1.7;P.spin=0;P.flop=0;P.vx=-P.f*190;P.vy=-330;snd('hurt');quake(.2);
 if(P.cone){P.cone=0;puff(P.x+P.w/2,P.y,8,'#dff4ff');return}if(P.pow){P.pow='';toast('Lost your power-up!');return}
 G.hearts--;hud();if(G.hearts<=0)lose()}
function fall(){G.hearts--;snd('hurt');quake(.2);hud();if(G.hearts<=0)return lose();spawn(G.safe)}
function lose(){if(SIM){G.over=1;return}S.lives--;store();G.P.hurt=9;mode='over';const out=S.lives<0;
 card(out?'Nap time!':'Oof!',out?'Out of lives. A quick nap and the pups are ready to start this level again.':`Back to the last hydrant. Lives left: ${S.lives}.`,out?'Start level again':'Keep going',()=>{if(out){S.lives=5;store();load(L.i)}else back()},'World map',map)}
function back(){G.hearts=max();G.shots=[];if(G.boss&&G.boss.dead==null){G.boss=null}G.reg=[0,L.w];G.ch=null;G.safe=G.ck;G.P.pow='';spawn(G.ck);mode='play';ui('hud pad');hud()}

// ---------- crates ----------
const LOOT=['ball','cup','cone','beanie','treat','magnet'];
function drop(c){let k=LOOT[G.pw++%LOOT.length];if(k==G.P.pow)k=LOOT[G.pw++%LOOT.length];G.items.push({k,x:c.x*T+24,y:c.y*T+24})}
function smash(c,how){const id=c.x+','+c.y,x=c.x*T+24,y=c.y*T+24;if(G.cr[id]!==c)return false;
 if(c.k=='m'||c.keep){if(how!='touch'&&c.k=='m')snd('clank');return false}
 if(c.k=='t'&&how!='boom'){if(how=='head'){c.f=c.f||2.2;return false}}
 if(c.k=='b'&&how=='head'&&++c.n<6){addBis(1,x,y-30);snd('bis');c.hit=G.t;return false}
 delete G.cr[id];G.broke++;puff(x,y,9,c.k=='t'?['#bfe9ff','#4aa3e0']:['#d99a55','#8a5c38']);snd('smash');charge(2);
 if(c.k=='w')addBis(2,x,y);if(c.k=='b')addBis(5,x,y);if(c.k=='p')drop(c);if(c.k=='t')boom(x,y);return true}
function boom(x,y){snd('boom');quake(.35);puff(x,y,34,['#bfe9ff','#fff','#4aa3e0']);const P=G.P,near=(a,b,r)=>Math.hypot(a-x,b-y)<r;
 for(const c of Object.values(G.cr))if(near(c.x*T+24,c.y*T+24,92))smash(c,'boom');for(const e of G.foes)if(near(e.x+e.w/2,e.y+e.h/2,120))kill(e);if(near(P.x+P.w/2,P.y+P.h/2,98))ouch();if(G.boss&&near(G.boss.x+G.boss.w/2,G.boss.y+G.boss.h/2,130))bonk(1)}
function kill(e){if(e.dead)return;e.dead=1;puff(e.x+e.w/2,e.y+e.h/2,9,['#fff','#ffe08a']);snd('pop');charge(4)}

// ---------- moving things ----------
function walk(e,dt,me){let wall=0;const y0=Math.floor(e.y/T),y1=Math.floor((e.y+e.h-1)/T);e.x+=e.vx*dt;
 for(let y=y0;y<=y1;y++){if(e.vx>0){const x=Math.floor((e.x+e.w)/T);if(solid(x,y)){e.x=x*T-e.w-.01;wall=1}}else if(e.vx<0){const x=Math.floor(e.x/T);if(solid(x,y)){e.x=(x+1)*T+.01;wall=1}}}
 const pb=e.y+e.h;e.vy=Math.min(e.vy+(e.gr||2250)*dt,1250);if(me&&e.glide)e.vy=Math.min(e.vy,130);const was=e.vy;e.y+=e.vy*dt;e.on=false;e.pl=-1;e.floor=null;e.land=0;
 const x0=Math.floor((e.x+3)/T),x1=Math.floor((e.x+e.w-3)/T);let best=null,bd=99;
 for(let x=x0;x<=x1;x++){if(e.vy>=0){const y=Math.floor((e.y+e.h)/T);if(solid(x,y)&&pb<=y*T+16){const d=Math.abs(x*T+24-e.x-e.w/2);if(d<bd){bd=d;best=[x,y]}}}
  else{const y=Math.floor(e.y/T);if(solid(x,y)){const d=Math.abs(x*T+24-e.x-e.w/2);if(d<bd){bd=d;best=[x,y]}}}}
 if(best){if(e.vy>=0){e.y=best[1]*T-e.h;e.land=was;e.vy=0;e.on=true;e.floor=best}else{e.y=(best[1]+1)*T;e.vy=me?60:0;if(me){const c=G.cr[best[0]+','+best[1]];if(c)smash(c,'head')}}}
 if(e.vy>=0&&!e.on)G.plats.forEach((p,i)=>{if(p.gone>0)return;if(e.x+e.w>p.x+4&&e.x<p.x+p.w-4&&pb<=p.y+6&&e.y+e.h>=p.y){e.y=p.y-e.h;e.land=was;e.vy=0;e.on=true;e.pl=i}});
 return wall}
function throwIt(k,x,y,vx,vy,gr,r,o={}){G.shots.push({k,x,y,vx,vy,gr,r,l:4,own:'foe',...o})}

function tick(dt){
 G.t+=dt;const P=G.P;
 if(G.win){if(!P.on||P.y+P.h<GY-1){P.vx=0;walk(P,dt)}return}
 for(const k of['hurt','inv','zoom','mega','mag','coy','buf','spin','scd','rcd','bt','wl'])P[k]=Math.max(0,P[k]-dt);
 // platforms carry whoever stands on them
 for(const[i,p]of G.plats.entries()){const ox=p.x,oy=p.y;if(p.k=='>')p.x=p.ox+Math.sin(G.t*1.15+p.ox)*T*1.6;if(p.k=='^')p.y=p.oy+T*.6-Math.sin(G.t*1.1)*T*1.9;
  if(p.k=='~'){if(p.gone>0){p.gone-=dt;if(p.gone<=0)p.t=0}else if(P.pl==i||p.t>0){p.t+=dt;if(p.t>.6){p.gone=2.6;puff(p.x+p.w/2,p.y+16,8,'#a2673a')}}}
  if(P.pl==i){P.x+=p.x-ox;P.y+=p.y-oy}}
 // running
 const D=DOG[P.dog],dir=P.hurt>0||P.flop?0:keys.right-keys.left,top=D.run*(P.zoom>0?1.35:P.mega>0?.95:1),ice=L.th=='snow'&&P.on&&P.pl<0&&!P.floor?.[2]&&theme()!='cave';
 // Jigsaw's skill: a rolling ball that nothing but a pit can hurt
 if(P.roll>0){P.roll-=dt;P.rt+=dt;if(P.roll<=0||(!keys.skill&&P.rt>.42)){P.roll=0;P.rcd=.5}}
 if(P.roll>0){if(dir&&P.wl<=0)P.f=dir;P.vx=P.f*450}
 else if(P.hurt<=0&&P.wl<=0){const a=(P.on?(ice?(dir?1000:420):2400):1800)*dt,to=dir*top;P.vx+=Math.max(-a,Math.min(a,to-P.vx));if(dir)P.f=dir}
 if(P.on){P.coy=.1;P.flaps=0;if(P.floor||P.pl>=0)G.combo=0}
 // Cooper's skill: every landing springs him higher, up to three times
 if(P.on&&P.dog=='cooper'&&P.hurt<=0&&!P.flop){if(keys.skill||P.bt>0){P.bn=Math.min(3,P.bn+1);P.vy=-[0,720,980,1200][P.bn]*(L.th=='dream'?.82:1);P.on=false;P.coy=P.buf=P.bt=P.cut=0;snd('boing',P.bn);puff(P.x+P.w/2,P.y+P.h,3+P.bn*3,['#fff','#ffc93c']);if(P.bn==3)say(P.x+P.w/2,P.y-10,'BOING!')}else P.bn=0}
 if(P.buf>0&&P.hurt<=0&&!P.flop){if(P.coy>0){P.vy=-D.jump*(L.th=='dream'?.86:1);P.buf=P.coy=0;P.cut=1;snd('jump');puff(P.x+P.w/2,P.y+P.h,4,'#fff')}else if(P.pow=='beanie'&&P.flaps<2){P.vy=-620;P.flaps++;P.buf=0;P.cut=0;snd('swap')}}
 if(P.cut&&!keys.jump&&P.vy<-380){P.vy=-380;P.cut=0}if(P.vy>=0)P.cut=0;
 P.glide=P.pow=='beanie'&&keys.jump&&P.vy>0&&!P.flop;P.gr=L.th=='dream'?1450:2250;
 const pvy=P.vy,oldB=P.y+P.h;const pvx=P.vx,wall=walk(P,dt,1);P.d+=Math.abs(P.roll>0?pvx:P.vx)*dt;
 if(wall&&!P.on&&P.dog=='cooper'&&keys.skill&&P.hurt<=0&&P.wl<=0&&pvx){P.f=-Math.sign(pvx);P.vx=P.f*370;P.vy=Math.min(P.vy,-660);P.wl=.24;P.bn=Math.max(1,P.bn);snd('boing',1);puff(P.x+P.w/2,P.y+P.h/2,5,'#fff')}
 if(P.on&&P.bn==3&&P.land>700){quake(.12);for(const e of G.foes)if(Math.abs(e.x+e.w/2-P.x-P.w/2)<100&&Math.abs(e.y+e.h-P.y-P.h)<60)kill(e)}
 if(!SIM){P.idle=P.on&&!P.vx&&!dir?P.idle+dt:0}
 if(P.y>12.5*T){fall();return}
 // landing on crates
 if(P.land>0){const c=P.floor&&G.cr[P.floor[0]+','+P.floor[1]];
  if(P.flop){quake(.18);snd('bonk');for(const e of G.foes)if(Math.abs(e.x+e.w/2-P.x-P.w/2)<95&&Math.abs(e.y+e.h-P.y-P.h)<60)kill(e);let broke=false;if(P.floor)for(let x=Math.floor((P.x+3)/T);x<=Math.floor((P.x+P.w-3)/T);x++){const q=G.cr[x+','+P.floor[1]];if(q&&smash(q,'flop'))broke=true}if(broke){P.vy=-300}P.flop=0;P.on=!broke}
  else if(c&&c.k=='b'&&P.land>150){c.n++;c.hit=G.t;P.vy=keys.jump?-1180:-900;P.on=false;P.cut=0;snd('bed');if(c.n<7)addBis(1,P.x+P.w/2,P.y);if(c.n>=6&&!c.keep)smash(c,'flop')}
  else if(c&&c.k=='t'&&!c.f){c.f=2.2}}
 for(const c of Object.values(G.cr))if(c.f>0){const a=Math.ceil(c.f/.73);c.f-=dt;if(Math.ceil(c.f/.73)!=a)snd('tick');if(c.f<=0)smash(c,'boom')}
 // a safe place to come back to
 if(P.on&&P.floor&&P.floor[1]>=9&&G.reg[0]==0){const x=Math.floor((P.x+P.w/2)/T);if([-2,-1,0,1,2].every(k=>isG(x+k))&&![-2,-1,0,1,2].some(k=>L.spikes.includes(x+k))&&!G.foes.some(e=>Math.abs(e.x-P.x)<200))G.safe=P.x}
 else if(G.reg[0]>0&&G.safe<G.reg[0]*T)G.safe=G.reg[0]*T+60;
 // the other pup follows the same path
 const mv=Math.abs(P.vx)>8||!P.on;if(mv)G.q.push({x:P.x+P.w/2,y:P.y+P.h,f:P.f,on:P.on,m:Math.abs(P.vx)>20,d:P.d});if(G.q.length>40||(G.q.length>1&&!G.q[0].on))G.q.shift();if(G.q.length>50)G.q.shift();if(!mv)G.q[0].m=0;
 // spin attack, zoomies and mega all smash
 const pwr=P.spin>0||P.zoom>0||P.mega>0||P.roll>0,R=P.mega>0?46:P.spin>0?30:10,box={x:P.x-R,y:P.y-(P.mega>0?40:4),w:P.w+2*R,h:P.h+(P.mega>0?38:0)};
 if(pwr){for(let x=Math.floor(box.x/T);x<=Math.floor((box.x+box.w)/T);x++)for(let y=Math.floor(box.y/T);y<=Math.floor((box.y+box.h)/T);y++){const c=G.cr[x+','+y];if(c&&c.k!='m'&&!c.keep)smash(c,'spin')}}
 if(wall&&P.roll>0){const q=Math.floor((pvx>0?P.x+P.w+4:P.x-4)/T);let b=false;for(let y=Math.floor(P.y/T);y<=Math.floor((P.y+P.h-1)/T);y++)if(solid(q,y))b=true;if(b){P.f=-Math.sign(pvx);P.vx=P.f*450;P.vy=Math.min(P.vy,-260);P.wl=.25;snd('clank')}}
 for(const b of L.beds)if(P.vy>=0&&pvy>=0&&P.x+P.w>b.x*T&&P.x<b.x*T+80&&P.y+P.h>GY-24&&oldB<=GY-6){P.y=GY-24-P.h;P.vy=-1330;P.on=false;P.cut=0;P.flop=0;b.t=vt;snd('bed')}
 for(const x of L.spikes)if(P.x+P.w>x*T+8&&P.x<x*T+40&&P.y+P.h>GY-24)ouch();
 // pick things up
 for(const i of G.items){const dx=P.x+P.w/2-i.x,dy=P.y+P.h/2-i.y;if(P.mag>0&&i.k=='bis'&&Math.hypot(dx,dy)<260){i.x+=dx*dt*9;i.y+=dy*dt*9}
  if(Math.abs(dx)<P.w/2+22&&Math.abs(dy)<P.h/2+20){i.got=1;puff(i.x,i.y,5,'#ffe08a');
   if(i.k=='bis'){addBis(1);snd('bis')}else if(i.k=='bone'){G.hearts=Math.min(G.hearts+1,max()+2);snd('power');toast('Big bone: extra heart!')}else if(i.k=='life')life();else if(i.k=='nap'){charge(NEED);addBis(10,i.x,i.y-30);snd('growl');toast('You found Tequila napping!')}
   else if(i.k=='piece'){G.pc[i.pc]=1;snd('piece');toast('Puzzle piece!')}
   else if(i.k=='toy'){G.toy=1;snd('win');toast('You rescued the '+TOYS[i.n]+'!');G.reg=[0,L.w];G.boss=null}
   else{snd('power');toast(POW[i.k]);if(i.k=='cup'){P.zoom=7;snd('bark')}else if(i.k=='treat')P.mega=8;else if(i.k=='magnet')P.mag=16;else if(i.k=='cone')P.cone=1;else P.pow=i.k}hud()}}
 G.items=G.items.filter(i=>!i.got);
 L.checks.forEach((c,i)=>{if(G.reg[0]==0&&P.x>c*T-10&&G.ckOn<i){G.ckOn=i;G.ck=c*T;toast('Checkpoint!');snd('bark')}});
 for(const i of G.ices){if(!i.s&&Math.abs(P.x+P.w/2-i.x-P.vx*.25)<60)i.s=.45;if(i.s>0){i.s-=dt;if(i.s<=0){i.s=-1;i.vy=0}}if(i.s<0&&!i.off){i.vy+=1500*dt;i.y+=i.vy*dt;if(P.x<i.x+12&&P.x+P.w>i.x-12&&P.y<i.y+44&&P.y+P.h>i.y)ouch();if(i.y>GY-40){i.off=1;puff(i.x,GY-10,7,'#dff4ff')}}}
 critters(dt,pwr,box,oldB);if(G.tk)helper(dt);shots(dt);chase(dt);if(G.boss)boss(dt,oldB);
 else if(L.arena&&!G.toy&&P.x>(L.arena[0]+2.5)*T&&G.reg[0]==0)meet();
 if(P.x>L.goal*T&&G.reg[0]==0&&(G.toy||!L.boss)){G.win=1;P.vx=0;if(!SIM)won()}
}
function critters(dt,pwr,box,oldB){const P=G.P;
 for(const e of G.foes){const dx=P.x-e.x;if(Math.abs(dx)>880)continue;e.cd-=dt;
  if(e.st>0){e.st-=dt;if(e.k!='gull'){const v=e.vx;e.vx=0;walk(e,dt);e.vx=v}}
  else if(e.k=='gull'){e.x+=e.vx*dt;e.y=e.oy+Math.sin(G.t*2.4+e.oy+e.w)*46;e.far=(e.far||0)+Math.abs(e.vx)*dt;if(e.far>230){e.far=0;e.vx=-e.vx}e.on=false}
  else{
   if(e.th){e.vx=dx>0?1:-1;const v=e.vx;if(e.cd<0&&Math.abs(dx)<620){e.cd=2.1/pace();const k={squirrel:'acorn',slinger:'acorn',crab:'bubble',penguin:'snow',thrower:'snow',pill:'bubble',robo:'dust'}[e.k]||'acorn';throwIt(k,e.x+e.w/2+v*24,e.y+6,v*(150+Math.min(230,Math.abs(dx)*.55)),-430,1150,k=='dust'?17:12)}e.vx=0;walk(e,dt);e.vx=v*.001}
   else{if(e.k=='cat'&&e.on&&e.cd<0&&Math.abs(dx)<230&&Math.abs(P.y-e.y)<130){e.vy=-600;e.vx=Math.sign(dx)*190*pace();e.cd=1.9;e.leap=1}else if(e.on&&e.leap&&e.cd<1.7){e.leap=0;e.vx=Math.sign(e.vx)*e.v}
    if(e.k=='pill'&&e.on&&e.cd<0){e.vy=-560;e.cd=1.05}if(e.k=='dust'&&e.on&&e.cd<0){e.vy=-330;e.cd=.5}
    if(e.k=='penguin'){if(!e.slide&&e.on&&Math.abs(dx)<300&&Math.abs(P.y+P.h-e.y-e.h)<30&&e.cd<0){e.slide=1.1;e.vx=Math.sign(dx)*270*pace()}if(e.slide){e.slide-=dt;if(e.slide<=0){e.slide=0;e.cd=1.3;e.vx=Math.sign(e.vx)*e.v}}}
    if(e.k=='crab'){e.vx=Math.sign(e.vx)*(Math.sin(G.t*2+e.oy+e.w)>-.3?e.v:e.v*.15)}
    if(e.k=='robo'&&e.on&&e.cd<0&&Math.abs(P.y+P.h-e.y-e.h)<20&&Math.sign(dx)!=Math.sign(e.vx)){e.vx=-e.vx;e.cd=1.6}
    if(e.on&&!e.leap){const a=Math.floor((e.vx>0?e.x+e.w+7:e.x-7)/T),row=Math.floor((e.y+e.h+4)/T);let ok=solid(a,row)&&!L.spikes.includes(a);if(e.pl>=0){const p=G.plats[e.pl];ok=e.vx>0?e.x+e.w+6<p.x+p.w:e.x-6>p.x}if(!ok)e.vx=-e.vx}
    if(walk(e,dt))e.vx=-e.vx}
   if(e.y>13*T)e.dead=2}
  if(e.dead||!hit(pwr?box:P,e))continue;
  if(pwr){if(hit(P,e)||P.spin>0||P.mega>0)kill(e)}
  else if((P.vy>40||P.land>40)&&oldB<e.y+e.h*.6&&P.hurt<=0){if(e.k=='hedge'){if(!(P.inv>0))toast('Too prickly to stomp. Spin it!');P.vy=-420;ouch()}else{kill(e);G.combo++;const n=[0,1,2,4,6][Math.min(4,G.combo)];if(G.combo==6){life()}else addBis(n,e.x+20,e.y-20);P.vy=P.dog=='cooper'&&keys.skill?-980:keys.jump?-800:-560;P.on=false;P.flop=0;P.y=e.y-P.h;P.flaps=0}}
  else if(!(e.st>0))ouch()}
 for(const e of G.foes)if(e.dead==1){e.l=e.l0=.4;if(!SIM)G.gone.push(e)}G.foes=G.foes.filter(e=>!e.dead);for(const e of G.gone)e.l-=dt;G.gone=G.gone.filter(e=>e.l>0)}
function shots(dt){const P=G.P;
 for(const s of G.shots){s.l-=dt;s.vy+=s.gr*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const x=Math.floor((s.x+Math.sign(s.vx)*s.r*.6)/T),floor=solid(Math.floor(s.x/T),Math.floor((s.y+s.r)/T)),c=G.cr[x+','+Math.floor(s.y/T)];
  if(s.k=='fetch'){if(c&&c.k!='m'){smash(c,'spin');s.l=0}else if(c)s.vx=-s.vx;else if(floor&&s.vy>0)s.vy=-390}
  else if(s.roll){if(floor&&s.vy>0){s.y=GY-s.r;s.vy=s.k=='dust'?-300:0}if(c)s.l=0}else if(s.k=='wave'){if(!isG(Math.floor(s.x/T)))s.l=0}
  else if((floor&&s.y>GY-s.r-6)||c)s.l=0;
  if(s.l<=0){puff(s.x,s.y,3,'#fff');continue}
  const b={x:s.x-s.r,y:s.y-s.r,w:2*s.r,h:2*s.r};
  if(s.own=='me'){for(const e of G.foes)if(!e.dead&&hit(b,e)){kill(e);addBis(1,e.x,e.y-16);s.l=0}const B=G.boss;if(B&&B.dead==null&&hit(b,B)&&!B.inv){bonk(s.k=='fetch'?.34:1,s.k=='fetch');s.l=0}}
  else if((P.spin>0||P.roll>0)&&hit({x:P.x-34,y:P.y-20,w:P.w+68,h:P.h+30},b)&&s.k!='wave'){s.own='me';s.vx=(G.boss?Math.sign(G.boss.x+G.boss.w/2-P.x):P.f)*Math.max(420,Math.abs(s.vx)*1.4);s.vy=s.roll?-60:-230;s.gr=s.roll?s.gr:300;s.l=2.5;snd('bonk');say(s.x,s.y-20,'Return to sender!')}
  else if(hit(b,P)){if(P.zoom>0||P.mega>0)s.l=0;else if(P.inv<=0){ouch();if(!s.roll)s.l=0}}}
 G.shots=G.shots.filter(s=>s.l>0&&s.y<13*T)}
function chase(dt){const P=G.P,A=L.chaseAt;if(!A||G.reg[0]!=0)return;if(!G.ch){if(P.x>A[0]&&P.x<A[1]-400&&!G.chOff){G.ch={x:P.x-560};toast('RUN!');snd('boom')}return}
 const c=G.ch,gap=P.x-c.x;c.x+=(gap>620?430:S.easy?205:236)*dt;if(!SIM&&!calm)shake=Math.max(shake,.05);
 for(const q of Object.values(G.cr))if(q.x*T<c.x+60&&q.x*T>c.x-90&&q.k!='m'&&!q.keep){delete G.cr[q.x+','+q.y];puff(q.x*T+24,q.y*T+24,8,'#d99a55')}for(const e of G.foes)if(e.x<c.x+50&&e.x>c.x-120)kill(e);
 if(P.x<c.x+74&&P.x>c.x-120){P.inv=0;P.roll=0;const z=P.zoom,m=P.mega;P.zoom=P.mega=0;ouch();P.zoom=z;P.mega=m;P.vx=520;P.vy=-520;P.f=1;c.x-=430}
 if(P.x>A[1]){G.ch=null;G.chOff=1;toast('Phew! You outran it');snd('win');puff(c.x+60,GY-60,40,L.chase=='vac'?'#a79fae':'#fff')}}

// ---------- bosses ----------
const BOSS={nuts:['Sir Nutsalot',3,86,150],cat:['Duchess Whiskers',4,130,112],crab:['Captain Pinch',4,150,96],snowman:['Mr. Melty',3,92,160],tub:['Baron von Bath',4,164,98],vac:['The Vacuum',5,116,156]};
const TIP={nuts:'Bounce on him, or spin his acorns back!',cat:'Jump her shockwaves, then bounce!',crab:'Wait until his claws drop!',snowman:'Bounce on his hat!',tub:'Dodge the splashes until he gets dizzy!',vac:'Make it crash into the wall, then bounce!'};
function meet(){const[name,hp,w,h]=BOSS[L.boss],a=L.arena;G.boss={k:L.boss,name,hp,max:hp,w,h,x:(a[1]-4)*T,y:GY-h,vx:0,vy:0,st:'walk',c:1.3,inv:0,open:false,on:true,n:0};G.reg=[a[0],a[1]];G.safe=(a[0]+3)*T;G.shots=[];hud();toast(TIP[L.boss]);snd('boom')}
function bonk(n,soft){const b=G.boss;if(!b||b.dead!=null||b.inv>0)return;if(!soft)b.tug=0;b.hp-=n;b.inv=soft?.25:1.3;snd('bonk');quake(.25);puff(b.x+b.w/2,b.y,12,['#fff','#ffe14d']);if(b.hp<=.05){b.dead=1.6;b.vx=0;G.shots=[];snd('win')}else if(!soft){b.st='walk';b.c=.9;b.n=0;b.open=false}if(b.k=='snowman'&&b.dead==null){const h=[70,112,160][Math.max(0,Math.min(2,Math.ceil(b.hp)-1))];b.y+=b.h-h;b.h=h}hud()}
function boss(dt,oldB){const b=G.boss,P=G.P,[a0,a1]=G.reg.map(v=>v*T);
 if(b.dead!=null){b.dead-=dt;if(b.dead<=0&&!b.gone){b.gone=1;puff(b.x+b.w/2,GY-60,50,['#ffc93c','#e5483a','#4aa3e0','#fff']);G.items.push({k:'toy',n:Math.floor(L.i/2),x:Math.max(a0+200,Math.min(a1-200,b.x+b.w/2)),y:GY-50});hud()}return}
 b.inv=Math.max(0,b.inv-dt);b.c-=dt;const lost=b.max-b.hp,dx=P.x+P.w/2-b.x-b.w/2,to=Math.sign(dx)||1,sp=pace();const st=(s,c)=>{b.st=s;b.c=c};
 const waves=v=>{for(const q of[-1,1])throwIt('wave',b.x+b.w/2+q*b.w/2,GY-17,q*v,0,0,17,{l:1.7})};
 if(b.k=='vac'&&!G.resc&&(b.hp<=2||G.hearts==1)&&!G.tk){G.resc=1;callTeq(1);toast('Tequila crashes through the door!');quake(.4)}
 if(b.tug>0){b.vx=0;b.sq=1}
 const pv=b.vy;b.vy+=2250*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;let land=false,wall=false;if(b.y+b.h>=GY){b.y=GY-b.h;land=!b.on;b.vy=0;b.on=true}else b.on=false;if(b.x<a0+6){b.x=a0+6;wall=true}if(b.x+b.w>a1-6){b.x=a1-6-b.w;wall=true}if(land){quake(.15);puff(b.x+b.w/2,GY,8,'#e8dcc0')}
 if(b.tug>0){b.tug-=dt;b.open=true;if(b.tug<=0){b.open=false;b.n=0;st('walk',.8)}}else{
 if(b.k=='nuts'){b.open=true;if(b.st=='walk'){b.vx=to*(95+45*lost)*sp;if(b.c<0){b.vx=to*.01;st('throw',.65)}}else if(b.st=='throw'){if(b.c<0){for(let i=0;i<2+lost;i++)throwIt('acorn',b.x+b.w/2+to*50,b.y+40,to*(150+130*i),-560,1150,15);b.vy=-930;b.vx=Math.max(-400,Math.min(400,dx/.83));b.on=false;st('jump',9)}}else if(land){b.vx=0;if(lost>=1)waves(250*sp);st('walk',1.5)}}
 if(b.k=='cat'){b.open=b.st!='leap';if(b.st=='walk'){b.vx=0;b.sq=.86;if(b.c<0){b.sq=1;b.vy=-1000;b.vx=Math.max(-540,Math.min(540,dx/.89));b.on=false;st('leap',9)}}else if(b.st=='leap'){if(land){b.vx=to*.01;waves(290*sp);if(++b.n%3==0)st('dazed',1.7);else st('walk',Math.max(.35,.7-.1*lost))}}else if(b.c<0)st('walk',.6)}
 if(b.k=='crab'){b.open=b.st=='dazed';if(b.st=='walk'){if(!b.vx)b.vx=to;b.vx=Math.sign(b.vx)*(185+55*lost)*sp;if(wall)b.vx=b.x<a0+20?1:-1;if(b.c<0&&++b.n){b.vx=0;st('spit',.5)}}else if(b.st=='spit'){if(b.c<0){for(let i=0;i<2+lost;i++)throwIt('bubble',b.x+b.w/2+to*70,b.y+30,to*(170+80*i),-260-90*(i%2),420,17);st('dazed',2.3)}}else if(b.c<0)st('walk',2.4)}
 if(b.k=='snowman'){b.open=b.st!='slide';if(b.st=='walk'){b.vx=0;if(b.c<0){throwIt('snow',b.x+b.w/2+to*60,GY-24,to*(300+40*lost)*sp,0,900,21,{roll:1});if(++b.n>1+lost){b.n=0;st('slide',.7);b.side=b.x<(a0+a1)/2?1:-1}else b.c=.85-.1*lost}}else if(b.st=='slide'){if(b.c<0)b.vx=b.side*470;if(b.c<0&&wall&&(b.side>0)==(b.x>(a0+a1)/2)){b.vx=0;st('dazed',1.4)}}else if(b.c<0)st('walk',.5)}
 if(b.k=='tub'){b.open=b.st=='dazed';if(b.st=='walk'){b.vx=0;if(b.c<0){b.vy=-760;b.vx=to*(190+30*lost)*sp;b.on=false;st('hop',9)}}else if(b.st=='hop'){if(land){b.vx=0;waves(260*sp);for(let i=0;i<2+Math.floor(lost);i++)throwIt('bubble',b.x+b.w/2,b.y-20,(i%2?-1:1)*(70+75*i),-520,520,18);if(++b.n%3==0)st('dazed',2.2);else st('walk',.45)}}else if(b.c<0)st('walk',.6)}
 if(b.k=='vac'){b.open=b.st=='dazed';if(b.st=='walk'){b.vx=to*(110+20*lost)*sp;if(b.c<0){b.vx=to*.01;st('suck',1.8);b.fc=to}}else if(b.st=='suck'){b.vx=b.fc*.01;if(Math.sign(dx)==b.fc&&P.hurt<=0){P.vx-=b.fc*900*dt}if(b.c<0){for(let i=0;i<1+Math.min(2,Math.floor((lost+1)/2));i++)throwIt('dust',b.x+b.w/2+b.fc*70,GY-30,b.fc*(230+95*i)*sp,-300,1000,18,{roll:1});st('aim',.75)}}else if(b.st=='aim'){b.vx=b.fc*.01;if(b.c<0){b.fc=to;b.vx=to*(500+35*lost);st('charge',4)}}else if(b.st=='charge'){if(wall||b.c<0){b.vx=0;quake(.35);snd('boom');st('dazed',2.1)}}else if(b.c<0)st('walk',.9)}}
 if(b.dead==null&&P.roll>0&&hit(P,b)){if(b.open&&!b.inv)bonk(1);else if(!b.inv)toast('Not yet! Wait for the yellow arrow');P.f=to;P.vx=to*450;P.vy=-380;P.wl=.35;P.roll=Math.max(P.roll,.3);P.inv=Math.max(P.inv,.6);return}
 if(b.dead==null&&hit(P,b)&&P.hurt<=0){if((P.vy>40||P.land>40)&&oldB<b.y+b.h*.55){if(b.open&&b.inv<=0){bonk(P.flop?1.5:1)}else if(!b.open&&!b.inv)toast('Not yet! Wait for the yellow arrow');P.vy=-760;P.on=false;P.flop=0;P.vx=to*200;P.y=Math.min(P.y,b.y-P.h+10);P.inv=Math.max(P.inv,.35)}else if(!b.inv&&!(b.tug>0))ouch()}}

// ---------- Tequila: growls, wrestles, tugs, fetches, then goes home ----------
function callTeq(force){const P=G.P;if(!force&&(!S.met||G.tq<NEED||G.tk||G.win))return;if(!force)G.tq=0;
 const k=G.tk={x:Math.max(G.reg[0]*T+6,P.x-150),y:P.y-230,w:54,h:62,vx:0,vy:0,f:1,on:false,pl:-1,l:10,d:0,wr:0,we:null,tug:0,bye:0,cd:0};
 snd('growl');say(P.x+30,P.y-70,'GRRRRR!');if(!force)toast('Here comes Tequila!');quake(.2);
 for(const e of G.foes)if(Math.abs(e.x-P.x)<640)e.st=2.4;const b=G.boss;if(b&&b.dead==null){b.tug=5;b.vx=0;G.shots=[];k.tug=1;toast(force?'Tequila crashes through the door!':'Tequila has the boss! Hit it now!')}}
function helper(dt){const k=G.tk,P=G.P,b=G.boss;k.l-=dt;k.cd-=dt;
 if(k.wr>0){k.wr-=dt;if(k.wr<=0&&k.we){if(!k.we.dead){kill(k.we);k.we.dead=1;addBis(3,k.x+20,k.y-20)}k.we=null;k.vy=-300}return}
 if(k.tug){if(b&&b.dead==null&&b.tug>0){const side=P.x<b.x+b.w/2?1:-1;if(!k.side)k.side=side;let to=k.side>0?b.x+b.w+74:b.x-74-k.w;const a=G.reg[0]*T+4,z=G.reg[1]*T-k.w-4;to=Math.max(a,Math.min(z,to));k.x+=(to-k.x)*Math.min(1,dt*7);k.f=-Math.sign(k.x+k.w/2-b.x-b.w/2)*1;k.vx=0;walk(k,dt);k.l=Math.max(k.l,1.2);if(k.cd<0){k.cd=1.1;snd('growl')}return}k.tug=0;k.l=Math.min(k.l,1.2)}
 if(k.l<=0&&!k.bye){k.bye=1;say(k.x+20,k.y-20,'Woof! See ya!');snd('bark');if(!P.pow)G.items.push({k:'ball',x:P.x+P.w/2+P.f*70,y:P.y+P.h-28})}
 if(k.bye){k.f=P.f;k.vx=k.f*640;k.d+=640*dt;k.x+=k.vx*dt;k.vy+=1400*dt;k.y+=k.vy*dt;const fl=GY-k.h;if(k.y>fl){k.y=fl;k.vy=-330}k.on=false;if(k.l<-1.8)G.tk=null;return}
 if(k.y>13*T||Math.abs(k.x-P.x)>820){k.x=P.x-40;k.y=P.y-240;k.vy=0;k.vx=0}
 // choose something fun: an enemy to wrestle, then biscuits to fetch, then stay near the pups
 let goal=P.x+P.f*80,sp=420,t=null,bd=560;for(const e of G.foes){const d=Math.abs(e.x-k.x);if(!e.dead&&d<bd&&Math.abs(e.x-P.x)<600&&Math.abs(e.y-k.y)<230){bd=d;t=e}}
 if(t){goal=t.x+t.w/2-k.w/2;sp=560}else{let q=null;bd=380;for(const i of G.items)if(i.k=='bis'){const d=Math.abs(i.x-k.x);if(d<bd&&Math.abs(i.y-k.y)<170&&Math.abs(i.x-P.x)<460){bd=d;q=i}}if(q){goal=q.x-k.w/2;sp=500;if(q.y<k.y-20&&bd<60&&k.on)k.vy=-900}}
 const dx=goal-k.x;k.vx=Math.abs(dx)<14?0:Math.sign(dx)*Math.min(sp,Math.abs(dx)*7+60);if(k.vx)k.f=Math.sign(k.vx);if(t&&k.on&&t.y+t.h<k.y+10&&Math.abs(dx)<150)k.vy=-950;
 const front=Math.floor((k.f>0?k.x+k.w+22:k.x-22)/T);if(k.on&&k.vx&&k.pl<0&&k.y+k.h>GY-4&&!solid(front,9))k.vy=-930;
 const v=k.vx,wall=walk(k,dt);k.d+=Math.abs(v)*dt;if(wall&&k.on){let broke=0;const q=Math.floor((v>0?k.x+k.w+5:k.x-5)/T);for(let y=Math.floor(k.y/T);y<=Math.floor((k.y+k.h-1)/T);y++){const c=G.cr[q+','+y];if(c&&'wpb'.includes(c.k)&&smash(c,'spin'))broke=1}if(!broke)k.vy=-930}
 for(const e of G.foes)if(!e.dead&&hit(k,e)){k.wr=.45;k.we=e;e.st=1;snd('growl');break}
 for(const i of G.items)if(i.k=='bis'&&!i.got&&Math.abs(k.x+27-i.x)<44&&Math.abs(k.y+31-i.y)<48){i.got=1;addBis(1);snd('bis')}
}

// ---------- buttons do things ----------
function resize(d){const P=G.P,D=DOG[d];P.x+=(P.w-D.w)/2;P.y+=P.h-D.h;P.w=D.w;P.h=D.h;for(let y=Math.floor(P.y/T);y<=Math.floor((P.y+P.h-1)/T);y++){const a=Math.floor(P.x/T),b=Math.floor((P.x+P.w)/T);if(a!=b){if(solid(b,y)&&!solid(a,y))P.x=b*T-P.w-.01;else if(solid(a,y)&&!solid(b,y))P.x=(a+1)*T+.01}}}
let hinted=0;
function press(k,v){if(!G){return}const P=G.P;if(k=='swap'){if(v&&mode=='play'&&P.hurt<=0){P.dog=P.dog=='cooper'?'jigsaw':'cooper';P.roll=P.bn=0;resize(P.dog);hud();{const j=P.dog=='jigsaw',bit=j?1:2;if(!SIM&&!(hinted&bit)){hinted|=bit;toast(j?'Jigsaw: hold Roll to bowl over enemies':'Cooper: hold Bounce to spring higher')}}puff(P.x+P.w/2,P.y+30,8,P.dog=='cooper'?'#d2691e':'#aab4bd');snd('swap');P.idle=0}return}
 if(mode!='play'&&v)return;if(v)P.idle=0;
 if(k=='jump'&&v&&!keys.jump)P.buf=.13;
 if(k=='skill'){keys.skill=v?1:0;if(v&&P.hurt<=0&&!P.flop){if(P.dog=='cooper')P.bt=.12;else if(P.rcd<=0&&P.roll<=0){P.roll=1.6;P.rt=0;P.spin=0;snd('roll');puff(P.x+P.w/2,P.y+P.h,6,'#cfd6e0')}}return}
 if(k=='spin'){if(v&&P.roll<=0&&P.scd<=0&&P.hurt<=0&&!P.flop){P.spin=.36;P.scd=.62;snd('spin');if(P.pow=='ball'&&G.shots.filter(s=>s.k=='fetch').length<3)G.shots.push({k:'fetch',x:P.x+P.w/2+P.f*30,y:P.y+P.h*.35,vx:P.f*560+P.vx*.3,vy:-120,gr:1500,r:13,l:2.2,own:'me'})}return}
 if(k=='down'&&v&&P.hurt<=0){if(!P.on){if(!P.flop){P.flop=1;P.vx=0;P.vy=950;P.spin=0;P.roll=0;P.bn=0;snd('spin')}}else down()}
 keys[k]=v?1:0}
function down(){const P=G.P,cx=P.x+P.w/2;for(const d of L.digs)if(Math.abs(d.x*T+24-cx)<54&&P.y+P.h>GY-4){snd('dig');puff(cx,GY,16,'#8a5c38');if(d.k=='in'){G.back=d.x*T;G.reg=[...L.cave];spawn(L.cave[0]*T+60,1);toast('A secret burrow!')}else{G.reg=[0,L.w];spawn(G.back+50);G.safe=G.back}return}
 for(const[i,c]of L.checks.entries())if(Math.abs(c*T+20-cx)<44&&P.y+P.h>GY-4){if(!(G.mark&1<<i)){G.mark|=1<<i;addBis(5,cx,P.y);toast('This hydrant is yours now.')}snd('bark');puff(c*T+10,GY-6,4,'#ffe14d');return}
 if(L.th=='home'){snd('howl');say(cx,P.y-20,'Awoooo!');if(++G.howl==3)life()}else{snd('bark');say(cx,P.y-20,'Woof!')}}
