// SCREENS, DRAWING AND INPUT.
const PANES=['title','map','shelf','card','cap','hud','pad'];
function ui(show){for(const p of PANES)$(p).hidden=!show.split(' ').includes(p);if(!show.includes('hud'))$('bossbar').hidden=true;$('tq').hidden=!(show.includes('pad')&&S.met);$('mute2').textContent=S.mute?'Sound: off':'Sound: on'}
function card(h,p,b,fn,b2,fn2,extra=''){$('ch').textContent=h;$('cp').textContent=p;$('cx').innerHTML=extra;$('cb').textContent=b;$('cb').onclick=()=>{audio();fn()};$('cq').textContent=b2;$('cq').onclick=()=>fn2();ui('hud card');letGo()}
const medal=(on,k)=>`<i class="m ${k} ${on?'on':''}"></i>`,medals=i=>{const l=S.lv[i];return medal(l,'paw')+medal(l&&l.cr,'box')+(l?l.pc:[0,0,0]).map(v=>medal(v,'pz')).join('')};
function won(){
 const l=S.lv[L.i]||{cr:0,pc:[0,0,0],t:0},all=G.broke>=L.total,first=!S.lv[L.i];l.cr=l.cr||all?1:0;l.pc=l.pc.map((v,i)=>v||G.pc[i]);l.t=l.t?Math.min(l.t,G.t):G.t;S.lv[L.i]=l;const prize=PRIZES.find(p=>p.lv==L.i);S.bank+=G.bis+(all?25:0);S.tq=G.tq;if(L.i<12)S.open=Math.max(S.open,Math.min(11,L.i+1));S.lead=G.P.dog;if(L.boss)S.toys=Math.max(S.toys,Math.floor(L.i/2)+1);store();
 const tm=`${Math.floor(G.t/60)}:${String(Math.floor(G.t%60)).padStart(2,'0')}`,fin=L.i==11;
 snd('win');setTimeout(()=>{if(mode!='play'||!G.win)return;mode='win';const go=()=>{if(fin)story(OUTRO,()=>{toast('Royal crown unlocked!');map()});else{S.last=L.i<12?L.i+1:L.i;map()}};
  card(L.boss?'Boss beaten!':'Good dogs!',`Time ${tm}. Biscuits ${G.bis}${all?', plus 25 for every crate':''}.`,fin?'The ending':'World map',go,'Play again',()=>load(L.i),`<div class="res"><div>${medal(1,'paw')}Finished</div><div>${medal(all,'box')}Crates ${G.broke} of ${L.total}</div><div>${G.pc.map(v=>medal(v,'pz')).join('')}Puzzle pieces</div></div>${prize&&first?`<p class="new">New prize: ${prize.n}!</p>`:''}`)},1500)}

// ---------- story ----------
function story(list,cb){mode='scene';$('toast').classList.remove('show');scene={list,i:0,cb,t:0};ui('cap');cap()}
function cap(){$('capt').textContent=scene.list[scene.i][1]}
function nextScene(){audio();if(++scene.i>=scene.list.length){const c=scene.cb;scene=null;c()}else{scene.t=0;cap()}}
function drawScene(b){const[th,,k]=scene.list[scene.i],m=W/2,s=Math.min(1.5,W/560),q=scene.t;cam=k=='go'||k=='gang'?vt*(k=='go'?260:40):900;backdrop(th,W,H,b);g.save();g.translate(-cam,0);soil(th,cam-10,cam+W+10,b-8,H+10);g.restore();g.save();g.translate(m,b);g.scale(s,s);
 const D=(d,x,y,p,f=1,r=0)=>pic(d,p,x,y,.25*DOG[d].z*1.5,f,r,S.wear[d]);
 if(k=='nap'){put('dog-bed',0,8,150);dog('cooper',{x:-70,y:-30,f:1,on:true,sleep:1,big:1.5});dog('jigsaw',{x:74,y:-30,f:-1,on:true,sleep:1,big:1.5});if(scene.list!=INTRO)dog('tequila',{x:190,y:0,f:-1,on:true,sleep:1,big:1.3});toy(5,4,-52,1.1)}
 if(k=='keep'){for(const q of[-1,1])put('squirrel-walk'+(Math.floor(vt*6)%2+1),q*150,0,110,.38,-q);toy(1,Math.sin(vt*3)*130,-130-Math.abs(Math.cos(vt*3))*70,1.2);pic('tequila',Math.floor(vt*7)%2?'jump':'run2',Math.sin(vt*3-.5)*70,-Math.abs(Math.cos(vt*3))*50,.4,Math.cos(vt*3-.5)>0?1:-1)}
 if(k=='grr'){D('tequila',Math.sin(vt*40)*3,0,'run2',1);g.font='400 44px "Lilita One",sans-serif';g.textAlign='center';g.lineWidth=9;g.strokeStyle=INK;g.strokeText('GRRRRR!',0,-190);g.fillStyle='#ffe14d';g.fillText('GRRRRR!',0,-190);put('squirrel-walk1',190,0,100,.38,1)}
 if(k=='pals'){D('cooper',-170,0,'celebrate');D('tequila',0,-Math.abs(Math.sin(vt*5))*22,'celebrate');D('jigsaw',160,0,'celebrate',-1);toy(1,0,-190,1.3)}
 if(k=='vac'){put('vacuum-angry',150-Math.min(60,q*50),0,250,.34);D('cooper',-170,0,'hurt');D('jigsaw',-60,0,'hurt');for(let i=0;i<6;i++){const v=(q*.8+i/6)%1;g.globalAlpha=1-v*.4;toy(i,-150+v*200,-190+i*18+v*110,1-v*.6)}g.globalAlpha=1}
 if(k=='gang'){put('cat-walk',-150,0,130,.45,-1);put('squirrel-walk1',-40,0,110,.38);put('vacuum-angry',110,0,240,.34);g.save();g.translate(-215,0);g.scale(1.3,1.3);crit({k:'crab',x:-30,y:-34,w:60,h:34,vx:1,on:1});g.restore();for(let i=0;i<4;i++)toy(i,-180+i*86,-170+Math.sin(vt*3+i)*8,.9)}
 if(k=='go'){const c=Math.floor(vt*8)%2;D('jigsaw',-120,0,c?'run1':'run2');D('cooper',60,-Math.abs(Math.sin(vt*4))*50,c?'run2':'jump')}
 if(k=='bonk'){put('vacuum-dizzy',120,0,250,.34);D('cooper',-150,0,'celebrate');D('jigsaw',-30,-Math.abs(Math.sin(vt*6))*20,'celebrate');const v=Math.min(1,q/1.4);toy(5,60-v*130,-60-Math.sin(v*3.1)*170-v*70,1.5)}
 if(k=='toys'){for(let i=0;i<6;i++)toy(i,-190+i*76,-30-Math.abs(Math.sin(vt*3+i))*40,1.15);D('cooper',-140,0,'celebrate');D('jigsaw',125,0,'celebrate',-1);D('tequila',5,0,'celebrate');put('squirrel-walk1',220,0,74,.38);put('cat-walk',-235,0,90,.45,-1)}
 if(k=='end'){D('cooper',-90,-Math.abs(Math.sin(vt*4))*40,'celebrate');D('jigsaw',150,-Math.abs(Math.sin(vt*4+1))*40,'celebrate');D('tequila',30,-Math.abs(Math.sin(vt*4+2))*40,'celebrate');toy(5,0,-190,2)}
 g.restore()}

// ---------- world map ----------
function map(){mode='map';G=null;$('unl').textContent=S.bank;$('pct').textContent=pieces()+'/39';$('lvs').textContent=S.lives;$('diff').textContent=S.easy?'Puppy mode':'Big Dog mode';
 const secret=pieces()>=26||S.lv[12];$('worlds').innerHTML=WORLDS.map(([n,th],w)=>{const ids=w<6?[w*2,w*2+1]:[12],lock=w<6?ids[0]>S.open:!secret;
  return`<section class="w ${th} ${lock?'lock':''}"><h3>${w<6?`World ${w+1}`:'Secret world'}<b>${w==6&&secret?'Squeaky Dreamland':n}</b></h3><div class="nodes">${ids.map(i=>{const D=LEVELS[i],off=i<12?i>S.open:!secret;return`<button class="node ${S.lv[i]?'done':''} ${D.boss?'boss':''}" data-i="${i}" ${off?'disabled':''} aria-label="${D.name}"><span class="big">${off?'<svg viewBox="0 0 24 24"><path d="M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="3"/></svg>':D.id=='???'?'?':D.id}</span>${S.last==i&&!off?`<img class="me" src="sprites/${S.lead||'cooper'}-stand.webp" alt="">`:''}<em>${off?(i==12?'26 pieces':'Locked'):D.name}</em><span class="ms">${medals(i)}</span></button>`}).join('')}</div></section>`}).join('');
 ui('map');const m=document.querySelector(`.node[data-i="${S.last}"]`);if(m)m.closest('.w').scrollIntoView({block:'center'})}
$('worlds').onclick=e=>{const b=e.target.closest('.node');if(b&&!b.disabled){audio();const i=+b.dataset.i;if(i>=2&&!S.met)story(MEET,()=>{S.met=1;S.tq=NEED;store();load(i);setTimeout(()=>toast('Tequila is ready! '+(touch?'Tap his face':'Press T')),2300)});else load(i)}};

// ---------- trophy shelf ----------
const has=p=>S.own.includes(p.id)||(p.lv!=null&&S.lv[p.lv])||(p.pc&&pieces()>=p.pc);
function shelf(){mode='shelf';$('bank2').textContent=S.bank;$('prizes').innerHTML=PRIZES.map(p=>{const h=has(p);return`<li><canvas width="128" height="128" data-p="${p.id}"></canvas><div><b>${p.n}</b><div class="row l">${h?['cooper','jigsaw'].map(d=>`<button class="sm ${S.wear[d]==p.id?'':'alt'}" data-w="${d}" data-id="${p.id}">${S.wear[d]==p.id?'On ':''}${DOG[d].name}</button>`).join(''):p.cost?`<button class="sm" data-buy="${p.id}" ${S.bank<p.cost?'disabled':''}>${p.cost} biscuits</button>`:`<small>${p.why}</small>`}</div></div></li>`}).join('');
 $('toys').innerHTML=TOYS.map((n,i)=>`<figure class="${i<S.toys?'':'no'}"><canvas width="128" height="128" data-t="${i}"></canvas><figcaption>${i<S.toys?n:'Not found'}</figcaption></figure>`).join('');ui('shelf');
 // borrow the game canvas painter for the little pictures
 const mt=g.getTransform();document.querySelectorAll('#shelf canvas').forEach(c=>{const x=c.getContext('2d'),dp=cv.width;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,140,140);g.save();g.beginPath();g.rect(0,0,128,128);g.clip();if(c.dataset.t!=null){g.translate(64,64);toy(+c.dataset.t,0,0,1.35)}else{g.translate(28,196);pic('cooper','stand',0,0,.4,1,0,c.dataset.p)}g.restore();x.drawImage(cv,0,0,128,128,0,0,128,128)});g.setTransform(mt)}
$('prizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();if(b.dataset.buy){const p=PRIZES.find(q=>q.id==b.dataset.buy);if(S.bank<p.cost)return;S.bank-=p.cost;S.own.push(p.id);S.wear.cooper=p.id;snd('life')}else{const d=b.dataset.w;S.wear[d]=S.wear[d]==b.dataset.id?'':b.dataset.id;snd('swap')}store();const y=$('shelf').scrollTop;shelf();$('shelf').scrollTop=y};

// ---------- drawing a level ----------
function world(vw,bot){const th=theme(),pit=TH[th].pit,a=Math.floor(cam/T)-1,b=Math.ceil((cam+vw)/T)+1;
 let from=-20*T;const end=(L.cave[1]+20);
 for(let x=Math.max(0,a);x<=b;x++)if(x<end&&L.g[x]===false&&(x==0||L.g[x-1]!==false||x==Math.max(0,a))){let n=x;while(L.g[n]===false)n++;const X=x*T,w=(n-x)*T;
  if('watericesuds'.includes(pit)){const c={water:['#4cc3e6','#1f7fb8'],ice:['#9fd4ee','#4a86b8'],suds:['#bfe9ff','#63b6d8']}[pit],gr=g.createLinearGradient(0,GY+20,0,GY+190);gr.addColorStop(0,c[0]);gr.addColorStop(1,c[1]);g.fillStyle=gr;g.beginPath();g.moveTo(X,bot);g.lineTo(X,GY+26);for(let k=0;k<=w;k+=12)g.lineTo(X+k,GY+26+Math.sin(vt*3+(X+k)*.05)*4);g.lineTo(X+w,bot);g.fill();if(pit!='ice')for(let k=8;k<w;k+=26)dot('#ffffffaa',X+k,GY+27+Math.sin(vt*3+(X+k)*.05)*4,8,3)}
  else{const gr=g.createLinearGradient(0,GY-10,0,GY+170);gr.addColorStop(0,pit+'00');gr.addColorStop(.45,pit+'cc');gr.addColorStop(1,pit);if(th!='dream'){g.fillStyle=gr;g.fillRect(X,GY-10,w,bot-GY+10)}}}
 let s=null;for(let x=a;x<=b+1;x++){const on=x<=b&&(x<0||L.g[x]!==false);if(on&&s==null)s=x;if(!on&&s!=null){const X0=s*T,X1=x*T;soil(th,X0,X1,GY-8,bot);g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(X0,bot);g.lineTo(X0,GY-8);g.lineTo(X1,GY-8);g.lineTo(X1,bot);g.stroke();s=null}}
 if(G.reg[0]==0||L.arena)if(L.goal*T<cam+vw+200&&th!='cave')put('doghouse',L.goal*T+95,GY+4,205);
 for(const d of L.digs)if(d.x>=a&&d.x<=b){const x=d.x*T+24;shape('#7a4d2b',()=>el(x,GY-4,34,14));dot('#a06a3d',x-6,GY-9,20,7);dot('#2a180d',x,GY-3,d.k=='out'?20:12,d.k=='out'?8:5);const k=Math.sin(vt*4)*4;shape('#ffc93c',()=>poly(x-10,GY-46+k,x+10,GY-46+k,x,GY-31+k),2.5)}
 for(const c of Object.values(G.cr)){if(c.x<a||c.x>b)continue;const x=c.x*T,y=c.y*T,i=img[{w:'block-crate',m:'crate-metal',t:'crate-bath',p:'crate-paw',b:'crate-bounce'}[c.k]],hot=c.f>0,k=c.hit&&G.t-c.hit<.15?-7:0;g.save();g.beginPath();rr(x+.5,y+.5+k,T-1,T-1,5);g.clip();if(i.width)g.drawImage(i,x,y+k,T,T);if(hot&&Math.sin(vt*30)>0){g.fillStyle='#fff8';g.fillRect(x,y,T,T)}g.restore();shape(0,()=>rr(x+1,y+1+k,T-2,T-2,5),2.5);
  const cx=x+24,cy=y+24+k;if(c.k=='p'){shape('#fff',()=>el(cx,cy,15),2.5);dot(INK,cx,cy+4,6,5);for(const[p,q]of[[-7,-2],[-2.6,-6],[2.6,-6],[7,-2]])dot(INK,cx+p,cy+q,2.3,3)}
  if(c.k=='b')shape('#fff',()=>poly(cx,cy-15,cx+13,cy+1,cx+5,cy+1,cx+5,cy+13,cx-5,cy+13,cx-5,cy+1,cx-13,cy+1),2.5);
  if(c.k=='t'){shape('#fff',()=>rr(x+4,cy-11,40,22,5),2.5);g.fillStyle='#1f5fa0';g.font='400 '+(hot?19:14)+'px "Lilita One",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(hot?Math.ceil(c.f/.73):'BATH',cx,cy+1)}}
 const gi=img['ground-'+({park:'yard',cave:'yard'}[th]||th)];
 for(const p of G.plats){if(p.gone>0||p.x>cam+vw||p.x+p.w<cam)continue;const j=p.k=='~'&&p.t>0?Math.sin(vt*60)*2:0,x=p.x+j,y=p.y,w=p.w,R=[10,10,20,20];
  if(p.k=='>'||p.k=='^'){shape('#8a5c38',()=>rr(x,y-2,w,24,8));shape('#c98a4d',()=>rr(x+4,y+1,w-8,9,4),0);for(const q of[14,w-14])ball('#ffc93c','#ffe58a',x+q,y+22,8,8,2.5);continue}
  g.save();g.beginPath();rr(x,y-4,w,42,R);g.clip();if(gi.width)for(let k=0;k<w;k+=72)g.drawImage(gi,0,0,gi.width,gi.height*.53,x+k,y-4,72.5,42);g.restore();shape(0,()=>rr(x,y-4,w,42,R));if(p.k=='~')shape(0,()=>{for(let k=18;k<w;k+=34){g.moveTo(x+k,y+2);g.lineTo(x+k+7,y+13);g.lineTo(x+k-2,y+22);g.lineTo(x+k+5,y+36)}},2)}
 for(const x of L.spikes)if(x>=a&&x<=b){const X=x*T;if(th=='beach'){shape('#5b3a86',()=>{for(let i=0;i<=22;i++){const q=Math.PI+i/22*Math.PI,r=i%2?13:27;g[i?'lineTo':'moveTo'](X+24+Math.cos(q)*r,GY+Math.sin(q)*r)}g.closePath()},2.5);dot('#8a63ba',X+20,GY-8,8,5)}else if(th=='vet'||th=='home'){for(let i=0;i<3;i++){const c=['#e5483a','#ffc93c','#4aa3e0'][i];shape('#dfe6ec',()=>poly(X+4+i*15,GY,X+10+i*15,GY-28,X+16+i*15,GY),2.5);shape(c,()=>rr(X+3+i*15,GY-7,14,8,3),2.5)}}else{const c=th=='snow'?['#a9d6ee','#e6f6ff']:['#3f8f3c','#6cc05a'];for(let i=0;i<3;i++)shape(i%2?c[1]:c[0],()=>poly(X+1+i*15,GY,X+9+i*15,GY-(i%2?33:25),X+17+i*15,GY),2.5)}}
 for(const d of L.beds){const k=Math.max(0,1-(vt-d.t)*3);put('dog-bed',d.x*T+40,GY+5,52,.5,1+k*.12,1-k*.35)}
 L.checks.forEach((c,i)=>put(G.ckOn>=i?'hydrant':'hydrant-off',c*T+20,GY+3,70));
 for(const i of G.ices)if(!i.off&&i.x>cam-40&&i.x<cam+vw+40){const j=i.s>0?Math.sin(vt*60)*3:0,x=i.x+j;shape('#c6e8fa',()=>poly(x-13,i.y,x+13,i.y,x+2,i.y+46),2.5);dot('#fff',x-4,i.y+12,3,9);if(i.s>=0)shape('#fff',()=>rr(i.x-20,i.y-9,40,12,6),2.5)}}
function draw(){
 const dpr=Math.min(devicePixelRatio||1,2),cw=innerWidth,ch=innerHeight;if(cv.width!=Math.floor(cw*dpr)||cv.height!=Math.floor(ch*dpr)){cv.width=Math.floor(cw*dpr);cv.height=Math.floor(ch*dpr)}
 const tall=ch>cw,scale=tall?Math.max(cw/600,ch/1650):Math.max(ch/540,cw/1300);W=cw/scale;H=ch/scale;const lift=tall?Math.min(H*.33,(touch?186:60)/scale+30):Math.min(touch?118:60,H*.24),base=H-lift,oy=base-GY;g.setTransform(dpr*scale,0,0,dpr*scale,0,0);
 if(mode=='map'||mode=='shelf')return;
 if(mode=='title'){cam=vt*(calm?20:150);const b=H*(tall?.66:.72);backdrop('yard',W,H,b,egg);g.save();g.translate(-cam,0);soil('yard',cam-10,cam+W+10,b-8,H+10);g.restore();shape(0,()=>{g.moveTo(0,b-8);g.lineTo(W,b-8)});const z=Math.min(W/600,1)*.46,h=Math.abs(Math.sin(vt*3.2))*60,c=Math.floor(vt*7)%2,x=W/2;put('squirrel-walk'+(c+1),x+W*.42,b,80*z/.42,.38,-1);pic('jigsaw',c?'run1':'run2',x-W*.26,b-4,z*.8,1,0,S.wear.jigsaw);pic('cooper',h>24?'jump':c?'run2':'run1',x+W*.1,b+4-h,z*1.2,1,0,S.wear.cooper);return}
 if(mode=='scene'){drawScene(H*(tall?.62:.66));return}
 if(!G)return;const P=G.P,[r0,r1]=G.reg.map(v=>v*T),want=r1-r0<W?(r0+r1-W)/2:Math.max(r0,Math.min(r1-W,P.x+P.w/2-W*(G.ch?.52:G.boss?.5:P.f>0?.38:.55)));cam+=(want-cam)*.075;if(snapCam||Math.abs(want-cam)>W*1.2){cam=want;snapCam=false}
 backdrop(theme(),W,H,base,egg);g.save();g.translate(-cam+(shake?Math.sin(vt*90)*7*Math.min(1,shake*5):0),oy);world(W,H-oy+10);
 for(const i of G.items)if(i.x>cam-50&&i.x<cam+W+50){const y=i.y+Math.sin(vt*3+i.x*.02)*4;if(i.k=='toy')toy(i.n,i.x,y,1.2);else if(i.k=='nap')dog('tequila',{x:i.x,y:GY,f:-1,on:true,sleep:1});else item(i.k,i.x,y)}
 for(const e of G.gone)crit(e);for(const e of G.foes)if(e.x>cam-100&&e.x<cam+W+100)crit(e);if(G.boss&&!(G.boss.dead<=0))drawBoss(G.boss);
 if(G.ch){const x=G.ch.x;if(L.chase=='vac'){put('vacuum-angry',x,GY+4+Math.sin(vt*30)*2,290,.34,-1)}else{g.save();g.translate(x,GY-84);g.rotate(vt*5);ball('#e3eefa','#fff',0,0,88,88,4);for(let i=0;i<5;i++)dot('#c6d9ec',Math.cos(i*1.3)*50,Math.sin(i*1.3)*50,13,8,i);put('squirrel-walk1',52,30,60,.4);g.restore()}}
 if(G.tk)tequila(G.tk,G.boss);{const v=Math.round(G.tk?0:G.tq/NEED*100);if(v!==tqv){tqv=v;$('tq').style.setProperty('--v',v+'%');$('tq').classList.toggle('ready',v>=100)}}
 const win=G.win,other=P.dog=='cooper'?'jigsaw':'cooper',me={...P,x:P.x+P.w/2,y:P.y+P.h,win,m:Math.abs(P.vx)>20,sleep:P.idle>7,big:P.mega>0?1.75:1},pw=P.cone?'cone':P.pow;
 dog(other,{...G.q[0],win,vy:0,sleep:P.idle>7},S.wear[other]);
 if(!(P.inv>0&&P.hurt<=0&&mode=='play'&&!win&&P.zoom<=0&&P.mega<=0&&Math.sin(vt*36)>.35)){if(P.zoom>0||disco){dot(`hsla(${vt*400%360},95%,70%,.38)`,me.x,me.y-P.h/2,P.h,P.h*.8);if(P.zoom>0){g.globalAlpha=.3;dog(P.dog,{...me,x:me.x-P.f*30,m:1},S.wear[P.dog],pw);g.globalAlpha=1}}dog(P.dog,me,S.wear[P.dog],pw);if(P.cone&&P.pow=='beanie'){}if(P.pow=='ball')put('item-ball',me.x-P.f*4,me.y-P.h-22+Math.sin(vt*5)*3,20)}
 if(P.mag>0)shape(0,()=>el(me.x,me.y-30,60+Math.sin(vt*8)*8),1.5);
 const left=[['zoom',7,'#ff5fa2'],['mega',8,'#ffc93c'],['mag',16,'#e5483a']].filter(q=>P[q[0]]>0);left.forEach(([k,m,c],i)=>{const y=me.y-P.h*(P.mega>0?1.9:1)-34-i*12;shape('#fff',()=>rr(me.x-30,y,60,9,4),2);g.fillStyle=c;g.fillRect(me.x-28,y+2,56*Math.min(1,P[k]/m),5)});
 for(const s of G.shots)shot(s);for(const p of parts){g.globalAlpha=Math.min(1,p.l*2.5);shape(p.c,()=>el(p.x,p.y,p.r),1.5)}g.globalAlpha=1;
 g.font='400 24px "Lilita One",sans-serif';g.textAlign='center';for(const q of texts){g.globalAlpha=Math.min(1,q.l*2.5);g.lineWidth=6;g.strokeStyle=INK;g.strokeText(q.s,q.x,q.y-(.9-q.l)*50);g.fillStyle='#fff';g.fillText(q.s,q.x,q.y-(.9-q.l)*50)}g.globalAlpha=1;g.restore()}

// ---------- input ----------
const KM={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',ArrowDown:'down',KeyS:'down',KeyX:'spin',KeyJ:'spin',KeyK:'spin',ShiftLeft:'swap',ShiftRight:'swap',KeyC:'swap',KeyZ:'skill',KeyL:'skill',KeyT:'teq'},CODE='ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight KeyB KeyA'.split(' ');let typed=[];
addEventListener('keydown',e=>{typed=[...typed,e.code].slice(-10);if(typed.join()==CODE.join()){disco=!disco;snd('life');toast(disco?'Rainbow dogs!':'Back to normal')}const k=KM[e.code];if(mode=='play'&&k){e.preventDefault();if(!e.repeat){if(k=='teq')callTeq();else press(k,1)}}else if(e.code=='KeyP'||e.code=='Escape')pause()});
addEventListener('keyup',e=>{const k=KM[e.code];if(k&&G&&k!='swap'&&k!='spin'&&k!='teq')press(k,0)});
const fingers=new Map(),pad=$('pad');
function setF(id,k){const was=fingers.get(id);if(was===k)return;if(k)fingers.set(id,k);else fingers.delete(id);const held=[...fingers.values()];if(was&&!held.includes(was)&&was!='swap'&&was!='spin')press(was,0);if(k)press(k,1);pad.querySelectorAll('.key').forEach(b=>b.classList.toggle('on',held.includes(b.dataset.k)))}
pad.addEventListener('pointerdown',e=>{e.preventDefault();audio();const b=e.target.closest('.key');if(b){try{b.releasePointerCapture(e.pointerId)}catch(x){}setF(e.pointerId,b.dataset.k)}});
addEventListener('pointermove',e=>{const c=fingers.get(e.pointerId);if(c!='left'&&c!='right')return;const k=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.key')?.dataset.k;if(k=='left'||k=='right')setF(e.pointerId,k)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>setF(e.pointerId,null));addEventListener('contextmenu',e=>e.preventDefault());
function letGo(){for(const id of[...fingers.keys()])fingers.delete(id);pad.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));keys.left=keys.right=keys.jump=keys.down=keys.skill=0}
function pause(){if(mode=='play'&&!G.win){mode='pause';card('Paused',touch?'Hold Bounce with Cooper to spring higher and off walls. Hold Roll with Jigsaw to bowl over enemies. Down digs, or belly flops in the air.':'Arrows run and jump. X spins. Hold Z for each dog\'s special skill. Down digs and belly flops. Shift swaps dogs.','Keep playing',pause,'World map',map)}else if(mode=='pause'){mode='play';ui('hud pad');hud()}}
let tqv=-1;$('tq').addEventListener('pointerdown',e=>{e.preventDefault();audio();if(mode=='play'){if(G.tq<NEED&&!G.tk)toast('Collect more to call Tequila');callTeq()}});$('pause').onclick=e=>{e.currentTarget.blur();pause()};$('mute2').onclick=()=>{S.mute=!S.mute;store();audio();$('mute2').textContent=S.mute?'Sound: off':'Sound: on'};
$('play').onclick=()=>{audio();snd('bark');if(!S.intro){S.intro=1;store();story(INTRO,map)}else map()};$('again').onclick=()=>{audio();story(INTRO,toTitle)};$('capn').onclick=nextScene;$('caps').onclick=()=>{scene.i=99;nextScene()};
$('toShelf').onclick=()=>{audio();shelf()};$('fromShelf').onclick=map;$('home').onclick=toTitle;$('diff').onclick=()=>{S.easy=!S.easy;store();$('diff').textContent=S.easy?'Puppy mode':'Big Dog mode'};
$('c').addEventListener('pointerdown',()=>{});let sunT=0,dogT=0;$('title').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;audio();const x=e.clientX/innerWidth,y=e.clientY/innerHeight;if(x>.66&&y<.45){if(++sunT%3==0){egg=!egg;snd('life')}}else if(y>.4){snd('bark');if(++dogT%7==0){disco=!disco;snd('life');toast(disco?'Rainbow dogs!':'Back to normal')}}});
function toTitle(){mode='title';G=null;$('again').hidden=!S.intro;$('play').textContent=S.open||S.lv[0]?'Keep going':'Play';ui('title')}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='play')pause()});addEventListener('blur',letGo);

// ---------- loop ----------
let last=0,acc=0;
function frame(n){const d=Math.min(.05,(n-last)/1000||0);last=n;if(!window.__manual){vt+=d;if(scene)scene.t+=d;shake=Math.max(0,shake-d);for(const p of parts){p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=700*d;p.l-=d}parts=parts.filter(p=>p.l>0);for(const q of texts)q.l-=d;texts=texts.filter(q=>q.l>0);
 if(G&&G.win&&Math.random()<d*16)puff(G.P.x+Math.random()*220-90,G.P.y-50,1,[['#ffc93c','#e5483a','#4aa3e0','#7ac74f'][Math.random()*4|0]]);
 if(mode=='play'){acc+=d;while(acc>=1/120&&mode=='play'){tick(1/120);acc-=1/120}}music()}draw();requestAnimationFrame(frame)}
const boot=s=>Promise.race([Promise.all(loads),new Promise(r=>setTimeout(r,9000))]).then(()=>{toTitle();if(s&&s.i!=null){load(s.i);G.ck=s.ck;G.ckOn=s.on;G.safe=s.ck;G.bis=s.bis;G.pc=s.pc;spawn(s.ck);hud();pause()}requestAnimationFrame(frame)});
const hot=window.claude?.hot;hot?.snapshot?.(()=>G&&(mode=='play'||mode=='pause')&&!G.win?{i:L.i,ck:G.ck,on:G.ckOn,bis:G.bis,pc:G.pc}:{});
hot?.ready?hot.ready(boot):boot(hot?.data);
