const sharp=require('sharp')
;(async()=>{
 for(const [atlas,prefix,n] of [['stations','m',4],['discover','d',4],['worlds','room',2],['more','wash',2],['toys','toy',2],['fruitplay','fruit',2]]){
  for(let i=0;i<n*n;i++){
   const k=i%n,j=Math.floor(i/n),pt=x=>Math.round(x*1254/n),pad=n===2?3:0
   let left=pt(k)+pad,top=pt(j)+pad,width=pt(k+1)-pad-left,height=pt(j+1)-pad-top
   if(n===4&&j===1){top+=3;height-=3}
   if(n===4&&j===0)height+=3
   await sharp('art/'+atlas+'.png').extract({left,top,width,height}).webp({quality:94,effort:5}).toFile('assets/'+prefix+i+'.webp')
  }
 }
 await sharp('art/mark.png').resize(1100).webp({quality:94}).toFile('assets/mark.webp')
})()
