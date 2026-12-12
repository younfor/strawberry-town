const fs=require('fs')
let {v,chars,words}=Function(['data','bank','extension','lines'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+';return {v:voices,chars,words}')()
chars.forEach(([c,pic,s,w],i)=>{
  const special='少谁了的子头乐还行着发数觉背切种长地为教得更兴漂降转答藏只重什卜们应传场处载啦呢吗啊呀吧哪会喝圈都好结解散给空个能和干没参难'
  v['z'+i]=special.includes(c)?'找一找，'+w+'，'+(w.startsWith(c)?'第一':'最后一')+'个字。':w+'的'+c+'。'
})
for(let i=0;i<26;i++)v['a'+i]=[String.fromCharCode(i+65)+'!']
v.dress='小兔要过生日啦！选件漂亮的衣服，再试试发型和头饰吧。'
v.rice='米，米饭的米。点一下虚线，给米字加一横吧。'
v.come='变成了来！小兔快来，来吃米饭！再点一下，藏起上面的小横吧。'
v.soup='好香啊！叫小兔来吃饭吧！'
v.good='答对啦！'
v.party='小兔，生日快乐！点点蜡烛，一起许个愿吧！'
v.hello='欢迎来草莓小镇！小兔要过生日啦，先去粉色小屋换衣服吧！'
v.milk=['Milk, please!']
v.egg=['An egg, please!']
fs.writeFileSync('speech.json',JSON.stringify(v,null,2))
