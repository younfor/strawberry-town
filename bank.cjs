const fs=require('fs'),{pinyin}=require('pinyin-pro')
let group=[],more=[],all=Array.from('米来日月山水火手口目耳木田鱼花雨云鸟马牛羊果兔人')
group.push(['看图识字',0,all.length])
for(let row of fs.readFileSync('groups.txt','utf8').trim().split('\n')){
 let [name,...ws]=row.split(' '),st=all.length
 for(let w of ws.filter(x=>x)){
 let l=w.startsWith('-');w=w.replace('-','')
 let c=l?w.at(-1):w[0]
 if(all.includes(c))continue
 let py=pinyin(w,{type:'array',toneSandhi:false})[l?w.length-1:0]
 py=({切:"qiē",发:"fà",背:"bèi",少:"shǎo",只:"zhī",孩:"hái",巴:"bā",子:"zǐ",菇:"gū",狸:"lí",筝:"zhēng",笼:"lóng",息:"xī",谁:"shéi"})[c]||py; all.push(c); more.push([c,py,'',w])
 }
 group.push([name,st,all.length])
}
console.log(all.length)
console.log(group.map(([n,a,b])=>n+' '+(b-a)+' '+all.slice(a,b).join('')).join('\n'))
console.log(more.map(x=>x[0]+x[1]).join(' '))
fs.writeFileSync('src/bank.js','const groups='+JSON.stringify(group)+';const extra='+JSON.stringify(more)+';\n')
