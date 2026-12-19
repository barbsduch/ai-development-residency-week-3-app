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
 for(const [path,copy] of [['/','Find your next dance'],['/login','Log in'],['/signup','Join as a dancer'],['/privacy','Privacy notice']]){
  const res=await fetch(site+path);assert.equal(res.status,200);assert.ok((await res.text()).includes(copy));
 }
 console.log('PASS four local Next pages with expected copy');
 await as(2);
 const ids=[];
 try{
 const draft=await org.createNight(event('Stage Draft'),false);ids.push(draft);
 const past=await org.createNight(event('Stage Past',-72),true);ids.push(past);
 const live=await org.createNight(event('Stage Social'),true);ids.push(live);
 const list=await feed();assert.ok(list.some(x=>x.id===live));assert.ok(!list.some(x=>x.id===draft||x.id===past));
 for(const method of ['POST','PUT'])assert.equal((await fetch(site+'/api/nights',{method})).status,405);
 console.log('PASS SV-01 Next feed includes the published future fixture, excludes draft and ended fixtures, POST and PUT return 405');
 const before=Date.now();await org.confirmTonight(live);
 const confirmed=await org.getMyNight(live);
 assert.ok(Date.parse(confirmed.confirmed_at)>=before&&Date.parse(confirmed.confirmed_at)<=Date.now());
 console.log('PASS DM-02 normal confirmation used current time');
 await as(3);assert.ok(!(await org.listMyNights()).some(x=>ids.includes(x.id)));
 console.log('PASS second organiser has separate listings');
 await as(0);
 for(const kind of ['saved','going'])await plans.writePlan(users[0].id,{night_id:live,kind},true);
 await plans.writeSolo(users[0].id,live,true);assert.equal(await plans.readSolo(users[0].id,live),true);
 assert.equal(await plans.readCrowd(live),null);
 assert.equal((await plans.readPlans(users[0].id,users[0].email)).filter(x=>x.night_id===live).length,2);
 await as(1);assert.equal((await plans.readPlans(users[1].id,users[1].email)).filter(x=>x.night_id===live).length,0);
 console.log('PASS saved and going plans, solo choice, crowd suppression and second dancer isolation');
 await as(2);await org.setNightStatus(live,'cancelled','Fixture');
 assert.equal((await org.getMyNight(live)).status,'cancelled');
 await org.updateNight(draft,{published:true});assert.ok((await feed()).some(x=>x.id===draft));
 console.log('PASS cancellation and draft publication');
 }finally{
  await as(2);
  for(const id of ids)await org.deleteNight(id);
 }
 console.log('PASS temporary event cleanup');
 assert.ok(jar.size>0);ok(await db.auth.signOut({scope:'local'}));assert.equal(jar.size,0);
 console.log('PASS local SDK sign-out emptied the test cookie jar');
}
run().catch(e=>{console.error('FAILED',e.code||e.name);process.exitCode=1});
