// Serves the editor and proxies Roblox Open Cloud place publishing.
// Needs Node 18+. No dependencies. Configure PORT when required by the host.
const http=require('http'),fs=require('fs'),path=require('path');
const {toPlaceXml}=require('./place-xml');
const {PORT=3000}=process.env;
const ROOT=__dirname;
const serviceClasses=new Set(['Workspace','Players','Lighting','MaterialService','ReplicatedFirst','ReplicatedStorage','ServerScriptService','ServerStorage','StarterGui','StarterPack','StarterPlayer','Teams','SoundService','TextChatService']);
const childClasses=new Set(['Part','Model','Folder','ScreenGui','Frame','TextLabel','Script','LocalScript','ModuleScript','RemoteEvent','PointLight','Camera','Terrain']);
const OK=new Set(['index.html','manifest.json','studio.css','studio.js','three.min.js','tutvideo.mp4']),DIRS=['css','js','vendor'];
const MIME={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.mp4':'video/mp4'};
const send=(res,code,body,type='text/plain',h={})=>{res.writeHead(code,{'Content-Type':type,...h});res.end(body)};
const json=(res,o,code=200)=>send(res,code,JSON.stringify(o),'application/json',{'Cache-Control':'no-store'});
const fail=(res,code,error)=>json(res,{error},code);
function isValidRobloxOpenCloudKey(apiKey){
 return typeof apiKey==='string'&&apiKey.length>=16&&apiKey.length<=1024&&!/\s/.test(apiKey);
}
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
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x'),p=u.pathname;
 try{
 if(p==='/health')return json(res,{ok:true});
 if(p.startsWith('/api/')){
  if(p==='/api/publish'&&req.method==='POST'){
   const body=await readJson(req);const placeId=String(body.placeId||''),apiKey=String(body.apiKey||'').trim();
   if(!/^\d{1,20}$/.test(placeId)||!isValidRobloxOpenCloudKey(apiKey))return fail(res,400,'Enter a valid numeric Place ID and a valid Roblox Open Cloud API key.');
   try{validateProject(body.project)}catch(e){return fail(res,400,e.message)}
   let xml;try{xml=toPlaceXml(body.project)}catch(e){return fail(res,400,e.message)}
   const form=new FormData();
   form.append('request',new Blob([JSON.stringify({assetType:'Place',published:true})],{type:'application/json'}));
   form.append('fileContent',new Blob([xml],{type:'application/octet-stream'}),'experience.rbxlx');
   const response=await fetch(`https://apis.roblox.com/assets/v1/assets/${placeId}`,{method:'PATCH',headers:{'x-api-key':apiKey},body:form});
   const result=await response.json().catch(()=>({}));
   if(!response.ok){
    if(response.status===401||response.status===403)return fail(res,401,`Roblox rejected the API key (${response.status}). Use a valid Roblox Open Cloud key with universe:publish access.`);
    return fail(res,502,`Roblox rejected the upload (HTTP ${response.status}). Check the Place ID and key permissions.`);
   }
   const operationId=typeof result.path==='string'?result.path.split('/').pop():result.operationId;
   return json(res,{operationId,message:operationId?'Roblox accepted the place and is processing it.':'Roblox accepted the place upload.'},202);
  }
  if(p==='/api/publish-status'&&req.method==='POST'){
   const body=await readJson(req,16384),apiKey=String(body.apiKey||'').trim(),operationId=String(body.operationId||'');
   if(!/^[\w-]{1,200}$/.test(operationId)||!isValidRobloxOpenCloudKey(apiKey))return fail(res,400,'Invalid publish status request or Roblox Open Cloud API key.');
   const response=await fetch(`https://apis.roblox.com/assets/v1/operations/${encodeURIComponent(operationId)}`,{headers:{'x-api-key':apiKey}});
   const result=await response.json().catch(()=>({}));
   if(!response.ok){
    if(response.status===401||response.status===403)return fail(res,401,`Roblox rejected the API key (${response.status}).`);
    return fail(res,502,`Roblox status check failed (HTTP ${response.status}).`);
   }
   return json(res,{done:!!result.done,error:result.error?'Roblox could not process the uploaded place.':null});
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
}).listen(PORT,()=>console.log(`Studio on http://localhost:${PORT}`));
```[span_0](start_span)[span_0](end_span)

Which individual file (`index.html` or `studio.js`) do you want me to output by itself next?
