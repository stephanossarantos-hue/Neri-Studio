// Tiny server: serves the editor + "Sign in with Roblox" (OAuth 2.0 code flow with PKCE).
// Needs Node 18+. No dependencies.  Config via environment variables:
//   ROBLOX_CLIENT_ID, ROBLOX_CLIENT_SECRET, REDIRECT_URI (e.g. https://yourhost/auth/callback), PORT
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (optional cloud project storage)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {toPlaceXml}=require('./place-xml');
const {ROBLOX_CLIENT_ID:CID,ROBLOX_CLIENT_SECRET:SECRET,REDIRECT_URI:REDIR,PORT=3000}=process.env;
const configured=!!(CID&&SECRET&&REDIR),b64=b=>b.toString('base64url');
const pending=new Map(),sessions=new Map(),ROOT=__dirname;
const SUPABASE_URL=process.env.SUPABASE_URL?.replace(/\/+$/,''),SUPABASE_KEY=process.env.SUPABASE_SERVICE_ROLE_KEY;
const storeConfigured=!!(SUPABASE_URL&&SUPABASE_KEY),serviceClasses=new Set(['Workspace','Players','Lighting','MaterialService','ReplicatedFirst','ReplicatedStorage','ServerScriptService','ServerStorage','StarterGui','StarterPack','StarterPlayer','Teams','SoundService','TextChatService']);
const childClasses=new Set(['Part','Model','Folder','Script','LocalScript','ModuleScript','PointLight','Camera','Terrain']);
const OK=new Set(['index.html','manifest.json','studio.css','studio.js','three.min.js']),DIRS=['css','js','vendor'];
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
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
async function readProjectsDb(query,options={}){
 const url=`${SUPABASE_URL}/rest/v1/projects${query}`;
 const response=await fetch(url,{...options,headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${SUPABASE_KEY}`,'Content-Type':'application/json',...options.headers}});
 const text=await response.text();
 if(!response.ok){console.error(`Supabase request failed (${response.status}).`);throw Object.assign(new Error('Cloud storage request failed. Check the Supabase setup.'),{status:502})}
 return text?JSON.parse(text):[];
}
function currentUser(req){return sessions.get(cookie(req).sid)}
function storeUnavailable(res){return fail(res,503,'Cloud saves are not configured on this server.')}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x'),p=u.pathname;
 try{
 if(p==='/auth/me'){const s=currentUser(req);return json(res,{configured,projectStoreConfigured:storeConfigured,signedIn:!!s,...(s||{})})}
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
  if(p.startsWith('/api/projects')){
   if(!storeConfigured)return storeUnavailable(res);
   if(p==='/api/projects'&&req.method==='GET'){
    const q=new URLSearchParams({select:'id,name,updated_at',owner_sub:`eq.${user.sub}`,order:'updated_at.desc'});
    return json(res,await readProjectsDb(`?${q}`));
   }
   if(p==='/api/projects'&&req.method==='POST'){
    const body=await readJson(req);const name=typeof body.name==='string'?body.name.trim():'';
    if(!name||name.length>80)return fail(res,400,'Experience name must be 1 to 80 characters.');
    try{validateProject(body.project)}catch(e){return fail(res,400,e.message)}
    const rows=await readProjectsDb('?select=id,name,updated_at',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({id:crypto.randomUUID(),owner_sub:user.sub,name,project:body.project})});
    return json(res,rows[0],201);
   }
   const match=p.match(/^\/api\/projects\/([0-9a-f-]{36})$/i);
   if(!match)return fail(res,404,'Project not found.');
   const id=match[1],filter=`?id=eq.${encodeURIComponent(id)}&owner_sub=eq.${encodeURIComponent(user.sub)}&select=id,name,project,updated_at`;
   if(req.method==='GET'){
    const rows=await readProjectsDb(filter);return rows.length?json(res,rows[0]):fail(res,404,'Experience not found.');
   }
   if(req.method==='PUT'){
    const body=await readJson(req);const name=typeof body.name==='string'?body.name.trim():'';
    if(!name||name.length>80)return fail(res,400,'Experience name must be 1 to 80 characters.');
    try{validateProject(body.project)}catch(e){return fail(res,400,e.message)}
    const rows=await readProjectsDb(filter,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({name,project:body.project,updated_at:new Date().toISOString()})});
    return rows.length?json(res,rows[0]):fail(res,404,'Experience not found.');
   }
   if(req.method==='DELETE'){
    const rows=await readProjectsDb(filter,{method:'DELETE',headers:{Prefer:'return=representation'}});
    return rows.length?json(res,{deleted:true}):fail(res,404,'Experience not found.');
   }
   return fail(res,405,'Method not allowed.');
  }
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
 const f=path.join(ROOT,rel);fs.readFile(f,(e,d)=>e?send(res,404,'Not found'):send(res,200,d,MIME[path.extname(f)]||'application/octet-stream'));
 }catch(e){
  if(res.headersSent)return;
  if(e.status)return fail(res,e.status,e.message);
  console.error('Request failed.');
  return fail(res,500,'The request could not be completed. Please try again.');
 }
}).listen(PORT,()=>console.log(`Studio on http://localhost:${PORT}  sign-in ${configured?'ENABLED':'not configured (set ROBLOX_CLIENT_ID / ROBLOX_CLIENT_SECRET / REDIRECT_URI)'}`));
