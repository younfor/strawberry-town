const fs=require('fs'),path=require('path')
let src=n=>fs.readFileSync('src/'+n,'utf8')
function embed(dir,ext,tag){
 return Object.fromEntries(fs.readdirSync(dir).filter(n=>n.endsWith('.'+ext)).map(file=>[file.split('.')[0],'data:'+tag+';base64,'+fs.readFileSync(dir+'/'+file).toString('base64')]))
}
let js=['data','bank','extension','lines','core','memory','play','party','study','compare','island','kitchen','match','parent'].map(n=>src(n+'.js')).join('\n;\n')
const renderer=require('esbuild').buildSync({entryPoints:['src/pottery.mjs'],platform:'browser',write:false,bundle:true,minify:true,format:'iife',globalName:'Pottery',target:'chrome88'}).outputFiles[0].text
const bank=Function(['data','bank','extension'].map(n=>src(n+'.js')).join('\n;')+';return chars')()
const strokes=bank.map(([c])=>require('hanzi-writer-data/'+c+'.json').strokes)
const notices=['three/LICENSE','hanzi-writer-data/ARPHICPL.TXT'].map(n=>fs.readFileSync('node_modules/'+n,'utf8')).join('\n')
const header='/* Three.js and Hanzi Writer Data. Selected stroke paths from Make Me a Hanzi, 2026-12-12. Arphic Public License.\n'+notices+'\n*/\n'
js=header+renderer+'\n;const paths='+JSON.stringify(strokes)+';\n'+js
let css=src('style.css').replace(/BG[04]/g,x=>embed('assets','webp','image/webp')[x.toLowerCase()])
let html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><title>儿童中英游戏</title><style>'+css+src('adventure.css')+'</style></head><body><main id="app"><div id="stage"></div><div id="overlay"></div><div id="note" aria-live="polite"></div><div id="flash"></div><div id="bits"></div></main><script>const images='+JSON.stringify(embed('assets','webp','image/webp'))+',recordings='+JSON.stringify(embed('edge','mp3','audio/mpeg'))+';\n'+js+'\n</script></body></html>'
fs.writeFileSync('game.html',html)

// Android keeps the original file:// storage origin. Serve one self-contained
// script from the bundled assets or from a signature-verified, compatible APK.
if(process.argv[2]){
 const dir=process.argv[2]
 const entry=html.replace(/<style>[^]*?<\/style>/,'<style id="theme"></style>')
   .replace(/<script>[^]*?<\/script>/,'<script src="https://appassets.androidplatform.net/content-v1.js"></script>')
 const content="document.getElementById('theme').textContent="+JSON.stringify(css+src('adventure.css'))+";\n"+
  html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'))
 fs.writeFileSync(path.join(dir,'index.html'),entry)
 fs.writeFileSync(path.join(dir,'content-v1.js'),content)
}
