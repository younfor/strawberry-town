// The Android shell only supplies display text. It owns all network and installer operations.
let sel=[],pgroup=0
function updateBadge(version, available){
 const el=$('androidUpdates')
 if(!el)return
 el.textContent=available?'新版 '+available:'检查更新 · '+version
 el.hidden=false
 document.body.classList.toggle('hasUpdate',Boolean(available))
}
let deviceVersion='', deviceUpdate=''
function androidVersion(version,available){
 deviceVersion=version
 deviceUpdate=available
 document.body.classList.toggle('hasUpdate',Boolean(available))
 updateBadge(version,available)
}
function parent(){
 stop()
 sel=P.focus.slice();pgroup=P.chosen
 modal(`<div class="parent-title"><h2>家长选字</h2><a id="androidUpdates" href="strawberry://updates" hidden></a></div>
 <div class="stat">${chars.length} 个字 · 练过 ${Object.keys(P.scores).length} 个 · 待复习 ${P.repeat.length} 个</div>
 <div class="parentTools"><input id="entry" maxlength="160" autocomplete="off" placeholder="输入汉字，如 来米日月" aria-label="输入要练习的字">${btn('import','加入','tiny')}</div><div id="outcome"></div>
 <div id="selected"></div>
 <div class="parentTools"><select id="pgroup" aria-label="选择主题">${groupOptions(pgroup,false)}</select>${btn('addGroup','选整组','tiny')}${btn('addReview','加错字','tiny')}</div>
 <div id="bank"></div>
 <p>选中的字优先出现在闯关和学习屋。两次独立答对后，错字会移出待复习。点已选字可移除。</p>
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
home()

