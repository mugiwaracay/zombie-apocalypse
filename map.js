import * as THREE from 'three';
import {cols} from './collision.js';
export function areaName(x,z){if(z<-45)return'POLICE CHECKPOINT';if(z>60)return'UNDERGROUND ENTRANCE';if(x<-14&&z>30)return'PARKING AREA';if(Math.abs(x)>14&&z>-13&&z<-2&&x<0||x>14&&z>-9&&z<3)return'DARK ALLEY';if(x>9&&x<14&&Math.abs(z-4)<6)return'BUS STOP';if(x>12&&z>-36&&z<-9)return'ABANDONED HOTEL';if(x>14&&z>3&&z<28)return'ABANDONED APARTMENT';return'MAIN STREET'}
export default function buildMap(scene,S){
// ---------- MAP ----------
const statics=[];
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
function box(w,h,d,x,y,z,m,col=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);statics.push(o);if(col)cols.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});return o}
const wc=document.createElement('canvas');wc.width=wc.height=64;{const x=wc.getContext('2d');x.fillStyle='#3a3d44';x.fillRect(0,0,64,64);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=Math.random()<.2?'#ffd98a':'#0b0e14';x.fillRect(i*16+4,j*16+4,8,9)}}
const WT=new THREE.CanvasTexture(wc);WT.wrapS=WT.wrapT=THREE.RepeatWrapping;WT.colorSpace=THREE.SRGBColorSpace;
function bld(x,z,w,d,h,c=0x8a8a88){const t=WT.clone();t.needsUpdate=true;t.repeat.set(Math.max(w,d)/6,h/6);box(w,h,d,x,h/2,z,mat(c,{map:t,emissiveMap:t,emissive:0x777777,emissiveIntensity:.5}))}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat(0x14171d,{roughness:.25,metalness:.3}));ground.rotation.x=-Math.PI/2;scene.add(ground);
box(1,.2,150,-8,.1,0,mat(0x555559),false);box(1,.2,150,8,.1,0,mat(0x555559),false);
const st=new THREE.InstancedMesh(new THREE.BoxGeometry(.3,.02,3),new THREE.MeshBasicMaterial({color:0xcccccc}),24),dm=new THREE.Object3D();
for(let i=0;i<24;i++){dm.position.set(0,.03,-68+i*6);dm.updateMatrix();st.setMatrixAt(i,dm.matrix)}scene.add(st);
bld(-24,-55,20,24,26);bld(-24,-25,20,24,34,0x777780);bld(-24,12,20,28,30);   // kiri (gang gelap di z -13..-2)
bld(24,-50,22,26,30);bld(24,-22,22,26,38,0x55524e);bld(24,15,22,24,36,0x6a645c);bld(24,45,22,24,24); // kanan: hotel, apartemen
bld(0,-82,70,10,44,0x606068);                                                    // ujung jalan
box(36,6,.5,-24,3,38,mat(0x666a70),true).material.wireframe=false;               // pagar area parkir
box(.5,3,22,-14,1.5,52,mat(0x555a60));
const neon=new THREE.Mesh(new THREE.BoxGeometry(.4,6,1.4),new THREE.MeshBasicMaterial({color:0xff2230}));neon.position.set(12.6,14,-22);scene.add(neon);
const nl=new THREE.PointLight(0xff2230,60,30);nl.position.set(11,14,-22);scene.add(nl);
function car(x,z,r,c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(2,.8,4.2),mat(c));b.position.y=.7;const t=new THREE.Mesh(new THREE.BoxGeometry(1.7,.7,2.2),mat(0x222428));t.position.y=1.4;g.add(b,t);g.position.set(x,0,z);g.rotation.y=r;scene.add(g);statics.push(b,t);const s=Math.abs(Math.sin(r))*1.1+1;cols.push({x0:x-(Math.abs(Math.sin(r))>.5?2.2:1.1),x1:x+(Math.abs(Math.sin(r))>.5?2.2:1.1),z0:z-(Math.abs(Math.sin(r))>.5?1.1:2.2),z1:z+(Math.abs(Math.sin(r))>.5?1.1:2.2)})}
car(-5,20,.1,0x6a3a20);car(5,-10,-.2,0x333a4a);car(-22,45,0,0x7a2a20);car(-22,52,0,0x30363a);car(-30,46,1.57,0x555555);car(3,-35,1.2,0x5a4a30);
function barrier(x,z,w){box(w,1,.6,x,.5,z,mat(0xb89a1a))}
barrier(-4.5,-50,5);barrier(4.5,-50,5);barrier(-2,-52,3);barrier(-6,12,3);   // checkpoint polisi
// halte bus
box(.2,3,.2,9.5,1.5,2,mat(0x222)); box(.2,3,.2,9.5,1.5,6,mat(0x222)); box(3.5,.2,5,10.5,3,4,mat(0x222),false); box(.6,.6,3,10.5,.4,4,mat(0x4a3a2a));
// pintu bawah tanah
box(10,8,.5,0,4,70,mat(0x080a0e));box(5,4,.2,0,2,69.6,new THREE.MeshBasicMaterial({color:0x000}),false);box(6,.4,1,0,4.3,69.4,mat(0xffa500,{emissive:0xffa500}),false);
const bush=box(2,1,1,12.5,.5,8,mat(0x1d3a1d),false);
// lampu jalan
[-40,-10,22,50].forEach((z,i)=>{[[-7,1],[7,-1]].forEach(([x,s])=>{box(.2,7,.2,x,3.5,z,mat(0x222),false);const h=new THREE.Mesh(new THREE.BoxGeometry(1.2,.2,.5),new THREE.MeshBasicMaterial({color:0xfff0c0}));h.position.set(x-s*.7,7,z);scene.add(h);
if(i%2==(x<0?0:1)&&S.q==='high'){const l=new THREE.PointLight(0xffe6a0,22,18);l.position.set(x-s*.7,6.6,z);scene.add(l)}})});

{const c=document.createElement('canvas');c.width=128;c.height=96;const x=c.getContext('2d');x.fillStyle='#a01820';x.fillRect(0,0,128,96);x.fillStyle='#fff';x.font='bold 34px Impact,Arial';x.textAlign='center';x.fillText('KEEP',64,40);x.fillText('OUT',64,80);const sg=new THREE.Mesh(new THREE.PlaneGeometry(3,2.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sg.position.set(-13.9,3,-20);sg.rotation.y=Math.PI/2;scene.add(sg)}
[[-10.5,30],[11.5,-4],[-10.5,-45]].forEach(([x,z])=>{box(.5,5,.5,x,2.5,z,mat(0x2a2018));[[.6,4,.7],[-.7,3.2,-.5],[.3,4.8,-.8]].forEach(([a,y,b])=>box(.15,.15,1.6,x+a,y,z+b,mat(0x2a2018),false).rotation.set(.4*a,b,.5))});
const tr=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.05,.35),mat(0xbbbbaa),60);for(let i=0;i<60;i++){dm.position.set((Math.random()-.5)*14,.04,(Math.random()-.5)*130);dm.rotation.y=Math.random()*6;dm.updateMatrix();tr.setMatrixAt(i,dm.matrix)}scene.add(tr);
const SP=[[0,-66],[0,66],[-22,-8],[22,-3],[-20,48],[-10,-45],[10,30],[-28,-8]];

return {statics,mat,SP}}
