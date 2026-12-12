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
 // The two parts of the costume atlas have an offset boundary.
 const pixels=await sharp('art/crystal.png').ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const {width,height}=pixels.info
 for(let part=0;part<=1;part++){
  const data=Buffer.from(pixels.data)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const crown=x>=812 && y<551
   if(crown!==!!part)data[(y*width+x)*4+3]=0
  }
  const layer=sharp(data,{raw:{width,height,channels:4}})
  const box=part?{left:812,top:285,width:434,height:266}:{left:0,top:99,width:841,height:1078}
  await layer.extract(box).resize(part?398:534).webp({quality:95}).toFile('assets/'+(part?'t6':'b6')+'.webp')
 }
})()
