import {site,users,ok} from './accounts.mjs';
import {registerHooks,createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('./dance-stage/week-3-app/',import.meta.url);
const require=createRequire(new URL('package.json',root));
const sharp=require('sharp');
const jar=new Map();
const {createBrowserClient}=require('@supabase/ssr');
const {API_URL,ANON_KEY}=JSON.parse(readFileSync('env.local'));
const db=createBrowserClient(API_URL,ANON_KEY,{cookies:{
 getAll:()=>[...jar].map(([name,value])=>({name,value})),
 setAll:entries=>{for(const {name,value} of entries)value?jar.set(name,value):jar.delete(name)}
}});
globalThis.fixtureClient=db;
registerHooks({resolve(name,ctx,next){
 if(name==='@/lib/supabase/client')return {shortCircuit:true,url:'data:text/javascript,export const getSupabase=()=>globalThis.fixtureClient'};
 if(name.startsWith('@/'))return {shortCircuit:true,url:new URL('src/'+name.slice(2)+'.ts',root).href};
 return next(name,ctx);
}});
const org=await import('@/lib/nights/organiser');
const plans=await import('@/lib/nights/plans');

async function as(i){
 if(ok(await db.auth.getSession()).session)ok(await db.auth.signOut({scope:'local'}));
 const u=users[i];
 const session=ok(await db.auth.signInWithPassword({email:u.email,password:u.password}));
 assert.ok(session.user.id===u.id);
}
const feed=async()=>{const res=await fetch(site+'/api/nights');assert.equal(res.status,200);return res.json()};
const event=(name,start=24)=>({name,starts_at:new Date(Date.now()+start*3600000).toISOString(),ends_at:new Date(Date.now()+(start+2)*3600000).toISOString(),venue_name:'Test studio',address:'Synthetic venue',city:'edinburgh',latitude:55,longitude:-3,price_pence:0,styles:['salsa']});
async function run(){
 const pixels=sharp({create:{width:24,height:24,channels:3,background:'#004455'}});
 const jpeg=await pixels.jpeg().withExif({IFD3:{GPSLatitudeRef:'N',GPSLatitude:'0/1 0/1 0/1',GPSLongitudeRef:'E',GPSLongitude:'0/1 0/1 0/1'}}).toBuffer();
 const meta=await sharp(jpeg).metadata();
 assert.ok(meta.exif && meta.exif.includes(Buffer.from([0x25,0x88])) || meta.exif?.includes(Buffer.from([0x88,0x25])), 'GPS marker was not generated');
 console.log('PASS synthetic JPEG contains a GPS directory for zero coordinates');
 const files=[];
 try{
  for(const i of [2,3]){
   await as(i);
   const f=new File([jpeg],'test-photo.jpg',{type:'image/jpeg'});
   const u=new URL(await org.uploadNightImage(f));
   assert.equal(u.origin,new URL(API_URL).origin);
   const path=u.pathname.split('/night-images/')[1];
   files.push([i,path]);
   assert.ok(path.startsWith(users[i].id+'/') && !path.includes(f.name));
   const res=await fetch(u);assert.equal(res.status,200);
   const saved=Buffer.from(await res.arrayBuffer());
   const exif=(await sharp(saved).metadata()).exif;
   if(exif && (exif.includes(Buffer.from([0x25,0x88])) || exif.includes(Buffer.from([0x88,0x25])))){
     console.log('FAIL ST-07 GPS directory retained');
     process.exitCode=1;
   }
   console.log('OBSERVED ST-07 original JPEG bytes identical after storage:',saved.equals(jpeg));
   assert.ok((await sharp(saved).metadata()).width===24);
   const list=ok(await db.storage.from('night-images').list(users[i].id));
   assert.ok(list.some(x=>x.name===path.split('/')[1]));
   console.log('PASS organiser photo upload, generated folder path, public display and own directory listing');
  }
  await as(0);ok(await db.auth.signOut({scope:'local'}));
  const visitor=ok(await db.storage.from('night-images').list(''));
  assert.equal(visitor.length,0);
  console.log('PASS ST-03 signed-out local bucket listing returned zero while two photos existed');
 }finally{
  for(const [i,path] of files){
   await as(i);
   const removed=ok(await db.storage.from('night-images').remove([path]));
   assert.equal(removed.length,1);
  }
  console.log('PASS removed synthetic photo fixtures');
 }
}
run().catch(e=>{console.error('FAILED',e.code||e.name);process.exitCode=1});
