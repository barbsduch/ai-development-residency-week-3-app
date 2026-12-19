import subprocess,json,os,sys,urllib.parse,pathlib
home=pathlib.Path(__file__).resolve().parent
os.chdir(home/'dance-stage/week-3-app')
assert not list(pathlib.Path().glob('.env*'))
s=json.load(open(home/'env.local'))
for k in ('API_URL','DB_URL','MAILPIT_URL'):
 assert urllib.parse.urlsplit(s[k]).hostname=='127.0.0.1'
env=dict(PATH='/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin',HOME=str(home),NEXT_TELEMETRY_DISABLED='1',NEXT_PUBLIC_SITE_URL='http://127.0.0.1:34167',NEXT_PUBLIC_SUPABASE_URL=s['API_URL'],NEXT_PUBLIC_SUPABASE_ANON_KEY=s['ANON_KEY'])
cmd=['npm','run','build'] if sys.argv[1]=='build' else ['node','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','34167']
os.execvpe(cmd[0],cmd,env)
