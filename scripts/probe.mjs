import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
const {SITE_URL,STAGING_PASSWORD,EXPECT_STAGE}=process.env
assert.ok(/^https:\/\/[\w.-]+$/.test(SITE_URL))
const staging=EXPECT_STAGE==='staging'
const get=(p,auth=true)=>fetch(SITE_URL+p,{redirect:'manual',headers:staging&&auth?{Authorization:'Basic '+Buffer.from('review:'+STAGING_PASSWORD).toString('base64')}:{},signal:AbortSignal.timeout(12000)})
let ok=false
for(let i=0;i<36&&!ok;i++){
 try{
 const res=await get('/api/health',false),info=await res.json()
 ok=res.ok&&info.stage===EXPECT_STAGE&&info.status==='ok'&&!!info.revision&&info.revision===process.env.GITHUB_SHA?.slice(0,12)
 }catch{}
 if(!ok)await delay(5000)
}
assert.ok(ok,'Revision missing, unhealthy or wrong stage')
if(staging)assert.equal((await get('/',false)).status,401)
assert.equal((await get('/download')).status,404)
assert.equal((await get('/api/v1/desk')).status,200)
const home=await get('/')
assert.equal(home.status,200)
assert.match(home.headers.get('content-security-policy')??'',/nonce-/)
assert.ok((home.headers.get('x-robots-tag')??'').includes('noindex')===staging)
