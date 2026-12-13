// Tiny server: serves the editor + "Sign in with Roblox" (OAuth 2.0 code flow with PKCE).
// Needs Node 18+. No dependencies.  Config via environment variables:
//   ROBLOX_CLIENT_ID, ROBLOX_CLIENT_SECRET, REDIRECT_URI (e.g. https://yourhost/auth/callback), PORT
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {ROBLOX_CLIENT_ID:CID,ROBLOX_CLIENT_SECRET:SECRET,REDIRECT_URI:REDIR,PORT=3000}=process.env;
const configured=!!(CID&&SECRET&&REDIR),b64=b=>b.toString('base64url');
const pending=new Map(),sessions=new Map(),ROOT=__dirname;
const OK=new Set(['index.html','manifest.json','studio.css','studio.js','three.min.js']),DIRS=['css','js','vendor'];
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'};
const cookie=r=>Object.fromEntries((r.headers.cookie||'').split(';').map(c=>c.trim().split('=')).filter(a=>a[0]));
const send=(res,code,body,type='text/plain',h={})=>{res.writeHead(code,{'Content-Type':type,...h});res.end(body)};
const json=(res,o)=>send(res,200,JSON.stringify(o),'application/json',{'Cache-Control':'no-store'});
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x'),p=u.pathname;
 try{
 if(p==='/auth/me'){const s=sessions.get(cookie(req).sid);return json(res,{configured,signedIn:!!s,...(s||{})})}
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
 // static files (allow-listed only)
 const rel=p==='/'?'index.html':p.slice(1),top=rel.split('/')[0];
 if(!(OK.has(rel)||DIRS.includes(top))||rel.includes('..'))return send(res,404,'Not found');
 const f=path.join(ROOT,rel);fs.readFile(f,(e,d)=>e?send(res,404,'Not found'):send(res,200,d,MIME[path.extname(f)]||'application/octet-stream'));
 }catch(e){send(res,500,'Server error')}
}).listen(PORT,()=>console.log(`Studio on http://localhost:${PORT}  sign-in ${configured?'ENABLED':'not configured (set ROBLOX_CLIENT_ID / ROBLOX_CLIENT_SECRET / REDIRECT_URI)'}`));
