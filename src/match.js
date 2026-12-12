// One round begins with listening, then the child collects that fruit. Never spend stars on moves.
const fruits=[['f4',21],['fruit0',27],['fruit1',28],['f5',15],['f15',25],['fruit2',29],['f0',0]]
let M
const fruitVoice=i=>'w'+fruits[i][1],fruitLabel=i=>words[fruits[i][1]][1]
function match(round=0){
 const target=(P.fruitRound||0)%fruits.length
 const rest=shuffle(seq(fruits.length).filter(i=>i!==target))
 M={round,target,need:[3,6,9][round%3],got:0,total:0,types:[target,...rest.slice(0,4)],tiles:[],busy:false,selected:null,timer:0}
 const answers=shuffle([target,...rest.slice(0,2)]).map(i=>pick('pickFruit:'+i,fruits[i][0],fruitLabel(i))).join('')
 page('listenFruit','room0',`<div class="panel roundStart"><h2>听英语，今天收集谁？</h2>${btn('voice:'+fruitVoice(target),ic('sound'),'listen','再听一次')}<div class="row">${answers}</div><p id="tryFruit">点小喇叭，可以再听一次</p></div>`,'水果消消乐')
 spoken=fruitVoice(target);speak('matchStart',spoken)
 if(!P.sound)$('tryFruit').textContent='找到 '+fruitLabel(target)+'，点喇叭打开声音'
}
function adjacent(a,b){return a>=0&&b>=0&&a<36&&b<36&&Math.abs((a%6)-(b%6))+Math.abs(Math.floor(a/6)-Math.floor(b/6))===1}
function swapFruit(a,b){const t=M.tiles;[t[a],t[b]]=[t[b],t[a]]}
function runs(){
 const out=new Set(),t=M.tiles
 for(let i=0;i<36;i++){
  if(t[i]==null)continue
  for(const d of [1,6])if((d===1?i%6<4:i<24)&&t[i]===t[i+d]&&t[i]===t[i+2*d]){
   out.add(i);out.add(i+d);out.add(i+2*d)
  }
 }
 return [...out]
}
function legal(){
 let any=null
 for(let i=0;i<36;i++)for(const j of [i+1,i+6]){
  if(!adjacent(i,j)||M.tiles[i]===M.tiles[j])continue
  swapFruit(i,j);let r=runs(),goal=r.some(p=>M.tiles[p]===M.target);swapFruit(i,j)
  if(goal)return [i,j]
  if(r.length&&!any)any=[i,j]
 }
 return any
}
function seedBoard(){
 // A match for the requested fruit is available on every opening board.
 for(let attempt=0;attempt<32;attempt++){
  let t=M.tiles=[]
  for(let i=0;i<36;i++)t.push(choose(M.types.filter(n=>!(i%6>=2&&n===t[i-1]&&n===t[i-2])&&!(i>=12&&n===t[i-6]&&n===t[i-12]))))
  const [a,b]=legal()||[-1,-1]
  if(a>=0){
   swapFruit(a,b);const ready=runs().some(i=>t[i]===M.target);swapFruit(a,b)
   if(ready)return
  }
 }
 M.tiles=seq(36).map(i=>M.types[(i%6+Math.floor(i/6)*2)%5])
 M.tiles[6]=M.tiles[8]=M.tiles[1]=M.target;M.tiles[7]=M.types[1]
}
function board(){
 seedBoard()
 page('match','room0',`<div class="panel matchInfo">${btn('voice:'+fruitVoice(M.target),im(fruits[M.target][0])+ic('sound'),'goalSound','听目标水果')}<h2>${words[fruits[M.target][1]][0]}</h2><strong id="fruitCount"></strong><p>点相邻两格交换，三个一样就消除</p><div class="row">${btn('gameHint','提示','pill')}${btn('reshuffle','换一盘','pill')}</div></div><div id="matchBoard"></div>`,'水果消消乐','matchPlay')
 disposeScene=()=>clearTimeout(M.timer)
 drawBoard()
 const area=$('matchBoard')
 let down=null
 area.onpointerdown=e=>{
  const el=e.target.closest('.tile')
  if(!el||M.busy||!e.isPrimary)return
  el.setPointerCapture(e.pointerId);down=[+el.dataset.n,e.clientX,e.clientY]
 }
 area.onpointercancel=()=>down=null
 area.onpointerup=e=>{
  if(!down)return
  const [n,x,y]=down;down=null
  const dx=e.clientX-x,dy=e.clientY-y
  if(Math.hypot(dx,dy)<24*scale)return
  const other=n+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*6)
  blockedUntil=performance.now()+200
  if(adjacent(n,other))tryMove(n,other)
 }
}
const tile=i=>$('matchBoard').children[i]
function drawBoard(falls=[]){
 $('fruitCount').textContent= Math.min(M.need,M.got)+' / '+M.need
 put($('matchBoard'),M.tiles.map((n,i)=>btn('tile:'+i,im(fruits[n][0]),'tile',fruitLabel(n),'data-n="'+i+'"')).join(''))
 falls.forEach((d,i)=>{if(d)tile(i).animate([{transform:'translateY(-'+d*105+'%)'},{transform:'translateY(4%)',offset:.85},{transform:'none'}],{duration:285+d*32,easing:'ease-out'})})
}
function scheduleHint(){
 clearTimeout(M.timer)
 M.timer=setTimeout(()=>{if(scene==='match'&&!M.busy&&!big.firstChild)highlightMove()},5500)
}
function highlightMove(){
 if(M.busy||big.firstChild)return
 let moves=legal()
 if(!moves){reshuffle();moves=legal()}
 if(!moves)return
 M.selected=null
 for(const b of $('matchBoard').children)b.classList.remove('chosenTile','litTile')
 moves.forEach(i=>tile(i).classList.add('litTile'))
}
function reshuffle(){
 if(M.busy)return
 M.selected=null;seedBoard();drawBoard();ding();scheduleHint()
}
function tryMove(a,b){
 if(M.busy||!adjacent(a,b))return
 clearTimeout(M.timer);M.busy=true;M.selected=null
 for(const n of $('matchBoard').children)n.classList.remove('chosenTile','litTile')
 const dx=(b%6-a%6)*107,dy=(Math.floor(b/6)-Math.floor(a/6))*107
 swapFruit(a,b)
 const matched=runs()
 for(const [i,d] of [[a,1],[b,-1]]){
  const frames=[{transform:'none'},{transform:'translate('+dx*d+'%,'+dy*d+'%)'}]
  if(!matched.length)frames.push({transform:'none'})
  tile(i).animate(frames,{duration:matched.length?190:340,fill:'forwards'})
 }
 if(!matched.length){
  swapFruit(a,b);later(()=>{M.busy=false;highlightMove();speak('matchMiss')},360);return
 }
 later(()=>{drawBoard();cascade(matched,1)},195)
}
function cascade(hits,chain){
 const gained=hits.filter(i=>M.tiles[i]===M.target).length
 M.got+=gained;M.total+=hits.length
 if(gained)speak(fruitVoice(M.target))
 ding([550+chain*40,770+chain*45,950+chain*50])
 if(chain>1||hits.length>3)stars(10)
 hits.forEach(i=>{
  tile(i).classList.add('bursting')
  tile(i).firstChild.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(0) rotate(30deg)'}],{duration:325,fill:'forwards'})
  M.tiles[i]=null
 })
 later(()=>{
  const falls=[]
  for(let col=0;col<6;col++){
   let dest=col+30
   for(let j=dest;j>=0;j-=6)if(M.tiles[j]!=null){
    M.tiles[dest]=M.tiles[j];falls[dest]=(dest-j)/6;dest-=6
   }
   const missing=Math.floor(dest/6)+1
   for(;dest>=0;dest-=6){M.tiles[dest]=choose(M.types);falls[dest]=missing}
  }
  drawBoard(falls)
  later(()=>{
   if(M.got>=M.need){
    P.fruitRound=(P.fruitRound||0)+1;save();stars(40)
    const [img,w]=fruits[M.target]
    speak('matchFull','w'+w,'s'+w)
    modal(`${im(img,'prize')}<h2>收齐啦！共消除 ${M.total} 个</h2>${speakBtn('s'+w,voices['s'+w][0])}<div class="row">${cta('home','回小镇','','mint')}${cta('match:'+((M.round+1)%3),'下一盘')}</div>`,'reward',false);return
   }
   let more=runs()
   if(more.length&&chain<10){cascade(more,chain+1);return}
   M.busy=false
   if(more.length||!legal()){reshuffle();note('新水果来啦！')}
   scheduleHint()
  },495)
 },335)
}
function english(){
 learn();stage.querySelector('h1').textContent='英语听说';mode='w';curr=0;study();say('wordDoor')
}
Object.assign(actions,{match,english,reshuffle,gameHint:()=>{highlightMove();speak('matchHint')},
 pickFruit:i=>{if(i===M.target){board();scheduleHint()}else{$('tryFruit').textContent='找找 '+fruitLabel(M.target);speak('tryAgain',fruitVoice(M.target))}},
 tile:i=>{
  if(M.busy)return
  clearTimeout(M.timer)
  for(const el of $('matchBoard').children)el.classList.remove('chosenTile','litTile')
  if(M.selected!=null&&adjacent(M.selected,i)){tryMove(M.selected,i);return}
  M.selected=i===M.selected?null:i
  if(M.selected!=null){tile(i).classList.add('chosenTile');speak(fruitVoice(M.tiles[i]))}
  scheduleHint()
 }})
