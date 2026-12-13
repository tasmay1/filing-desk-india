import {checkWidgetLoader} from "./check-widget-loader.mjs"
// Local production bundle + read-only hosted Supabase queries. Only a publishable key is required.
import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {randomBytes} from 'node:crypto'
import {setTimeout as sleep} from 'node:timers/promises'
import {chromium} from '@playwright/test'
const password=randomBytes(32).toString('hex'),origin='http://127.0.0.1:3218'
const env={...process.env,PORT:'3218',NEXT_PUBLIC_SITE_URL:'https://staging.example.invalid',DEPLOYMENT_STAGE:'staging',STAGING_PASSWORD:password,RELEASE_APPROVED:'false',COLLECTION_ENABLED:'false',FILING_DESK_DEMO:'false',SOURCE_ARCHIVE_PATH:'',AI_ENABLED:'false',SUPABASE_SERVICE_ROLE_KEY:'',RAZORPAY_TEST_ENABLED:'false'}
Object.assign(env,{TRADINGVIEW_APPROVED:'true',TRADINGVIEW_WIDGETS:'ticker-tape,market-overview,market-quotes,advanced-chart,financials,symbol-overview,technical-analysis,screener,stock-heatmap',TRADINGVIEW_SYMBOLS:'BSE:SENSEX,BSE:MTNL',TRADINGVIEW_VERIFIED_TIMINGS:'screener=delayed,stock-heatmap=delayed'})
execFileSync(process.execPath,['scripts/preflight.mjs'],{env,stdio:'inherit'})
const server=spawn(process.execPath,[resolve('node_modules/next/dist/bin/next'),'start','-H','127.0.0.1'],{cwd:'apps/web',env,stdio:'inherit'})
let browser
try{
 for(let i=0;i<60;i++){try{if((await fetch(origin+'/api/health')).ok)break}catch{}await sleep(250)}
 assert.equal((await fetch(origin)).status,401)
 const headers={Authorization:'Basic '+Buffer.from('review:'+password).toString('base64')}
 const response=await fetch(origin+'/api/v1/desk',{headers})
 assert.equal(response.status,200)
 const data=await response.json()
 assert.equal(data.state,'available')
 assert.equal((await fetch(origin+'/download',{headers})).status,404)
 assert.doesNotMatch(await(await fetch(origin+'/sitemap.xml',{headers})).text(),/<loc>/)
 assert.match(await(await fetch(origin+'/robots.txt')).text(),/Disallow: \//)
 console.log('PASS staging challenge, public API connected to hosted database, ZIP isolation and indexing block')
 browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||undefined})
 for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block',httpCredentials:{username:'review',password,origin}})
 await page.addInitScript(()=>{
 window.metrics={lcp:null,cls:0,violations:[]}
 addEventListener('securitypolicyviolation',e=>window.metrics.violations.push(e.effectiveDirective))
 new PerformanceObserver(events=>{for(const e of events.getEntries())window.metrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})
 new PerformanceObserver(events=>{for(const e of events.getEntries())if(!e.hadRecentInput)window.metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true})
 })
 const res=await page.goto(origin)
 assert.equal(res.status(),200)
 assert.match(res.headers()['x-robots-tag'],/noindex/)
 await page.waitForSelector('html[data-ready]',{timeout:18000})
 await page.waitForTimeout(800)
 const stats=await page.evaluate(()=>({...window.metrics,overflow:document.documentElement.scrollWidth>innerWidth}))
 console.log('Local sample',width,stats)
 assert.equal(stats.overflow,false)
 assert.deepEqual(stats.violations,[])
 await checkWidgetLoader(page,origin,data.news.some(a=>a.companies.includes("MTNL")) || data.filings.some(f=>f.company_name === "MTNL"))
 await page.goto(origin+'/profile')
 await page.getByRole('button',{name:'Forgot password'}).click()
 await page.getByRole('button',{name:'Send recovery link'}).waitFor()
 await page.close()
 }
}finally{await browser?.close();server.kill('SIGTERM')}
