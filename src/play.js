const hint=(s,cls='')=>`<div class="hint ${cls}">${s}</div>`
const tool=(act,txt,icon='next')=>`<div class="bottom">${cta(act,txt,icon)}</div>`
const meter=(n,total)=>`<span class="meter">${seq(total).map(i=>`<i class="${i<n?'lit':''}"></i>`).join('')}</span>`
const chip=(an,fn,i,active,label='',xtra='')=>btn(fn+':'+i,im(an,'',label)+(active?'<b>'+ic('check')+'</b>':''),'chip'+(active?' selected':''),label,xtra)
function doll(look=P.look){
 let [b,h,t]=look
 let x=[299,790,1284,298,762,1263][h]-[12,534,1050,4,545,953][h],y=[439,438,438,892,891,891][h]-[48,70,70,510,513,504][h]
 let bx=b===6?186:[264,768,1273,264,768,1273][b]-[43,560,1058,45,540,1054][b]
 let hatY=[90,66,70,96,77,90,100][t]||0
 return `<div class="doll"><div class="figure">${im('b'+b,'body b'+b).replace('class=',`style="width:${[432,416,431,433,451,437,363][b]/6}%;left:${(300-bx)/6}%" class=`)}${im('h'+h,'face h'+h).replace('class=',`style="width:${[538,502,448,546,415,575][h]/6}%;left:${(300-x)/6}%;top:${(465-y)/9.2}%" class=`)}${t<0?'':im('t'+t,'hat t'+t).replace('class=',`style="top:${(hatY+[0,-18,-20,2,-13,7][h])/9.2}%;width:${[30,37,43,48,52,40,37][t]}%" class=`)}</div></div>`
}
let tab=0
function dress(){
 tab=0
 page('dressing','bg0',`<section class="model" id="model"></section>
 <div id="closet" class="panel"></div>
 <div class="wardFoot">${circle('random','dice','随机搭配')}${cta('photo','拍照','camera')}</div>`,chapters[0],'dress')
 updateDress()
}
function updateDress(){
 const winter=P.look[0]===6||P.look[2]===6
 const flurry=winter?'<div class="flurry" aria-hidden="true">'+seq(19).map(i=>`<i style="left:${(i*37)%98}%;font-size:${16+(i*13)%21}px;animation-duration:${4+i%5}s;animation-delay:-${(i*7)%11*.7}s">❄</i>`).join('')+'</div>':''
 put($('model'),flurry+doll())
 stage.classList.toggle('iceLook',winter)
 const preset=tab===1?'':btn('crystal',im('t6')+'<span>冰晶公主</span>','chip crystalSet','一键穿上冰晶公主套装')
 put($('closet'),`<nav>${['衣服','发型','头饰'].map((n,i)=>btn('tab:'+i,n,i===tab?'active':'')).join('')}</nav>
 <div class="options ${tab===1?'':'wardWide'}">${preset}${seq(labels[tab].length).map(i=>chip('bht'[tab]+i,'wear',i,P.look[tab]===i,labels[tab][i])).join('')}</div>
 <div class="description">${P.look[tab]<0?'不戴头饰':labels[tab][P.look[tab]]}${tab===2?btn('clear','摘下来','tiny'):''}</div>`)
 save()
}
function flashItem(n){
 if(!n)return
 n.animate([{transform:'scale(.92)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:400})
}
Object.assign(actions,{crystal:()=>{P.look=[6,3,6];updateDress();flashItem($('model').lastChild);stars(24);ding([660,880,990,1320],.13)},tab:n=>{tab=n;updateDress();ding([690])},wear:i=>{P.look[tab]=i;updateDress();flashItem($('model').lastChild);ding([660,820,1050]);spoken='dressNext'},clear:()=>{P.look[2]=-1;updateDress()},random:()=>{P.look=labels.map(row=>choose(seq(row.length)));updateDress();stars(9);ding()},photo:()=>{savePic();speak('photo4');modal(`<h2>照片收好啦</h2><div class="print">${snapshot(P.pics[0])}</div>${cta('gate:0',P.open?'再玩一轮':'去找星星')}`,'photoPage')},gate:complete})
let order,stock,basket
function shop(){
 order=shuffle([choose([2,3]),choose([0,4,5]),choose([1,6,7,8,9,10]),choose([11,12,13])])
 basket=[];stock=shuffle([...order,...shuffle(seq(14).filter(f=>!order.includes(f))).slice(0,5)])
 page('shop','bg1',`<div id="stock"></div><section id="receipt" class="panel"></section><div id="drop" class="basket"></div><div id="checkout"></div>`,chapters[1],'shop');shopDraw()
}
function shopDraw(){
 put($('stock'),stock.map(i=>btn('buy:'+i,im('f'+i)+`<small>${foods[i]}</small>`,'item '+(basket.includes(i)?'gone':''),foods[i],basket.includes(i)?'disabled':`data-drag="buy:${i}"`)).join(''))
 put($('receipt'),`<h2>购物单</h2><div>${order.map(i=>`<span class="${basket.includes(i)?'got':''}">${im('f'+i)}${foods[i]}${basket.includes(i)?ic('check'):''}</span>`).join('')}</div>`)
 put($('drop'),im('r4','basketBack')+basket.map((i,j)=>`<div style="left:${[16,55,33,44][j]}%;bottom:${[35,35,34,48][j]}%">${im('f'+i)}</div>`).join('')+im('r4','basketFront'))
 put($('checkout'),basket.length===4?cta('gate:1','去结账'):hint('照着购物单，装进篮子里'))
}
actions.buy=i=>{
 if(basket.includes(i))return
 if(!order.includes(i)){speak('f'+i,'miss');flashItem(document.querySelector('[data-act="buy:'+i+'"]'));note('找找购物单上的东西吧');return}
 basket.push(i);ding();shopDraw();flashItem($('drop'));speak('f'+i,...(basket.length===4?['checkout']:[]))
 if(basket.length===4){spoken='checkout';stars(12)}
}
let items,stirs,isCake,phase,creation
function cook(){prep(false)}
function bakery(){prep(true)}
function prep(b){
 isCake=b;items=[];stirs=0;phase='add'
 creation={flavor:0,fruit:[]}
 drawKitchen(b)
}
function drawKitchen(b){
 page('prepare','bg'+(b?3:2),`<section class="counter" id="counter"></section>${im('r5','chef')}<div id="tray"></div>`,chapters[b?3:2],b?'cake':phase==='stir'?'mix':'pickVeg')
 drawPrep()
}
const centers=[[.31,.26],[.66,.26],[.5,.31],[.51,.2]]
const toolSvg=b=>`<svg viewBox="0 0 80 240" class="spoon" stroke-linejoin="round" stroke-width="5" stroke="#974d27">${b?'<rect x="29" y="3" width="22" height="119" rx="11" fill="#ff8a99"/><g stroke="#8e7582" fill="none"><ellipse cx="40" cy="166" rx="35" ry="62"/><ellipse cx="40" cy="166" rx="17" ry="62"/><path d="M40 102v126"/></g>':'<rect x="27" y="3" width="26" height="177" rx="13" fill="#ffce7e"/><ellipse cx="40" cy="183" rx="37" ry="52" fill="#ea9e58"/><ellipse cx="40" cy="181" rx="23" ry="36" fill="#d28748" stroke="none"/>'}</svg>`
function drawPrep(){
 let b=isCake,total=b?4:3,opts=b?[3,2,12,13]:[1,6,7,8,9,10]
 let food=items.map((v,i)=>`<span class="inPot" style="left:${centers[i][0]*100}%;top:${centers[i][1]*100-(b?0:2)}%">${im('f'+v)}</span>`).join('')
 put($('counter'),`<div id="drop" class="pot ${b?'mix':''} ${phase}" ${phase==='stir'?'data-drag="stir" data-act="stir"':''}>${im(b?'k1':phase==='add'?'k0':'wash2','potArt')}<div class="surface">${food}${phase==='ready'&&!b?'<i></i><i></i><i></i>':''}</div>${phase==='stir'?toolSvg(b):''}</div>`)
 let t=phase==='add'?`<div class="ingredients panel"><h2>${b?'放入四种材料':'选三种蔬菜'} ${meter(items.length,total)}</h2><div>${opts.map(i=>chip('f'+i,'add',i,items.includes(i),foods[i],items.includes(i)?'':`data-drag="add:${i}"`)).join('')}</div></div>`:phase==='stir'?`<div class="mixAction">${hint(meter(stirs,3))}${cta('stir','搅一搅','')} </div>`:`<div class="mixAction">${hint(b?'面糊搅好啦':'彩虹蔬菜汤')}${b?cta('oven','送进烤箱'):cta('serve','请大人盛汤')}</div>`
 put($('tray'),t)
}
function addItem(i){
 if(phase!=='add')return
 let pos=items.indexOf(i)
 if(pos<0){items.push(i);ding([625,920]);speak('f'+i)}
 else{items.splice(pos,1);ding([550])}
 if(items.length===3&&!isCake){rinseStart();return}
 if(items.length===(isCake?4:3)){phase='stir';spoken=isCake?'batter':'mix';speak('f'+i,spoken)}
 drawPrep()
}
function stir(){
 if(scene!=='prepare'||phase!=='stir')return
 stirs++;ding([360+stirs*95,450+stirs*90])
 if(stirs>=3){phase='ready';say(isCake?'bake':'serveVeg');stars(15);drawPrep();return}
 $('tray').querySelector('.hint').innerHTML=meter(stirs,3)
 $('drop').querySelector('.surface').animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:540})
}
Object.assign(actions,{add:addItem,stir,serve:serveSoup,oven:()=>{
 phase='oven';put($('counter'),im('k2','oven'));put($('tray'),hint('蛋糕在慢慢长高哦'));stop();ding([415,523,659],.3)
 later(()=>{ding([1100]);speak('baking');cakePage()},1750)
}})
const toppings=[4,14,15,0,5]
function cakeView(c,lit=false){
 return `<div class="dessert">${im('k'+(3+c.flavor))}${c.fruit.slice().sort((a,b)=>a[2]-b[2]).map(([f,x,y])=>`<span class="fruit" style="left:${x}%;top:${y}%">${im('f'+f)}</span>`).join('')}${lit?'<div class="candle"><i></i></div>':''}</div>`
}
function cakePage(){
 let icing=phase==='oven'
 page('cake','bg3',`<div id="drop" class="cakeDrop"></div><section id="garnish" class="panel"></section>`,chapters[3],icing?'icing':'decorate')
 cakeDraw()
}
function cakeDraw(){
 let c=creation,icing=phase==='oven'
 put($('drop'),cakeView(c))
 put($('garnish'),icing?`<h2>抹上奶油</h2><div class="flavors">${['香草','草莓','巧克力'].map((n,i)=>btn('cream:'+i,im('k'+(i+3))+n,i===c.flavor?'active':'')).join('')}</div>${cta('toFruit','放水果')}`:`<h2>点或拖动水果</h2><div class="fruits">${toppings.map(i=>chip('f'+i,'fruit',i,false,foods[i],`data-drag="fruit:${i}"`)).join('')}${circle('undoFruit','undo','撤销')}</div>${c.fruit.length?cta('finishCake','做好啦','check'):hint('放上喜欢的水果吧')}`)
}
function fruit(i,x,y){
 let a=creation.fruit
 if(a.length>=10){note('放满啦！可以撤销再试');return}
 let [l,t]=[[27,12],[72,12],[50,17],[39,8],[62,7],[18,18],[79,18],[37,20],[65,20],[50,6]][a.length]
 if(x!=null){l=Math.max(17,Math.min(83,x*100));t=Math.max(7,Math.min(20,y*100))}
 a.push([i,l,t]);ding();cakeDraw()
}
Object.assign(actions,{cream:i=>{creation.flavor=i;cakeDraw();ding()},toFruit:()=>{phase='fruit';cakePage()},fruit,undoFruit:()=>{creation.fruit.pop();cakeDraw()},finishCake:()=>{P.cake=creation;save();complete(3)}})

