const scheduler={
 async scheduled(_event,env,context){
  context.waitUntil((async()=>{
   if(!env.SITE_ORIGIN||!env.CRON_SECRET)throw new Error('Scheduler is not configured')
   const origin=new URL(env.SITE_ORIGIN)
   if(origin.protocol!=='https:')throw new Error('HTTPS site required')
   const response=await fetch(new URL('/api/jobs/collect',origin),{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+env.CRON_SECRET},signal:AbortSignal.timeout(240000)})
   if(!response.ok)throw new Error('Collection failed with HTTP '+response.status)
  })())
 }
}
export default scheduler
