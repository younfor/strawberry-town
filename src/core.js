'use strict'
const $=id=>document.getElementById(id), root=$('app'), stage=$('stage'), big=$('overlay')
const seq=n=>Array.from({length:n},(_,i)=>i), range=(a,b)=>seq(b-a).map(i=>i+a)
function shuffle(list){let a=[...list]; for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const choose=a=>a[Math.floor(Math.random()*a.length)]
let scale,portrait
// The game uses design units. Only the artwork extends under a camera cutout.
let cutout=[0,0,0,0]
function screenInsets(...physicalPixels){
 cutout=physicalPixels.map(n=>n/devicePixelRatio)
 fit()
}
function fit(){
 const w=innerWidth,h=innerHeight
 if(!w||!h)return
 const style=getComputedStyle(document.documentElement)
 const [top,right,bottom,left]=['top','right','bottom','left'].map((side,i)=>
  Math.max(cutout[i],parseFloat(style.getPropertyValue('--safe-'+side))||0))
 const available=w-left-right,usable=h-top-bottom
 portrait=available/usable<.94
 const width=portrait?720:1200,minHeight=portrait?1160:800
 scale=Math.min(available/width,usable/minHeight)
 const height=portrait?Math.max(minHeight,usable/scale):minHeight
 const extra=height-minHeight
 root.classList.toggle('tall',portrait)
 root.style.setProperty('--extra',Math.min(480,extra)+'px')
 root.style.setProperty('--top',top/scale+'px')
 root.style.setProperty('--bottom',bottom/scale+'px')
 root.style.height=(height+(top+bottom)/scale)+'px'
 root.style.left=(w+left-right)/2+'px'
 root.style.transform=`translate(-50%,-50%) scale(${scale})`
}
addEventListener('resize',fit);fit()
let P={seen:{},points:0,unlocked:[],badges:[],confused:{},open:0,finished:false,pics:[],look:[0,0,0],sound:true,focus:[],scores:{},count:0,seqs:{},repeat:[],chosen:0}
const key='strawberry-v3'
try{P={...P,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(P))}catch{note('当前设备只能临时保存')}}
const icons={
home:'<path d="M4 21 24 4l20 17-4 4-3-2v18H11V23l-3 2z" fill="#fe7794"/><path d="M20 41V28h8v13" fill="#fff6cc"/>',
sound:'<path d="M5 18h9L26 8v32L14 30H5z" fill="#ff98aa"/><path d="M32 17q6 7 0 14m5-21q12 14 0 28" fill="none"/>',
mute:'<path d="M5 18h9L26 8v32L14 30H5z" fill="#d7c8c7"/><path d="M32 18l11 12m0-12L32 30" fill="none"/>',
star:'<path d="m24 3 6.8 13 14.2 2.3-10.2 10.4 2.5 14L24 36l-13.3 6.7 2.5-14L3 18.3 17.2 16Z" fill="#ffda44" stroke="#d87e22"/><path d="m22 16 2-4" stroke="#fff"/>',
lock:'<path d="M14 24V15a10 10 0 0 1 20 0v9" fill="none" stroke-width="5"/><rect x="7" y="19" width="34" height="24" rx="7" fill="#ffcd59"/><path d="M24 28v7" stroke-width="5"/>',
next:'<path d="m17 8 16 16-16 16" fill="none" stroke="currentColor" stroke-width="7"/>',
close:'<path d="M12 12l24 24m0-24L12 36" stroke-width="6"/>',
check:'<path d="M7 23l11 12L41 12" fill="none" stroke="currentColor" stroke-width="7"/>',
book:'<path d="M24 13Q14 6 4 9v29q10-3 20 4 10-7 20-4V9q-10-3-20 4z" fill="#a5eae5"/><path d="M24 13v28M11 18l6 2m-6 6 6 2m14-8 6-2m-6 10 6-2" fill="none"/>',
camera:'<path d="M5 15h8l4-7h14l4 7h8v25H5z" fill="#ff93b1"/><circle cx="24" cy="26" r="9" fill="#b8f4f6"/><circle cx="38" cy="20" r="2" fill="#fff" stroke="none"/>',
parent:'<circle cx="20" cy="14" r="9" fill="#ffcb8e"/><path d="M4 39q1-16 16-16t17 16z" fill="#ff9db0"/><circle cx="34" cy="24" r="7" fill="#ffe6bd"/><path d="M23 42q2-12 11-12t11 12z" fill="#98dfdc"/>',
undo:'<g fill="none" stroke-width="5"><path d="M8 20h20c18 0 18 20 0 20H16M18 9 7 20l11 11"/></g>',
play:'<path d="M13 7v34l27-17z" fill="#fff4ac"/>',
dice:'<rect x="6" y="6" width="36" height="36" rx="8" fill="#c0a0ed"/><path d="M15 15h.2m18 0h.2m-9 9h.2m-9 9h.2m18 0h.2" stroke="white" stroke-width="6"/>'
}
const ic=n=>`<svg class="ic ${n}" viewBox="0 0 48 48" stroke="#804538" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`
const im=(name,cl='',alt='')=>`<img class="${cl}" data-asset="${name}" draggable="false" alt="${alt}">`
const symbol=(n,cl='')=>images[n]?im(n,cl):`<span class="symbol ${cl}">${n||''}</span>`
const put=(el,html)=>{el.innerHTML=html;el.querySelectorAll('[data-asset]').forEach(n=>n.src=images[n.dataset.asset])}
const btn=(act,body,cl='',label='',attr='')=>`<button class="${cl}" data-act="${act}" ${label?'aria-label="'+label+'"':''} ${attr}>${body}</button>`
const circle=(act,icon,label,cl='')=>btn(act,ic(icon),'circle '+cl,label)
const cta=(act,txt,icon='next',cl='')=>btn(act,txt+(icon?ic(icon):''),'cta '+cl)
let sounds,player=new Audio(),spoken='',speakToken=0
function stop(){speakToken++;player.pause();player.onended=null}
function speak(k,...rest){
 stop();if(!P.sound||!k)return
 const token=speakToken
 if(!recordings[k])return
 player.src=recordings[k]
 player.onended=()=>{if(token===speakToken&&rest.length)speak(...rest)}
 player.play().catch(()=>{})
}
function say(k){spoken=k;speak(k)}
function ding(tones=[610,840],speed=.09){
 if(!P.sound)return
 try{
 sounds=sounds||new (window.AudioContext||window.webkitAudioContext)()
 if(sounds.state==='suspended')sounds.resume()
 tones.forEach((f,i)=>{
 let o=sounds.createOscillator(),g=sounds.createGain(),t=sounds.currentTime+speed*i
 o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.32)
 o.connect(g);g.connect(sounds.destination);o.start(t);o.stop(t+.35)
 })
 }catch{}
}
function stars(n=25){
 if(n>=35)starBurst()
 let zone=$('bits')
 for(let i=0;i<n;i++){
 let item=document.createElement('i')
 item.style.cssText=`left:${Math.random()*98}%;background:${choose(['#fff3b4','#ffa3ce','#60edd7','#ffca38','#fff','#b8a0ff'])};animation-delay:${Math.random()*.4}s;animation-duration:${1.3+Math.random()*1.3}s;`
 zone.appendChild(item);setTimeout(()=>item.remove(),3200)
 }
}
let noticeTimer
function note(s){$('note').textContent=s;$('note').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('note').className='',2150)}
let scene='home',serial=0,disposeScene=null
function later(fn,ms){const r=serial;setTimeout(()=>{if(r===serial)fn()},ms)}
function page(name,bg,html,title='',speech=''){
 if(disposeScene){disposeScene();disposeScene=null}
 serial++;$('bits').replaceChildren();stop();spoken=speech;big.replaceChildren();scene=name;$('note').className=''
 stage.className=name;stage.style.backgroundImage=bg?'url('+images[bg]+')':'none'
 put(stage,'<div class="board">'+(title?`<header>${circle('home','home','回到小镇')}<h1>${title}</h1><div class="tools">${circle('hear','sound','听一听','hear')}${audioBtn()}</div></header>`:'')+html+'</div>')
 if(speech)speak(speech)
}
function audioBtn(){return circle('sound',P.sound?'sound':'mute',P.sound?'关闭声音':'打开声音','toggle')}
function modal(s,cl='',close=true){put(big,`<section class="popup ${cl}" role="dialog">${close?circle('close','close','关闭','closebtn'):''}${s}</section>`)}
function home(){
 returnKitchen=''
 if(updateReady)setTimeout(applyOnHome,220)
 let names=['甜心衣橱','水果超市','小兔厨房','蛋糕工坊','冰淇淋车']
 page('home','',`<div class="sky"></div>
 <div class="village">${im('map','town')}${names.map((name,i)=>btn('enter:'+i,`${i===4?im("i0","cart"):""}<span class="sign">${i>P.open?ic('lock'):i<P.open||P.finished?ic('star'):'<b>'+ (i+1)+'</b>'}${name}${i===P.open&&!P.finished?ic('play'):''}</span>`,'house house'+i+(i>P.open?' locked':i===P.open&&!P.finished?' current':''),name+(i>P.open?'，待解锁':''))).join('')}${btn('hear','','bunnyHint','听小兔说话')}</div>
 <div class="logo">${im('mark','','儿童中英游戏')}</div>
 <div class="homeLeft">${btn('parent',ic('parent')+'家长','pill','家长模式')}${btn('album',ic('camera')+'相册','pill')}</div>
 <div class="homeRight">${btn('learn',ic('book')+'学习屋','pill')}${btn('island',im('d12')+'探索岛','pill visit')}</div>
 ${btn('market',ic('star')+P.points,'pill balance','星星小铺，现有'+P.points+'颗星')}${audioBtn()}
 ${btn('pairs','<span class="ricePair">'+im('r1','riceFriend')+im('r3','riceBowl')+'</span><span class="riceLabel">辨字屋</span>','magicLink pill')}
 <div class="quickGames">${btn('english','<b>Aa</b>英语听说','engDoor')}${btn('match',im('fruit1')+'水果消消乐','matchDoor')}</div>
 <div class="glints">${seq(10).map((i)=>`<i style="left:${[7,49,38,87,91,5,25,72,56,12][i]}%;top:${[43,35,57,22,88,73,9,65,73,26][i]}%;animation-delay:${i*.39}s"></i>`).join('')}</div>`)
 spoken=P.finished?'done':['hello','shop','cook','cake','cone'][P.open]
}
function enter(i){
 if(i>P.open){speak('lock4');modal(`${im('r0','prize')}<h2>先去${chapters[P.open]}吧</h2><p>玩完这一关，找齐 4 颗星星就能开门。</p>${cta('enter:'+P.open,'去'+chapters[P.open])}`);return}
 ;[dress,shop,cook,bakery,iceShop][i]()
}
function savePic(cake=null){
 let pic={look:[...P.look],cake}
 P.pics=[pic,...P.pics].slice(0,24);save()
 $('flash').animate([{opacity:1},{opacity:0}],{duration:450})
 ding([920,610,1200],.07)
}
function complete(i){
 gameQuiz(i)
}
const actions={home,enter,close:()=>{stop();big.replaceChildren()},hear:()=>{if(!P.sound){P.sound=true;updateSound()}speak(spoken)},sound:()=>{P.sound=!P.sound;updateSound();P.sound?ding():stop()}}
function updateSound(){save();document.querySelectorAll('.toggle').forEach(x=>{x.innerHTML=ic(P.sound?'sound':'mute');x.setAttribute('aria-label',P.sound?'关闭声音':'打开声音')})}
function trigger(act){
 if(!act)return
 let [a,...arg]=act.split(':')
 if(actions[a])actions[a](...arg.map(x=>/^\d+$/.test(x)?+x:x))
}
root.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]')
 if(b&&!b.disabled&&performance.now()>blockedUntil)trigger(b.dataset.act)
})
addEventListener('keydown',e=>{if(e.code==='Escape'){if(big.firstChild){if(big.querySelector('.closebtn'))actions.close()}else home()}})
let drag=null,blockedUntil=0
root.addEventListener('pointerdown',e=>{
 let el=e.target.closest('[data-drag]')
 if(!el||el.disabled||drag||!e.isPrimary)return
 drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,d:0,act:el.dataset.drag}
 el.setPointerCapture(e.pointerId)
})
root.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 let d=drag,delta=Math.hypot(d.x-e.clientX,d.y-e.clientY)/scale
 d.d+=delta;d.x=e.clientX;d.y=e.clientY
 if(d.act==='stir'){
 if(d.d>175){d.d=0;d.stirred=true;stir()}return
 }
 if(d.d<13)return
 if(!d.pic){
 d.pic=document.createElement('div');d.pic.className='ghost'
 d.pic.innerHTML=d.el.querySelector('img').outerHTML;document.body.appendChild(d.pic)
 }
 d.pic.style.cssText=`width:${scale*125}px;height:${scale*125}px;top:${e.clientY}px;left:${e.clientX}px`
})
function endDrag(e){
 if(!drag||e.pointerId!==drag.id)return
 const d=drag;drag=null
 if(d.stirred)blockedUntil=performance.now()+160
 if(!d.pic)return
 d.pic.remove();blockedUntil=performance.now()+180
 let target=$('drop')
 if(target&&e.type==='pointerup'){
 let b=target.getBoundingClientRect()
 let x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 if(x>-.18&&x<1.18&&y>-.23&&y<1.18){
 if(d.act.startsWith('fruit:'))fruit(+d.act.split(':')[1],x,y)
 else trigger(d.act)
 }
 }
}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag)


// One short-lived canvas per celebration. Only the game content receives touches.
function starBurst(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const canvas=document.createElement('canvas'),b=$('bits'),ctx=canvas.getContext('2d')
 canvas.width=b.clientWidth;canvas.height=b.clientHeight
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%'
 b.append(canvas)
 const start=performance.now(),run=serial,colors=['#ffd028','#fffdec','#ff8b9d','#78efd8','#ffbc4a','#c7aeff']
 const points=seq(72).map(i=>{
  const j=i%3,a=(i-j)/3/24*Math.PI*2,v=105+Math.random()*190
  return {x:[.2,.79,.5][j]*canvas.width,y:[.43,.33,.22][j]*canvas.height,dx:Math.cos(a)*v,dy:Math.sin(a)*v-140,wait:j*.23,c:choose(colors),r:5+Math.random()*9}
 })
 const render=now=>{
  let t=(now-start)/1000
  if(t>2.1||serial!==run||document.hidden){canvas.remove();return}
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(const p of points){
   const dt=t-p.wait
   if(dt<0||dt>1.5)continue
   const x=p.x+p.dx*dt,y=p.y+dt*(p.dy+dt*145)
   ctx.globalAlpha=1-dt/1.5;ctx.strokeStyle=p.c;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y)
   ctx.lineTo(x-.11*p.dx,y-.11*(p.dy+290*dt));ctx.stroke()
   ctx.fillStyle=p.c;ctx.beginPath()
   for(let i=0;i<10;i++){
    const a=i*.62832+5*dt,r=p.r*(i%2?.48:1)
    ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)
   }
   ctx.fill()
  }
  requestAnimationFrame(render)
 }
 requestAnimationFrame(render)
}
