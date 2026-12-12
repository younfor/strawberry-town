import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,MeshStandardMaterial,HemisphereLight,DirectionalLight,Vector2,LatheGeometry,CylinderGeometry,CanvasTexture,SRGBColorSpace,DoubleSide} from 'three'
const pi=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const glazes=['#38b4ab','#f58296','#4b7dd5','#f6b94e']
const mix=(x,y,t)=>x+(y-x)*t
function radius(c,t){
 const [foot,belly,mouth]=c.r
 const bulb=c.form===1?.47:.78
 const r=t<bulb?mix(foot,belly,Math.sin(t/bulb*pi*.5)):mix(belly,mouth,.5-.5*Math.cos((t-bulb)/(1-bulb)*pi))
 return r+.018*Math.sin(t*17*pi)*Math.sin(t*pi)
}
function paint(c){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512
 const g=canvas.getContext('2d')
 g.fillStyle=c.color<0?'#da8755':glazes[c.color];g.fillRect(0,0,1024,512)
 for(let i=0;i<12500;i++){
  const x=(i*17.013)%1024,y=(i*293.74)%512
  g.fillStyle=i%2?'#ffffff17':'#50260016';g.fillRect(x,y,2,1.7)
 }
 if(c.color<0){g.fillStyle='#772c1418';for(let j=0;j<512;j+=11)g.fillRect(0,j,1024,2);return canvas}
 for(const y of [27,45,396,417]){g.fillStyle='#fff5d2';g.fillRect(0,y,1024,y===27?13:6)}
 for(let i=0;i<10;i++){
  g.save();g.translate(51.2+102.4*i,229+18*Math.sin(i*pi/2));g.fillStyle='#fff7e4'
  if(!c.pattern){
   for(let j=0;j<6;j++){g.rotate(pi/3);g.beginPath();g.ellipse(0,-26,12,19,0,0,2*pi);g.fill()}
   g.fillStyle='#ffbf44';g.beginPath();g.arc(0,0,12,0,pi*2);g.fill()
  }else{
   g.beginPath()
   for(let j=0;j<10;j++){let a=pi*j/5-pi/2,r=j%2?19:43;g.lineTo(r*Math.cos(a),r*Math.sin(a))}
   g.fill()
  }
  g.restore()
 }
 return canvas
}
export function mount(host,c,shaping,change){
 let canvas=document.createElement('canvas'),renderer,scene,cam,wheel,vessel,active=true,frame=0,previous=0,dirty=true,grab=null,angle=.45
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const art=paint(c)
 function setup(){
  renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  renderer.setSize(620,600,false);scene=new Scene()
  cam=new PerspectiveCamera(32,620/600,.1,30);cam.position.set(0,3.0,6.3);cam.lookAt(0,1.22,0)
  wheel=new Group();scene.add(wheel)
  scene.add(new HemisphereLight(0xfff7ed,0xffd4c0,1.65))
  for(let [x,y,z,power] of [[-4,6,3,2.2],[4,2,-3,2],[2,4,5,.4]]){
   const light=new DirectionalLight(0xfff8ed,power);light.position.set(x,y,z);scene.add(light)
  }
  for(let [r,y,h,color] of [[1.55,.03,.21,0x635250],[1.59,.15,.11,0xc38448],[1.62,.235,.12,0xffdb9d],[1.41,.30,.02,0xa56746],[1.37,.31,.02,0xe4b272],[1.01,.32,.02,0x8e4b35]]){
   const disk=new Mesh(new CylinderGeometry(r,r,h,72),new MeshStandardMaterial({color,roughness:.57}))
   disk.position.y=y;wheel.add(disk)
  }
  const tex=new CanvasTexture(art);tex.colorSpace=SRGBColorSpace
  vessel=new Mesh(undefined,new MeshStandardMaterial({map:tex,side:DoubleSide,roughness:c.color<0?.74:.24}))
  wheel.add(vessel)
 }
 function shape(){
  const points=[]
  for(let i=0;i<=48;i++){
   const t=i/48
   points.push(new Vector2(radius(c,t),c.height*t+.335))
  }
  let r=c.r[2]
  for(let i=1;i<=7;i++)points.push(new Vector2(r-.057+.057*Math.cos(i*pi/7),c.height+.335+.057*Math.sin(i*pi/7)))
  for(let i=47;i>=3;i--){const t=i/48;points.push(new Vector2(radius(c,t)-.114,c.height*t+.335))}
  points.push(new Vector2(.001,.46))
  const geometry=new LatheGeometry(points,72)
  const uv=geometry.attributes.uv
  for(let i=0;i<uv.count;i++){
   const n=i%points.length;uv.setY(i,n<=48?n/48:n<=55?1:.96)
  }
  vessel.geometry.dispose();vessel.geometry=geometry;dirty=false
 }
 function drawFlat(){
  const g=canvas.getContext('2d');g.clearRect(0,0,620,600)
  const ellipse=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,pi*2);g.fill()}
  ellipse(310,492,239,77,'#784e38');ellipse(310,477,246,75,'#d2935e');ellipse(310,461,245,72,'#ffdb96')
  for(let j=0;j<=220;j++){
   const t=j/220,w=radius(c,t)*145,y=462-c.height*148*t
   ellipse(310,y,w,w*.23,c.color<0?'#cf7443':glazes[c.color])
   const grad=g.createLinearGradient(310-w,0,310+w,0)
   grad.addColorStop(0,'#48131780');grad.addColorStop(.30,'#ffffff60');grad.addColorStop(.75,'#fff0');grad.addColorStop(1,'#50262480')
   ellipse(310,y,w,w*.23,grad)
  }
  const w=c.r[2]*145,y=462-c.height*148
  ellipse(310,y,w,w*.23,'#ffe0b4');ellipse(310,y,w-12,w*.22-6,'#753928')
  if(c.color>=0){
   for(let i=0;i<10;i++){let a=i/10*pi*2+angle;if(Math.cos(a)<.25)continue
    g.save();g.translate(310+Math.sin(a)*radius(c,.54)*145,462-c.height*76+Math.cos(a)*30);g.scale(Math.cos(a),1)
    g.drawImage(art,i*102,125,102,210,-36,-60,72,120);g.restore()
   }
  }
 }
 function useCanvas(){
  if(renderer){renderer.dispose();renderer=null}
  canvas=document.createElement('canvas');canvas.width=620;canvas.height=600;host.replaceChildren(canvas);host.dataset.engine='canvas'
 }
 try{setup();host.dataset.engine='three';host.replaceChildren(canvas);canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(active){useCanvas();drawFlat()}})}catch{useCanvas()}
 function draw(){
  if(renderer){if(dirty)shape();wheel.rotation.y=angle;renderer.render(scene,cam)}
  else drawFlat()
 }
 function anim(now){
  if(!active)return
  if((now-previous)>48&&!document.hidden&&!grab){
   if(!reduced){angle+=Math.min(.1,(now-previous)/1000)*.68;draw()}previous=now
  }
  frame=requestAnimationFrame(anim)
 }
 host.onpointerdown=e=>{if(!e.isPrimary)return;host.setPointerCapture(e.pointerId);const b=host.getBoundingClientRect();grab={x:e.clientX,y:e.clientY,i:e.clientY-b.y<b.height*.44?2:1,r:c.r.slice(),h:c.height,a:angle}}
 host.onpointermove=e=>{
  if(!grab||!e.isPrimary)return
  const b=host.getBoundingClientRect(),dx=(e.clientX-grab.x)/b.width,dy=(e.clientY-grab.y)/b.height
  angle=grab.a+dx*5
  if(shaping){
   c.r[grab.i]=clamp(grab.r[grab.i]+dx*2.2,.4,1.46);c.height=clamp(grab.h-dy*3,1.05,2.48)
   dirty=true;change()
  }
  draw()
 }
 host.onlostpointercapture=host.onpointercancel=()=>{grab=null}
 draw();if(!reduced)frame=requestAnimationFrame(anim)
 return ()=>{active=false;cancelAnimationFrame(frame)
  if(renderer){wheel.children.forEach(m=>{m.geometry.dispose();m.material.map?.dispose();m.material.dispose()});renderer.dispose();renderer.forceContextLoss()}
 }
}
