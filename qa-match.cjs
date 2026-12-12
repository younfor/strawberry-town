const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:440,height:952},isMobile:true,hasTouch:true,deviceScaleFactor:2.875})
  p.setDefaultTimeout(7500)
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  await p.goto('file://'+process.cwd()+'/game.html')
  const val=s=>p.evaluate(s=>eval(s),s),el=a=>p.locator('[data-act="'+a+'"]').last(),tap=a=>el(a).tap()
  const snap=async n=>{
   await p.waitForTimeout(380)
   await p.screenshot({path:'test-results/play-'+n+'.jpg',quality:90})
  }
  await val('screenInsets(128,0,0,0)')
  await snap('town')
  await tap('english')
  assert.equal(await val('mode'),'w')
  await tap('listen:1')
  assert.equal(await val('spoken'),'w1')
  await snap('listen')
  await tap('practice:w')
  assert(await val("Q.list.every(x=>x.startsWith('w'))"))
  await tap('answer:'+await val('Q.id'));await tap('phrase');await tap('said')
  assert.equal(await val('Q.at'),1)
  await tap('home');await tap('match')
  await snap('fruit')
  await tap('pickFruit:'+await val('M.target'))
  await snap('match')
  assert.equal(await p.locator('.tile').count(),36)
  assert(await val(`(()=>{
   const tiles=M.tiles
   for(let n=0;n<300;n++){
    seedBoard()
    if(runs().length||!legal())return false
    const [a,b]=legal();swapFruit(a,b)
    if(!runs().some(i=>M.tiles[i]===M.target))return false
   }
   M.tiles=tiles
   return true
  })()`))
  await tap('reshuffle')
  const before=await val('M.tiles.slice()')
  const bad=await val(`(()=>{for(let a=0;a<35;a++){let b=a+1;if(!adjacent(a,b))continue;swapFruit(a,b);let failed=!runs().length;swapFruit(a,b);if(failed)return [a,b]}})()`)
  for(const i of bad)await tap('tile:'+i)
  await p.waitForFunction(()=>!M.busy)
  assert.deepEqual(await val('M.tiles'),before)
  await tap('gameHint')
  assert.equal(await p.locator('.litTile').count(),2)
  const wins=await val('legal()')
  for(const i of wins)await tap('tile:'+i)
  await p.waitForSelector('.reward')
  await snap('payout')
  await tap('match:1')
  const target=await val('M.target')
  assert.equal(target,1)
  await tap('pickFruit:'+target)
  let [a,b]=await val('legal()')
  const coords=async i=>{const r=await el('tile:'+i).boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
  await p.mouse.move(...await coords(a));await p.mouse.down()
  await p.mouse.move(...await coords(b),{steps:4});await p.mouse.up()
  await p.waitForFunction(()=>M.got>=3)
  await p.waitForFunction(()=>!M.busy||big.firstChild)
  assert.deepEqual(errors,[])
  console.log('PASS • English entry, listening and speaking, 300 playable boards, invalid swap, hint, pair taps, win, swipe')
  await p.close()
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
