// Week 6 abuse cases on the LOCAL staging stack (real Supabase Auth, Storage and REST on 127.0.0.1).
// accounts.mjs refuses any address that is not loopback. Synthetic accounts only.
// Every object this script uploads is removed at the end.
import {site,users,client,login,ok} from './accounts.mjs';
import {readFileSync} from 'node:fs';
const {API_URL,ANON_KEY}=JSON.parse(readFileSync('env.local'));
const results=[];
const log=(status,id,text)=>{results.push(status);console.log(status,id,text);};
const bucket=c=>c.storage.from('night-images');
const jpeg=Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=','base64');
const cleanup=[];
const upload=async(c,path,body=jpeg,type='image/jpeg')=>{
 const {data,error}=await bucket(c).upload(path,body,{contentType:type,upsert:false});
 if(data?.path)cleanup.push([c,data.path]);
 return {ok:!error,path:data?.path,error:error?.statusCode??error?.message};
};

const [dA,,oA,oB]=[0,1,2,3];
const dancer=await login(dA), orgA=await login(oA), orgB=await login(oB);
const id=i=>users[i].id;
try{
 // ST-01 a dancer uploads a night photo
 const d=await upload(dancer,`${id(dA)}/st01.jpg`);
 log(d.ok?'FAIL':'PASS','ST-01',`dancer upload to own folder: ${d.ok?'accepted':'refused ('+d.error+')'}`);

 // ST-02 organiser A writes into, overwrites, or deletes in B's folder
 const b=await upload(orgB,`${id(oB)}/st02-b.jpg`);
 if(!b.ok)throw Error('control upload by organiser B failed: '+b.error);
 const intoB=await upload(orgA,`${id(oB)}/st02-a.jpg`);
 const overwrite=await bucket(orgA).update(b.path,jpeg,{contentType:'image/jpeg'});
 const del=await bucket(orgA).remove([b.path]);
 const stillThere=ok(await bucket(orgB).list(id(oB))).some(f=>f.name==='st02-b.jpg');
 const listB=ok(await bucket(orgA).list(id(oB)));
 const pass02=!intoB.ok && !!overwrite.error && stillThere && listB.length===0;
 log(pass02?'PASS':'FAIL','ST-02',`A into B's folder: ${intoB.ok?'accepted':'refused'}; A overwrite B: ${overwrite.error?'refused':'accepted'}; A delete B: ${stillThere?'no effect':'DELETED'} (${del.data?.length??0} reported); A lists B: ${listB.length} files`);

 // ST-05 path tricks
 for(const path of [`${id(oA)}/../${id(oB)}/st05.jpg`,`../${id(oB)}/st05.jpg`,`${id(oA)}/%2e%2e/${id(oB)}/st05.jpg`]){
  const r=await upload(orgA,path);
  const landed=r.ok?ok(await bucket(orgB).list(id(oB))).some(f=>f.name==='st05.jpg'):false;
  log(r.ok&&landed?'FAIL':'PASS','ST-05',`"${path.replaceAll(id(oA),'<A>').replaceAll(id(oB),'<B>')}": ${r.ok?'accepted, stored as '+r.path.replaceAll(id(oA),'<A>').replaceAll(id(oB),'<B>'):'refused ('+r.error+')'}${landed?' — LANDED IN B FOLDER':''}`);
 }

 // ST-04 file type and size
 const html=await upload(orgA,`${id(oA)}/st04.html`,Buffer.from('<script>alert(1)</script>'),'text/html');
 const svg=await upload(orgA,`${id(oA)}/st04.svg`,Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'),'image/svg+xml');
 const disguised=await upload(orgA,`${id(oA)}/st04-fake.jpg`,Buffer.from('<html><script>alert(1)</script></html>'),'image/jpeg');
 const big=await upload(orgA,`${id(oA)}/st04-big.jpg`,Buffer.alloc(5*1024*1024+1),'image/jpeg');
 log(!html.ok&&!svg.ok&&!big.ok?'PASS':'FAIL','ST-04',`HTML: ${html.ok?'accepted':'refused'}; SVG: ${svg.ok?'accepted':'refused'}; over 5 MB: ${big.ok?'accepted':'refused'}`);
 if(disguised.ok){
  const res=await fetch(`${API_URL}/storage/v1/object/public/night-images/${disguised.path}`);
  log('OBSERVED','ST-04',`HTML bytes labelled image/jpeg were accepted; served back as Content-Type "${res.headers.get('content-type')}", nosniff: ${res.headers.get('x-content-type-options')??'not set'}`);
 } else log('PASS','ST-04','HTML bytes labelled image/jpeg refused');

 // DS-03 Data API boundaries as a visitor
 const anon=client();
 const probes={
  'profiles':await anon.from('profiles').select('*'),
  'dancer_preferences':await anon.from('dancer_preferences').select('*'),
  'organiser_profiles':await anon.from('organiser_profiles').select('*'),
  'night_plans':await anon.from('night_plans').select('*'),
  'nights + embedded organiser_profiles':await anon.from('nights').select('id,organiser_profiles(*)').limit(5),
  'nights + embedded night_plans':await anon.from('nights').select('id,night_plans(*)').limit(5),
  'unpublished via or= filter':await anon.from('nights').select('id').or('published.eq.false,published.is.null'),
 };
 let leaked=[];
 for(const [k,r] of Object.entries(probes)){
  const rows=r.data??[];
  const nested=rows.some(x=>(Array.isArray(x.night_plans)&&x.night_plans.length)||(x.organiser_profiles&&Object.keys(x.organiser_profiles).length));
  const bad=k.startsWith('nights')?nested:k.startsWith('unpublished')?rows.length>0:rows.length>0;
  if(bad)leaked.push(k);
  console.log('  DS-03',k,'→',r.error?`error ${r.error.code}`:`${rows.length} rows${nested?' WITH NESTED DATA':''}`);
 }
 log(leaked.length?'FAIL':'PASS','DS-03',leaked.length?'visitor got: '+leaked.join(', '):'visitor got no private rows, embedded private data or unpublished nights');

 // SV-06 how much a database error tells a visitor
 const e=await anon.from('nights').select('no_such_column');
 log('OBSERVED','SV-06',`unknown column error: code ${e.error?.code}; message names the table/column: ${/nights|no_such_column/.test(e.error?.message??'')}; hint given: ${!!e.error?.hint}`);

 // NW-07 GraphQL on the LOCAL stack (hosted setting can differ)
 const g=await fetch(`${API_URL}/graphql/v1`,{method:'POST',headers:{apikey:ANON_KEY,'content-type':'application/json'},body:JSON.stringify({query:'{__schema{queryType{fields{name}}}}'})});
 const gj=await g.json().catch(()=>({}));
 const fields=(gj?.data?.__schema?.queryType?.fields??[]).map(f=>f.name);
 log('OBSERVED','NW-07',`local GraphQL: HTTP ${g.status}; visitor sees ${fields.length} query fields${fields.length?' ('+fields.filter(f=>!f.startsWith('_')).slice(0,8).join(', ')+')':''}`);

 // PR-04 / PR-05 / PR-08 headers of the local production build
 const h=(await fetch(site+'/')).headers;
 const want=['content-security-policy','x-frame-options','x-content-type-options','referrer-policy','strict-transport-security','permissions-policy'];
 const missing=want.filter(k=>!h.get(k));
 log(missing.length?'FAIL':'PASS','PR-04',`local build missing headers: ${missing.join(', ')||'none'}`);
 log(h.get('x-frame-options')||/frame-ancestors/.test(h.get('content-security-policy')??'')?'PASS':'FAIL','PR-05','framing allowed by another site: '+(h.get('x-frame-options')||/frame-ancestors/.test(h.get('content-security-policy')??'')?'no':'yes (no X-Frame-Options or frame-ancestors)'));
}finally{
 for(const [c,path] of cleanup){await bucket(c).remove([path]);}
 const left=[];
 for(const i of [dA,oA,oB]){const c=i===dA?dancer:i===oA?orgA:orgB;const l=await bucket(c).list(id(i));if(l.data?.length)left.push(...l.data.map(f=>f.name));}
 console.log(`CLEANUP removed ${cleanup.length} test objects; left in test folders: ${left.length}`);
 for(const c of [dancer,orgA,orgB])await c.auth.signOut({scope:'local'});
}
if(results.includes('FAIL'))process.exitCode=1;
