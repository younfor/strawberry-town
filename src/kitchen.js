const treasures=[
 ['m12','星星饼干',2],['m13','彩虹蛋卷',3],['m14','樱花糖',4],['m15','莓果皇冠',6],
 ['m8','蓝莓果粒',3],['m10','金芒果肉',4]
]
let freeIce=false,returnKitchen='',mixStep=0,measures=[],turns=0
const owns=i=>P.unlocked.includes(i)
const premium=(i,act,on=false)=>btn(owns(i)?act:'askBuy:'+i,im(treasures[i][0])+'<span>'+treasures[i][1]+'</span>'+(owns(i)?'':'<small>★ '+treasures[i][2]+'</small>'),'choice premium'+(on?' chosen':''))
function market(){
 returnKitchen=''
 page('market','room3',`<section class="panel shopFront"><h2>我的星星　<span>★ ${P.points}</span></h2><p>首次独立认对新字或到期字，得 1 颗星。</p>
 <div class="shelf">${treasures.map(([asset,name,cost],i)=>btn('askBuy:'+i,im(asset)+'<b>'+name+'</b><small>'+(owns(i)?'已解锁':'★ '+cost)+'</small>','shopGood'+(owns(i)?' owned':''))).join('')}</div>
 <div class="row">${cta('island','探索岛','','mint')}${cta('earn','认字赚星','star')}</div></section>`,'星星小铺','starshop')
}
function askBuy(i){
 const [asset,label,price]=treasures[i]
 if(owns(i)){note(label+'已解锁，可以在冰淇淋车里使用');return}
 returnKitchen=scene==='ice'?'decorate':scene==='bench bench3'?'mix':''
 const can=P.points>=price
 modal(`${im(asset,'prize')}<h2>${label}　★ ${price}</h2><p>已有 ${P.points} 颗星${can?'，兑换后可以一直用。':'，还差 '+(price-P.points)+' 颗。'}</p>
 <div class="row">${cta('close','再看看','','mint')}${can?cta('buyGood:'+i,'兑换','star'):cta('earn','认字赚星')}</div>`,'price')
 speak('starshop')
}
function buyGood(i){
 const price=treasures[i][2]
 if(P.points<price||owns(i))return
 P.points-=price;P.unlocked.push(i);save();big.replaceChildren()
 if(scene==='market')market()
 else if(scene==='ice'){if(i<4)ice.extra=i;iceDraw()}
 else mixView()
 speak('award');ding([530,690,810]);stars(38);note(treasures[i][1]+'已解锁')
}
function resumeTreat(){
 if(returnKitchen==='decorate')showIce()
 else if(returnKitchen==='mix')mixView()
 else market()
}
function startBase(){
 mixStep=0;turns=0;measures=[0,0,0];returnKitchen=''
 ice={cone:1,balls:[],sauce:-1,sugar:false,fruit:null,extra:null};step=0
 mixView()
}
function mixView(){
 const n=mixStep,done=measures.join('')==='211'
 const titles=['量好原料','温热奶糊','搅匀糖粒','怎么降温','冰水降温','调出味道','边冻边搅','小小实验','定型再挖']
 const desc=['牛奶两杯，淡奶油一杯，糖一勺。','温热后，糖更容易溶解。热锅交给大人。','在锅里画圈，或点三次「搅一搅」。','哪一种能帮奶糊降温？','冰水留在锅外，凉好后再冷藏。','选一种食材，做好第一球。','转三次，让空气混进去，冰晶变小。','怎么让冰淇淋更细腻？','搅好了！去冷冻室，让它更结实。']
 const pic=['wash0','m4','m4','m4','m5','m7','m6','m6','m7'][n]
 const counter=['牛奶','淡奶油','糖'].map((name,i)=>btn('measure:'+i,im('m'+i)+`<b>${name}</b><small>${measures[i]} / ${[2,1,1][i]}</small>`,'choice cupBtn'+(measures[i]===[2,1,1][i]?' chosen':''))).join('')
 const flavours=()=>[0,1,2,3,4,5].map(i=>i>=4?premium(i,'flavour:'+i):pick('flavour:'+i,['f4','m1','m11','m9'][i],['草莓','原味','巧克力','薄荷'][i])).join('')
 const controls=[
  done?cta('mixNext','交给厨师'):counter,cta('warmBase','请小兔帮忙',''),meter(turns,3)+cta('swirl','搅一搅',''),
  pick('mixNext','m5','放入冰水')+pick('warmWrong','m4','继续加热'),cta('chill','放进冷藏室',''),
  '<div class="flavourGrid">'+flavours()+'</div>',meter(turns,3)+cta('swirl','转一转',''),
  pick('still','🧊','静置不动')+pick('mixNext','m6','边冻边搅'),cta('harden','冷冻定型','')
 ][n]
 const voice=['iceMix','iceWarm','iceStir','iceCold','iceBath','iceFlavor','iceWhip','iceScience','iceSet'][n]
 const art=`<div class="appliance base${n}">${im(pic,'equipment')}${n===1?im('r5','helper'):''}${n===5?'': '<canvas width="540" height="540" aria-hidden="true"></canvas>'}${n===2?im('m3','stick'):''}${n===5||n===8?im('i'+(3+(ice.balls[0]||0)),'sampleBall'):''}</div>`
 bench(3,n+1,9,voice,titles[n],desc[n],art,controls)
 if(n===5){stage.querySelector('.sampleBall').remove();stage.querySelector('.workControls').classList.add('chooseFlavour')}
 else fluid(n)
 if(n===2||n===6){
  const el=stage.querySelector('.appliance')
  let pos=null,travel=0
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pos=[e.clientX,e.clientY]}
  el.onpointermove=e=>{
   if(!pos)return
   travel+=Math.hypot(e.clientX-pos[0],e.clientY-pos[1])/scale;pos=[e.clientX,e.clientY]
   if(travel>175){travel=0;swirl()}
  }
  el.onpointerup=el.onpointercancel=()=>pos=null
 }
}
function fluid(n){
 const el=stage.querySelector('.appliance'),canvas=el.querySelector('canvas'),g=canvas.getContext('2d')
 let last=0,frame=0
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 function draw(time){
  if(!canvas.isConnected)return
  frame=requestAnimationFrame(draw)
  if((time-last)<40||document.hidden)return
  last=time
  const t=reduced?0:time*.001
  g.clearRect(0,0,540,540)
  if(n===0||n===2||n===6||n===7){
   const first=n===0,machine=n>=6,fill=measures.reduce((s,x)=>s+x,0)
   const w=first?114+fill*20:machine?147:166,h=first?36+fill*5:machine?59:61
   const y=first?225-fill*6:machine?302:196
   const color=machine?['#f8aab0','#ffe6bb','#b97659','#a6e5c4','#c1a6e6','#ffc33f'][ice.balls[0]]:'#fff7da'
   g.save();g.translate(270,y);g.scale(1,h/w);g.beginPath();g.arc(0,0,w,0,Math.PI*2);g.clip()
   if(!first||fill){
    const gradient=g.createRadialGradient(-35,-45,20,0,0,w)
    gradient.addColorStop(0,'#fff9e9');gradient.addColorStop(.92,color);gradient.addColorStop(1,'#c1825744')
    g.fillStyle=gradient;g.fillRect(-w,-w,w*2,w*2)
    g.rotate(t*(machine?3:1))
    for(let j=0;j<5;j++){
     g.rotate(1.257);g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-16,w*.6,w*.68,w*.89,w*.86,0)
     g.strokeStyle='#ffffffba';g.lineWidth=7;g.stroke()
    }
    if(n===2){g.fillStyle='#e9c687';for(let i=0;i<27-turns*9;i++)g.fillRect(Math.sin(i*5.6)*90,Math.cos(i)*95,10,10)}
   }
   g.restore()
  }
  if([1,2,3,4].includes(n)){
   g.lineCap='round';g.lineWidth=10
   for(let i=0;i<4;i++){
    let v=(t*.55+i*.32)%1
    g.strokeStyle='rgba(255,255,255,'+(.85*(1-v)*(n===4?.3:1))+')';g.beginPath()
    for(let j=0;j<40;j++)g.lineTo(184+i*56+Math.sin(v*6+j*.12)*12,144-v*100-j*1.8)
    g.stroke()
   }
  }else if(n>=6){
   g.fillStyle='#fff';g.font='32px sans-serif'
   for(let i=0;i<12;i++){const v=(t*.36+.19*i)%1;g.globalAlpha=Math.sin(v*Math.PI);g.fillText('❄',20+(i*121)%493,v*480)}
   g.globalAlpha=1
  }
 }
 draw(50);disposeScene=()=>cancelAnimationFrame(frame)
}
function mixNext(){mixStep++;turns=0;mixView()}
function swirl(){
 if(turns>=3)return
 turns++;ding([390+turns*80]);stage.querySelectorAll('.meter i')[turns-1].classList.add('lit')
 const spoon=stage.querySelector('.stick')
 if(spoon)spoon.animate([{transform:'translateX(-44px)'},{transform:'translate(58px,24px) rotate(25deg)'},{transform:'translateX(-44px)'}],{duration:530})
 else flashItem(stage.querySelector('.equipment'))
 if(turns===3)later(mixNext,620)
}
Object.assign(actions,{market,askBuy,buyGood,resumeTreat,mixNext,swirl,
 measure:i=>{
  if(measures[i]>=[2,1,1][i]){note('这一样够啦');return}
  measures[i]++;mixView();speak(['milkSay','whiteSay','sugarSay'][i]);ding()
  const a=stage.querySelector('.appliance');a.insertAdjacentHTML('beforeend','<div class="pour"></div>')
  put(a.lastChild,im('m'+i));if(measures.join('')==='211')stars(10)
 },
 warmBase:()=>motionNext('heating',mixNext,1400),warmWrong:()=>{speak('wrongTemp');note('冰水能降温哦')},
 chill:()=>motionNext('freezing',mixNext,1400),
 flavour:i=>{if(i>=4&&!owns(i))return;ice.balls=[i];mixNext();speak(['w21','icecream','enChoc','enMint','enBerry','enMango'][i],'iceWhip')},
 still:()=>{speak('iceWhip');note('边冻边搅，冰晶更小')},
 harden:()=>motionNext('freezing',showIce,1400),
 special:i=>{if(i<4&&owns(i)){ice.extra=ice.extra===i?null:i;ding();iceDraw()}},
 quickIce:()=>{freeIce=true;startBase()},iceParty:()=>{if(!freeIce){party(true);return}
 stars(44);speak('foodDone');modal(im('r2','prize')+'<h2>小兔收到啦</h2><div class="row">'+cta('island','探索岛','','mint')+cta('quickIce','再做一次')+'</div>','reward',false)
 }
})

let washed=[]
function rinseStart(){
 washed=[];phase='wash'
 const art=`<div class="appliance basin" id="drop">${im('wash1','equipment')}<div class="waterJet"></div><div id="washed"></div></div>`
 bench(4,1,3,'washVeg','清水洗一洗','把三样菜拖到水龙头下，或点一点。',art,items.map(i=>btn('rinse:'+i,im('f'+i)+'<b>'+foods[i]+'</b>','choice',foods[i],'data-drag="rinse:'+i+'"')).join(''))
}
function rinse(i){
 if(phase!=='wash'||washed.includes(i))return
 washed.push(i);ding([750,930])
 const el=stage.querySelector('[data-act="rinse:'+i+'"]')
 el.disabled=true;el.classList.add('chosen')
 put($('washed'),washed.map(n=>im('f'+n)).join(''))
 if(washed.length===3){
  phase='heat'
  later(()=>bench(4,2,3,'warmVeg','请大人帮忙','煮热蔬菜汤，应该用哪一种？',im('r5','chefHelp'),pick('coldSoup','🧊','冰块')+pick('heatSoup','wash2','炉子')),850)
 }
}
function serveSoup(){
 const serving=`<div class="appliance soupDone">${im('toy3','equipment')}${items.map((v,i)=>im('f'+v,'vegPiece veg'+i)).join('')}<div class="steam">${seq(3).map(()=>'<i></i>').join('')}</div></div>`
 bench(4,3,3,'doneVeg','彩虹蔬菜汤','热汤先放凉。听听英语，跟着说。',serving,speakBtn('vegSay','跟读')+cta('goRice','开饭啦'))
 speak('doneVeg','vegSay');stars(20)
}
Object.assign(actions,{rinse,heatSoup:()=>{phase='stir';drawKitchen(false)},coldSoup:()=>{speak('warmAgain');note('要加热，不用冰块哦')},goRice:()=>rice(true)})
