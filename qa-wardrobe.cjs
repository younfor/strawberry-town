const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(let [w,h] of [[440,952],[1200,800]]){
   const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:w<500?2.875:1,isMobile:w<500,hasTouch:true})
   p.on('pageerror',e=>console.log(e.message))
   await p.goto('file://'+process.cwd()+'/game.html')
   if(w<500)await p.evaluate(()=>screenInsets(128,0,0,0))
   const tap=a=>p.locator('[data-act="'+a+'"]').last().tap({timeout:4000})
   const snap=async n=>{await p.waitForTimeout(600);await p.screenshot({path:'test-results/snow'+w+n+'.jpg',quality:90})}
   await tap('enter:0');await tap('crystal');await snap('look')
   assert.deepEqual(await p.evaluate(()=>P.look),[6,3,6])
   await tap('tab:2');await tap('wear:0');await tap('wear:6');await tap('tab:0')
   await tap('wear:2');await tap('wear:6');await tap('photo')
   await snap('shot');await p.reload()
   assert.deepEqual(await p.evaluate(()=>P.pics[0].look),[6,3,6])
   await tap('album');await snap('album')
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
