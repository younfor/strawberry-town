const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
const shots='test-results'
fs.mkdirSync(shots,{recursive:true})
let errors=[]
async function run(m,honor=false){
 const p=await b.newPage({viewport:honor?{width:1264,height:2736}:m?{width:390,height:844}:{width:1200,height:800},isMobile:m,hasTouch:m})
 p.setDefaultTimeout(7200)
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 await p.goto('file://'+process.cwd()+'/game.html')
 if(honor)await p.evaluate(()=>screenInsets(128,0,0,0))
 const wait=t=>p.waitForTimeout(t),val=s=>p.evaluate(s=>eval(s),s),loc=a=>p.locator('[data-act="'+a+'"]').last(),click=async a=>{let l=loc(a);await l[m?'tap':'click']()}
 const snap=async n=>{
  if(m&&!honor)return
  await wait(440)
  if(honor)await checkPortrait(p,n)
  await p.screenshot({path:shots+'/'+(honor?'1264x2736-':'')+n+'.jpg',quality:88})
 }
 console.log(await val('[chars.length,words.length,abc.length,Object.keys(recordings).length,new Set(chars.map(c=>c[0])).size,Object.keys(voices).filter(k=>!recordings[k]),groups.length]'))
 await snap('home');await click('enter:4');await click('close');await click('enter:0');await click('wear:2');await click('tab:1');await click('wear:3');await click('tab:2');await click('wear:0')
 await snap('dress');await click('photo');await snap('photo');await click('gate:0')
 async function solve(i){
  for(let a=0;a<4;a++){
   await p.waitForFunction(a=>Q.at===a&&!Q.right,a,{timeout:5500})
   let [id,opts,k]=await val('[Q.id,Q.opts,Q.k]');console.log(i,a,k)
   if(i===0&&a===0){await snap('quiz');await click('answer:'+opts.find(x=>x!==id));await snap('compare');await click('retryPair:'+id+':'+opts.find(x=>x!==id))}
   await click('answer:'+id)
   if(!k.startsWith('z')){if(k.startsWith('w'))await click('phrase');if(i===1)await snap('english');await click('said')}
  }
  await p.waitForSelector('#overlay .reward')
  assert.equal(await val('P.open'),i+1)
  if(i===0)await snap('reward')
  await click('enter:'+(i+1))
 }
 await solve(0);await snap('shop')
 let order=await val('order.slice()')
 await click('buy:'+await val('stock.find(i=>!order.includes(i))'))
 if(!m){await loc('buy:'+order.shift()).dragTo(p.locator('#drop'));await wait(250)}
 for(let f of order)await click('buy:'+f)
 await wait(2100);await snap('bought');await click('gate:1');await solve(1)
 await snap('cook')
 for(let i of [1,6,7])await click('add:'+i)
 await snap('wash')
 for(let i of [1,6,7])await click('rinse:'+i)
 await click('heatSoup')
 await p.waitForSelector('[data-act="stir"]')
 await snap('stir')
 for(let i=0;i<3;i++)await click('stir')
 await click('serve');await snap('soup');await click('goRice');await snap('rice');await click('transform');await wait(400);await snap('come');await click('transform');await click('riceQuiz');await solve(2)
 for(let i of [3,2,12,13])await click('add:'+i)
 for(let i=0;i<3;i++)await click('stir')
 await click('oven');await snap('oven');await click('cream:1');await click('toFruit')
 for(let i of [4,14,4,15])await click('fruit:'+i)
 await snap('cake');await click('finishCake');await solve(3)
 await snap('measure')
 for(let i of [0,1,0,2])await click('measure:'+i)
 await click('mixNext');await click('warmBase')
 for(let i=0;i<3;i++)await click('swirl')
 await click('warmWrong');await click('mixNext');await snap('cold');await click('chill')
 await click('flavour:0');await snap('machine')
 for(let i=0;i<3;i++)await click('swirl')
 await click('mixNext');await click('harden')
 await click('vessel:2');await click('iceNext')
 for(let i of [3,1])await click('ball:'+i)
 await snap('scoops');await click('iceNext');await click('sauce:1');await click('iceNext');await click('sugar');await click('icefruit:14');await click('askBuy:0');await click('buyGood:0')
 assert.equal(await val('ice.extra'),0);await snap('ice');await click('iceNext');await click('iceParty')
 await snap('party');await click('blow');await click('saveParty');await snap('final');await click('album');await click('home');await click('parent')
 await p.fill('#entry','来米来月');await click('import');await snap('parent');await click('saveSel')
 await p.reload();if(honor)await p.evaluate(()=>screenInsets(128,0,0,0));assert.equal(await val('JSON.stringify([P.open,P.finished,P.pics.length,P.focus])'),'[4,true,2,[1,0,3]]')
 await click('learn');await click('mode:w');await snap('englishCards');await click('listen:1')
 await wait(500);assert(await val('!player.paused && player.currentTime>0'))
 await click('mode:z');await click('practice:z');await click('home')
 await click('pairs');await click('rice');await click('riceQuiz')
 console.log('Done',p.viewportSize())
 await p.close()
}
// Exercise the real controls at the target pixel size, including the inset used by the test AVD.
async function checkPortrait(p,name){
 const issues=await p.evaluate(()=>{
  const errors=[],box=s=>document.querySelector(s)?.getBoundingClientRect()
  const frame=box('#app'),board=box('.board')
  if(Math.abs(frame.height-innerHeight)>1||Math.abs(frame.width-innerWidth)>1)errors.push('edge gap')
  if(Math.abs(board.top-128)>1)errors.push('camera inset')
  const scope=big.firstChild?big:stage
  for(const el of scope.querySelectorAll('button,input,select,a:not([hidden])')){
   if(el.closest('#bank,#selected,.albumGrid'))continue // These lists scroll.
   const r=el.getBoundingClientRect()
   if(r.left<-1||r.right>innerWidth+1||r.top<board.top-1||r.bottom>board.bottom+1)
    errors.push('outside: '+(el.dataset.act||el.id))
   if(!el.disabled&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
    errors.push('covered: '+(el.dataset.act||el.id))
  }
  if(!big.firstChild){
   for(const [a,b] of [['.model','#closet'],['#stock','#receipt'],['.counter','#tray'],['.cakeDrop','#garnish'],
                        ['.holder','#icePanel'],['h1','.iceFruit'],['.magicArt','#riceTxt']]){
    if(box(a)&&box(b)&&box(a).bottom>box(b).top)errors.push(a+' overlaps '+b)
   }
   if(box('h1')&&box('h1').right>box('.tools').left)errors.push('header collision')
  }
  return errors
 })
 assert.deepStrictEqual(issues,[],name+': '+issues.join(', '))
}
await run(false);await run(true);await run(true,true);assert.equal(errors.length,0)
await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
