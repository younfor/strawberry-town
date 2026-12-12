function glyph(id,tint=[],play=false){
 return `<svg viewBox="0 0 1024 1024" class="hanzi${play?' trace':''}" aria-label="${chars[id][0]}"><g transform="translate(0 900) scale(1 -1)">${paths[id].map((d,i)=>`<path d="${d}" fill="${tint.includes(i)?'#f04d66':'#693732'}" style="animation-delay:${i*.19}s"/>`).join('')}</g></svg>`
}
const readId=i=>chars[i][0]==='在'?'zaiWord':chars[i][0]==='里'?'liWord':'z'+i
function inspectGlyph(id,fromPlan=false){
 if(!fromPlan)seenChar(id)
 const [ch,py,img,word]=chars[id],other=strongest(id)
 modal(`<h2>${py}　${word}</h2>${btn('trace:'+id,glyph(id,[],true),'traceCard','再放一遍笔画')}
 <div class="row">${img?symbol(img,'glyphPic'):''}${btn('voiceChar:'+id,ic('sound')+'听词语','pill')}</div>
 <div class="row">${fromPlan?cta('reviewPlan','日历','','mint'):''}${other==null?'':cta('lookPair:'+id+':'+other,'比一比','','mint')}${cta('close','记好啦','check')}</div>`,'letterPage')
 speak(readId(id))
}
function showPair(a,b,after='duo'){
 const j=pairIndex(a,b),spec=contrast[j],ids=spec?pairIds(spec[0]):[a,b]
 const line=spec?spec[1]:'看看字形，分别点一下，听词语。'
 modal(`<h2>${after==='retryPair'?'看一看，再试试':'两个字比一比'}</h2>
 <div class="row">${ids.map((id,k)=>btn('voiceChar:'+id,`<small>${chars[id][1]}</small>${glyph(id,spec?spec[k+2]:[],true)}<b>${chars[id][3]} ${ic('sound')}</b>`,'duoCard')).join('')}</div>
 <p>${line}</p><div class="row">${btn('explain:'+a+':'+b,ic('sound'),'circle','听提示')}${cta(after+':'+a+':'+b,after==='retryPair'?'合上再找':'听音挑战')}</div>`,'contrast',after!=='retryPair')
 explain(a,b)
}
function explain(a,b){
 const j=pairIndex(a,b)
 if(j<0)speak('studyPair',readId(a),readId(b))
 else speak('compare'+j,readId(a))
}
function pairs(){
 const recent=Object.entries(P.confused).flatMap(([a,row])=>Object.entries(row).map(([b,n])=>[+a,+b,n])).sort((a,b)=>b[2]-a[2])
 const used=new Set(['米来','在里'].map(a=>pairIds(a).sort().join(',')))
 const more=[...recent,...contrast.slice(2).map(([pair])=>pairIds(pair))].map(([a,b,n])=>{
  const key=[a,b].sort().join(',')
  if(used.has(key))return ''
  used.add(key)
  return btn('lookPair:'+a+':'+b,`<b>${chars[a][0]}　${chars[b][0]}</b>${n?'<small>再认一认</small>':''}`,'pairLine')
 }).join('')
 page('pairs','room0',`<div class="panel pairBook"><div class="row pairGames">${btn('rice',im('r3')+'<span>来和米<small>加一横</small></span>')}${btn('zai',im('r0')+'<span>在和里<small>躲猫猫</small></span>')}</div><h2>找不同</h2><div class="pairList">${more}</div></div>`,'辨字屋','pairs')
}
let hiding=0
const zaiRows=[
 ['小兔 <em>在</em> 跳','zai1'],['小兔在盒子外面','zai2'],['小兔在盒子 <em>里</em>','zai3'],
 ['小兔 □ 看书','zai4'],['小熊藏在书包 □','zai5'],['小球 □ 盒子 □','zai6'],['小球 在 盒子 □','zai6'],['小球 <em>在</em> 盒子 <em>里</em>','zai7']
]
function zai(n=0){
 hiding=n
 const rabbit=im('r1','hideRabbit')
 const choices=shuffle(pairIds('在里')).map(id=>btn('posWord:'+id,chars[id][0],'answer')).join('')
 let picture=n===3?im('r0','bookRabbit')+'<span class="reading">📖</span>':n===4?im('toy1','hiddenBag'):
  (n>=5?im('toy2','hiddenBall'):rabbit)+(n?im('toy0','crate'):'')
 if([2,5,6,7].includes(n))picture=im('toy0','crateBg')+picture
 page('hide','bg0',`<div class="panel hidePage hstep${n}"><div class="hideScene">${picture}${n===1?btn('inside','','boxTarget','放进盒子'):''}</div>
 <h2>${zaiRows[n][0]}</h2><div class="row">${n===1?cta('inside','放进去'):n===7?cta('duo:'+pairIds('在里').join(':'),'听音找字'):choices}</div></div>`,'在和里 · 躲猫猫',zaiRows[n][1])
 if(n===1){
  const el=stage.querySelector('.hideRabbit')
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);el.sx=e.clientX;el.sy=e.clientY}
  el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))el.style.transform=`translate(${(e.clientX-el.sx)/scale}px,${(e.clientY-el.sy)/scale}px)`}
  el.onpointerup=e=>{el.style.transform='';if(e.clientX>stage.getBoundingClientRect().left+stage.getBoundingClientRect().width*.46)actions.inside()}
  el.onpointercancel=()=>el.style.transform=''
 }
}
Object.assign(actions,{pairs,zai,explain,lookPair:(a,b)=>showPair(a,b),voiceChar:i=>{seenChar(i);speak(readId(i))},inspect:i=>inspectGlyph(i,true),
 trace:i=>{put(document.querySelector('.traceCard'),glyph(i,[],true));speak(readId(i))},
 retryPair:()=>{big.replaceChildren();Q.opts=shuffle(Q.opts);const row=stage.querySelector('.answers');for(let id of Q.opts)row.append(row.querySelector('[data-act="answer:'+id+'"]'));speak('quizWork',Q.k)},
 duo:(a,b)=>quiz([...shuffle([a,b]),choose([a,b])].map(i=>'z'+i),'duo',[a,b]),
 inside:()=>{if(scene==='hide'&&hiding===1){ding();zai(2)}},
 posWord:id=>{
  const correct=charId([0,3,5].includes(hiding)?'在':'里')
  seenChar(correct)
  if(id!==correct){
   if(hiding>=3){missPair(correct,id);record(correct,true)}
   speak(correct===charId('在')?'zaiWord':'liWord');flashItem(document.querySelector('.hidePage h2'));return
  }
  ding();zai(hiding+1);if(hiding===7)stars()
 }})
