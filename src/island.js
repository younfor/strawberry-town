let badgeName='',farmStep=0,visits=[],bottles=[],seaStep=0,clay
const badgeNames=['草莓农场','彩陶工坊','海底巡游']
function island(){
 returnKitchen=''
 const cards=badgeNames.concat('星星小铺').map((name,i)=>btn(['farm','clay','sea','market'][i],
 '<span class="isleCover">'+im('room'+i)+im(['d3','d10','d12','m15'][i],'isleIcon')+'</span><b>'+name+(P.badges.includes(name)?ic('star'):'')+'</b><small>'+['种苗 · 授粉 · 采摘','拉坯 · 上釉 · 烧制','清理 · 潜水 · 观察','认字 · 兑换食材'][i]+'</small>','isleCard')).join('')
 page('island','room0','<section class="isleGrid">'+cards+'</section>'+btn('quickIce',im('i0')+'直接做冰淇淋'+ic('next'),'cta iceShortcut'),'探索岛 · '+P.badges.length+' / 3','explore')
}
function finishIsland(i){
 badgeName=badgeNames[i]
 let a=recommend(2)
 if(a.length<2)a=[...new Set([...a,...upcoming()])].slice(0,2)
 quiz(['z'+a[0],'w'+[21,26,7][i],'z'+a[1],'w'+[9,34,10][i]],'isle')
}
const speakBtn=(key,title)=>btn('voice:'+key,ic('sound')+title,'pill englishBtn')
const pick=(act,art,txt,on=false)=>btn(act,(art?symbol(art):'')+'<span>'+txt+'</span>','choice'+(on?' chosen':''))
function bench(i,step,total,voice,subject,tip,art,controls){
 page('bench bench'+i,i===4?'bg2':'room'+i,`<div class="journey"><span>${step} / ${total}</span><strong>${subject}</strong></div>
 <div class="workArt">${art}</div><section class="panel workControls"><p>${tip}</p><div class="row">${controls}</div></section>`,i===4?'小兔厨房':badgeNames[i]||'冰淇淋实验室',voice)
}
function sparkle(place,count=14){
 if(!place)return
 for(let n=0;n<count;n++){
  let el=document.createElement('i');el.className='spark';place.append(el)
  const a=n/count*2*Math.PI
  el.animate([{transform:'scale(0)'},{opacity:1,offset:.22},{transform:`translate(${Math.cos(a)*240}px,${Math.sin(a)*220}px) rotate(120deg)`,opacity:0}],{duration:760,delay:Math.random()*210,fill:'both'}).onfinish=()=>el.remove()
 }
}
function farm(n=0){
 farmStep=n
 if(!n)visits=[]
 const task=['松松土','种下小苗','给小苗浇水','晒晒太阳','请蜜蜂帮忙','找成熟的果子','丰收啦'][n]
 const sub=['点一下土，挖个浅坑。','放入小苗，轻轻盖土。','土干了，小苗需要什么？','把云朵移走，让阳光照进来。','点两朵白花，帮蜜蜂传花粉。','哪颗草莓现在就能摘？','先开花，再结果。摘下的是红草莓。'][n]
 let art=im('d'+[0,0,1,1,2,3,3][n],'plant')
 if(n===0)art=btn('dig',art,'dig','挖坑')
 if(n===1)art+='<i class="pit"></i>'
 if(n===2)art+='<div class="sprinkle"></div>'
 if(n===3)art+=btn('sunshine','☁️','cloud','移开云朵')
 if(n===4)art+=im('d5','bee')+[0,1].map(i=>btn('pollen:'+i,visits.includes(i)?'✓':'','flowerSpot flower'+i+(visits.includes(i)?' visited':''),'第'+(i+1)+'朵花')).join('')
 if(n===6)art+=im('d7','harvest')
 const buttons=[cta('dig','挖土',''),pick('plant','d1','种下去'),pick('water','d4','水')+pick('wrongTool','m2','糖'),cta('sunshine','移开云朵',''),meter(visits.length,2),shuffle([pick('unripe','d6','青草莓'),pick('ripe','d7','红草莓')]).join(''),speakBtn('gardenSay','跟读')+cta('isleQuiz:0','拿徽章')][n]
 bench(0,n+1,7,'farm'+'ABCDEFG'[n],task,sub,art,buttons)
 if(n===4&&visits.length){const bee=stage.querySelector('.bee');bee.style.left=visits[0]?'53%':'23%'}
 if(n===3)swipeAction(stage.querySelector('.cloud'),actions.sunshine)
}
function swipeAction(el,fn){
 let from=null
 el.onpointerdown=e=>{from=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(from&&Math.hypot(e.clientX-from[0],e.clientY-from[1])>45*scale){from=null;fn()}}
 el.onpointerup=el.onpointercancel=()=>from=null
}
function wash(n=0){
 if(n===0)bottles=[]
 seaStep=n
 const fish=btn('marine:0',im('d12'),'marine turtle','海龟')+btn('marine:1',im('d13'),'marine clown','小丑鱼')+btn('marine:2',im('d14'),'marine coral','珊瑚')
 const collection=n===0?[0,1,2].map(i=>btn('collect:'+i,im('d15'),'trash trash'+i,'回收第'+(i+1)+'个瓶子','data-drag="collect:'+i+'"')).join('')+'<div id="drop" class="net">♻</div>':''
 let hint=['点塑料瓶，或拖到回收网。','海龟用肺呼吸，要去哪里换气？','用鳃呼吸的小丑鱼在哪里？','找找像树枝的珊瑚，它也是动物。','海龟用肺换气，小鱼用鳃呼吸。'][n]
 let controls=[meter(0,3),pick('diveUp','🌊','水面')+pick('wrongTool','🪨','海底'),speakBtn('w7','fish'),speakBtn('seaD','再听一次'),speakBtn('seaSay','跟读')+cta('isleQuiz:2','拿徽章')][n]
 bench(2,n+1,5,'sea'+'ABCDE'[n],['海洋清洁队','海龟换气','寻找小丑鱼','发现珊瑚','海底小卫士'][n],hint,fish+collection,controls)
 const area=stage.querySelector('.workArt')
 area.classList.add('ocean')
 for(let i=0;i<14;i++){
  const bubble=document.createElement('i')
  bubble.style.cssText='left:'+((11+i*29)%100)+'%;animation-delay:-'+(i*.74)+'s;animation-duration:'+(3+i%5)+'s'
  area.append(bubble)
 }
 if(n===1)swipeAction(area.querySelector('.turtle'),( )=>actions.diveUp())
}
function clayGame(){
 clay={step:0,n:0,r:[.68,1.24,1.28],height:1.35,form:0,color:-1,pattern:0}
 clayView()
}
function clayView(){
 const n=clay.step
 const titles=['揉一揉陶泥','在转盘上拉坯','晾干和素烧','选釉色与花纹','釉烧和冷却','我的作品']
 const tips=['点三下，揉匀软软的陶泥。','上下拉高矮，左右调宽窄。','晾干后，请大人把泥坯送进窑。','点颜色换釉，拖动作品转一圈。','请大人烧制，等陶器完全冷却。','泥坯变成了坚硬的陶器。']
 const host='<div class="clayHost" aria-label="拖动改变陶坯或旋转观察"></div>'
 const art=n===0?btn('knead',im('d8'),'knead','揉泥'):n===2||n===4?im('d11','kiln'):host
 const colors=['青瓷','桃粉','海蓝','杏黄'].map((label,i)=>btn('glaze:'+i,clay.color===i?'✓':'','paint paint'+i,label)).join('')
 const controls=[meter(clay.n,3)+cta('knead','揉一揉',''),pick('shape:0','d9','小碗',!clay.form)+pick('shape:1','d10','花瓶',clay.form)+cta('clayNext','晾干'),cta('fireClay','请大人素烧',''),colors+btn('pattern',clay.pattern?'★':'✿','pattern','切换花纹')+cta('clayNext','上釉',''),cta('fireClay','请大人釉烧',''),speakBtn(clay.form?'claySay':'bowlSay','跟读')+cta('isleQuiz:1','拿徽章')][n]
 bench(1,n+1,6,'clay'+'ABCDEF'[n],titles[n],tips[n],art,controls)
 if(art===host)disposeScene=Pottery.mount(stage.querySelector('.clayHost'),clay,n===1,()=>{})
 if(n===5)stars()
}
function motionNext(cls,then,time=1050){
 const art=stage.querySelector('.workArt')
 if(!art||art.classList.contains('running'))return
 art.classList.add('running',cls)
 stage.querySelectorAll('.workControls button').forEach(b=>b.disabled=true);ding()
 later(then,time)
}
Object.assign(actions,{island,farm,clay:clayGame,sea:wash,voice:key=>{if(!P.sound){P.sound=true;updateSound()}speak(key)},isleQuiz:finishIsland,
 dig:()=>{ding();farm(1)},plant:()=>{farm(2);sparkle(stage.querySelector('.workArt'))},
 water:()=>{const area=stage.querySelector('.sprinkle');put(area,im('d4')+seq(14).map(j=>`<i style="animation-delay:${j*.055}s;left:${10+j%4*6}%"></i>`).join(''));motionNext('rain',()=>farm(3),1470)},
 sunshine:()=>motionNext('sunshine',()=>farm(4)),wrongTool:()=>{speak('chooseAgain',spoken);note('再试试看')},
 pollen:i=>{
  if(visits.includes(i))return
  visits.push(i);const bee=stage.querySelector('.bee');bee.style.left=i?'53%':'23%';bee.style.top='2%'
  const flower=stage.querySelector('.flower'+i);flower.classList.add('visited');flower.textContent='✓'
  stage.querySelectorAll('.meter i')[visits.length-1].classList.add('lit');ding()
  if(visits.length===2)motionNext('pollinate',()=>farm(5))
 },
 unripe:()=>{note('青色的还要再等等');speak('earth')},ripe:()=>{farm(6);stars(20)},
 collect:i=>{
  if(seaStep||bottles.includes(i))return
  bottles.push(i);ding();const el=stage.querySelector('.trash'+i);el.disabled=true;el.classList.add('collected')
  stage.querySelectorAll('.meter i')[bottles.length-1].classList.add('lit')
  if(bottles.length===3)later(()=>wash(1),800)
 },
 diveUp:()=>motionNext('diveUp',()=>wash(2),1350),
 marine:i=>{if(!seaStep)speak('seaCare');else if(seaStep===i+1&&i){wash(seaStep+1);ding();if(i===2)stars()}else if(seaStep===1&&i===0)speak('seaB');else speak('chooseAgain',spoken)},
 knead:()=>{if(clay.n>=3)return;clay.n++;ding();stage.querySelectorAll('.meter i')[clay.n-1].classList.add('lit')
  stage.querySelector('.knead').animate([{transform:'scale(1)'},{transform:'scale(1.15,.78)'},{transform:'scale(1)'}],{duration:350})
  if(clay.n===3)later(actions.clayNext,400)},
 shape:n=>{Object.assign(clay,n?{form:1,r:[.66,1.23,.59],height:2.27}:{form:0,r:[.68,1.24,1.28],height:1.35});clayView();ding()},
 clayNext:()=>{clay.step++;if(clay.step===3)clay.color=0;clayView()},
 fireClay:()=>{stage.querySelector('.workControls p').textContent='升温烧制　·　慢慢冷却';motionNext('firing',actions.clayNext,2100)},
 glaze:n=>{clay.color=n;clayView();ding()},pattern:()=>{clay.pattern=1-clay.pattern;clayView();ding()}
})
