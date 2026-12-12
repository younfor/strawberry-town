const fs=require('fs')
const source=fs.readFileSync('game.html','utf8')
const html=source.replace("const key='strawberry-v3'","const key='strawberry-ice-tryout-v1'").replace('</script></body>',`
actions.quickIce()
</script></body>`)
if(source===html||!html.includes('strawberry-ice-tryout-v1'))throw Error('Trial injection failed')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/IceCream.html',html)
