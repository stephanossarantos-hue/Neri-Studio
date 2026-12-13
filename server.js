// Tiny server: serves the editor + "Sign in with Roblox" (OAuth 2.0 code flow with PKCE).
// Needs Node 18+. No dependencies.  Config via environment variables:
//   ROBLOX_CLIENT_ID, ROBLOX_CLIENT_SECRET, REDIRECT_URI (e.g. https://yourhost/auth/callback), PORT
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {toPlaceXml}=require('./place-xml');
const {ROBLOX_CLIENT_ID:CID,ROBLOX_CLIENT_SECRET:SECRET,REDIRECT_URI:REDIR,PORT=3000}=process.env;
const configured=!!(CID&&SECRET&&REDIR),b64=b=>b.toString('base64url');
const pending=new Map(),sessions=new Map(),ROOT=__dirname;
const serviceClasses=new Set(['Workspace','Players','Lighting','MaterialService','ReplicatedFirst','ReplicatedStorage','ServerScriptService','ServerStorage','StarterGui','StarterPack','StarterPlayer','Teams','SoundService','TextChatService']);
const childClasses=new Set(['Part','Model','Folder','Script','LocalScript','ModuleScript','PointLight','Camera','Terrain']);
const OK=new Set(['index.html','manifest.json','studio.css','studio.js','three.min.js','tutvideo.mp4']),DIRS=['css','js','vendor'];
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.mp4':'video/mp4'};
const cookie=r=>Object.fromEntries((r.headers.cookie||'').split(';').map(c=>c.trim().split('=')).filter(a=>a[0]));
const send=(res,code,body,type='text/plain',h={})=>{res.writeHead(code,{'Content-Type':type,...h});res.end(body)};
const json=(res,o,code=200)=>send(res,code,JSON.stringify(o),'application/json',{'Cache-Control':'no-store'});
const fail=(res,code,error)=>json(res,{error},code);
async function readJson(req,max=2*1024*1024){
 const chunks=[];let size=0;
 for await(const chunk of req){size+=chunk.length;if(size>max)throw Object.assign(new Error('Request body is too large.'),{status:413});chunks.push(chunk)}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}
 catch{throw Object.assign(new Error('Request body must be valid JSON.'),{status:400})}
}
function validateProject(project){
 if(!project||project.version!==1||!Array.isArray(project.roots))throw new Error('Unsupported experience data.');
 let count=0;
 const walk=(node,depth,root=false)=>{
  if(depth>64||++count>10000||!node||typeof node!=='object'||Array.isArray(node))throw new Error('Experience hierarchy is invalid or too large.');
  const allowed=root?serviceClasses:childClasses;
  if(!allowed.has(node.cls)||typeof node.name!=='string'||node.name.length>200||!node.p||typeof node.p!=='object'||!Array.isArray(node.kids))throw new Error('Experience contains an invalid object.');
  node.kids.forEach(child=>walk(child,depth+1,false));
 };
 project.roots.forEach(node=>walk(node,0,true));
 if(!project.roots.some(node=>node.cls==='Workspace'))throw new Error('Experience is missing its Workspace service.');
}
function currentUser(req){return sessions.get(cookie(req).sid)}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x'),p=u.pathname;
 try{
 if(p==='/auth/me'){const s=currentUser(req);return json(res,{configured,signedIn:!!s,...(s||{})})}
 if(p==='/auth/login'){
  if(!configured)return send(res,503,'Sign-in is not configured on this server.');
  const verifier=b64(crypto.randomBytes(32)),state=b64(crypto.randomBytes(16)),challenge=b64(crypto.createHash('sha256').update(verifier).digest());
  pending.set(state,{verifier,t:Date.now()});
  const q=new URLSearchParams({client_id:CID,redirect_uri:REDIR,scope:'openid profile',response_type:'code',code_challenge:challenge,code_challenge_method:'S256',state});
  return send(res,302,'',  'text/plain',{Location:'https://apis.roblox.com/oauth/v1/authorize?'+q})}
 if(p==='/auth/callback'){
  const st=pending.get(u.searchParams.get('state'));pending.delete(u.searchParams.get('state'));
  if(!st||Date.now()-st.t>600000||!u.searchParams.get('code'))return send(res,400,'Sign-in failed or expired. Go back and try again.');
  const tr=await fetch('https://apis.roblox.com/oauth/v1/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
   body:new URLSearchParams({grant_type:'authorization_code',code:u.searchParams.get('code'),code_verifier:st.verifier,client_id:CID,client_secret:SECRET,redirect_uri:REDIR})});
  const tok=await tr.json();if(!tok.access_token)return send(res,400,'Roblox did not return a token.');
  const ui=await (await fetch('https://apis.roblox.com/oauth/v1/userinfo',{headers:{Authorization:'Bearer '+tok.access_token}})).json();
  const sid=b64(crypto.randomBytes(24));sessions.set(sid,{sub:ui.sub,name:ui.name||ui.preferred_username,username:ui.preferred_username,picture:ui.picture||''});
  return send(res,302,'','text/plain',{Location:'/','Set-Cookie':`sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${REDIR.startsWith('https')?'; Secure':''}`})}
 if(p==='/auth/logout'){sessions.delete(cookie(req).sid);return send(res,302,'','text/plain',{Location:'/','Set-Cookie':'sid=; Path=/; Max-Age=0'})}
 if(p.startsWith('/api/')){
  const user=currentUser(req);
  if(!user)return fail(res,401,'Sign in with Roblox first.');
  if(p==='/api/publish'&&req.method==='POST'){
   const body=await readJson(req);const placeId=String(body.placeId||''),apiKey=String(body.apiKey||'');
   if(!/^\d{1,20}$/.test(placeId)||apiKey.length<8||apiKey.length>512||/[\r\n]/.test(apiKey))return fail(res,400,'Enter a valid Place ID and Open Cloud API key.');
   try{validateProject(body.project)}catch(e){return fail(res,400,e.message)}
   let xml;try{xml=toPlaceXml(body.project)}catch(e){return fail(res,400,e.message)}
   const form=new FormData();
   form.append('request',new Blob([JSON.stringify({assetType:'Place',published:true})],{type:'application/json'}));
   form.append('fileContent',new Blob([xml],{type:'application/octet-stream'}),'experience.rbxlx');
   const response=await fetch(`https://apis.roblox.com/assets/v1/assets/${placeId}`,{method:'PATCH',headers:{'x-api-key':apiKey},body:form});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)return fail(res,502,`Roblox rejected the upload (HTTP ${response.status}). Check the Place ID and key permissions.`);
   const operationId=typeof result.path==='string'?result.path.split('/').pop():result.operationId;
   return json(res,{operationId,message:operationId?'Roblox accepted the place and is processing it.':'Roblox accepted the place upload.'},202);
  }
  if(p==='/api/publish-status'&&req.method==='POST'){
   const body=await readJson(req,16384),apiKey=String(body.apiKey||''),operationId=String(body.operationId||'');
   if(!/^[\w-]{1,200}$/.test(operationId)||apiKey.length<8||apiKey.length>512||/[\r\n]/.test(apiKey))return fail(res,400,'Invalid publish status request.');
   const response=await fetch(`https://apis.roblox.com/assets/v1/operations/${encodeURIComponent(operationId)}`,{headers:{'x-api-key':apiKey}});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)return fail(res,502,`Roblox status check failed (HTTP ${response.status}).`);
   return json(res,{done:!!result.done,error:result.error? 'Roblox could not process the uploaded place.':null});
  }
  return fail(res,404,'Not found.');
 }
 // static files (allow-listed only)
 const rel=p==='/'?'index.html':p.slice(1),top=rel.split('/')[0];
 if(!(OK.has(rel)||DIRS.includes(top))||rel.includes('..'))return send(res,404,'Not found');
 const f=path.join(ROOT,rel),type=MIME[path.extname(f)]||'application/octet-stream';
 if(rel==='tutvideo.mp4'){
  fs.stat(f,(e,stat)=>{
   if(e||!stat.isFile())return send(res,404,'Not found');
   const range=req.headers.range;
   if(!range){
    res.writeHead(200,{'Content-Type':type,'Content-Length':stat.size,'Accept-Ranges':'bytes'});
    return req.method==='HEAD'?res.end():fs.createReadStream(f).pipe(res)
   }
   const match=/^bytes=(\d*)-(\d*)$/.exec(range);
   if(!match||(!match[1]&&!match[2]))return send(res,416,'Invalid range',type,{'Content-Range':`bytes */${stat.size}`,'Accept-Ranges':'bytes'});
   let start,end;
   if(match[1]){start=Number(match[1]);end=match[2]?Number(match[2]):stat.size-1}
   else{const suffix=Number(match[2]);start=Math.max(0,stat.size-suffix);end=stat.size-1}
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=stat.size||end<start)return send(res,416,'Invalid range',type,{'Content-Range':`bytes */${stat.size}`,'Accept-Ranges':'bytes'});
   end=Math.min(end,stat.size-1);
   res.writeHead(206,{'Content-Type':type,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${stat.size}`,'Accept-Ranges':'bytes'});
   return req.method==='HEAD'?res.end():fs.createReadStream(f,{start,end}).pipe(res)
  });
  return
 }
 fs.readFile(f,(e,d)=>e?send(res,404,'Not found'):send(res,200,d,type));
 }catch(e){
  if(res.headersSent)return;
  if(e.status)return fail(res,e.status,e.message);
  console.error('Request failed.');
  return fail(res,500,'The request could not be completed. Please try again.');
 }
}).listen(PORT,()=>console.log(`Studio on http://localhost:${PORT}  sign-in ${configured?'ENABLED':'not configured (set ROBLOX_CLIENT_ID / ROBLOX_CLIENT_SECRET / REDIRECT_URI)'}`));
