const fs=require('fs'),data=n=>fs.readFileSync('src/'+n+'.js','utf8')
let {chars,groups,words}=Function(data('data')+';'+data('bank')+';'+data('extension')+';return {chars,groups,words}')()
const pack=(url,type='image/jpeg')=>'data:'+type+';base64,'+fs.readFileSync(url).toString('base64')
const escapes=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const image=(n,t)=>`<figure><button onclick="view(this)" aria-label="放大${t}"><img loading="lazy" src="${pack('shots/'+n+'.jpg')}" alt="${t}"></button><figcaption>${t}</figcaption></figure>`
const panels=[
 ['甜心衣橱','挑一套派对装','点衣服、发型、头饰，搭配会立刻变。点骰子换一身，点「拍照」把造型收进相册。','点「去找星星」，认出米和日，听音找 A，打开水果超市。',['dress','试穿与搭配'],['photo','拍照后开始闯关']],
 ['水果超市','按清单买四样东西','照着购物单点货架上的商品，也可以把它们拖进篮子。没选对时，听完提示再找。每次重玩都会换一张清单。','买齐后点「去结账」。认出来和水，听 milk 选牛奶，再跟读 “Milk, please!”。',['shop','看图找商品'],['bought','购物单打满四个勾']],
 ['小兔厨房','给小兔煮一锅汤','从六种蔬菜中挑三种放进锅，点三下「搅一搅」，也可以直接在锅上画圈。点「开饭啦」进入变字游戏。','先加一横，再藏一横，点「找星星」。认出米和来，听 rice 选饭碗。',['stir','选好三样菜，搅一搅'],['come','小兔跑来吃饭']],
 ['蛋糕工坊','烤一只生日蛋糕','把鸡蛋、牛奶、面粉和黄油放进碗里，搅匀送进烤箱。选香草、草莓或巧克力奶油，点选或拖放水果，放错了可以撤销。','放好水果点「做好啦」。认出兔和果，听 cake 找蛋糕，解锁冰淇淋车。',['oven','看蛋糕烤好'],['cake','自己安排水果的位置']],
 ['冰淇淋车','做一份三球冰淇淋','挑蛋筒或杯子，从六种口味中挖三球。可以重复选同一口味。选酱汁，撒彩糖或加水果，点回转箭头可以重选。','点「去派对」。这是最后一关，直接带着作品去见小兔。',['scoops','挖三球喜欢的口味'],['ice','淋酱，再装饰']],
 ['生日派对','吹蜡烛，拍合影','派对上会出现孩子搭配的衣服、做好的蛋糕和冰淇淋。点蜡烛或下方的「吹蜡烛」，再点「合影留念」。','回到小镇，左上角「相册」能看到最近 24 张换装照和合影。解锁的小屋可以随时重玩。',['party','穿着选好的裙子来许愿'],['final','合影已存到游戏相册']]
]
const audio=Object.fromEntries(fs.readdirSync('edge').filter(n=>/^[zwas]\d+\.mp3$/.test(n)).map(n=>[n.split('.')[0],pack('edge/'+n,'audio/mpeg')]))
const layout=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>美女换装游戏 · 陪玩手册与有声字表</title><style>
*{box-sizing:border-box}body{margin:0;font:17px/1.75 -apple-system,"PingFang SC",sans-serif;color:#613a35;background:#fffbf5}main,header{margin:auto;max-width:1016px;padding:0 25px}header{padding-top:30px}nav{display:flex;flex-wrap:wrap;gap:12px;margin:19px 0 34px}a,summary{color:#a93159;text-underline-offset:4px}a{font-weight:650}nav a,button,input{border:1px solid #efc9bc;background:white;border-radius:15px;padding:7px 16px;text-decoration:none;cursor:pointer;font:inherit;color:#873948}h1{font-size:clamp(27px,4.5vw,44px);letter-spacing:-1px;margin:0;line-height:1.2}h2{font-size:clamp(22px,3vw,30px);line-height:1.4;margin:8px 0 14px}h3{color:#317b70;margin:22px 0 10px}.label{color:#bd4966;font-weight:bold;letter-spacing:2px;font-size:15px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:22px}figure{margin:0}figure button{padding:0;display:block;overflow:hidden;width:100%;border:none;background:#fbe8d9}figure img{display:block;width:100%;aspect-ratio:3/2}figcaption{text-align:center;color:#88635c;font-size:15px;margin-top:5px}section{padding:30px 0;border-top:1px solid #efd9c8}p{margin:8px 0 19px}aside{margin-top:18px;background:#ffece8;padding:13px 18px;border-radius:14px}section:nth-child(even) aside{background:#e1f5ef}details{margin-top:20px}summary{cursor:pointer}dialog{padding:0;border:none;background:transparent;max-width:97vw}dialog::backdrop{background:#391519b9}dialog img{max-width:100%;max-height:88vh;display:block}dialog button{position:absolute;right:10px;top:10px}input{max-width:100%;width:420px;cursor:text}#list>div,.wordset{display:flex;flex-wrap:wrap;gap:8px}.c{padding:5px 10px;display:flex;flex-direction:column;align-items:center;min-width:73px;background:#fff}.c b{font-size:29px;line-height:1.2}.c small{font-size:14px;color:#885548}.c:hover,.on{background:#ffe2d9}footer{margin:25px 0 60px;font-size:14px;color:#75564e}#list h3{font-size:18px}.shots{display:flex;justify-content:center;gap:12px}.shots img{max-width:31%;border-radius:18px}audio{max-width:100%;width:390px}button:hover{filter:brightness(.98)}@media(max-width:680px){.pair{grid-template-columns:1fr}body{font-size:16px}main,header{padding-left:17px;padding-right:17px}nav{gap:7px}nav a{padding:6px 10px}section{padding:22px 0}.c{min-width:65px}}@media print{section{break-inside:avoid}#bank{break-inside:auto}nav,audio,details,input{display:none}}
</style><header><p class="label">草莓小镇　／　亲子陪玩手册</p><h1>美女换装游戏</h1>
<p>今天小兔过生日。从挑衣服到做甜点，孩子有五间小屋可以探索。每次开新门，答对两道认字题和一道英语听力题。没有倒计时，也不扣分。</p>
<nav><a href="#magic">来和米</a><a href="#play">五关怎么玩</a><a href="#adult">家长选字</a><a href="#bank">810 字点读</a><a href="#english">英语听说</a></nav></header>
<main>
<section id="magic"><div class="label">第一次玩，先试这个</div><h2>“小兔快来，来吃米饭！”</h2>
<p>在首页点「来和米」，让孩子轻点虚线，把米变成来。等小兔跑过来，请她再点一下把横藏起来。关掉画面后，可以用纸片盖住「来」上面那一横，让她来当出题的人。</p>
<div class="pair">${image('rice','米饭的米 · mǐ')}${image('come','快来的来 · lái')}</div>
<aside>点「听音找字」，听清楚再选。过一会儿再试一次，看她还能不能在换过位置的字卡里找到它。</aside></section>
<section id="play"><div class="label">怎么玩</div><h2>先看地图，跟着粉色招牌走</h2>
<div class="pair">${image('home','点粉色小屋开始第一关')}${image('reward','找齐三颗星，下一关开门')}</div>
<p>每关下面列出的是第一次玩的默认题。家长选字后，闯关会优先考选中的字。已经开门的关卡，重玩时题目会变。</p></section>
${panels.map(([n,h,d,a,img1,img2],i)=>`<section><div class="label">${i<5?'0'+(i+1):'尾声'}　${n}</div><h2>${h}</h2><p>${d}</p><div class="pair">${image(...img1)}${image(...img2)}</div><aside>${a}</aside></section>`).join('')}
<section id="adult"><div class="label">给家长</div><h2>把容易混淆的字加进游戏</h2><p>从首页点「家长」，输入「来米」，点「加入」再「保存」。也可以从 33 个主题里点选，或点「加错字」。点「去练习」可以马上翻字卡。清空选择并保存，就恢复默认出题。</p>
<div class="pair">${image('parent','输入或点选汉字')}${image('learn','点字卡听读音，再点「试一试」')}</div>
<aside>答错的字进入「再认一认」。在之后两次练习中都第一次选对，才会移出。练过的数量只表示接触过这些字。</aside>
<p>安卓和网页的进度分别保存在本机。网页尽量用同一浏览器打开同一个文件。卸载应用或清除数据会让对应的进度和相册消失。</p></section>
<section id="bank"><div class="label">中文 · 33 个主题</div><h2>810 个汉字，点一下听组词</h2>
<p>这里能查字、听读音。要调整闯关内容，请回游戏点「家长」。这是一份面向幼小衔接和小学低年级的自编常用字库，参考了<a href="https://www.pep.com.cn/xw/zt/hd/sktbjc/bxgs/202606/t20260611_2006816.html">人教社介绍的一年级识字思路</a>，并加入衣食住行用字。与不同学校的课本篇目和顺序会有差别。</p>
<input id="query" placeholder="搜几个字试试，比如 来米" aria-label="查询汉字"><div id="list"></div></section>
<section id="english"><div class="label">英语 · 26 个字母和 60 个词</div><h2>听到 milk，找出牛奶</h2><p>点学习屋里的「听字母」或「听单词」，先听后指。答对后，孩子可以慢慢跟说，再点「我说好啦」。单词题还能点「听短句」。不考拼写，不录音，也不自动评判孩子的发音。</p>
<div class="pair">${image('englishCards','点图听单词和例句')}${image('english','跟说一个生活短句')}</div>
<h3>点字母听读音</h3><div class="wordset">${Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',(a,i)=>`<button class="c" onclick="play(this,'a${i}')">${a} ${a.toLowerCase()}</button>`).join('')}</div><h3>点单词听读音和例句</h3><div class="wordset">${words.map(([w,c],i)=>`<button class="c" onclick="play(this,'w${i}','s${i}')">${w}<small>${c}</small></button>`).join('')}</div></section>
<section><h2>安卓竖屏实测</h2><div class="shots">${['home','dress','restored'].map(n=>`<img src="${pack('android/'+n+'.jpg')}" alt="安卓模拟器截图">`).join('')}</div></section>
<footer>插画由内置 imagegen 生成，已打包进游戏。配音采用微软晓晓与 Jenny 合成语音。横屏图来自网页版，竖屏图来自 Android 14 模拟器。<details><summary>查看 12 组插画提示词</summary>${require('../prompts.json').map(([name,p])=>`<details><summary>${name}</summary><p lang="en">${escapes(p)}</p></details>`).join('')}</details></footer>
</main><dialog id="zoom" onclick="this.close()"><button>关闭</button><img alt="放大查看"></dialog>
<script>const chars=${JSON.stringify(chars)},groups=${JSON.stringify(groups)},voices=${JSON.stringify(audio)},player=new Audio()
function view(b){document.querySelector('dialog img').src=b.firstChild.src;document.querySelector('dialog').showModal()}
function play(b,key,next){document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');player.src=voices[key];player.onended=()=>next?play(b,next):b.classList.remove('on');player.play()}
function show(){let q=document.querySelector('#query').value.trim(),h=''
groups.forEach(([n,start,end])=>{let buttons=''
for(let i=start;i<end;i++){let [c,p,,w]=chars[i];if(q&&!q.includes(c))continue
buttons+='<button class="c" onclick="play(this,&quot;z'+i+'&quot;)"><small>'+p+'</small><b>'+c+'</b><small>'+w+'</small></button>'}
if(buttons)h+='<h3>'+n+'</h3><div>'+buttons+'</div>'})
document.getElementById('list').innerHTML=h||'<p>字库里还没有这个字。</p>'}
show();document.getElementById('query').oninput=show
</script></html>`
fs.writeFileSync('guide.html',layout)

