const fs=require('fs'),path=require('path')
let src=n=>fs.readFileSync('src/'+n,'utf8')
function embed(dir,ext,tag){
 return Object.fromEntries(fs.readdirSync(dir).filter(n=>n.endsWith('.'+ext)).map(file=>[file.split('.')[0],'data:'+tag+';base64,'+fs.readFileSync(dir+'/'+file).toString('base64')]))
}
let js=['data','bank','extension','core','play','party','study','parent'].map(n=>src(n+'.js')).join('\n;\n')
let css=src('style.css').replace(/BG[04]/g,x=>embed('assets','webp','image/webp')[x.toLowerCase()])
let html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><title>美女换装游戏（卡通）</title><style>'+css+'</style></head><body><main id="app"><div id="stage"></div><div id="overlay"></div><div id="note" aria-live="polite"></div><div id="flash"></div><div id="bits"></div></main><script>const images='+JSON.stringify(embed('assets','webp','image/webp'))+',recordings='+JSON.stringify(embed('edge','mp3','audio/mpeg'))+';\n'+js+'\n</script></body></html>'
fs.writeFileSync('game.html',html)
