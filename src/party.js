let ice,step
const iceNames=['草莓','原味','巧克力','薄荷','蓝莓','芒果']
function sundae(d){
 if(!d)return ''
 let drizzle=d.sauce<0?'':`<svg class="drizzle" viewBox="0 0 200 100"><path d="M20 76Q27 7 100 5Q166 5 182 67 Q185 87 170 85Q156 84 158 68Q155 49 136 63Q121 74 114 57Q106 43 94 60L88 83Q78 106 66 86L62 60Q56 47 44 64Q32 92 20 76Z" stroke="${['#a22f54','#763620','#ac641c'][d.sauce]}" stroke-width="3" fill="${['#ff6189','#a05c45','#ffbd37'][d.sauce]}"/><path d="M46 37q18-17 40-18" fill="none" stroke="#ffffffaa" stroke-width="9" stroke-linecap="round"/></svg>`
 return `<div class="sundae ${d.cone===2?'cup':''}">${im('i'+d.cone,'holder')}${d.balls.map((n,i)=>im('i'+(n+3),'scoop scoop'+i)).join('')}${drizzle}${d.extra!=null?im('m'+(12+d.extra),'fancy fancy'+d.extra):''}${d.sugar?`<div class="sugar">${seq(24).map(i=>`<b style="left:${27+(i*33)%45}%;top:${17+(i*79)%34}%;transform:rotate(${i*38}deg);background:${['#fff5ee','#ff8db8','#fdda2d','#63eff1'][i%4]}"></b>`).join('')}</div>`:''}${d.fruit==null?'':im('f'+d.fruit,'iceFruit')}</div>`
}
function iceShop(){freeIce=false;startBase()}
function showIce(){
 page('ice','bg4',`<div id="iceArt"></div><div id="icePanel" class="panel"></div>`,chapters[4],['cone','iceScoop','sauce','iceTop'][step])
 iceDraw()
}
function iceDraw(){
 $('iceArt').dataset.balls=ice.balls.length
 put($('iceArt'),sundae(ice))
 let title=['选个小容器','第一球做好了，再选两球','淋一层甜酱','我的装饰台'][step]
 let choices=[
 ['蛋筒','小杯子'].map((n,i)=>btn('vessel:'+(i+1),im('i'+(i+1))+n,'vessel '+(i+1===ice.cone?'active':''))).join(''),
 iceNames.map((n,i)=>i>=4&&!owns(i)?premium(i,'ball:'+i):btn('ball:'+i,im('i'+(i+3))+n,'ball')).join(''),
 ['草莓酱','巧克力酱','蜂蜜'].map((n,i)=>btn('sauce:'+i,`<span class="swatch sw${i}"></span>${n}`,i===ice.sauce?'active':'')).join(''),
 btn('sugar','彩糖','sugarbtn '+(ice.sugar?'active':''))+[4,14,15].map(i=>chip('f'+i,'icefruit',i,i===ice.fruit,foods[i])).join('')+seq(4).map(i=>premium(i,'special:'+i,ice.extra===i)).join('')
 ][step]
 let ok=[true,ice.balls.length===3,ice.sauce!==-1,true][step]
 put($('icePanel'),`<h2>${title}</h2><div class="iceChoices s${step}">${choices}</div><div class="row">${step?circle('backIce','undo','上一步'):''}${ok?cta('iceNext',['再挖两球','淋甜酱','加装饰','做好啦'][step]):step===1?meter(ice.balls.length,3):''}</div>`)
}
Object.assign(actions,{
 vessel:i=>{ice.cone=i;ding();iceDraw()},
 ball:i=>{if(i>=4&&!owns(i)){askBuy(i);return}if(ice.balls.length<3){ice.balls.push(i);ding([580+ice.balls.length*90,950]);iceDraw()}else note('可以点回转箭头，换个口味')},
 sauce:i=>{ice.sauce=i;ding();iceDraw()},
 sugar:()=>{ice.sugar=!ice.sugar;ding();iceDraw()},
 icefruit:i=>{ice.fruit=ice.fruit===i?null:i;ding();iceDraw()},
 backIce:()=>{if(step===1&&ice.balls.length>1)ice.balls.pop();else{if(step===3){ice.extra=null;ice.sugar=false;ice.fruit=null}if(step===2)ice.sauce=-1;step--}iceDraw()},
 iceNext:()=>{if(step===3){speak('iceFinish','creamSay');modal(`<h2>冰淇淋做好啦</h2><div class="iceDone">${sundae(ice)}</div>${speakBtn('creamSay','I made ice cream!')}${cta('iceParty',freeIce?'送给小兔':'去派对')}`,'iceEnd');return}step++;say(['cone','iceScoop','sauce','iceTop'][step]);iceDraw()}
})
function groupView(p,lit=false){
 return `<div class="partyPic"><div class="guest">${doll(p.look)}</div>${im('r2','partyRabbit')}<div class="partyCake">${cakeView(p.cake.c,lit)}</div><div class="partyIce">${sundae(p.cake.ice)}</div></div>`
}
function party(lit){
 const p={look:P.look,cake:{c:P.cake,ice}}
 page('party','bg4',`<div id="partyShot">${groupView(p,lit)}</div>${lit?btn('blow','','blow','吹蜡烛'):''}${tool(lit?'blow':'saveParty',lit?'吹蜡烛':'合影留念',lit?'star':'camera')}`,lit?'小兔，生日快乐！':'许愿成功啦',lit?'party':'wish')
 stars(45)
}
function snapshot(p){return p.cake?groupView(p):doll(p.look)}
function album(){
 page('album','bg0',`<div class="albumGrid ${!P.pics.length?'empty':''} panel">${P.pics.length?P.pics.map((p,i)=>btn('zoom:'+i,snapshot(p),'shot '+(p.cake?'family':''),'查看照片 '+(i+1))).join(''):im('r0','prize')+hint('换好衣服，来拍第一张照片吧')+cta('enter:0','去衣橱')}</div>`,'我的相册','album')
}
Object.assign(actions,{album,blow:()=>{party(false);ding([523,659,784,1046,784,1046],.18)},saveParty:()=>{
 if(!P.finished)P.finished=true
 savePic({c:P.cake,ice});stars(70);speak('done')
 modal(`<h2>生日合影收好啦</h2><div class="print family">${snapshot(P.pics[0])}</div><div class="row">${cta('album','看相册','camera','mint')}${cta('home','回小镇','home')}</div>`,'photoPage',false)
},zoom:i=>{let p=P.pics[i];modal(`<div class="print large ${p.cake?'family':''}">${snapshot(p)}</div>`,'photoPage')}})

