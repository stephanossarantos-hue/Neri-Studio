(()=>{'use strict';
const T=typeof THREE!=='undefined'?THREE:null;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),D2R=Math.PI/180;

/* ---------- icons (16x16) ---------- */
const sv=b=>`<svg viewBox="0 0 16 16">${b}</svg>`,K='stroke="#1a1a1a" stroke-width=".7"';
const IC={
part:sv(`<path d="M8 1.5l6 3v7l-6 3-6-3v-7z" fill="#b9bdc2" ${K}/><path d="M2 4.5l6 3 6-3M8 7.5v7" fill="none" ${K}/>`),
ball:sv(`<circle cx="8" cy="8" r="6.3" fill="#b9bdc2" ${K}/><ellipse cx="6" cy="5.5" rx="2" ry="1.3" fill="#fff" opacity=".6"/>`),
wedge:sv(`<path d="M2 12.5V6l8-3.5 4 2v8z" fill="#b9bdc2" ${K}/><path d="M2 6l4 2v4.5" fill="none" ${K}/>`),
cyl:sv(`<path d="M3 4v8c0 1.5 2.2 2.5 5 2.5s5-1 5-2.5V4z" fill="#b9bdc2" ${K}/><ellipse cx="8" cy="4" rx="5" ry="2.3" fill="#d8dbde" ${K}/>`),
folder:sv(`<path d="M1.5 3.5h5l1.5 1.5h6.5v8h-13z" fill="#e2b34a" ${K}/>`),
model:sv(`<path d="M8 1.5l6 3v7l-6 3-6-3v-7z" fill="#5b8fd1" ${K}/><path d="M2 4.5l6 3 6-3M8 7.5v7" fill="none" ${K}/>`),
Script:sv(`<rect x="3" y="1.5" width="10" height="13" fill="#e8eaed" ${K}/><path d="M5 5h6M5 8h6M5 11h4" stroke="#1a73e8" stroke-width="1.2"/>`),
LocalScript:sv(`<rect x="3" y="1.5" width="10" height="13" fill="#e8eaed" ${K}/><path d="M5 5h6M5 8h6M5 11h4" stroke="#2e9e4f" stroke-width="1.2"/>`),
ModuleScript:sv(`<rect x="3" y="1.5" width="10" height="13" fill="#e8eaed" ${K}/><path d="M5 5h6M5 8h6M5 11h4" stroke="#9c4fd0" stroke-width="1.2"/>`),
RemoteEvent:sv(`<circle cx="8" cy="8" r="5.5" fill="#e67e22" ${K}/><circle cx="8" cy="8" r="2.2" fill="#fff"/>`),
ScreenGui:sv(`<rect x="2" y="2.5" width="12" height="11" rx="1.5" fill="#4f8ef7" ${K}/><rect x="3.5" y="4" width="9" height="8" fill="#dceaff"/>`),
Frame:sv(`<rect x="2.5" y="3" width="11" height="10" rx="1" fill="#8faadc" ${K}/><rect x="4" y="4.5" width="8" height="7" fill="none" stroke="#fff" stroke-width=".9"/>`),
TextLabel:sv(`<rect x="2" y="3" width="12" height="10" rx="1" fill="#f3f4f6" ${K}/><path d="M4.5 6h7M8 6v5" stroke="#222" stroke-width="1.3"/>`),
Workspace:sv(`<circle cx="8" cy="8" r="6.3" fill="#3b8ee6" ${K}/><path d="M2 8h12M8 1.8c-3 3-3 9 0 12.4M8 1.8c3 3 3 9 0 12.4" fill="none" stroke="#bfe0ff" stroke-width=".8"/>`),
Camera:sv(`<rect x="1.5" y="4.5" width="9" height="7" fill="#aab" ${K}/><path d="M10.5 7l4-2v6l-4-2z" fill="#889" ${K}/>`),
Terrain:sv(`<path d="M1 13l4-7 3 4 2-3 5 6z" fill="#5fae57" ${K}/>`),
Lighting:sv(`<circle cx="8" cy="7" r="3.8" fill="#ffd84a" ${K}/><path d="M6.5 11h3v2.5h-3z" fill="#999" ${K}/>`),
PointLight:sv(`<circle cx="8" cy="8" r="3.5" fill="#ffd84a" ${K}/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M13 3l-1.4 1.4M4.4 11.6L3 13" stroke="#ffd84a"/>`),
Players:sv(`<circle cx="8" cy="5" r="3" fill="#e5b98b" ${K}/><path d="M2.5 14c0-4 2-5.5 5.5-5.5s5.500 1.500 5.500 5.500z" fill="#4a90d9" ${K}/>`),
svc:sv(`<rect x="2" y="2" width="12" height="12" rx="1.500" fill="#6a7686" ${K}/><rect x="5" y="5" width="6" height="6" fill="#c9d2de"/>`),
/* ribbon */
select:sv(`<path d="M4 1.5l8 7.500-3.500.8 2.300 4.500-1.800.9-2.300-4.500L4 13z" fill="#fff" ${K}/>`),
move:sv(`<path d="M8 1l2.500 3H9v3h3V5.500l3 2.500-3 2.500V9H9v3h1.500L8 15l-2.500-3H7V9H4v1.500L1 8l3-2.500V7h3V4H5.500z" fill="#7cc4ff" ${K}/>`),
scale:sv(`<rect x="2" y="7" width="7" height="7" fill="none" stroke="#7cc4ff" stroke-width="1.300"/><path d="M8 8l6-6M9 2h5v5" fill="none" stroke="#7cc4ff" stroke-width="1.300"/>`),
rot:sv(`<path d="M13 8a5 5 0 1 1-2-4" fill="none" stroke="#7cc4ff" stroke-width="1.500"/><path d="M8.500 1.500l3 2.500-3.500 1.500z" fill="#7cc4ff"/>`),
paste:sv(`<rect x="2.500" y="3" width="9" height="11" fill="#c9a66b" ${K}/><rect x="5" y="1.500" width="4" height="3" fill="#888" ${K}/><rect x="7" y="6" width="7" height="8" fill="#eee" ${K}/>`),
copy:sv(`<rect x="2.500" y="2.500" width="7" height="9" fill="#ddd" ${K}/><rect x="6.500" y="5" width="7" height="9" fill="#fff" ${K}/>`),
cut:sv(`<circle cx="4.500" cy="12" r="2" fill="none" stroke="#ddd" stroke-width="1.200"/><circle cx="11.500" cy="12" r="2" fill="none" stroke="#ddd" stroke-width="1.200"/><path d="M5.500 10L11 2M10.500 10L5 2" stroke="#ddd" stroke-width="1.200"/>`),
dup:sv(`<rect x="2" y="2" width="7" height="7" fill="#b9bdc2" ${K}/><rect x="7" y="7" width="7" height="7" fill="#d8dbde" ${K}/>`),
play:sv(`<path d="M4 2l10 6-10 6z" fill="#3fc15a" ${K}/>`),
run:sv(`<path d="M3 2l8 6-8 6z" fill="#3fc15a" ${K}/><rect x="11.500" y="3" width="2" height="10" fill="#3fc15a"/>`),
stop:sv(`<rect x="3" y="3" width="10" height="10" fill="#e5483d" ${K}/>`),
tgl:sv(`<rect x="2" y="3" width="12" height="10" fill="#3a3a3a" stroke="#999"/><rect x="2" y="3" width="12" height="2.500" fill="#999"/>`),
pub:sv(`<path d="M4 11a3 3 0 0 1 .5-6 4 4 0 0 1 7.500.8A2.500 2.500 0 0 1 12 11z" fill="#9fb6d4" ${K}/><path d="M8 14V8M5.500 10.500L8 8l2.500 2.500" stroke="#fff" stroke-width="1.300" fill="none"/>`),
dis:sv(`<rect x="3" y="3" width="10" height="10" rx="2" fill="#555" ${K}/>`)};
const icon=c=>IC[c]||IC.svc;

/* ---------- three.js ---------- */
const cv=$('#c'),vp=$('#vp'),has3D=!!(T&&cv&&cv.getContext);
const ren=has3D?new T.WebGLRenderer({canvas:cv,antialias:true}):null;
const scene=has3D?new T.Scene():null,cam=has3D?new T.PerspectiveCamera(70,1,.2,2000):null;
if(has3D){
 scene.background=new T.Color(0x8fb6e8);scene.fog=new T.Fog(0x8fb6e8,300,900);
 scene.add(new T.HemisphereLight(0xffffff,0x6a6a6a,.75));
 const sun=new T.DirectionalLight(0xffffff,.65);sun.position.set(60,120,40);scene.add(sun);
 cam.rotation.order='YXZ';cam.position.set(24,16,28);
}
let yaw=.72,pitch=-.38;
function resize(){if(!has3D||!vp||!ren||!cam)return;const w=vp.clientWidth,h=vp.clientHeight;if(!w||!h)return;ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
if(vp&&typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(vp);
addEventListener('orientationchange',()=>setTimeout(resize,250));

/* ---------- data model ---------- */
let uid=0,sel=null,tool='select',mode='edit',clip=null,activeDoc='vp';
const MATS={Plastic:[.6,0],SmoothPlastic:[.3,0],Metal:[.3,.8],Neon:[.4,0],Glass:[.1,0],Wood:[.9,0],Concrete:[1,0],Grass:[1,0]};
const SHAPES=['Block','Ball','Cylinder','Wedge'];
const SVC=['Workspace','Players','Lighting','MaterialService','ReplicatedFirst','ReplicatedStorage','ServerScriptService','ServerStorage','StarterGui','StarterPack','StarterPlayer','Teams','SoundService','TextChatService'];
const isPart=n=>n.cls==='Part',isScr=n=>/Script$/.test(n.cls),isGui=n=>n.cls==='ScreenGui'||n.cls==='Frame'||n.cls==='TextLabel',P=[];
const def=c=>c==='Part'?{Color:'#a3a2a5',Material:'Plastic',Transparency:0,Reflectance:0,Anchored:false,CanCollide:true,Shape:'Block',Size:[4,1,2],Position:[0,.5,0],Orientation:[0,0,0],Archivable:true}
 :/Script$/.test(c)?{Disabled:false,Archivable:true,Source:c==='ModuleScript'?'local module = {}\n\nreturn module':'print("Hello world!")'}
 :c==='ScreenGui'?{Enabled:true,ResetOnSpawn:true,Archivable:true}
 :c==='Frame'?{BackgroundColor3:'#2f343d',BackgroundTransparency:0,Size:[200,120],Position:[16,16],Visible:true,Archivable:true}
 :c==='TextLabel'?{Text:'Label',TextColor3:'#ffffff',BackgroundColor3:'#1f242d',BackgroundTransparency:0.2,Size:[160,40],Position:[24,24],Visible:true,Archivable:true}
 :c==='RemoteEvent'?{Archivable:true}
 :{Archivable:true};
function inWS(n){for(;n;n=n.parent)if(n.cls==='Workspace')return true;return false}
function geo(s){if(!has3D)return null;let g;
 if(s==='Ball')g=new T.SphereGeometry(.5,28,18);
 else if(s==='Cylinder'){g=new T.CylinderGeometry(.5,.5,1,28);g.rotateZ(Math.PI/2)}
 else if(s==='Wedge'){const h=new T.Shape();h.moveTo(-.5,-.5);h.lineTo(.5,-.5);h.lineTo(.5,.5);h.lineTo(-.5,-.5);g=new T.ExtrudeGeometry(h,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(-Math.PI/2)}
 else g=new T.BoxGeometry(1,1,1);return g}
function mesh3(n){if(!has3D)return;const m=new T.Mesh(geo(n.p.Shape),new T.MeshStandardMaterial());m.userData.n=n;n.m=m;
 n.ol=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:0x0d99ff,depthTest:false}));n.ol.scale.setScalar(1.003);n.ol.visible=false;n.ol.renderOrder=998;m.add(n.ol);
 scene.add(m);P.push(m);sync(n)}
function sync(n){if(!n.m)return;const p=n.p,m=n.m,mt=MATS[p.Material]||[.6,0];
 m.position.fromArray(p.Position);m.scale.fromArray(p.Size);m.rotation.set(p.Orientation[0]*D2R,p.Orientation[1]*D2R,p.Orientation[2]*D2R,'YXZ');
 m.material.color.set(p.Color);m.material.roughness=mt[0];m.material.metalness=mt[1];
 m.material.emissive.set(p.Material==='Neon'?p.Color:'#000');
 const o=p.Material==='Glass'?Math.min(.5,1-p.Transparency):1-p.Transparency;m.material.transparent=o<1;m.material.opacity=o;
 m.visible=inWS(n)}
function setShape(n){if(!n.m)return;n.m.geometry.dispose();n.m.geometry=geo(n.p.Shape);n.ol.geometry.dispose();n.ol.geometry=new T.EdgesGeometry(n.m.geometry)}
function mk(cls,name,parent,props){const n={id:++uid,cls,name:name||cls,parent:parent||null,kids:[],open:false,p:Object.assign(def(cls),props||{})};if(parent)parent.kids.push(n);if(isPart(n))mesh3(n);return n}
function kill(n){n.kids.slice().forEach(kill);if(n.m&&scene){scene.remove(n.m);const idx=P.indexOf(n.m);if(idx>=0)P.splice(idx,1)}if(n.parent){const pidx=n.parent.kids.indexOf(n);if(pidx>=0)n.parent.kids.splice(pidx,1)}}
const ser=n=>({cls:n.cls,name:n.name,p:JSON.parse(JSON.stringify(n.p)),open:n.open,kids:n.kids.map(ser)});
function build(j,par){const n=mk(j.cls,j.name,par,JSON.parse(JSON.stringify(j.p)));n.open=!!j.open;j.kids.forEach(k=>build(k,n));sync(n);return n}
const projectData=()=>({version:1,roots:root.map(ser)});
function restoreProject(data){
 if(!data||data.version!==1||!Array.isArray(data.roots))throw new Error('Unsupported experience file.');
 for(const r of root){r.kids.slice().forEach(kill);r.name=r.cls;r.p=def(r.cls);r.open=false}
 for(const saved of data.roots){
  if(!saved||typeof saved.cls!=='string')continue;
  const target=root.find(r=>r.cls===saved.cls);
  if(!target)continue;
  target.name=String(saved.name||target.cls);target.p=Object.assign(def(target.cls),saved.p||{});target.open=!!saved.open;
  if(Array.isArray(saved.kids))saved.kids.forEach(k=>build(k,target));
 }
}

const root=[],ws=(()=>{let w;SVC.forEach(s=>{const n=mk(s);root.push(n);if(s==='Workspace')w=n});return w})();
function addBaseplate(){
 const b=mk('Part','Baseplate',ws,{Size:[512,16,512],Position:[0,-8,0],Color:'#6d6d6d',Anchored:true});
 if(!b.m||!has3D)return;
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#d9d9d9';x.beginPath();x.arc(32,32,11,0,7);x.fill();x.strokeStyle='#bdbdbd';x.lineWidth=2;x.strokeRect(0,0,64,64);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(128,128);t.anisotropy=4;b.m.material.map=t;b.m.material.needsUpdate=true;b.noTex=1;
}
ws.open=true;mk('Camera','Camera',ws);mk('Terrain','Terrain',ws);addBaseplate();mk('Part','Part',ws,{Position:[0,.5,0],Color:'#a3a2a5'});

/* ---------- output ---------- */
function log(msg,cls){const l=$('#log');if(!l)return;const d=new Date(),f=n=>String(n).padStart(2,'0'),r=E('div',cls||'');
 r.innerHTML=`<span>${f(d.getHours())}:${f(d.getMinutes())}:${f(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3,'0')}</span>`;r.append(document.createTextNode(msg));l.append(r);l.scrollTop=1e9}

/* ---------- selection ---------- */
function select(n){sel=n;for(let a=n&&n.parent;a;a=a.parent)a.open=true;P.forEach(m=>{if(m.userData?.n?.ol)m.userData.n.ol.visible=m.userData.n===n&&mode==='edit'});buildH();renderTree();renderProps(true);const r=$('.row.sel');r&&r.scrollIntoView({block:'nearest'})}

/* ---------- explorer ---------- */
const tree=$('#tree'),protectedN=n=>root.includes(n)||n.cls==='Camera'||n.cls==='Terrain';
function renderTree(){if(!tree)return;tree.innerHTML='';const f=($('#ef')?.value||'').toLowerCase();
 const walk=(n,d)=>{if(!f||n.name.toLowerCase().includes(f)){
   const r=E('div','row'+(n===sel?' sel':''));r.style.paddingLeft=(f?4:d*12+2)+'px';
   const ic=n.cls==='Part'?{Block:'part',Ball:'ball',Cylinder:'cyl',Wedge:'wedge'}[n.p.Shape]:n.cls;
   r.innerHTML=`<i class="ar ${n.kids.length&&!f?(n.open?'o':'c'):''}"></i><span class="ic">${icon(ic)}</span><span class="nm"></span><b class="pl"></b>`;
   $('.nm',r).textContent=n.name;n.row=r;
   $('.ar',r).onclick=e=>{e.stopPropagation();n.open=!n.open;renderTree()};
   r.onclick=()=>select(n);
   r.ondblclick=()=>{if(isScr(n))openScript(n);else if(n.kids.length){n.open=!n.open;renderTree()}};
   r.oncontextmenu=e=>{e.preventDefault();select(n);ctxMenu(n,e.clientX,e.clientY)};
   $('.pl',r).onclick=e=>{e.stopPropagation();const b=e.target.getBoundingClientRect();openPop(n,b.left,b.bottom)};
   let lp;r.ontouchstart=e=>{lp=setTimeout(()=>{select(n);const t=e.touches[0];ctxMenu(n,t.clientX,t.clientY)},550)};r.ontouchend=r.ontouchmove=()=>clearTimeout(lp);
   tree.append(r)}
  if(n.open||f)n.kids.forEach(k=>walk(k,d+1))};
 root.forEach(n=>walk(n,0))}
function renameNode(n){const nm=$('.nm',n.row);if(!nm)return;const i=E('input');i.type='text';i.value=n.name;nm.textContent='';nm.append(i);i.focus();i.select();
 const done=ok=>{if(ok&&i.value.trim())n.name=i.value.trim();renderTree();renderProps(true)};i.onblur=()=>done(1);i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')i.blur();if(e.key==='Escape'){i.onblur=null;done(0)}};i.onclick=e=>e.stopPropagation()}
if($('#ef'))$('#ef').oninput=()=>renderTree();

/* ---------- properties ---------- */
const closed={};
function schema(n){const data=['Data',[['ClassName','ro'],['Name','str'],['Archivable','bool']]];
 if(isPart(n))return[['Appearance',[['Color','color'],['Material','enum',Object.keys(MATS)],['Transparency','num'],['Reflectance','num']]],data,['Part',[['Anchored','bool'],['CanCollide','bool'],['Shape','enum',SHAPES],['Size','vec'],['Position','vec'],['Orientation','vec']]]];
 if(isScr(n))return[data,['Behavior',[['Disabled','bool']]]];
 if(n.cls==='ScreenGui')return[data,['Gui',[['Enabled','bool'],['ResetOnSpawn','bool']]]];
 if(n.cls==='Frame')return[['Appearance',[['BackgroundColor3','color'],['BackgroundTransparency','num'],['Visible','bool']]],data,['Gui2D',[['Size','vec2'],['Position','vec2']]]];
 if(n.cls==='TextLabel')return[['Appearance',[['TextColor3','color'],['BackgroundColor3','color'],['BackgroundTransparency','num'],['Visible','bool']]],data,['Text',[['Text','str']]],['Gui2D',[['Size','vec2'],['Position','vec2']]]];
 return[data]}
const getP=(n,k)=>k==='Name'?n.name:k==='ClassName'?n.cls:n.p[k];
function setP(n,k,v){if(k==='Name'){n.name=v;renderTree()}else{n.p[k]=v;if(k==='Shape'){setShape(n);renderTree()}sync(n)}}
const vs=a=>a.map(x=>+(+x).toFixed(3)).join(', ');
const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)).join(', ');
function renderProps(force){const box=$('#props');if(!box)return;if(!force&&document.activeElement&&box.contains(document.activeElement))return;box.innerHTML='';
 if(!sel){if($('#pt'))$('#pt').textContent='Properties';return}
 if($('#pt'))$('#pt').textContent=`Properties - ${sel.cls} "${sel.name}"`;const q=($('#pf')?.value||'').toLowerCase();
 schema(sel).forEach(([cat,rows])=>{const vis=rows.filter(r=>!q||r[0].toLowerCase().includes(q));if(!vis.length)return;
  const h=E('div','cat'+(closed[cat]?' shut':''),`<i></i>${cat}`);h.onclick=()=>{closed[cat]=!closed[cat];renderProps(true)};box.append(h);if(closed[cat])return;
  vis.forEach(([k,t,o])=>{const v=getP(sel,k),r=E('div','pr'),pn=E('div','pn',k),pv=E('div','pv');pn.title=k;let c;
   if(t==='ro'){c=E('span','ro');c.textContent=v}
   else if(t==='bool'){c=E('input');c.type='checkbox';c.checked=!!v;c.onchange=()=>setP(sel,k,c.checked)}
   else if(t==='enum'){c=E('select');o.forEach(x=>{const op=E('option');op.textContent=x;c.append(op)});c.value=v;c.onchange=()=>setP(sel,k,c.value)}
   else if(t==='color'){const w=E('span','sw'),i=E('input');i.type='color';i.value=v;w.style.background=v;w.append(i);const tx=E('span');tx.textContent=hex2rgb(v);i.oninput=()=>{w.style.background=i.value;tx.textContent=hex2rgb(i.value);setP(sel,k,i.value)};pv.append(w,tx);c=null}
   else{c=E('input');c.type='text';c.value=t==='vec'||t==='vec2'?vs(v):v;
    c.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')c.blur()};
    c.onchange=()=>{if(t==='vec'){const a=c.value.split(',').map(parseFloat);if(a.length===3&&a.every(isFinite)){if(k==='Size')a.forEach((x,i)=>a[i]=Math.max(.05,x));setP(sel,k,a)}c.value=vs(sel.p[k])}
     else if(t==='vec2'){const a=c.value.split(',').map(parseFloat);if(a.length===2&&a.every(isFinite)){if(k==='Size')a.forEach((x,i)=>a[i]=Math.max(1,x));setP(sel,k,a)}c.value=vs(sel.p[k])}
     else if(t==='num'){const x=parseFloat(c.value);if(isFinite(x))setP(sel,k,clamp(x,0,1));c.value=sel.p[k]}else setP(sel,k,c.value)}}
   if(c)pv.append(c);r.append(pn,pv);box.append(r)})})}
if($('#pf'))$('#pf').oninput=()=>renderProps(true);
['#ef','#pf','#ps'].forEach(s=>{const el=$(s);if(el)el.onkeydown=e=>e.stopPropagation()});

/* ---------- insert object popup / context menu ---------- */
const INS=['Part','Model','Folder','ScreenGui','Frame','TextLabel','Script','LocalScript','ModuleScript','RemoteEvent','PointLight'];
const pop=$('#pop'),ctx=$('#ctx');let popParent=null;
function openPop(par,x,y){if(!pop)return;popParent=par;pop.hidden=false;if(ctx)ctx.hidden=true;const w=230,h=300;pop.style.left=clamp(x,4,innerWidth-w-4)+'px';pop.style.top=clamp(y,4,innerHeight-h-4)+'px';if($('#ps')){$('#ps').value='';listPop();setTimeout(()=>$('#ps')?.focus(),0)}}
function listPop(){const q=($('#ps')?.value||'').toLowerCase(),l=$('#pl');if(!l)return;l.innerHTML='';
 INS.filter(c=>c.toLowerCase().includes(q)).forEach((c,i)=>{const r=E('div','pi'+(i?'':' on'),`<span class="ic">${icon(c==='Part'?'part':c==='Model'?'model':c)}</span>${c}`);r.onclick=()=>{if(pop)pop.hidden=true;insert(c,popParent)};l.append(r)})}
if($('#ps')){$('#ps').oninput=listPop;
$('#ps').addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('.pi.on');f&&f.click()}if(e.key==='Escape'&&pop)pop.hidden=true})}
function ctxMenu(n,x,y){if(!ctx)return;const it=[['Cut','Ctrl+X',()=>{clipSet(n);delNode(n)},protectedN(n)],['Copy','Ctrl+C',()=>clipSet(n)],['Paste Into','Ctrl+V',()=>pasteInto(n),!clip],['Duplicate','Ctrl+D',()=>dupNode(n),protectedN(n)],['Delete','Del',()=>delNode(n),protectedN(n)],['Rename','F2',()=>renameNode(n)],'-',['Zoom To','F',()=>zoomTo(n),!n.m],['Insert Object...','',()=>openPop(n,x,y)]];
 ctx.innerHTML='';it.forEach(i=>{if(i==='-')return ctx.append(E('div','sp'));const d=E('div','ci'+(i[3]?' x':''),`<span>${i[0]}</span><small>${i[1]}</small>`);d.onclick=()=>{ctx.hidden=true;i[2]()};ctx.append(d)});
 ctx.hidden=false;if(pop)pop.hidden=true;ctx.style.left=clamp(x,4,innerWidth-200)+'px';ctx.style.top=clamp(y,4,innerHeight-ctx.offsetHeight-4)+'px'}
addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target)&&!e.target.classList.contains('pl'))pop.hidden=true;if(ctx&&!ctx.contains(e.target))ctx.hidden=true},true);

function findService(cls){return root.find(r=>r.cls===cls)||ws}
function insert(cls,parent){let par=parent||ws;
 if(cls==='Part'||cls==='Model'||cls==='Folder'){if(isPart(par))par=par.parent;if(!inWS(par))par=ws}
 else if(cls==='ScreenGui'){if(par.cls!=='StarterGui')par=findService('StarterGui')}
 else if(cls==='Frame'||cls==='TextLabel'){if(par.cls!=='ScreenGui'&&par.cls!=='Frame'&&par.cls!=='StarterGui')par=findService('StarterGui')}
 else if(cls==='RemoteEvent'){if(par.cls!=='ReplicatedStorage'&&!par.kids)par=findService('ReplicatedStorage')}
 const props={};
 if((cls==='Part'||arguments[2])&&has3D&&cam){const d=new T.Vector3();cam.getWorldDirection(d);const p=new T.Vector3();
  if(d.y<-.02)p.copy(cam.position).addScaledVector(d,Math.min(-cam.position.y/d.y,60));else p.copy(cam.position).addScaledVector(d,20);
  props.Position=[Math.round(p.x),.5,Math.round(p.z)];Object.assign(props,arguments[2]||{})}
 else if(arguments[2])Object.assign(props,arguments[2]);
 const n=mk(cls,cls,par,props);par.open=true;sync(n);select(n);log(`Inserted ${cls} into ${par.name}`);return n}
function clipSet(n){clip=ser(n)}
function pasteInto(par){if(!clip)return;if(isPart({cls:clip.cls})&&!inWS(par))par=ws;else if(isGui({cls:clip.cls})&&!par.kids)par=findService('StarterGui');else if(clip.cls==='RemoteEvent'&&!par.kids)par=findService('ReplicatedStorage');const n=build(clip,par);par.open=true;select(n)}
function dupNode(n){if(protectedN(n))return;const c=build(ser(n),n.parent);select(c)}
function delNode(n){if(protectedN(n))return;const p=n.parent;kill(n);if(sel===n||!sel)select(p)}
function zoomTo(n){if(!n.m||!has3D||!cam)return;const d=new T.Vector3();cam.getWorldDirection(d);const s=Math.max(...n.p.Size);cam.position.copy(n.m.position).addScaledVector(d,-(Math.min(s,60)*1.8+6))}

/* ---------- ribbon ---------- */
const R=(i,l,a,o)=>({i,l,a,o});
const TOOLS=[R('select','Select','tool:select'),R('move','Move','tool:move'),R('scale','Scale','tool:scale'),R('rot','Rotate','tool:rot')];
const RIB={
FILE:[['Experience',[R('save','Save','save'),R('home','My Experiences','home'),R('new','New','new')]]],
HOME:[['Clipboard',[R('paste','Paste','paste'),R('copy','Copy','copy'),R('cut','Cut','cut'),R('dup','Duplicate','dup')]],['Tools',TOOLS],['Insert',[R('part','Part','ins:Part'),R('model','Model','ins:Model'),R('ScreenGui','ScreenGui','ins:ScreenGui'),R('Frame','Frame','ins:Frame'),R('TextLabel','TextLabel','ins:TextLabel'),R('Script','Script','ins:Script'),R('LocalScript','LocalScript','ins:LocalScript'),R('RemoteEvent','RemoteEvent','ins:RemoteEvent')]],['Test',[R('play','Play','play'),R('run','Run','run'),R('stop','Stop','stop')]],['File',[R('pub','Publish to Roblox','publish')]]],
MODEL:[['Tools',TOOLS],['Parts',[R('part','Block','shape:Block'),R('ball','Sphere','shape:Ball'),R('wedge','Wedge','shape:Wedge'),R('cyl','Cylinder','shape:Cylinder')]],['Edit',[R('dup','Duplicate','dup'),R('cut','Delete','del')]]],
AVATAR:[['Rig',[R('dis','Rig Builder','',1),R('dis','Avatar Settings','',1)]]],
TEST:[['Clients and Servers',[R('play','Play','play'),R('run','Run','run'),R('stop','Stop','stop')]]],
VIEW:[['Show',[R('tgl','Explorer','view:exp'),R('tgl','Properties','view:prp'),R('tgl','Output','view:out')]]],
PLUGINS:[['Plugins',[R('dis','Manage Plugins','',1),R('dis','Plugins Folder','',1)]]]};
let rtab='HOME';
function drawRibbon(){const t=$('#tabs');if(!t)return;t.innerHTML='';Object.keys(RIB).forEach(k=>{const b=E('button',k===rtab?'on':'');b.type='button';b.textContent=k;b.onclick=()=>{if(k==='FILE'){const r=b.getBoundingClientRect();return ctxFile(r.left,r.bottom)}rtab=k;drawRibbon()};t.append(b)});
 const r=$('#ribbon');if(!r)return;r.innerHTML='';RIB[rtab].forEach(([g,items])=>{const gr=E('div','grp'),gi=E('div','gi');items.forEach(i=>{const b=E('button','rb'+(i.o?' off':''),`${icon(i.i)}<span>${i.l}</span>`);b.type='button';b.dataset.a=i.a;b.onclick=()=>act(i.a);gi.append(b)});gr.append(gi,E('div','gl',g));r.append(gr)});markRibbon()}
function markRibbon(){$$('.rb').forEach(b=>{const a=b.dataset.a;b.classList.toggle('on',a==='tool:'+tool||(a==='play'&&mode==='play')||(a==='run'&&mode==='run'));
 if(a==='play'||a==='run')b.classList.toggle('off',mode!=='edit');if(a==='stop')b.classList.toggle('off',mode==='edit');
 if(a&&a.startsWith('view:'))b.classList.toggle('on',vis[a.slice(5)])})}
const vis={exp:true,prp:true,out:true};
function ctxFile(x,y){if(!ctx)return;ctx.innerHTML='';[['Publish to Roblox...',()=>act('publish')],['Save',()=>act('save')],['My Experiences',()=>act('home')],['New',()=>act('new')]].forEach(([l,f])=>{const d=E('div','ci',`<span>${l}</span>`);d.onclick=()=>{ctx.hidden=true;f()};ctx.append(d)});ctx.hidden=false;ctx.style.left=x+'px';ctx.style.top=y+'px'}
function act(a){if(!a)return;const[k,v]=a.split(':');
 if(k==='tool'){tool=v;buildH()}
 else if(k==='ins')insert(v,sel&&!isScr(sel)?sel:ws);
 else if(k==='shape')insert('Part',ws,{Shape:v,Size:v==='Ball'?[2,2,2]:[4,1,2]});
 else if(k==='copy'&&sel)clipSet(sel);else if(k==='cut'&&sel&&!protectedN(sel)){clipSet(sel);delNode(sel)}
 else if(k==='paste')pasteInto(sel||ws);else if(k==='dup'&&sel)dupNode(sel);else if(k==='del'&&sel)delNode(sel);
 else if(k==='publish')openPublish();else if(k==='save')saveProject();else if(k==='home')showStart();else if(k==='new')createNewProject();else if(k==='play')startMode('play');else if(k==='run')startMode('run');else if(k==='stop')stopMode();
 else if(k==='view'){vis[v]=!vis[v];const el=$(v==='exp'?'#exp':v==='prp'?'#prp':'#out');if(el)el.style.display=vis[v]?'':'none';if(v==='out'&&$('#out'))$('#out').classList.toggle('hide',!vis.out);if($('#right'))$('#right').style.display=vis.exp||vis.prp?'':'none';resize()}
 markRibbon()}
$$('#mtog button').forEach(b=>b.onclick=()=>{const target=$(b.dataset.t==='right'?'#right':'#out');if(target)target.classList.toggle('open')});

/* ---------- script editor ---------- */
const docs=[],ta=$('#ta');let curScr=null;
function openScript(n){if(!docs.includes(n))docs.push(n);showDoc(n.id)}
function drawDocs(){const d=$('#doctabs');if(!d)return;d.innerHTML='';const mk1=(id,t,cl)=>{const x=E('div','dt'+(activeDoc===id?' on':''),`<span>${t}</span>`);x.onclick=()=>showDoc(id);if(cl){const c=E('b','','&times;');c.onclick=e=>{e.stopPropagation();docs.splice(docs.findIndex(s=>s.id===id),1);if(activeDoc===id)showDoc('vp');else drawDocs()};x.append(c)}d.append(x)};
 mk1('vp','Baseplate');docs.forEach(s=>mk1(s.id,s.name,1))}
function showDoc(id){activeDoc=id;drawDocs();const ed=$('#ed');if(!ed||!vp)return;
 if(id==='vp'){ed.classList.remove('show');vp.style.visibility='';curScr=null;resize()}
 else{curScr=docs.find(s=>s.id===id);ed.classList.add('show');vp.style.visibility='hidden';if(ta&&curScr){ta.value=curScr.p.Source;paint();ta.focus()}}}
const KW=new Set('and break do else elseif end false for function if in local nil not or repeat return then true until while continue'.split(' ')),BI=new Set('game workspace script print warn wait task Instance Vector3 CFrame Color3 Enum math string table pairs ipairs require'.split(' '));
function paint(){if(!ta||!$('#hl')||!$('#gut'))return;const s=ta.value,esc=s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
 $('#hl').innerHTML=esc.replace(/(--[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(\d+\.?\d*)\b|\b([A-Za-z_]\w*)\b/g,(m,c,st,nu,w)=>c?`<span class="c">${c}</span>`:st?`<span class="s">${st}</span>`:nu?`<span class="n">${nu}</span>`:KW.has(w)?`<span class="k">${w}</span>`:BI.has(w)?`<span class="b">${w}</span>`:m)+'\n';
 const n=s.split('\n').length;$('#gut').textContent=Array.from({length:n},(_,i)=>i+1).join('\n');if(curScr)curScr.p.Source=s}
if(ta){
 ta.oninput=paint;
 ta.onscroll=()=>{const h=$('#hl');if(h){h.scrollTop=ta.scrollTop;h.scrollLeft=ta.scrollLeft}if($('#gut'))$('#gut').scrollTop=ta.scrollTop};
 ta.onkeydown=e=>{e.stopPropagation();if(e.key==='Tab'){e.preventDefault();const a=ta.selectionStart;ta.setRangeText('\t',a,ta.selectionEnd,'end');paint()}}
}

/* ---------- handles (move / scale / rotate) ---------- */
const AX=has3D?[new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,0,1)]:[];
const HC=[0xe8453c,0x3cc060,0x3c80ff],rc=has3D?new T.Raycaster():null;let H=[],drag=null;
function clearH(){if(!scene)return;H.forEach(h=>scene.remove(h.g));H=[]}
function buildH(){clearH();if(!has3D||!scene||!sel||!isPart(sel)||tool==='select'||mode!=='edit')return;
 for(let i=0;i<3;i++){const mat=new T.MeshBasicMaterial({color:HC[i],depthTest:false});let g;
  if(tool==='move'){g=new T.Group();const c=new T.Mesh(new T.CylinderGeometry(.05,.05,1.4,8),mat),k=new T.Mesh(new T.ConeGeometry(.18,.45,12),mat);c.position.y=.7;k.position.y=1.6;g.add(c,k)}
  else if(tool==='scale')g=new T.Mesh(new T.BoxGeometry(.35,.35,.35),mat);
  else g=new T.Mesh(new T.TorusGeometry(2.2,.05,6,48),mat);
  g.traverse(o=>{o.userData.i=i;o.renderOrder=999});
  g.quaternion.setFromUnitVectors(tool==='rot'?new T.Vector3(0,0,1):new T.Vector3(0,1,0),AX[i]);scene.add(g);H.push({g,i})}}
const locAx=i=>AX[i].clone().applyQuaternion(sel.m.quaternion);
function updH(){if(!H.length||!cam||!sel?.m)return;const p=sel.m.position,s=cam.position.distanceTo(p)*.12;
 H.forEach(h=>{h.g.scale.setScalar(s);h.g.position.copy(p);
  if(tool==='scale'){const a=locAx(h.i);h.g.position.addScaledVector(a,sel.p.Size[h.i]/2+.5*s);h.g.quaternion.copy(sel.m.quaternion)}})}
function rayFrom(e){if(!has3D||!cv||!rc||!cam)return;const r=cv.getBoundingClientRect();rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),cam)}
function axisT(p,a){const o=rc.ray.origin,d=rc.ray.direction,w=p.clone().sub(o),b=a.dot(d),dd=d.dot(w),ee=a.dot(w),den=1-b*b;return Math.abs(den)<1e-4?0:(b*dd-ee)/den}
function hitH(e){if(!H.length||!rc)return null;rayFrom(e);const h=rc.intersectObjects(H.map(x=>x.g),true);return h.length?h[0].object.userData.i:null}
function startDrag(i,e){rayFrom(e);const a=tool==='scale'?locAx(i):AX[i];drag={i,a,p0:sel.m.position.clone(),s0:sel.p.Size.slice(),q0:sel.m.quaternion.clone(),t0:axisT(sel.m.position,a),x0:e.clientX}}
function doDrag(e){rayFrom(e);const n=sel,{i,a}=drag;
 if(tool==='move'){const d=Math.round(axisT(drag.p0,a)-drag.t0);n.p.Position=drag.p0.clone().addScaledVector(a,d).toArray()}
 else if(tool==='scale'){const d=Math.round(axisT(drag.p0,a)-drag.t0),s=Math.max(.2,drag.s0[i]+d),ch=s-drag.s0[i];n.p.Size=drag.s0.slice();n.p.Size[i]=s;n.p.Position=drag.p0.clone().addScaledVector(a,ch/2).toArray()}
 else{const ang=Math.round((e.clientX-drag.x0)/5/15)*15*D2R,q=new T.Quaternion().setFromAxisAngle(AX[i],ang).multiply(drag.q0),eu=new T.Euler().setFromQuaternion(q,'YXZ');n.p.Orientation=[eu.x/D2R,eu.y/D2R,eu.z/D2R]}
 sync(n);renderProps()}

/* ---------- input ---------- */
const keys={},ptrs=new Map();let look=false,down=null,pinch=0,sens=5;
const pd=()=>{const a=[...ptrs.values()];return Math.hypot(a[0].clientX-a[1].clientX,a[0].clientY-a[1].clientY)};
if(cv){
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('pointerdown',e=>{if(!$('#esc')?.hidden)return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,e);cv.focus();
  if(ptrs.size===2){pinch=pd();down=null;drag=null;return}
  const touch=e.pointerType==='touch';
  if((e.button===0||touch)&&mode==='edit'){const i=hitH(e);if(i!=null){startDrag(i,e);return}down={moved:0}}
  look=e.button===2||touch});
 cv.addEventListener('pointermove',e=>{const o=ptrs.get(e.pointerId);if(!o)return;const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;ptrs.set(e.pointerId,e);
  if(ptrs.size===2){const d=pd(),k=(pinch-d)*.1;if(mode==='play')cd=clamp(cd+k,4,60);else if(cam)cam.translateZ(k);pinch=d;return}
  if(drag)return doDrag(e);if(down)down.moved+=Math.abs(dx)+Math.abs(dy);
  if(look){const k=sens/1000;if(mode==='play'){cyaw-=dx*k;cp=clamp(cp+dy*k,-.3,1.4)}else{yaw-=dx*k;pitch=clamp(pitch-dy*k,-1.5,1.5)}}});
 const up=e=>{if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(drag){drag=null;renderProps(true);return}
  if(down&&down.moved<6&&mode==='edit'&&ptrs.size===0&&rc){rayFrom(e);const h=rc.intersectObjects(P.filter(m=>m.visible),false);select(h.length?h[0].object.userData.n:null)}
  down=null;look=false};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();if(mode==='play')cd=clamp(cd+e.deltaY*.02,4,60);else if(cam)cam.translateZ(e.deltaY*.04)},{passive:false});
}
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#settings')?.hidden){$('#settings').hidden=true;return}
 if(e.key==='Escape'&&mode==='play'){const x=$('#esc');if(x)x.hidden=!x.hidden;return}
 if(e.target.matches('input,textarea,select'))return;
 keys[e.code]=true;
 if(mode==='play'){if(e.key==='/'||e.key==='Enter'){e.preventDefault();$('#chatin')?.focus()}return}
 if(activeDoc!=='vp')return;
 const c=e.ctrlKey||e.metaKey;
 if(e.key==='Delete'&&sel)delNode(sel);else if(e.key==='f'&&sel)zoomTo(sel);else if(e.key==='F2'&&sel)renameNode(sel);
 else if(c&&e.key==='d'){e.preventDefault();sel&&dupNode(sel)}else if(c&&e.key==='c'&&sel)clipSet(sel);else if(c&&e.key==='x'&&sel&&!protectedN(sel)){clipSet(sel);delNode(sel)}else if(c&&e.key==='v')pasteInto(sel||ws);
 else if(!c){const m={'1':'select','2':'move','3':'scale','4':'rot'}[e.key];if(m){tool=m;buildH();markRibbon()}}});
addEventListener('keyup',e=>keys[e.code]=false);
if($('#e-sens'))$('#e-sens').oninput=e=>sens=+e.target.value;
const voiceToggle=$('#voice-enabled'),voiceInput=$('#voice-input'),voiceStatus=$('#voice-status');
let voiceStream=null;
function stopVoiceCapture(){if(voiceStream){voiceStream.getTracks().forEach(t=>t.stop());voiceStream=null}}
addEventListener('pagehide',stopVoiceCapture);
async function refreshVoiceInputs(){
 if(!voiceInput||!voiceStatus)return;
 const selected=voiceInput.value;
 voiceInput.innerHTML='';
 const fallback=E('option');fallback.value='';fallback.textContent='Default microphone';voiceInput.append(fallback);
 if(!navigator.mediaDevices?.enumerateDevices){voiceInput.disabled=true;voiceStatus.textContent='Microphone settings require a secure page (HTTPS or localhost).';return}
 voiceInput.disabled=false;
 try{
  const devices=await navigator.mediaDevices.enumerateDevices();
  devices.filter(d=>d.kind==='audioinput').forEach((d,i)=>{const o=E('option');o.value=d.deviceId;o.textContent=d.label||`Microphone ${i+1}`;voiceInput.append(o)});
  voiceInput.value=[...voiceInput.options].some(o=>o.value===selected)?selected:'';
 }catch(error){voiceStatus.textContent=`Could not list microphone devices: ${error.message}`}
}
async function enableVoiceCapture(){
 if(!voiceToggle||!voiceStatus)return;
 if(!navigator.mediaDevices?.getUserMedia){voiceToggle.checked=false;voiceStatus.textContent='Microphone access requires a secure page (HTTPS or localhost).';return}
 try{
  const id=voiceInput?.value||'';
  voiceStream=await navigator.mediaDevices.getUserMedia({audio:id?{deviceId:{exact:id}}:true});
  await refreshVoiceInputs();
  voiceStatus.textContent='Microphone permission is enabled on this device. Voice chat is not connected in this preview.';
 }catch(error){
  stopVoiceCapture();voiceToggle.checked=false;
  voiceStatus.textContent=error.name==='NotAllowedError'?'Microphone permission was denied. Allow microphone access in your browser settings.':`Could not enable the microphone: ${error.message}`;
 }
}
if(voiceToggle)voiceToggle.onchange=()=>{if(voiceToggle.checked)enableVoiceCapture();else{stopVoiceCapture();if(voiceStatus)voiceStatus.textContent='Microphone access is off.'}};
if(voiceInput)voiceInput.onchange=()=>{if(voiceToggle?.checked){stopVoiceCapture();enableVoiceCapture()}};
$$('[data-settings-open]').forEach(b=>b.onclick=()=>{if($('#settings')){$('#settings').hidden=false;refreshVoiceInputs()}});
if($('#settings-close'))$('#settings-close').onclick=()=>{if($('#settings'))$('#settings').hidden=true};
if($('#settings'))$('#settings').addEventListener('pointerdown',e=>{if(e.target.id==='settings')$('#settings').hidden=true});

/* ---------- play / run ---------- */
let pl=null,pv=0,cyaw=0,cp=.35,cd=14,jx=0,jy=0,jumpQ=false;
function mkChar(){if(!has3D||!scene)return null;const g=new T.Group(),M=c=>new T.MeshStandardMaterial({color:c}),B=(w,h,d,c,y,x)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x||0,y,0);g.add(m)};
 B(2,2,1,0x0d69ac,3);B(1,1,1,0xf5cd30,4.5);B(1,2,1,0xa4bd47,1,-.5);B(1,2,1,0xa4bd47,1,.5);B(1,2,1,0xf5cd30,3,-1.5);B(1,2,1,0xf5cd30,3,1.5);scene.add(g);return g}
function spawn(){if(!pl)return;pl.position.set(0,6,0);pv=0}
function startMode(m){if(mode!=='edit')return;mode=m;document.body.className=m==='play'?'play'+(isTouch?' touch':''):'run';clearH();P.forEach(x=>{if(x.userData?.n?.ol)x.userData.n.ol.visible=false});
 if(m==='play'){showDoc('vp');pl=mkChar();spawn();cyaw=yaw;if($('#msgs'))$('#msgs').innerHTML=''}
 log(m==='play'?'Play Solo: starting':'Run: starting');markRibbon()}
function stopMode(){if(mode==='edit')return;if(pl&&scene){scene.remove(pl);pl=null}stopVoiceCapture();if(voiceToggle)voiceToggle.checked=false;if(voiceStatus)voiceStatus.textContent='Microphone access is off.';mode='edit';document.body.className=isTouch?'touch':'';if($('#esc'))$('#esc').hidden=true;if($('#settings'))$('#settings').hidden=true;select(sel);log('Stopped');markRibbon()}
if($('#e-res'))$('#e-res').onclick=()=>{if($('#esc'))$('#esc').hidden=true};
if($('#e-rst'))$('#e-rst').onclick=()=>{spawn();if($('#esc'))$('#esc').hidden=true};
if($('#e-lv'))$('#e-lv').onclick=stopMode;
if($('#chatin'))$('#chatin').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){const v=e.target.value.trim();if(v&&$('#msgs')){const d=E('div');d.textContent='[Player1]: '+v;$('#msgs').append(d);$('#msgs').scrollTop=1e9}e.target.value='';e.target.blur();cv?.focus()}if(e.key==='Escape')e.target.blur()};
const isTouch=matchMedia('(pointer:coarse)').matches;if(isTouch)document.body.classList.add('touch');
const joy=$('#joy');
if(joy){
 joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);jm(e)});
 joy.addEventListener('pointermove',e=>{if(joy.hasPointerCapture(e.pointerId))jm(e)});
 const jr=()=>{jx=jy=0;if($('#knob'))$('#knob').style.transform=''};joy.addEventListener('pointerup',jr);joy.addEventListener('pointercancel',jr);
}
function jm(e){const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-55)/40,y=(e.clientY-r.top-55)/40;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}jx=x;jy=y;if($('#knob'))$('#knob').style.transform=`translate(${x*35}px,${y*35}px)`}
if($('#jump'))$('#jump').addEventListener('pointerdown',()=>jumpQ=true);
const down3=has3D?new T.Vector3(0,-1,0):null,rcG=has3D?new T.Raycaster():null;
function playStep(dt){if(!pl||!has3D||!cam||!rcG)return;const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-jy,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+jx,esc=!$('#esc')?.hidden;
 let mx=0,mz=0;if(!esc&&(f||r)){const fx=-Math.sin(cyaw),fz=-Math.cos(cyaw),rx=Math.cos(cyaw),rz=-Math.sin(cyaw);mx=fx*f+rx*r;mz=fz*f+rz*r;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}pl.rotation.y=Math.atan2(mx,mz)}
 pl.position.x+=mx*16*dt;pl.position.z+=mz*16*dt;
 rcG.set(new T.Vector3(pl.position.x,pl.position.y+3,pl.position.z),down3);const h=rcG.intersectObjects(P.filter(m=>m.visible&&m.userData?.n?.p?.CanCollide),false);const gy=h.length?h[0].point.y:-1e9;
 pv-=196.2*dt;pl.position.y+=pv*dt;
 if(pl.position.y<=gy){pl.position.y=gy;pv=0;if((keys.Space||jumpQ)&&!esc)pv=50}jumpQ=false;
 if(pl.position.y<-200)spawn();
 const t=pl.position.clone();t.y+=3;cam.position.set(t.x+Math.sin(cyaw)*Math.cos(cp)*cd,t.y+Math.sin(cp)*cd,t.z+Math.cos(cyaw)*Math.cos(cp)*cd);cam.lookAt(t)}
function editStep(dt){if(!has3D||!cam)return;const sp=(keys.ShiftLeft?5:28)*dt,f=(keys.KeyW?1:0)-(keys.KeyS?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),u=(keys.KeyE?1:0)-(keys.KeyQ?1:0);
 cam.rotation.set(pitch,yaw,0,'YXZ');if(f)cam.translateZ(-f*sp);if(r)cam.translateX(r*sp);if(u)cam.position.y+=u*sp;updH()}

/* ---------- loop ---------- */
let last=performance.now();
(function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000,.05);last=t;if(document.body.classList.contains('start'))return;if(activeDoc==='vp'||mode==='play'){if(mode==='play'&&pl)playStep(dt);else editStep(dt);if(has3D&&ren&&scene&&cam)ren.render(scene,cam)}})(last);

/* ---------- Roblox direct Open Cloud publishing ---------- */
const newProjectKey=()=>crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;
let currentProject={id:null,localKey:newProjectKey(),name:'Baseplate'},saving=false;
const LOCAL_PROJECTS_KEY='neri-studio.projects.v1';
function isValidRobloxOpenCloudKey(key){
 if(typeof key!=='string')return false;
 const t=key.trim();
 return t.length>=16&&t.length<=1024&&!/\s/.test(t);
}
function readLocalProjects(){
 const raw=localStorage.getItem(LOCAL_PROJECTS_KEY);
 if(!raw)return [];
 const projects=JSON.parse(raw);
 if(!Array.isArray(projects)||projects.some(p=>!p||typeof p.id!=='string'||typeof p.name!=='string'||!p.project||!Array.isArray(p.project.roots))){
  throw new Error("Saved experiences data is invalid. Clear this site's browser storage to continue.")
 }
 return projects
}
function writeLocalProjects(projects){
 try{localStorage.setItem(LOCAL_PROJECTS_KEY,JSON.stringify(projects))}
 catch(e){throw new Error('Could not save in this browser. Its local storage may be full or disabled.')}
}
const projectPublishKey=(id=currentProject.id,localKey=currentProject.localKey)=>`neri-studio.publish-project.${id||localKey}`;
const placePublishKey=placeId=>`neri-studio.publish-place.${placeId}`;
function getProjectPlaceId(){
 const placeId=localStorage.getItem(projectPublishKey());
 if(placeId&&!/^\d+$/.test(placeId))throw new Error('Saved Place ID is invalid. Enter the Place ID again.');
 return placeId||''
}
function moveProjectPlaceId(from,to){
 try{
  const placeId=localStorage.getItem(from);
  if(placeId!==null){if(localStorage.getItem(to)===null)localStorage.setItem(to,placeId);localStorage.removeItem(from)}
 }catch(e){log('Could not move saved publishing details to the project.','w')}
}
function dlg(title,html,btns){if($('#pubh'))$('#pubh').textContent=title;if($('#pubb'))$('#pubb').innerHTML=html;const b=$('#pubbtn');if(b){b.innerHTML='';btns.forEach(([l,f,pri])=>{const x=E('button',pri?'pri':'');x.type='button';x.textContent=l;x.onclick=f;b.append(x)})}if($('#pub'))$('#pub').hidden=false}
const closeDlg=()=>{if($('#pub'))$('#pub').hidden=true};
function exportProject(){const n=currentProject.name||'Baseplate',a=E('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify({name:n,project:projectData()},null,2)],{type:'application/json'}));
 a.download=n.replace(/[^\w-]+/g,'_')+'.studio.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 log(`Exported project file "${n}"`);closeDlg()}
function showEditor(){document.body.classList.remove('start');if($('#start'))$('#start').hidden=true}
function setStartMessage(s){if($('#start-status'))$('#start-status').textContent=s}
async function showStart(){
 if(mode!=='edit')stopMode();
 document.body.classList.add('start');if($('#start'))$('#start').hidden=false;
 loadProjects()}
function loadProjects(){
 const list=$('#project-list');if(!list)return;list.replaceChildren();
 try{
  const rows=readLocalProjects();
  if(!rows.length){setStartMessage('No saved experiences on this device yet. Select New to create one.');return}
  setStartMessage('');
  rows.forEach(p=>{
   const row=E('div','project-row'),name=E('span','project-name'),date=E('span','project-date');
   name.textContent=p.name;date.textContent=new Date(p.updatedAt).toLocaleString();
   const open=E('button');open.type='button';open.textContent='Open';open.onclick=()=>openProject(p.id);
   const del=E('button','delete-project');del.type='button';del.textContent='Delete';del.onclick=()=>deleteProject(p.id,p.name);
   row.append(name,date,open,del);list.append(row)
  })
 }catch(e){setStartMessage(`Could not load local experiences: ${e.message}`)}
}
function openProject(id){
 try{
  const p=readLocalProjects().find(project=>project.id===id);
  if(!p)throw new Error('Experience not found in this browser.');
  restoreProject(p.project);currentProject={id:p.id,localKey:null,name:p.name};
  docs.splice(0);showDoc('vp');select(ws);showEditor();resize();log(`Opened "${p.name}"`)
 }catch(e){setStartMessage(`Could not open experience: ${e.message}`)}
}
function deleteProject(id,name){
 if(!confirm(`Delete "${name}" from your saved experiences?`))return;
 try{writeLocalProjects(readLocalProjects().filter(project=>project.id!==id));loadProjects()}
 catch(e){setStartMessage(`Could not delete experience: ${e.message}`)}
}
function createNewProject(){
 dlg('New Experience','<label class="export-name">Experience name<input id="newname" type="text" value="Baseplate" maxlength="80"></label>',[
  ['Create',()=>{const name=($('#newname')?.value||'').trim()||'Baseplate';closeDlg();root.forEach(r=>r.kids.slice().forEach(kill));ws.open=true;mk('Camera','Camera',ws);mk('Terrain','Terrain',ws);addBaseplate();mk('Part','Part',ws,{Position:[0,.5,0],Color:'#a3a2a5'});docs.splice(0);showDoc('vp');currentProject={id:null,localKey:newProjectKey(),name};select(ws);showEditor();resize();log(`Created "${name}"`)},1],
  ['Cancel',closeDlg]
 ]);
 setTimeout(()=>$('#newname')?.select(),0)
}
async function saveProject(){
 if(saving)return;
 saving=true;if($('#save-project'))$('#save-project').disabled=true;
 try{
  const oldProjectKey=projectPublishKey(),id=currentProject.id||newProjectKey(),projects=readLocalProjects();
  const p={id,name:currentProject.name,project:projectData(),updatedAt:new Date().toISOString()};
  const existing=projects.findIndex(project=>project.id===id);
  if(existing<0)projects.unshift(p);else projects[existing]=p;
  writeLocalProjects(projects);
  if(currentProject.localKey)moveProjectPlaceId(oldProjectKey,projectPublishKey(id,null));
  currentProject={id,localKey:null,name:p.name};log(`Saved "${p.name}" on this device`);setStartMessage(`Saved "${p.name}" on this device.`);loadProjects();return p
 }catch(e){dlg('Save failed',e.message,[['Close',closeDlg,1]])}
 finally{saving=false;if($('#save-project'))$('#save-project').disabled=false}
}
if($('#start-new'))$('#start-new').onclick=createNewProject;
if($('#start-refresh'))$('#start-refresh').onclick=showStart;
if($('#save-project'))$('#save-project').onclick=saveProject;
function forgetPublishSettings(){
 const placeId=($('#place-id')?.value||'').trim();
 try{if(/^\d+$/.test(placeId))localStorage.removeItem(placePublishKey(placeId));localStorage.removeItem(projectPublishKey());if($('#publish-key'))$('#publish-key').value='';if($('#forget-publish-key'))$('#forget-publish-key').disabled=true;if($('#publish-status'))$('#publish-status').textContent='Saved API key removed from this device.'}
 catch(e){if($('#publish-status'))$('#publish-status').textContent='Could not remove the saved key from this browser.'}
}
let selectedPublishPlace='';
function selectPublishPlace(){
 const placeId=($('#place-id')?.value||'').trim();
 if(placeId!==selectedPublishPlace){if($('#publish-key'))$('#publish-key').value='';selectedPublishPlace=placeId}
 if($('#forget-publish-key'))$('#forget-publish-key').disabled=true;
 if(!/^\d+$/.test(placeId)){if(placeId&&$('#publish-status'))$('#publish-status').textContent='Place ID must contain digits only.';return}
 try{
  const saved=localStorage.getItem(placePublishKey(placeId));
  if(saved&&isValidRobloxOpenCloudKey(saved)){if($('#publish-key'))$('#publish-key').value=saved;if($('#forget-publish-key'))$('#forget-publish-key').disabled=false;if($('#publish-status'))$('#publish-status').textContent='Saved Roblox Open Cloud API key loaded for this Place ID.'}
  else if($('#publish-status'))$('#publish-status').textContent='Enter a valid Roblox Open Cloud API key for this Place ID.'
 }catch(e){if($('#publish-status'))$('#publish-status').textContent='Browser storage is unavailable; the API key cannot be remembered.'}
}
function publishForm(){return `<p>Enter your target Roblox Place ID and a valid <strong>Roblox Open Cloud API key</strong> (<code>apis.roblox.com</code>) with <code>universe:publish</code> access. Keys from other platforms are rejected.</p><button id="api-help-toggle" class="api-help-toggle" type="button" aria-expanded="false">How can I make an API key?</button><section id="api-help" hidden><video id="api-help-video" controls playsinline preload="none"><source src="tutvideo.mp4" type="video/mp4">Your browser does not support MP4 video.</video><p id="api-help-note" class="api-help-note">Tutorial video: tutvideo.mp4</p></section><label class="export-name">Place ID<input id="place-id" inputmode="numeric" autocomplete="off"></label><label class="export-name">Roblox Open Cloud API key<input id="publish-key" type="password" autocomplete="new-password"></label><button id="forget-publish-key" type="button" disabled>Forget saved key</button><small><a href="https://create.roblox.com/dashboard/credentials" target="_blank" rel="noopener">Manage Roblox Open Cloud API keys</a></small><div id="publish-status" role="status"></div>`}
function buildPlacePayloadXml(proj){
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const inst=n=>`<Item class="${esc(n.cls)}"><Properties><string name="Name">${esc(n.name)}</string>${n.p&&typeof n.p.Source==='string'?`<ProtectedString name="Source"><![CDATA[${n.p.Source.replace(/]]>/g,']]]]><![CDATA[>')}]]></ProtectedString>`:''}</Properties>${Array.isArray(n.kids)?n.kids.map(inst).join(''):''}</Item>`;
 return `<?xml version="1.0" encoding="utf-8"?><roblox version="4">${(proj.roots||[]).map(inst).join('')}</roblox>`;
}
async function publishProject(){
 const placeId=($('#place-id')?.value||'').trim(),status=$('#publish-status');let key=($('#publish-key')?.value||'').trim();
 if(!status)return;
 if(!/^\d+$/.test(placeId)){status.textContent='Enter a valid numeric Roblox Place ID.';return}
 if(!isValidRobloxOpenCloudKey(key)){status.textContent='Enter a valid Roblox Open Cloud API key (no spaces or line breaks).';return}
 const button=$('#pubbtn button.pri');if(button)button.disabled=true;
 status.textContent='Publishing directly to Roblox Open Cloud…';
 try{
  const xml=buildPlacePayloadXml(projectData());
  const form=new FormData();
  form.append('request',new Blob([JSON.stringify({assetType:'Place',published:true})],{type:'application/json'}));
  form.append('fileContent',new Blob([xml],{type:'application/octet-stream'}),'experience.rbxlx');
  const response=await fetch(`https://apis.roblox.com/assets/v1/assets/${placeId}`,{method:'PATCH',headers:{'x-api-key':key},body:form});
  const result=await response.json().catch(()=>({}));
  if(!response.ok){
   if(response.status===401||response.status===403)throw new Error(`Roblox rejected the API key (${response.status}). Confirm it is a valid Roblox Open Cloud key with universe:publish access for Place ${placeId}.`);
   throw new Error(result.message||`Roblox upload failed (HTTP ${response.status}).`);
  }
  let rememberWarning='';
  try{
   localStorage.setItem(placePublishKey(placeId),key);
   localStorage.setItem(projectPublishKey(),placeId);
   if($('#forget-publish-key'))$('#forget-publish-key').disabled=false
  }catch(e){rememberWarning=' Uploaded, but this browser could not save the key.'}
  const opId=typeof result.path==='string'?result.path.split('/').pop():result.operationId;
  status.textContent=(opId?'Roblox accepted the place and is processing it…':'Roblox accepted the place upload.')+rememberWarning;
  if(opId){
   for(let i=0;i<20;i++){
    await new Promise(resolve=>setTimeout(resolve,1500));
    const stRes=await fetch(`https://apis.roblox.com/assets/v1/operations/${encodeURIComponent(opId)}`,{headers:{'x-api-key':key}});
    const st=await stRes.json().catch(()=>({}));
    if(stRes.ok&&st.done){
     status.textContent=(st.error?'Roblox finished with a processing error.':'Roblox finished publishing the place.')+rememberWarning;
     break;
    }
   }
  }
 }catch(e){
  status.textContent=e.name==='TypeError'?'Direct browser request failed (CORS or network error on apis.roblox.com). You can export the project file below.':e.message;
 }
 finally{key='';if(button)button.disabled=false}
}
function openPublish(){
 dlg('Publish to Roblox',publishForm(),[['Publish',publishProject,1],['Export project',exportProject],['Close',closeDlg]]);
 if($('#api-help-toggle'))$('#api-help-toggle').onclick=()=>{
  const section=$('#api-help');if(!section)return;
  const expanded=section.hidden;
  section.hidden=!expanded;$('#api-help-toggle').setAttribute('aria-expanded',String(expanded));
  const video=$('#api-help-video');
  if(video){
   video.onerror=()=>{if($('#api-help-note'))$('#api-help-note').textContent='Video not found. Add tutvideo.mp4 to the repository root and redeploy.'};
   if(expanded)video.load();else video.pause()
  }
 };
 selectedPublishPlace='';
 if($('#place-id'))$('#place-id').oninput=selectPublishPlace;
 try{if($('#place-id'))$('#place-id').value=getProjectPlaceId();selectPublishPlace()}
 catch(e){if($('#forget-publish-key'))$('#forget-publish-key').disabled=false;if($('#publish-status'))$('#publish-status').textContent=e.message}
 if($('#forget-publish-key'))$('#forget-publish-key').onclick=forgetPublishSettings
}
if($('#user'))$('#user').onclick=openPublish;
if($('#pub'))$('#pub').addEventListener('pointerdown',e=>{if(e.target.id==='pub')closeDlg()});
/* ---------- landscape lock (works where the WebView/browser allows it) ---------- */
const lockLand=async()=>{try{if(isTouch&&!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()}catch(e){}
 try{const o=screen.orientation;if(o&&o.lock)await o.lock('landscape')}catch(e){}};
if($('#rot'))$('#rot').addEventListener('click',lockLand);
addEventListener('pointerdown',()=>{if(isTouch&&!document.fullscreenElement)lockLand()});
/* ---------- init ---------- */
drawRibbon();drawDocs();renderTree();select(ws.kids[3]);resize();log('Baseplate template loaded.');loadProjects();
})();
