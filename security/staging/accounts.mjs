import {createRequire} from 'node:module';
import fs from 'node:fs';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
const require=createRequire(new URL('./dance-stage/week-3-app/package.json',import.meta.url));
const {createClient}=require('@supabase/supabase-js');
const {API_URL,ANON_KEY,SERVICE_ROLE_KEY,MAILPIT_URL}=JSON.parse(fs.readFileSync('env.local'));
export const site='http://127.0.0.1:34167';
for(const address of [API_URL,MAILPIT_URL]) assert.match(address,/^http:\/\/127\.0\.0\.1:\d+\/?$/);
const request=globalThis.fetch;
globalThis.fetch=(url,opts={})=>{
 const origin=new URL(url.url??url).origin;
 assert.ok([API_URL,MAILPIT_URL,site].map(v=>new URL(v).origin).includes(origin));
 return request(url,{...opts,redirect:'manual'});
};
export const client=(key=ANON_KEY)=>createClient(API_URL,key,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
export const ok=({data,error})=>{if(error)throw Error('local provider '+(error.code||error.status||error.name));return data};
const password=()=>randomBytes(22).toString('hex')+'!Az';
const file='fixtures.private.json';
export const users=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):['dancer','dancer','organiser','organiser'].map((role,i)=>({email:'stage'+i+'@example.test',password:password(),user_metadata:{account_type:role,confirmed_18_plus:true,privacy_version:'2026-12-v2'}}));
const save=()=>fs.writeFileSync(file,JSON.stringify(users),{mode:0o600});
export const login=async i=>{const c=client();const r=ok(await c.auth.signInWithPassword({email:users[i].email,password:users[i].password}));assert.equal(r.user.id,users[i].id);return c};
async function linkFor(email,kind){
 for(let i=0;i<15;i++){
  const inbox=await (await fetch(MAILPIT_URL+'/api/v1/messages')).json();
  for(const item of inbox.messages.filter(x=>x.To.some(y=>y.Address===email))){
   const message=await (await fetch(MAILPIT_URL+'/api/v1/message/'+item.ID)).json();
   for(const m of message.HTML.matchAll(/href="([^"]+)"/g)){
    const url=new URL(m[1].replaceAll('&amp;','&'));
    if(url.origin===new URL(API_URL).origin && url.searchParams.get('type')===kind)return url;
   }
  }
  await new Promise(resolve=>setTimeout(resolve,350));
 }
 throw Error('Missing local '+kind+' mail');
}
async function redeem(kind,redirect){
 const link=await linkFor(users[0].email,kind);
 const response=await fetch(link);
 assert.ok([302,303].includes(response.status));
 const dest=new URL(response.headers.get('location'));
 assert.ok(dest.origin===site && dest.pathname+dest.search===redirect,'Local redirect mismatch');
 const params=new URLSearchParams(dest.hash.slice(1));
 assert.ok(params.has('access_token')&&params.get('type')===kind,'Missing new session');
 const c=client();
 ok(await c.auth.setSession({access_token:params.get('access_token'),refresh_token:params.get('refresh_token')}));
 return c;
}
async function main(){
 save();
 const admin=client(SERVICE_ROLE_KEY);
 const existing=ok(await admin.auth.admin.listUsers()).users;
 for(const [i,u] of users.entries()){
  let user=existing.find(x=>x.email===u.email);
  if(!user){
    user=i===0?ok(await client().auth.signUp({email:u.email,password:u.password,options:{data:u.user_metadata,emailRedirectTo:site+'/auth/confirm'}})).user:
      ok(await admin.auth.admin.createUser({email:u.email,password:u.password,user_metadata:u.user_metadata,email_confirm:true})).user;
  }
  u.id=user.id;save();
  if(!i&&!user.email_confirmed_at){
    const c=await redeem('signup','/auth/confirm');
    assert.equal(ok(await c.auth.getUser()).user.id,u.id);
    ok(await c.auth.signOut({scope:'local'}));
    console.log('PASS real local signup, Mailpit confirmation and loopback callback');
  }
  const c=await login(i);
  const profile=ok(await c.from('profiles').select('account_type,confirmed_18_plus_at').single());
  assert.ok(profile.account_type===u.user_metadata.account_type&&profile.confirmed_18_plus_at);
  ok(await c.auth.signOut({scope:'local'}));assert.equal(ok(await c.auth.getSession()).session,null);
  console.log('PASS',u.user_metadata.account_type,i+1,'profile, sign-in and local session clearing');
 }
 if(!users[0].reset){
  const redirect='/auth/confirm?next=/reset-password';
  ok(await client().auth.resetPasswordForEmail(users[0].email,{redirectTo:site+redirect}));
  const c=await redeem('recovery',redirect);
  const next=password();ok(await c.auth.updateUser({password:next}));users[0].password=next;users[0].reset=true;save();
  ok(await c.auth.signOut({scope:'local'}));const fresh=await login(0);ok(await fresh.auth.signOut({scope:'local'}));
  console.log('PASS local recovery email, callback, password update and fresh sign-in');
 }
}
if(process.argv[1].endsWith('/accounts.mjs'))main().catch(e=>{console.error('FAILED',e.code||e.name);process.exitCode=1});
