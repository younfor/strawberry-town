// Savings in Ebbinghaus (1885), t in minutes. This ranks reviews, not a child's probability of recall.
const spans=[19,63,525,1440,2880,8640,44640],ms=60000
const savings=t=>1.84/(1.84+Math.log10(Math.max(1,t))**1.25)
const charId=c=>chars.findIndex(a=>a[0]===c), pairIds=s=>[...s].map(charId)
const pairIndex=(a,b)=>contrast.findIndex(([s])=>s.includes(chars[a][0])&&s.includes(chars[b][0])&&a!==b)
function strongest(id){
 const seen=Object.entries(P.confused[id]||{}).sort((a,b)=>b[1]-a[1])
 if(seen.length)return +seen[0][0]
 const rule=contrast.find(([pair])=>pair.includes(chars[id][0]))
 return rule?pairIds(rule[0]).find(i=>i!==id):null
}
function dueList(now=Date.now()){
 const rank=id=>{
  const s=P.scores[id]
  if(!s.at)return -1 // Earlier versions have counts, but no trustworthy timestamp.
  return savings((now-s.at)/ms)/savings(spans[s.level])
 }
 return Object.keys(P.scores).map(Number).filter(i=>(P.scores[i].due||0)<=now)
  .sort((a,b)=>rank(a)-rank(b)||(P.scores[b].miss-P.scores[a].miss)||(P.scores[a].last-P.scores[b].last))
}
function recommend(n,now=Date.now()){
 const focus=P.focus,all=seq(chars.length)
 const fresh=[...new Set([...focus,...pairIds('米来在里'),...all])].filter(i=>!P.scores[i])
 // Never advance a future review to fill a session. Voluntary drills stay accessible.
 return [...dueList(now),...fresh].slice(0,n)
}
function record(id,wrong,now=Date.now()){
 const s=P.scores[id]||{n:0,clean:0,miss:0}
 const onTime=!s.due||now>=s.due
 s.n++;s.last=++P.count;s.triedAt=now
 if(wrong){
  s.miss++;s.clean=0;s.level=0
  if(!P.repeat.includes(id))P.repeat.push(id)
 }else if(onTime){
  s.clean++;s.level=s.at?Math.min(s.level+1,spans.length-1):0
  if(s.clean>=2)P.repeat=P.repeat.filter(i=>i!==id)
  P.points++
 }
 if(wrong||onTime){s.at=now;s.due=now+spans[s.level]*ms}
 P.scores[id]=s;save()
 return !wrong&&onTime
}
function missPair(a,b){
 const row=P.confused[a]||(P.confused[a]={})
 row[b]=(row[b]||0)+1
 save()
}
function upcoming(){
 return Object.keys(P.scores).map(Number).sort((a,b)=>(P.scores[a].due||0)-(P.scores[b].due||0))
}
function nextTime(i){
 const s=P.scores[i]
 if(!s)return '新字'
 if(!s.due||s.due<=Date.now())return '现在复习'
 const d=new Date(s.due)
 return (d.getMonth()+1)+'月'+d.getDate()+'日 '+[d.getHours(),d.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':')
}
function reviewPlan(){
 const due=dueList(),items=upcoming(),next=recommend(6)
 const table=[...new Set([...due,...items])]
 const rows=table.map(i=>{
  const score=P.scores[i],wrong=Object.entries(P.confused[i]||{}).sort((a,b)=>b[1]-a[1])[0]
  return btn('inspect:'+i,'<b>'+chars[i][0]+'</b><span>'+nextTime(i)+'</span><span>'+(wrong?'曾点「'+chars[wrong[0]][0]+'」'+wrong[1]+'次':'练过 '+score.n+' 次')+'</span>','planRow')
 }).join('')
 modal(`<h2>复习日历</h2><p>到期 ${due.length} 字　·　下轮 ${next.map(i=>chars[i][0]).join(' ')||'已练完'}</p>
 <div class="planRows">${rows||'<p>完成第一次认字后，这里会显示下次复习时间。</p>'}</div>
 <p>到期字先练，再学家长选的新字。点击上方的字看笔画。</p>
 <p class="intervals">每次按时独立答对，间隔依次为 19 分钟、63 分钟、8 小时 45 分钟、1 天、2 天、6 天、31 天，此后每 31 天复习。答错回到 19 分钟，提前练习不跳级。</p>
 <div class="row">${cta('parent','返回选字','','mint')}${cta('earn','开始练习')}</div>`,'plan')
}
function earn(){
 const list=recommend(3)
 if(!list.length){note('新字都练过了，等到复习时间再来吧');return}
 quiz(list.map(i=>'z'+i),'earn')
}
Object.assign(actions,{earn,reviewPlan})
