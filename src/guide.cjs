const fs=require('fs'),data=n=>fs.readFileSync('src/'+n+'.js','utf8')
let {chars,groups,words}=Function(data('data')+';'+data('bank')+';'+data('extension')+';return {chars,groups,words}')()
const pack=(url,type='image/jpeg')=>'data:'+type+';base64,'+fs.readFileSync(url).toString('base64')
const escapes=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const image=(n,t)=>`<figure><button onclick="view(this)" aria-label="放大${t}"><img loading="lazy" src="${pack('shots/'+n+'.jpg')}" alt="${t}"></button><figcaption>${t}</figcaption></figure>`
const panels=[
 ['甜心衣橱','挑一套派对装','点「冰晶公主」穿上冰蓝花裙和雪花皇冠。还可以单独换衣服、发型和头饰。点骰子换一身，点「拍照」把造型收进相册。','点「去找星星」，认出两个汉字，听音找 A 和 hat，打开水果超市。',['dress','试穿与搭配'],['photo','拍照后开始闯关']],
 ['水果超市','按清单买四样东西','照着购物单点货架上的商品，也可以把它们拖进篮子。没选对时，听完提示再找。每次重玩都会换一张清单。','买齐后点「去结账」。找到两个汉字，听 milk 和 apple 选牛奶和苹果，再跟读 “Milk, please!”。',['shop','看图找商品'],['bought','购物单打满四个勾']],
 ['小兔厨房','给小兔煮一锅汤','挑三种蔬菜，拖到水龙头下冲洗。挑出能加热的炉子，请大人帮忙。画圈搅一搅，让大人盛汤。点「开饭啦」进入变字游戏。','先加一横，再藏一横，点「找星星」。试试认字，听 rice 和 corn，选饭碗和玉米。',['wash','用清水洗菜'],['soup','学说 Vegetable soup!']],
 ['蛋糕工坊','烤一只生日蛋糕','把鸡蛋、牛奶、面粉和黄油放进碗里，搅匀送进烤箱。选香草、草莓或巧克力奶油，点选或拖放水果，放错了可以撤销。','放好水果点「做好啦」。答完两道认字题，听 cake 和 strawberry 找蛋糕和草莓，解锁冰淇淋车。',['oven','看蛋糕烤好'],['cake','自己安排水果的位置']],
 ['冰淇淋车','做一份三球冰淇淋','点两次牛奶、一次淡奶油、一次糖。请小兔厨师帮忙加热，搅匀后选择冰水降温。冷藏、调味、边冻边搅，再冷冻定型。第一球沿用调好的口味，再选两球，加酱和装饰。游戏中的份量和时间只用来练习，不是实际食谱。','主线点「去派对」拍合影。也可从探索岛直接做，完成后送给小兔。',['machine','边冻边搅，冰晶更小'],['ice','淋酱，再装饰']],
 ['生日派对','吹蜡烛，拍合影','派对上会出现孩子搭配的衣服、做好的蛋糕和冰淇淋。点蜡烛或下方的「吹蜡烛」，再点「合影留念」。','回到小镇，左上角「相册」能看到最近 24 张换装照和合影。解锁的小屋可以随时重玩。',['party','穿着选好的裙子来许愿'],['final','合影已存到游戏相册']]
]
const audio=Object.fromEntries(fs.readdirSync('edge').filter(n=>/^[zwas]\d+\.mp3$/.test(n)).map(n=>[n.split('.')[0],pack('edge/'+n,'audio/mpeg')]))
const layout=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>儿童中英游戏 · 陪玩手册与有声字表</title><style>
*{box-sizing:border-box}body{margin:0;font:17px/1.75 -apple-system,"PingFang SC",sans-serif;color:#613a35;background:#fffbf5}main,header{margin:auto;max-width:1016px;padding:0 25px}header{padding-top:30px}nav{display:flex;flex-wrap:wrap;gap:12px;margin:19px 0 34px}a,summary{color:#a93159;text-underline-offset:4px}a{font-weight:650}nav a,button,input{border:1px solid #efc9bc;background:white;border-radius:15px;padding:7px 16px;text-decoration:none;cursor:pointer;font:inherit;color:#873948}h1{font-size:clamp(27px,4.5vw,44px);letter-spacing:-1px;margin:0;line-height:1.2}h2{font-size:clamp(22px,3vw,30px);line-height:1.4;margin:8px 0 14px}h3{color:#317b70;margin:22px 0 10px}.label{color:#bd4966;font-weight:bold;letter-spacing:2px;font-size:15px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:22px}figure{margin:0}figure button{padding:0;display:block;overflow:hidden;width:100%;border:none;background:#fbe8d9}figure img{display:block;width:100%;aspect-ratio:3/2}figcaption{text-align:center;color:#88635c;font-size:15px;margin-top:5px}section{padding:30px 0;border-top:1px solid #efd9c8}p{margin:8px 0 19px}aside{margin-top:18px;background:#ffece8;padding:13px 18px;border-radius:14px}section:nth-child(even) aside{background:#e1f5ef}details{margin-top:20px}summary{cursor:pointer}dialog{padding:0;border:none;background:transparent;max-width:97vw}dialog::backdrop{background:#391519b9}dialog img{max-width:100%;max-height:88vh;display:block}dialog button{position:absolute;right:10px;top:10px}input{max-width:100%;width:420px;cursor:text}#list>div,.wordset{display:flex;flex-wrap:wrap;gap:8px}.c{padding:5px 10px;display:flex;flex-direction:column;align-items:center;min-width:73px;background:#fff}.c b{font-size:29px;line-height:1.2}.c small{font-size:14px;color:#885548}.c:hover,.on{background:#ffe2d9}footer{margin:25px 0 60px;font-size:14px;color:#75564e}#list h3{font-size:18px}.shots{display:flex;justify-content:center;gap:12px}.shots img{max-width:31%;border-radius:18px}audio{max-width:100%;width:390px}button:hover{filter:brightness(.98)}@media(max-width:680px){.pair{grid-template-columns:1fr}body{font-size:16px}main,header{padding-left:17px;padding-right:17px}nav{gap:7px}nav a{padding:6px 10px}section{padding:22px 0}.c{min-width:65px}}@media print{section{break-inside:avoid}#bank{break-inside:auto}nav,audio,details,input{display:none}}
.narrow{max-width:660px;margin:auto}.narrow figure img{aspect-ratio:auto;height:auto;width:100%}</style><header><p class="label">草莓小镇　／　亲子陪玩手册</p><h1>儿童中英游戏</h1>
<p>今天小兔过生日。从挑衣服到做甜点，孩子有五间小屋可以探索。每次开新门，答对两道认字题和两道英语听力题。没有倒计时，也不扣分。</p>
<nav><a href="#island">冰淇淋与探索岛</a><a href="#magic">辨字屋</a><a href="#play">五关怎么玩</a><a href="#adult">家长选字</a><a href="#bank">810 字点读</a><a href="#english">英语听说</a></nav></header>
<main>
<section id="island"><div class="label">自由体验</div><h2>直接做一杯冰淇淋</h2>
<p>点首页右上角「探索岛」，再点底部「直接做冰淇淋」。不用闯关，制作步骤与主线一样。游戏里让小兔厨师操作热锅。</p>
<div class="pair">${image('measure','两杯牛奶、一杯淡奶油、一勺糖')}${image('cold','在锅外用冰水降温')}</div>
<h2>收集三枚探索徽章</h2><p>每个主题最后可以听英文、跟着说，再用两道认字题和两道英语听力题领取徽章。答错有提示，英语不要求拼写。</p>
<p><b>草莓农场</b>　挖坑种苗，用水壶浇水，移走云朵。点两朵花帮蜜蜂授粉，选已成熟的红草莓。</p>
<p><b>彩陶工坊</b>　揉泥三下，换小碗或花瓶。上下拖调高度，左右拖调宽窄。晾干后请大人素烧，选颜色、换花纹、转动观察，最后釉烧。</p>
<p><b>海底巡游</b>　把三个瓶子收进回收网，帮助海龟到水面换气，找出小丑鱼和珊瑚。</p>
<div class="pair">${image('farm','点两朵花，帮助蜜蜂')}${image('glazed','选颜色和花纹，转动陶器')}</div>
<aside>新字或到期字第一次独立答对可得一颗星。点首页左上角的星星，或在制作时点带星星的配料，用 2 至 6 颗星解锁饼干、蛋卷、糖花、皇冠、蓝莓或芒果。解锁后可以一直用。积分与进度存在本机。</aside></section>
<section><h2>水果消消乐</h2><p>首页点「水果消消乐」。听英语，从三张图里选对目标水果。点两格相邻的水果，或轻轻滑动交换。凑齐三个相同的水果就消除。先收集 3 个，再挑战 6 个、9 个。点左上方的水果能再听一次，卡住了可以点「提示」或「换一盘」。</p>
<div class="pair narrow">${image('fruit','先听英文，找到要收集的水果')}${image('match','点相邻两格交换水果')}</div></section>
<section id="magic"><h2>小兔在跳，躲进盒子里</h2><p>首页点「辨字屋 → 在和里」。先让孩子指认“小兔<b>在</b>跳”，再把小兔拖进盒子，指认“盒子<b>里</b>”。接着换成书包里的小熊和盒子里的球。最后把字卡调换位置，只听声音再认一次。</p>
<div class="pair narrow">${image('jump','在，正在跳')}${image('inside','里，盒子里面')}</div>
<p>在家可以换成袜子和抽屉。先让孩子照着口令把袜子放进抽屉，再摆出「里、在」让她认。分开观察听懂口令与认出字形，隔一会儿再问一次。</p>
<div class="label">第一次玩，先试这个</div><h2>“小兔快来，来吃米饭！”</h2>
<p>在「辨字屋」里点「来和米」，让孩子轻点虚线，把米变成来。等小兔跑过来，请她再点一下把横藏起来。关掉画面后，可以用纸片盖住「来」上面那一横，让她来当出题的人。</p>
<div class="pair">${image('rice','米饭的米 · mǐ')}${image('come','快来的来 · lái')}</div>
<aside>点「听音找字」，听清楚再选。过一会儿再试一次，看她还能不能在换过位置的字卡里找到它。</aside></section>
<section id="play"><div class="label">怎么玩</div><h2>先看地图，跟着粉色招牌走</h2>
<div class="pair">${image('home','点粉色小屋开始第一关')}${image('reward','找齐四颗星，下一关开门')}</div>
<p>每关的汉字由复习日历和家长选字决定。下面举例的是第一次玩时的英文内容。</p></section>
${panels.map(([n,h,d,a,img1,img2],i)=>`<section><div class="label">${i<5?'0'+(i+1):'尾声'}　${n}</div><h2>${h}</h2><p>${d}</p><div class="pair">${image(...img1)}${image(...img2)}</div><aside>${a}</aside></section>`).join('')}
<section id="adult"><div class="label">给家长</div><h2>把容易混淆的字加进游戏</h2><p>从首页点「家长」，输入「在里来米」，点「加入」再「保存」。也可以从 33 个主题里点选，或点「加错字」。点「去练习」可以马上翻字卡。清空选择并保存，就恢复默认出题。</p>
<div class="pair">${image('parent','输入或点选汉字')}${image('learn','点字卡听读音，再点「试一试」')}</div>
<h2>学过哪些字，容易错在哪里？</h2><p>「家长 → 学习记录」分为学过、认对、易错和到期。点读过也会算入学过。认对表示曾经独立选对，易错会列出误选情况。点进单字详情可以单独练习。下图是演示数据。</p>
<div class="pair narrow">${image('learned','按字查看学习记录')}${image('errors','集中查看易错字')}</div>
<aside>点「家长 → 复习日历」，看下次复习时间和孩子当时误选的字。到期字优先，接着是家长选的新字。答错进入「再认一认」，连续两次到期独立答对后移出。提前练不跳级。</aside>
<p>游戏采用 19 分钟、63 分钟、8 小时 45 分钟、1 天、2 天、6 天和 31 天作为相邻复习的间隔。每次答错回到首段，到期答对逐级延长，最后保持 31 天。错过时间，下次玩时优先出现。无需定闹钟或特地唤醒孩子。</p>
<p>这套游戏规则参考了<a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0120644">遗忘曲线研究</a>的观测时点。原研究测的是重新学习省下的时间，个体情况各异。分次尝试回想的做法还参考了<a href="https://pubmed.ncbi.nlm.nih.gov/17616915/">学龄前儿童的间隔回想研究</a>。</p>
<p>安卓和网页的进度分别保存在本机。网页尽量用同一浏览器打开同一个文件。卸载应用或清除数据会让对应的进度和相册消失。</p></section>
<section id="bank"><div class="label">中文 · 33 个主题</div><h2>810 个汉字，点一下听组词</h2>
<p>这里能查字、听读音。要调整闯关内容，请回游戏点「家长」。这是一份面向幼小衔接和小学低年级的自编常用字库，参考了<a href="https://www.pep.com.cn/xw/zt/hd/sktbjc/bxgs/202606/t20260611_2006816.html">人教社介绍的一年级识字思路</a>，并加入衣食住行用字。与不同学校的课本篇目和顺序会有差别。</p>
<input id="query" placeholder="搜几个字试试，比如 来米" aria-label="查询汉字"><div id="list"></div></section>
<section id="english"><div class="label">英语 · 26 个字母和 60 个词</div><h2>听到 milk，找出牛奶</h2><p>点首页「英语听说」，在「听字母」和「听单词」之间切换，先听后指。答对后，孩子可以慢慢跟说，再点「我说好啦」。单词题还能点「听短句」。不考拼写，不录音，也不自动评判孩子的发音。</p>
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

