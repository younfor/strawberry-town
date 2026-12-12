// The Android shell only supplies display text. It owns all network and installer operations.
let sel=[],pgroup=0
function updateBadge(version, available){
 const el=$('androidUpdates')
 if(!el)return
 el.textContent=updateReady?'回首页更新':available?'新版 '+available:'检查更新 · '+version
 el.hidden=false
 document.body.classList.toggle('hasUpdate',Boolean(available))
}
let deviceVersion='', deviceUpdate=''
let updateReady=false
function applyOnHome(){
 if(updateReady&&scene==='home'&&!big.firstChild&&!document.hidden)
  location.href='strawberry://activate'
}
function androidVersion(version,available,ready=false){
 updateReady=ready
 if(ready)setTimeout(applyOnHome,160)
 deviceVersion=version
 deviceUpdate=available
 document.body.classList.toggle('hasUpdate',Boolean(available))
 updateBadge(version,available)
}
function parent(keep=false){
 stop()
 if(!keep){sel=P.focus.slice();pgroup=P.chosen}
 modal(`<div class="parent-title"><h2>家长中心</h2><a id="androidUpdates" href="strawberry://updates" hidden></a></div>
 <div class="parentLinks">${btn('report',ic('book')+'学习记录 · '+historySets()[0].length+' 字','historyBtn')}${btn('report:2','易错 '+historySets()[2].length,'historyBtn errorsBtn')}${btn('reviewPlan','复习日历','historyBtn')}</div>
 <div class="parentTools"><input id="entry" maxlength="160" autocomplete="off" placeholder="输入汉字，如 来米日月" aria-label="输入要练习的字">${btn('import','加入','tiny')}</div><div id="outcome"></div>
 <div id="selected"></div>
 <div class="parentTools"><select id="pgroup" aria-label="选择主题">${groupOptions(pgroup,false)}</select>${btn('addGroup','选整组','tiny')}${btn('addReview','加错字','tiny')}</div>
 <div id="bank"></div>
 <p>810 字可选。先复习到期字，再学选中的新字。</p>
 <div class="row">${btn('empty','清空选择','tiny')}${cta('saveSel','保存','check')}${cta('studySel','去练习','book','mint')}</div>`,'parents')
 if(deviceVersion)updateBadge(deviceVersion,deviceUpdate)
 $('pgroup').onchange=e=>{pgroup=+e.target.value;selected()}
 $('entry').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)actions.import()}
 selected()
}
function selected(){
 put($('selected'),`<b>已选 ${sel.length} 字</b> ${sel.map(i=>btn('pick:'+i,chars[i][0],'picked')).join('')||'默认按闯关顺序练习'}`)
 put($('bank'),pool(pgroup).map(i=>btn('pick:'+i,chars[i][0],(sel.includes(i)?'active ':'')+(P.repeat.includes(i)?'repeat':''),chars[i][0])).join(''))
}
function saveSel(){if($('entry').value.trim())actions.import();P.focus=sel.slice();P.chosen=pgroup;save();big.replaceChildren()}
Object.assign(actions,{parent,pick:i=>{sel=sel.includes(i)?sel.filter(n=>n!==i):sel.concat(i);selected()},empty:()=>{sel=[];$('entry').value='';$('outcome').textContent='';selected()},
 import:()=>{
 let missed=[],k=0
 for(let c of new Set($('entry').value)){
 if(!/\p{Script=Han}/u.test(c))continue
 let i=chars.findIndex(x=>x[0]===c)
 if(i<0)missed.push(c)
 else if(!sel.includes(i)){sel.push(i);k++}
 }
 $('outcome').textContent='加入 '+k+' 个字'+(missed.length?' · 字库暂未收录 '+missed.join(''):'')
 $('entry').value='';selected()
 },
 addGroup:()=>{sel=Array.from(new Set([...sel,...pool(pgroup)]));selected()},addReview:()=>{sel=Array.from(new Set([...sel,...P.repeat]));selected();if(!P.repeat.length)note('暂时没有需要复习的字')},saveSel:()=>{saveSel();note('已保存')},studySel:()=>{saveSel();learn()}})


// Viewing a card is tracked separately from an independent answer.
function seenChar(id){
 if(id==null||!chars[id])return
 P.seen[id]=Date.now();save()
}
function historySets(){
 const all=[...new Set([...Object.keys(P.seen),...Object.keys(P.scores)])].map(Number)
 const touched=i=>Math.max(P.seen[i]||0,P.scores[i]?.triedAt||P.scores[i]?.at||0)
 all.sort((a,b)=>touched(b)-touched(a)||(P.scores[b]?.last||0)-(P.scores[a]?.last||0))
 const errors=all.filter(i=>P.scores[i]?.miss>0).sort((a,b)=>Number(P.repeat.includes(b))-Number(P.repeat.includes(a))||P.scores[b].miss-P.scores[a].miss)
 return [all,all.filter(i=>P.scores[i]&&P.scores[i].n>P.scores[i].miss),errors,dueList()]
}
function errorsFor(i){
 return Object.entries(P.confused[i]||{}).sort((a,b)=>b[1]-a[1]).map(([key,n])=>[+key,n])
}
let historyTab=0,historyPage=0
function report(tab=0,index=0){
 historyTab=tab;historyPage=index
 const sets=historySets(),ids=sets[tab],total=Math.max(1,Math.ceil(ids.length/8))
 const labels=['学过','认对','易错','到期']
 const tips=['点读或练过的字。点卡片看详情。','至少有一次自己认对。','优先列出还需巩固的字。点卡片看误选。','下次闯关优先练这些字。']
 const nav=labels.map((label,i)=>btn('report:'+i,label+' '+sets[i].length,i===tab?'active':'')).join('')
 const content=ids.slice(index*8,index*8+8).map(id=>{
  const s=P.scores[id],wrong=errorsFor(id)[0]
  const short=s?'对 '+(s.n-s.miss)+'　错 '+s.miss:'看过字卡'
  const info=tab===2&&wrong?'曾选「'+chars[wrong[0]][0]+'」':chars[id][3]
  return btn('result:'+id,'<strong>'+chars[id][0]+'</strong><span>'+info+'<small>'+short+'</small></span>','resultCard'+(P.repeat.includes(id)?' needs':''))
 }).join('')
 modal(`<h2>学习记录</h2><nav>${nav}</nav><p>${tips[tab]}</p>
 <div class="recordGrid">${content||'<div class="noneYet">'+['先去学习屋点字卡，或玩一轮认字吧。','还没有独立答对的记录。','还没有答错的字。','现在没有到期字。'][tab]+'</div>'}</div>
 <div class="row pager">${circle('report:'+tab+':'+((index+total-1)%total),'next','上一页','prev')}${index+1} / ${total}${circle('report:'+tab+':'+((index+1)%total),'next','下一页')}</div>
 <div class="row">${cta('returnParent','返回家长','','mint')}${sets[2].length?cta('retryErrors','练易错字','book'):cta('learn','去学习屋','book')}</div>`,'report')
}
function result(id){
 const s=P.scores[id],wrong=errorsFor(id)
 const errors=wrong.map(([other,n])=>btn('lookPair:'+id+':'+other,'误选「'+chars[other][0]+'」'+n+' 次　比一比','pill')).join('')
 const text=s?'练习 '+s.n+' 题，独立答对 '+(s.n-s.miss)+' 题，答错 '+s.miss+' 题。':'看过字卡，还没有答题。'
 modal(`<h2>${chars[id][0]}　${chars[id][1]} · ${chars[id][3]}</h2>
 <p>${text}</p><p>${s?'下次复习　'+nextTime(id):'可以去学习屋认一认。'}</p>
 <div class="wrongRows">${errors||'<p>'+(s?.miss?'旧版没有记录误选的字。':'没有误选记录。')+'</p>'}</div>
 <div class="row">${cta('report:'+historyTab+':'+historyPage,'返回记录','','mint')}${cta('trainOne:'+id,'练这个字','play')}</div>`,'result')
}
Object.assign(actions,{report,result,returnParent:()=>parent(true),trainOne:id=>quiz(['z'+id],'reviewErrors'),retryErrors:()=>{
 const ids=historySets()[2].slice(0,3)
 if(ids.length)quiz(ids.map(i=>'z'+i),'reviewErrors')
}})
new MutationObserver(()=>{if(updateReady)setTimeout(applyOnHome,200)}).observe(big,{childList:true})
document.addEventListener('visibilitychange',applyOnHome)
home()
