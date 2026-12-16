import * as THREE from 'three';
import {WEAPONS,RC,buildGun} from './js/weapons.js';
import {load,save} from './js/saveSystem.js';
import * as A from './js/audio.js';
import buildMap,{areaName} from './js/map.js';
import {clamp,resolve} from './js/collision.js';
import {makeQueue} from './js/waveSystem.js';
import {need as needL} from './js/levelSystem.js';
const $=id=>document.getElementById(id),S=load(),TOUCH='ontouchstart' in window;
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:false});
const setQ=()=>R.setPixelRatio(S.q==='high'?Math.min(devicePixelRatio,2):.7);setQ();R.setSize(innerWidth,innerHeight);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070a14);scene.fog=new THREE.FogExp2(0x0b1020,.03);
const cam=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,300);cam.rotation.order='YXZ';scene.add(cam);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
scene.add(new THREE.HemisphereLight(0x5577aa,0x111122,.7));const moonL=new THREE.DirectionalLight(0x8899dd,.9);moonL.position.set(-30,60,-80);scene.add(moonL);
const moon=new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:0xeef2ff,fog:false}));moon.position.set(-10,60,-150);scene.add(moon);
const {statics,mat,SP}=buildMap(scene,S);
// ---------- PLAYER / WEAPON ----------
const P={pos:new THREE.Vector3(0,0,45),vy:0,hp:100,yaw:0,pitch:0,rl:0,max:100};let state='menu',keys={},JX=0,JY=0,firing=false,sprint=false,nextFire=0,kick=0,flash=0,stepT=0,ammo={},curW=null,tracerT=0;
const wById=id=>WEAPONS.find(w=>w.id===id),holder=new THREE.Group();cam.add(holder);holder.position.set(.22,-.2,-.45);
const mf=new THREE.PointLight(0xffaa55,0,10);mf.position.set(.2,-.1,-1);cam.add(mf);
const tracer=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,1),new THREE.MeshBasicMaterial({color:0xffe080}));tracer.visible=false;scene.add(tracer);
function setWeapon(id){curW=wById(id);holder.clear();const g=buildGun(curW);holder.add(g);const f=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0xffcc66}));f.position.z=-curW.len-.05;f.visible=false;f.name='mf';holder.add(f);P.rl=0;if(!ammo[id])ammo[id]={mag:curW.mag,res:id==='pistol'?Infinity:curW.mag*4};$('wname').textContent=curW.name.toUpperCase()}
function reload(){const a=ammo[curW.id];if(P.rl>0||a.mag===curW.mag||a.res<=0)return;P.rl=curW.rl;A.reload()}
// ---------- ZOMBIES ----------
const T={normal:{hp:60,sp:2.2,c:0xb86f3a,coin:10,dmg:8,sc:1},worker:{hp:80,sp:2.2,c:0xff8c1a,coin:15,dmg:9,sc:1,hat:'cone'},police:{hp:100,sp:2.4,c:0x1c3d8f,coin:20,dmg:10,sc:1,hat:'cap'},doctor:{hp:90,sp:2.3,c:0xf0e4f0,coin:20,dmg:9,sc:1,hat:'nurse'},soldier:{hp:140,sp:2.5,c:0x4b5a2a,coin:30,dmg:12,sc:1,hat:'helm'},fast:{hp:50,sp:4.8,c:0x18b5c9,coin:25,dmg:7,sc:.95,eye:0x18f0ff},big:{hp:420,sp:1.5,c:0x5a4a5a,coin:50,dmg:26,sc:1.6,eye:0xffee00},elite:{hp:320,sp:3.1,c:0x2a1a5a,coin:100,dmg:18,sc:1.15,hat:'hood',eye:0x88ff00},boss:{hp:2500,sp:2.4,c:0x7a1010,coin:250,dmg:40,sc:2.4,eye:0xff0000,hat:'helm'}};
const Z=[],skin=mat(0x7fae7a),dark=mat(0x2a2a33);
function part(w,h,d,x,y,z,m,pv=0){const g=new THREE.BoxGeometry(w,h,d);g.translate(0,-pv,0);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o}
function makeZ(type){const t=T[type],g=new THREE.Group(),sm=mat(t.c),hm=mat(0x7fae7a),fl=[sm,hm];
const legL=part(.28,.8,.3,-.2,.8,0,dark,.4),legR=part(.28,.8,.3,.2,.8,0,dark,.4),tor=part(.7,.8,.4,0,1.2,0,sm);
const head=part(.6,.6,.6,0,1.9,0,hm),armL=part(.25,.7,.25,-.5,1.55,0,hm,.3),armR=part(.25,.7,.25,.5,1.55,0,hm,.3);armL.rotation.x=armR.rotation.x=-1.4;
const eyeM=new THREE.MeshBasicMaterial({color:t.eye||0xff2222});[-.15,.15].forEach(x=>{const e=new THREE.Mesh(new THREE.BoxGeometry(.14,.1,.05),eyeM);e.position.set(x,1.95,.31);g.add(e)});
const hat=(geo,c,y)=>{const h=new THREE.Mesh(geo,mat(c));h.position.set(0,y,0);g.add(h)};
if(t.hat==='cone')hat(new THREE.ConeGeometry(.28,.5,8),0xff7a00,2.45);if(t.hat==='cap')hat(new THREE.BoxGeometry(.66,.18,.66),0x102060,2.28);if(t.hat==='nurse')hat(new THREE.BoxGeometry(.64,.2,.64),0xffffff,2.28);
if(t.hat==='helm')hat(new THREE.BoxGeometry(.68,.25,.68),0x3a4a22,2.28);if(t.hat==='hood')hat(new THREE.BoxGeometry(.75,.75,.75),0x3a2a7a,1.92);
g.add(legL,legR,tor,head,armL,armR);g.scale.setScalar(t.sc);scene.add(g);return{g,legL,legR,armL,armR,head,fl}}
function spawn(type){let p,tries=0;do{const s=SP[Math.random()*SP.length|0];p=new THREE.Vector3(s[0]+(Math.random()-.5)*4,0,s[1]+(Math.random()-.5)*4)}while(Math.hypot(p.x-P.pos.x,p.z-P.pos.z)<28&&++tries<20);
const t=T[type],m=makeZ(type),sc=1+.12*(wv.n-1);m.g.position.copy(p);Z.push({type,t,m,g:m.g,hp:t.hp*sc,sp:t.sp*Math.min(1.7,1+.03*(wv.n-1)),dead:false,cd:0,flash:0,ph:Math.random()*6,tt:0,r:.45*t.sc});m.g.userData.z=Z[Z.length-1]}
function updZ(z,dt){const g=z.g;if(z.dead){z.tt+=dt;g.rotation.x=-Math.min(z.tt*3,1.57);g.position.y=-Math.min(z.tt,1.5)*.1;if(z.tt>1.8){scene.remove(g);Z.splice(Z.indexOf(z),1)}return}
const dx=P.pos.x-g.position.x,dz=P.pos.z-g.position.z,d=Math.hypot(dx,dz),reach=1.3*z.t.sc;z.ph+=dt*z.sp*2.6;g.rotation.y=Math.atan2(dx,dz);
const m=z.m;if(d>reach){g.position.x+=dx/d*z.sp*dt;g.position.z+=dz/d*z.sp*dt;for(const o of Z)if(o!==z&&!o.dead){const ex=g.position.x-o.g.position.x,ez=g.position.z-o.g.position.z,e=Math.hypot(ex,ez);if(e<.9&&e>.01){g.position.x+=ex/e*dt*2;g.position.z+=ez/e*dt*2}}resolve(g.position,z.r);const s=Math.sin(z.ph);m.legL.rotation.x=s*.7;m.legR.rotation.x=-s*.7;m.armL.rotation.x=m.armR.rotation.x=-1.4+Math.sin(z.ph*.5)*.15;m.head.rotation.z=Math.sin(z.ph*.5)*.1}
else{z.cd-=dt;const a=Math.sin(z.cd*10);m.armL.rotation.x=m.armR.rotation.x=-1.4+Math.max(0,a)*1.0;if(z.cd<=0){z.cd=1;hurtP(z.t.dmg)}}
z.flash-=dt;const f=z.flash>0?1:0;z.m.fl.forEach(x=>{x.emissive.setHex(f?0xff2222:0);x.emissiveIntensity=f});g.rotation.x=z.flash>0?-.25:0;
if(d<30&&Math.random()<dt*.05)A.growl()}
// ---------- COMBAT ----------
const ray=new THREE.Raycaster(),V=new THREE.Vector3();
function fire(){if(state!=='play'||P.rl>0)return;const now=performance.now()/1e3,w=curW,a=ammo[w.id];if(now<nextFire)return;if(a.mag<=0){reload();return}
nextFire=now+1/w.rate;a.mag--;A.shot(w);kick=.07+(w.dmg>60?.1:0);flash=.06;P.pitch+=w.dmg>60?.02:.004;
const gz=Z.filter(z=>!z.dead).map(z=>z.g);let end=new THREE.Vector3();
for(let i=0;i<(w.pel||1);i++){const sp=w.spread||.003;V.set((Math.random()-.5)*sp*2,(Math.random()-.5)*sp*2,-1).applyQuaternion(cam.quaternion).normalize();ray.set(cam.position,V);ray.far=120;
const sh=ray.intersectObjects(statics,false)[0],zh=ray.intersectObjects(gz,true)[0];let dist=sh?sh.distance:120;
if(zh&&zh.distance<dist){dist=zh.distance;let o=zh.object;while(o&&!o.userData.z)o=o.parent;if(o)hurtZ(o.userData.z,w.dmg)}end.copy(cam.position).addScaledVector(V,dist)}
const s=holder.localToWorld(new THREE.Vector3(0,0,-w.len)),dv=end.clone().sub(s),l=dv.length();tracer.position.copy(s).addScaledVector(dv,.5);tracer.scale.z=l;tracer.lookAt(end);tracer.material.color.setHex(w.a);tracer.visible=true;tracerT=.04;
if(a.mag<=0&&a.res>0)reload()}
function hurtZ(z,d){if(z.dead)return;z.hp-=d;z.flash=.12;A.hit();const h=$('hm');h.style.opacity=1;setTimeout(()=>h.style.opacity=0,80);if(z.hp<=0)kill(z)}
function kill(z){z.dead=true;z.tt=0;S.kills++;S.coins+=z.t.coin;S.exp+=z.t.coin;pop('+'+z.t.coin+' COINS');A.coin();while(S.exp>=need()){S.exp-=need();S.level++;S.coins+=100;P.hp=P.max;toast('LEVEL UP! '+S.level+'<br><small>+100 COINS</small>')}save(S)}
const need=()=>needL(S);
function hurtP(d){if(state!=='play')return;P.hp-=d;A.hurt();$('dmg').style.opacity=1;if(P.hp<=0){P.hp=0;over()}}
function pop(t){const e=document.createElement('div');e.textContent=t;$('pops').appendChild(e);setTimeout(()=>e.remove(),1200)}
let tt;function toast(h){const e=$('toast');e.innerHTML=h;e.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>e.style.opacity=0,2200)}
// ---------- WAVES ----------
const wv={n:0,phase:'cd',t:3,queue:[],sp:0};

function updWave(dt){const alive=Z.filter(z=>!z.dead).length;
if(wv.phase==='cd'){wv.t-=dt;if(wv.t<=0){wv.n++;wv.queue=makeQueue(wv.n);wv.phase='go';toast('NEW WAVE '+wv.n)}}
else{wv.sp-=dt;if(wv.queue.length&&wv.sp<=0&&alive<22){spawn(wv.queue.pop());wv.sp=.7}
if(!wv.queue.length&&!alive){const r=50+wv.n*20;S.coins+=r;S.best=Math.max(S.best,wv.n);save(S);toast('WAVE COMPLETED<br><small>+'+r+' COINS</small>');wv.phase='cd';wv.t=6;Object.keys(ammo).forEach(k=>{const w=wById(k);ammo[k].res=k==='pistol'?Infinity:Math.max(ammo[k].res,w.mag*4)});P.hp=Math.min(P.max,P.hp+30)}}}
// ---------- HUD ----------
function hud(){const a=ammo[curW.id];$('lvl').textContent=S.level;$('hp').style.width=P.hp/P.max*100+'%';$('xp').style.width=S.exp/need()*100+'%';$('wave').textContent=Math.max(1,wv.n);$('rem').textContent=wv.queue.length+Z.filter(z=>!z.dead).length;
$('area').textContent=areaName(P.pos.x,P.pos.z);$('cd').textContent=wv.phase==='cd'?'NEXT WAVE IN '+Math.ceil(wv.t):'';$('coins').textContent=S.coins;$('kills').textContent=S.kills;$('mag').textContent=a.mag;$('res').textContent=a.res===Infinity?'∞':a.res;$('rl').style.width=P.rl>0?(1-P.rl/curW.rl)*100+'%':'0'}
// ---------- LOOP ----------
const clock=new THREE.Clock();let hudT=0;
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);
if(state==='play'){
const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-JY,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+JX,l=Math.hypot(f,r)||1,spd=(sprint||keys.ShiftLeft)?8:5,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
P.pos.x+=((-sy)*f+cy*r)/Math.max(1,l)*spd*dt;P.pos.z+=((-cy)*f+(-sy)*r)/Math.max(1,l)*spd*dt;
P.vy-=18*dt;P.pos.y+=P.vy*dt;if(P.pos.y<=0){P.pos.y=0;P.vy=0}resolve(P.pos,.5);
if((f||r)&&P.pos.y===0){stepT-=dt*spd;if(stepT<=0){A.step();stepT=2.2}}
cam.position.set(P.pos.x,P.pos.y+1.7+(f||r?Math.sin(performance.now()/130)*.03:0),P.pos.z);cam.rotation.set(clamp(P.pitch,-1.4,1.4),P.yaw,0);
if(firing&&(curW.auto||!fired)){fire();fired=true}
kick*=.85;holder.position.z=-.45+kick;holder.rotation.x=kick*1.5;flash-=dt;holder.getObjectByName('mf').visible=flash>0;mf.intensity=flash>0?30:0;tracerT-=dt;if(tracerT<=0)tracer.visible=false;
if(P.rl>0){P.rl-=dt;if(P.rl<=0){const a=ammo[curW.id],n=Math.min(curW.mag-a.mag,a.res);a.mag+=n;a.res-=n}}
$('dmg').style.opacity=Math.max(0,+$('dmg').style.opacity-dt*1.2);
Z.slice().forEach(z=>updZ(z,dt));updWave(dt);hudT-=dt;if(hudT<=0){hud();hudT=.08}}
else if(state!=='play')for(const z of Z.slice())z.dead&&updZ(z,0);
R.render(scene,cam)}
let fired=false;
// ---------- STATE / MENUS ----------
const scr=id=>{document.querySelectorAll('.scr').forEach(e=>e.classList.add('hide'));if(id)$(id).classList.remove('hide')};
function begin(){A.init();A.ambient();Z.forEach(z=>scene.remove(z.g));Z.length=0;Object.assign(P,{hp:100,vy:0,yaw:0,pitch:0,rl:0});P.pos.set(0,0,45);ammo={};wv.n=0;wv.phase='cd';wv.t=3;wv.queue=[];setWeapon(S.eq);scr();$('hud').classList.remove('hide');if(TOUCH)$('touch').classList.remove('hide');state='play';lock()}
const lock=()=>{if(!TOUCH)$('c').requestPointerLock?.()};
function pause(){if(state!=='play')return;state='pause';firing=false;scr('pause');document.exitPointerLock?.()}
function over(){state='over';document.exitPointerLock?.();S.best=Math.max(S.best,wv.n-1);save(S);$('overT').innerHTML='Wave dicapai: '+wv.n+'<br>Total kills: '+S.kills+'<br>Coins: '+S.coins;scr('over')}
function menu(){state='menu';$('hud').classList.add('hide');$('touch').classList.add('hide');scr('menu')}
// ---------- SHOP ----------
const icons={};function mkIcons(){const r=new THREE.WebGLRenderer({alpha:true,preserveDrawingBuffer:true});r.setSize(200,110);const s=new THREE.Scene();s.add(new THREE.AmbientLight(0xffffff,2));const d=new THREE.DirectionalLight(0xffffff,3);d.position.set(1,2,3);s.add(d);const c=new THREE.PerspectiveCamera(28,200/110,.1,20);c.position.set(0,.05,3.4);
WEAPONS.forEach(w=>{const g=buildGun(w);g.rotation.y=-Math.PI/2;g.position.x=-.0;g.position.z=0;const gp=new THREE.Group();gp.add(g);g.position.x=w.len/2;s.add(gp);c.lookAt(0,0,0);r.render(s,c);icons[w.id]=r.domElement.toDataURL();s.remove(gp)});r.dispose();r.forceContextLoss()}
let shopBack='menu',onlyOwned=false;
function shop(back,own){shopBack=back;onlyOwned=own;scr('shop');drawShop()}
function drawShop(){$('sCoins').textContent=S.coins;const box=$('cards');box.innerHTML='';WEAPONS.forEach(w=>{const own=S.owned.includes(w.id);if(onlyOwned&&!own)return;const eq=S.eq===w.id,c=document.createElement('div');c.className='card';c.style.setProperty('--rc',RC[w.rar]);
c.innerHTML=`<img src="${icons[w.id]}"><h4>${w.name}</h4><b style="color:${RC[w.rar]}">${w.rar}</b><div>DMG ${w.dmg}${w.pel?'×'+w.pel:''} • ${w.rate}/s • MAG ${w.mag}</div><div class="coin">● ${w.price||'FREE'}</div><div>${eq?'EQUIPPED':own?'OWNED':'LOCKED'}</div>`;
const b=document.createElement('button');if(own){b.textContent=eq?'EQUIPPED':'EQUIP';b.disabled=eq;b.onclick=()=>{S.eq=w.id;save(S);if(state==='pause')setWeapon(w.id);drawShop()}}else{b.textContent='BUY';b.disabled=S.coins<w.price;b.onclick=()=>{if(S.coins<w.price)return;S.coins-=w.price;S.owned.push(w.id);save(S);drawShop()}}c.appendChild(b);box.appendChild(c)})}
function stats(){$('statT').innerHTML=`Level: ${S.level}<br>EXP: ${S.exp}/${need()}<br>Total Kills: ${S.kills}<br>Coins: ${S.coins}<br>Highest Wave: ${S.best}<br>Weapons: ${S.owned.length}/10`;scr('stats')}
// ---------- INPUT ----------
$('mPlay').onclick=begin;$('oAgain').onclick=begin;$('mShop').onclick=()=>{A.init();shop('menu',false)};$('mInv').onclick=()=>shop('menu',true);$('mStats').onclick=stats;$('mSet').onclick=()=>scr('set');
$('shopX').onclick=()=>shopBack==='pause'?scr('pause'):menu();document.querySelectorAll('.back').forEach(b=>b.onclick=()=>state==='pause'?scr('pause'):menu());
$('pRes').onclick=()=>{scr();state='play';lock()};$('pShop').onclick=()=>shop('pause',false);$('pMenu').onclick=menu;$('oMenu').onclick=menu;$('bP').ontouchstart=pause;
$('q').value=S.q;$('vol').value=S.vol;A.setVol(S.vol);$('q').onchange=e=>{S.q=e.target.value;setQ();save(S)};$('vol').oninput=e=>{S.vol=+e.target.value;A.setVol(S.vol);save(S)};
addEventListener('keydown',e=>{keys[e.code]=true;if(state!=='play')return;if(e.code==='KeyR')reload();if(e.code==='Space')jump()});addEventListener('keyup',e=>keys[e.code]=false);
const jump=()=>{if(P.pos.y===0)P.vy=6.5};
$('c').addEventListener('mousedown',e=>{if(state==='play'&&!document.pointerLockElement)lock();firing=true;fired=false});addEventListener('mouseup',()=>firing=false);
addEventListener('mousemove',e=>{if(state==='play'&&document.pointerLockElement){P.yaw-=e.movementX*.0022;P.pitch-=e.movementY*.0022}});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='play')pause()});
if(TOUCH){const js=$('joy'),kn=$('knob');let jid=null,jc;const mv=t=>{let dx=(t.clientX-jc.x)/50,dy=(t.clientY-jc.y)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}JX=dx;JY=dy;kn.style.transform=`translate(${dx*40}px,${dy*40}px)`};
js.addEventListener('touchstart',e=>{const t=e.changedTouches[0];jid=t.identifier;const r=js.getBoundingClientRect();jc={x:r.left+65,y:r.top+65};mv(t)});
let lid=null,lx,ly;$('look').addEventListener('touchstart',e=>{const t=e.changedTouches[0];lid=t.identifier;lx=t.clientX;ly=t.clientY});
document.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===jid)mv(t);if(t.identifier===lid&&state==='play'){P.yaw-=(t.clientX-lx)*.006;P.pitch-=(t.clientY-ly)*.006;lx=t.clientX;ly=t.clientY}}},{passive:true});
document.addEventListener('touchend',e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;JX=JY=0;kn.style.transform=''}if(t.identifier===lid)lid=null}});
const hold=(id,on,off)=>{$(id).addEventListener('touchstart',e=>{e.preventDefault();on()});$(id).addEventListener('touchend',off||(()=>{}))};
hold('bF',()=>{firing=true;fired=false},()=>firing=false);hold('bR',reload);hold('bJ',jump);hold('bS',()=>sprint=!sprint)}
mkIcons();setWeapon(S.eq);scr('menu');frame();
