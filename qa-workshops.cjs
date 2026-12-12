const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:440,height:952},isMobile:true,hasTouch:true,deviceScaleFactor:2.875})
 page.setDefaultTimeout(6500)
 let errors=[]
 page.on('pageerror',err=>errors.push(String(err)))
 await page.goto('file://'+process.cwd()+'/game.html')
 const val=code=>page.evaluate(s=>eval(s),code),click=x=>page.locator('[data-act="'+x+'"]').last().tap()
 const snap=async name=>{
  await page.waitForTimeout(440)
  const bad=await page.evaluate(()=>{
   const visible=big.firstChild?big:stage, a=[]
   for(const el of visible.querySelectorAll('button,select,input')){
    if(el.closest('.pairList,.planRows,#bank,#selected'))continue
    let r=el.getBoundingClientRect()
    if(r.x<-.5||r.right>innerWidth+1||r.top<43||r.bottom>innerHeight+1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))a.push(el.dataset.act||el.id)
   }
   return a
  })
  assert.deepEqual(bad,[],name+' '+bad)
  await page.screenshot({path:'test-results/play-'+name+'.jpg',quality:88})
 }
 fs.mkdirSync('test-results',{recursive:true})
 await val("screenInsets(128,0,0,0);androidVersion('1.2.0','')")
 const solve=async()=>{
  const length=await val('Q.list.length')
  for(let i=0;i<length;i++){
   await page.waitForFunction(n=>Q.at===n&&!Q.right,i)
   const [id,k]=await val('[Q.id,Q.k]')
   await click('answer:'+id)
   if(k.startsWith('w'))await click('said')
  }
  await page.waitForSelector('.reward')
 }
 assert.deepEqual(await val('[paths.length,contrast.length,Object.keys(voices).filter(i=>!recordings[i])]'),[810,34,[]])
 const result=await val(`(()=>{
   let old=P;P={...P,points:0,scores:{},repeat:[],focus:[1,0],count:0}
   let t=1700000000000, errors=[]
   if(!record(0,false,t)||P.scores[0].due!==t+19*ms)errors.push('first')
   if(record(0,false,t+18000)||P.scores[0].due!==t+19*ms)errors.push('early')
   if(recommend(1,t+18*ms)[0]!==1||recommend(1,t+19*ms)[0]!==0)errors.push('ordering')
   for(let level=1;level<=7;level++){
    t=P.scores[0].due;record(0,false,t)
    if(P.scores[0].due!==t+spans[Math.min(6,level)]*ms)errors.push('stage '+level)
   }
   record(0,true,t+2000)
   if(P.scores[0].due!==t+2000+19*ms||P.points!==8)errors.push('reset')
   P.scores[465]={n:2,miss:1,last:2,clean:1}
   if(!dueList(t+2000).includes(465))errors.push('migration')
   P=old;save();return errors
 })()`)
 assert.deepEqual(result,[])
 await click('pairs');await snap('pairs');await click('zai');await snap('jump')
 const [z,l]=await val("pairIds('在里')")
 await click('posWord:'+z);await click('inside');await snap('inside');await click('posWord:'+l)
 await click('posWord:'+l);assert.equal(await val('hiding'),3)
 for(let i of [z,l,z,l])await click('posWord:'+i)
 await click('duo:'+z+':'+l);await solve()
 assert.equal(await val('P.points'),1)
 await click('pairs');await click('lookPair:2:9');await snap('compare');await click('close')
 await click('home');await click('parent');await snap('parent');await click('report');await snap('learned')
 assert.equal(await val("historySets()[2].includes(charId('在'))"),true)
 await click('report:2');await snap('errors');await click('result:'+z);await snap('detail')
 assert((await page.locator('.wrongRows').innerText()).includes('里'))
 await click('report:2:0');await click('returnParent');await click('reviewPlan');await snap('schedule');await click('close')
 await click('market');await snap('store');await click('askBuy:3');await click('earn');await solve();await click('market')
 await click('askBuy:0');await click('buyGood:0');assert.equal(await val('P.points'),2)
 await page.reload();await val('screenInsets(128,0,0,0)')
 assert.deepEqual(await val('[P.points,P.unlocked,P.confused[charId("在")][charId("里")]]'),[2,[0],1])
 await click('island');await snap('island');await click('quickIce');await snap('measure')
 assert.deepEqual(await val('[freeIce,mixStep,P.open]'),[true,0,0]);await click('home');await click('island');await click('farm');await click('dig');await click('plant');await click('water');await click('sunshine')
 await page.waitForSelector('.flowerSpot');await snap('farm');await click('pollen:0');await click('pollen:1');await click('unripe');await click('ripe')
 await click('isleQuiz:0');await solve();await click('island')
 await click('sea');await snap('sea')
 for(let i of [1,0,2])await click('collect:'+i)
 await click('diveUp');await page.waitForSelector('[data-act="voice:w7"]')
 await click('marine:1');await click('marine:2');await click('isleQuiz:2');await solve();await click('island')
 await click('clay');for(let j=0;j<3;j++)await click('knead')
 await click('shape:1')
 let engine=await val('document.querySelector(".clayHost").dataset.engine');console.log('pottery renderer',engine)
 const r=await page.locator('.clayHost').boundingBox()
 await page.mouse.move(r.x+r.width*.6,r.y+r.height*.52);await page.mouse.down();await page.mouse.move(r.x+r.width*.52,r.y+r.height*.51,{steps:6});await page.mouse.up()
 assert(await val('clay.r[1]<1.2'));await snap('pot')
 await click('clayNext');await click('fireClay');await click('glaze:2');await click('pattern');await snap('glazed')
 await click('clayNext');await click('fireClay');await click('isleQuiz:1');await solve();await click('island')
 assert.equal(await val('P.badges.length'),3)
 await val(`HTMLCanvasElement.prototype.nativeContext=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:this.nativeContext(t,...args)}
 clayGame();clay.step=3;clay.color=1;clayView()`)
 assert.equal(await val("document.querySelector('.clayHost').dataset.engine"),'canvas');await snap('fallback')
 await val("home();P.points=0;startBase();mixStep=5;measures=[2,1,1];mixView()")
 await click('askBuy:4');await click('earn');await solve();await click('resumeTreat')
 await click('askBuy:4');await click('buyGood:4');await click('flavour:4')
 assert.deepEqual(await val('[ice.balls,P.points]'),[[4],0]);assert.deepEqual(errors,[])
 console.log('PASS • review times, error history, stars, in-game unlock, 3 island badges, clay drag and canvas fallback')
 await page.close();await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
