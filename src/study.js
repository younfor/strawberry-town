let riceGate,changed
const riceSVG=`<svg viewBox="0 0 260 260" stroke-linecap="round" fill="none" class="riceWord">
<g stroke="#dcb5aa" stroke-width="1.8" stroke-dasharray="6 7"><path d="M130 0v260M0 130h260M0 0l260 260M0 260 260 0"/></g>
<g stroke="#6d3835" stroke-width="16" stroke-linejoin="round"><path d="M67 71q11 9 20 28M193 68q-9 19-22 31M34 128h192M130 27v206M124 130Q90 187 30 213M136 130Q175 191 230 209"/></g>
<path d="M50 42h160" stroke="#fe6285" stroke-dasharray="7 13" stroke-width="8" class="dash"/>
<path d="M50 42h160" stroke="#f34064" stroke-width="16" class="bar"/></svg>`
function rice(gate=false){
 riceGate=gate;changed=0
 page('rice','bg2',`<section class="panel magic" id="magic"><div class="magicArt">${im('r1','runner')}${im('r3','bowl')}</div>
 <button data-act="transform" aria-label="加一横或藏一横" class="rGrid">${riceSVG}</button><section id="riceTxt"></section></section>`,'来和米 · 变字魔术','rice')
 riceText()
}
function riceText(){
 const lai=changed%2;seenChar(lai)
 $('magic').classList.toggle('lai',!!lai)
 put($('riceTxt'),`<h2>${lai?'lái　来':'mǐ　米'}</h2><p>${lai?'小兔快来，来吃米饭！':'香喷喷的米饭'}</p><div class="row">${cta('transform',lai?'藏一横':'加一横','',changed>1||!riceGate?'mint':'')}${!riceGate||changed>1?cta('riceQuiz',riceGate?'找星星':'听音找字'):''}</div>`)
}
Object.assign(actions,{rice:()=>rice(),transform:()=>{changed++;riceText();let a=changed%2;ding(a?[523,659,880]:[880,659,523]);say(a?'come':'again');stars(7)},riceQuiz:()=>riceGate?gameQuiz(2):quiz(shuffle(['z0','z1','z'+choose([0,1])]),'rice')})
const pool=(n=P.chosen)=>n===-3?recommend(6):n===-1?P.focus:n===-2?P.repeat:range(groups[n][1],groups[n][2])
let Q
const newGroup=(type,indices,count=3)=>{
 let all=[...indices],k=type+all[0]+'-'+all.length
 let r=seq(Math.min(count,all.length)).map((_,i)=>type+all[((P.seqs[k]||0)+i)%all.length])
 P.seqs[k]=((P.seqs[k]||0)+r.length)%all.length;return r
}
function gameQuiz(i){
 let pair=recommend(2)
 if(pair.length<2)pair=[...new Set([...pair,...upcoming()])].slice(0,2)
 let en=i<P.open?newGroup(i%2?'w':'a',seq(i%2?words.length:26),1)[0]:['a0','w1','w8','w3'][i]
 const second=i<P.open?newGroup(i%2?'a':'w',seq(i%2?26:words.length),1)[0]:['w11','w0','w22','w21'][i]
 quiz(['z'+pair[0],en,'z'+pair[1],second],i)
}
function quiz(list,where,match=null){
 Q={list,where,match,gain:0,at:0,right:false,lastPos:null}
 ask()
}
function promptFor(k){
 let t=k[0],id=+k.slice(1),z=t==='z',a=t==='a',word=chars[id],img=z?word[2]:''
 let mi=z&&id<2,answers=[]
 if(z){
  const partner=Q.match?Q.match.find(i=>i!==id):strongest(id)
  const similar=partner!=null&&partner!==id
  const poolIds=pool(groups.findIndex(([,x,y])=>x<=id&&id<y))
  const others=shuffle(poolIds).filter(i=>i!==id&&chars[i][1]!==word[1])
  answers=similar?[id,partner]:[id,...others.slice(0,2)]
 }
 else answers=[id,...shuffle(seq(a?26:words.length)).filter(i=>i!==id).slice(0,2)]
 if(answers.length===1)answers.push(id===2?3:2)
 let opts=shuffle(answers)
 if(z&&Q.lastPos!==null&&Q.lastId===id&&opts.indexOf(id)===Q.lastPos)opts.reverse()
 let prompt=z?(img?symbol(img,'picPrompt'):`<span class="missing">${word[3].replaceAll(word[0],'□')}</span>`)+`<small>${word[1]}</small>`:a?'听一听，找字母':'听英语，点图片'
 const blind=z&&P.sound&&(Q.match||P.scores[id])
 if(blind)prompt='听一听，找汉字'
 let text=blind?'听词语，自己找一找':z?'哪个字和它配对？':a?'点一点听读音':'听完可以再听一次'
 return {z,a,id,mi,prompt,opts,text,k}
}
function ask(){
 let q=Q, el=promptFor(q.list[q.at]);Object.assign(q,el,{right:false,errors:0})
 let {z,a,id,prompt,opts,text,k}=q
 let gate=Number.isInteger(q.where)
 let title=q.where==='earn'?'认字赚星 · 已有 '+P.points+' 颗':gate?'点亮星星，打开'+chapters[q.where+1]:q.where==='rice'?'听音找字':z?'识字小挑战':a?'字母小挑战':'听听说说'
 page('quiz','bg4',`<section class="panel questions">
 <div class="row qStars">${q.list.map((_,i)=>`<span class="${i<q.at?'earned':''}">${ic('star')}</span>`).join('')}</div>
 <div id="qHead">${btn('replay',ic('sound'),'listen','再听一次')}<div class="prompt ${z?'zh':''}">${prompt}</div></div>
 <div class="answers">${opts.map(i=>btn('answer:'+i,z?chars[i][0]:a?abc[i]:symbol(words[i][2]),'answer '+(z||a?'':'en'),z?chars[i][0]:a?abc[i]:words[i][1])).join('')}</div>
 <div class="answerNote" id="answerNote">${text}</div></section>`,title,k)
 if(!P.sound)put($('answerNote'),'点喇叭听读音')
}
function answer(i){
 let q=Q,{id,z,a,mi,k}=q
 if(q.right||big.firstChild)return
 let selected=document.querySelector('[data-act="answer:'+i+'"]'),correct=document.querySelector('[data-act="answer:'+id+'"]')
 if(i!==id){
 q.errors++;selected.classList.add('miss');later(()=>selected.classList.remove('miss'),420)
 if(z){
  missPair(id,i)
  if(q.errors===1){record(id,true);showPair(id,i,'retryPair');return}
 }
 if(q.errors>=2){correct.classList.add('highlight');speak('hint',k)}
 else speak(mi?(id?'helpLai':'helpMi'):'retry',k)
 put($('answerNote'),q.errors>=2?'看，发光的就是它！':mi?id?'来字头上多一横':'米字头上没有小横':'再听听，慢慢找')
 return
 }
 q.right=true;q.lastPos=q.opts.indexOf(id);q.lastId=id
 correct.classList.add('correct');document.querySelectorAll('.answer').forEach(b=>b.disabled=true)
 document.querySelectorAll('.qStars span')[q.at].classList.add('earned')
 ding([660,880,1050]);stars(12)
 if(z){
 const gained=!q.errors&&record(id,false)
 if(gained)q.gain++
 speak('good');put($('answerNote'),`<b>${chars[id][0]} · ${chars[id][3]}</b>${gained?'<span class="earnedPoint">★ +1</span>':''}`)
 later(nextQuestion,1550)
 }else{
 speak(k);put($('qHead'),`${btn('replay',ic('sound'),'listen','听读音')}<div class="prompt">${a?abc[id]+'　'+abc[id].toLowerCase():words[id][0]+'　'+words[id][1]}<small>跟我说一遍吧</small></div>`)
 put($('answerNote'),(!a?cta('phrase','听短句','sound','mint'):'')+cta('said','我说好啦'))
 }
}
function nextQuestion(){
 if(scene!=='quiz'||!Q.right)return
 if(++Q.at<Q.list.length){ask();return}
 let i=Q.where,gate=Number.isInteger(i)
 if(!gate&&['earn','duo','isle','reviewErrors'].includes(i)){
  const back=i==='reviewErrors'?'report:2':i==='earn'?(returnKitchen?'resumeTreat':'market'):i==='isle'?'island':'pairs'
  const label=i==='reviewErrors'?'看记录':back==='resumeTreat'?'回到厨房':i==='earn'?'逛小铺':i==='isle'?'探索岛':'辨字屋'
  if(i==='isle'&&!P.badges.includes(badgeName)){P.badges.push(badgeName);save()}
  stars(35);say(i==='isle'?'rewardIsland':'good')
  modal(`${im('r2','prize')}<h2>${i==='isle'?badgeName+'徽章':'这一轮完成啦'}</h2><p>本轮 +${Q.gain} 颗星　·　共有 ${P.points} 颗</p><div class="row">${cta(back,label,'','mint')}${cta('earn','再认字')}</div>`,'reward',false);return
 }
 if(gate){P.open=Math.max(P.open,i+1);save()}
 say(gate?'next'+(i+1):i==='rice'?'cheer':'practice');ding([523,659,784,1046],.11);stars(50)
 modal(`${im('r2','prize')}<h2>${gate?chapters[i+1]+'开门啦！':i==='rice'?'小兔来吃米饭啦！':'星星收好啦！'}</h2><div class="row">${cta('home','回小镇','home','mint')}${gate?cta('enter:'+(i+1),'去'+chapters[i+1]):cta(i==='rice'?'riceQuiz':'againPractice','再玩一次')}</div>`,'reward',false)
}
Object.assign(actions,{answer,said:nextQuestion,replay:actions.hear,phrase:()=>{if(!P.sound){P.sound=true;updateSound()}speak('s'+Q.id);$('qHead').querySelector('small').textContent=voices['s'+Q.id][0]},againPractice:()=>practice(Q.where)})
let mode='z',group=0,curr=0
function learn(){
 mode='z';group=-3;curr=0
 page('study','bg1',`<section class="panel studyPanel" id="study"></section>`,'小兔学习屋','read')
 study()
}
function listFor(t){return t==='z'?pool(group):seq(t==='a'?26:words.length)}
function study(){
 let t=mode,indices=listFor(t),total=Math.ceil(indices.length/6)
 if(!indices.length){group=0;curr=0;study();return}
 let cards=indices.slice(curr*6,(curr+1)*6)
 put($('study'),`<nav>${['看图识字','听字母','听单词'].map((n,i)=>btn('mode:'+'zaw'[i],n,t==='zaw'[i]?'active':'')).join('')}</nav>
 <div class="picker">${t==='z'?`<select aria-label="学习主题" id="topic">${groupOptions(group)}</select>`+btn('pairs','辨字屋','tiny')+btn('earn','赚星星','tiny'):'点卡片听一听，跟着说'}</div>
 <div class="studyCards">${cards.map(i=>btn('listen:'+i,t==='z'?`${symbol(chars[i][2])}<div><small>${chars[i][1]}</small><b>${chars[i][0]}</b><small>${chars[i][3]}</small></div>`:t==='a'?abc[i]+' '+abc[i].toLowerCase():symbol(words[i][2])+`<small>${words[i][0]}</small>`,'learnCard '+t)).join('')}</div>
 <div class="row">${circle('prev','next','上一组','prev')}${curr+1} / ${total}${circle('next','next','下一组')}${cta('practice:'+mode,'试一试','play')}</div>`)
 if($('topic'))$('topic').onchange=e=>{curr=0;group=+e.target.value;study()}
}
function groupOptions(g,selections=true){
 const special=selections?[[-3,'推荐认字'],...(P.focus.length?[[-1,'家长选字']]:[]),...(P.repeat.length?[[-2,'再认一认']]:[])]:[]
 return [...special,...groups.map(([n],i)=>[i,n])].map(([k,n])=>`<option value="${k}" ${k===g?'selected':''}>${n} · ${pool(k).length}</option>`).join('')
}
function practice(t){
 let list=listFor(t).slice(curr*6,(curr+1)*6)
 if(!list.length){learn();return}
 let quizKeys=t==='z'&&group===-3?list.slice(0,3).map(i=>'z'+i):newGroup(t,list)
 while(quizKeys.length<3&&group!==-3)quizKeys.push(t+list[0])
 quiz(quizKeys,t)
}
function flip(delta){let n=Math.ceil(listFor(mode).length/6);curr=(curr+n+delta)%n;study();ding([610])}
Object.assign(actions,{learn,practice,mode:t=>{mode=t;curr=0;study();say(t==='z'?'read':t==='w'?'show':'follow')},listen:i=>{if(mode==='z'){inspectGlyph(i);return}let id=mode+i;spoken=id;if(!P.sound){P.sound=true;updateSound()}speak(id,...(mode==='w'?['s'+i]:[]));flashItem(document.querySelector('[data-act="listen:'+i+'"]'))},prev:()=>flip(-1),next:()=>flip(1)})

