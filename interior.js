// Cabinet elevations in centimetres. A pinhole camera projects each panel,
// including the two hinged leaves. No WebGL context or image sequences.
const cache=new WeakMap()
const ramp=(x,a,b)=>{
 const v=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return v*v*(3-2*v)
}
function noise(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function grain(){
 const tile=document.createElement('canvas'),r=noise(44)
 tile.width=320;tile.height=512
 const c=tile.getContext('2d')
 for(let i=0;i<790;i++){
  const x=r()*320,y=r()*512-220
  c.strokeStyle=r()>.5?'#370f0060':'#ffeca64a'
  c.lineWidth=r()*2.4
  c.beginPath();c.moveTo(x,y)
  c.bezierCurveTo(x+r()*9-4,y+100,x+r()*8-4,y+180,x,y+250+r()*400)
  c.stroke()
 }
 return tile
}
const oak=grain()
export function paint(canvas,{t,mood,night,acrylic}){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,devicePixelRatio,1800/w,1500/h)
 const spec=[w,h,ratio,mood,night].join('/')
 let data=cache.get(canvas)
 const demo=canvas.parentNode.classList.contains('threshold')
 if(!data||data.spec!==spec){
  const wall=data?.wall||document.createElement('canvas')
  canvas.width=wall.width=Math.round(w*ratio)
  canvas.height=wall.height=Math.round(h*ratio)
  if(demo&&!wall.isConnected){
   wall.className='empty-room'
   wall.setAttribute('aria-hidden','true')
   canvas.before(wall)
  }
  data={wall,spec}
  cache.set(canvas,data)
 }
 const key=[t,acrylic,document.documentElement.lang].join('/')
 if(data.key===key)return
 data.key=key
 const W=canvas.width,H=canvas.height
 const scale=Math.min(W/(demo?399:410),H/(demo?(w<800?394:355):382))
 const X=W*.5,Y=H*(demo?.485:w<800?.45:.49)
 const half=W/(2*scale),top=120-Y/scale,bottom=top+H/scale
 let c=data.wall.getContext('2d')
 const transform=()=>c.setTransform(scale,0,0,scale,X,Y-120*scale)
 const gradient=(x,y,u,v,...colors)=>{
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function rect(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 function oval(x,y,a,b,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()
 }
 function polygon(color,...points){
  c.fillStyle=color;c.beginPath()
  for(const p of points)c.lineTo(...p)
  c.closePath();c.fill()
 }
 function line(col,width,...points){
  c.beginPath();c.strokeStyle=col;c.lineWidth=width
  for(const p of points)c.lineTo(...p)
  c.stroke()
 }
 function wash(x,y,a,b,color){
  c.save();c.translate(x,y);c.scale(a,b)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  rect(-1,-1,2,2,g);c.restore()
 }
 const project=(x,y,z)=>{
  const k=840/(840-z)
  return [x*k,120+(y-120)*k]
 }
 const [wallLight,wallDark,face,edge,topColor]=[
  ['#f5e9d3','#aca18b','#b57f4d','#744929','#ede2cc'],
  ['#f7f5ed','#b2b6ad','#e9e7db','#aba999','#a7a69e'],
  ['#d3bb9d','#836e5d','#373535','#181719','#46413d']
 ][mood]
 const warm=mood===0,rich=mood===2
 const roomWidth=Math.max(186,Math.min(half*.84,232))
 if(!data.drawn){
  transform()
  const r=noise(287),a=roomWidth
  rect(-half,top,half*2,bottom-top,gradient(-a,0,a,180,wallDark,wallLight,'#fff9e8'))
  rect(-a,top,a*2,238-top,gradient(0,top,0,238,'#33251d59','#fff6d909','#653a201e'))
  wash(a,96,295,220,'#fff5d4aa')
  for(let i=0;i<10500;i++)rect(r()*2*a-a,r()*(238-top)+top,.48,.45,r()<.5?'#53321b10':'#fffbe528')
  rect(-a,231,a*2,7,gradient(0,231,0,238,'#f3e8d6','#c5b8a5','#726052'))
  // Floorboards converge on the same horizon as the cabinet fronts.
  rect(-half,238,2*half,bottom-238,gradient(0,238,0,bottom,'#8b755f','#c9ae8b','#987e62'))
  for(let i=-22;i<22;i++){
   const x=i*26,d=(bottom-120)/118
   polygon(r()>.5?'#f1cd9626':'#3620100a',[x,238],[x+26,238],[(x+26)*d,bottom],[x*d,bottom])
   line('#49332242',.4,[x,238],[x*d,bottom])
   for(let j=0;j<29;j++){
    const u=x+r()*26
    line(r()>.55?'#4723001a':'#ffeaca16',r()*.47,[u,238],[u*d,bottom])
   }
  }
  const b=half+2,out=120+118*b/a
  polygon(gradient(-b,0,-a,0,'#988a76','#766550'),[-b,top],[-a,top],[-a,238],[-b,out])
  polygon(gradient(a,0,b,0,'#d4c6ae','#fffcec'),[a,top],[b,top],[b,out],[a,238])
  const windowX=a+9
  rect(windowX,top,b-windowX,242-top,gradient(0,top,0,242,'#e6f0ed','#fffcde','#b4b090'))
  for(let i=0;i<195;i++)oval(windowX+r()*(b-windowX),100+r()*138,r()*7,r()*9,'#79764415')
  for(let i=0;i<5;i++)rect(windowX+i*43,top,2.6,247+i*24-top,'#766652')
  for(let i=0;i<(b-a)/9;i++)rect(a+i*9,top,9,238+5*i-top,gradient(a+i*9,0,a+i*9+9,0,'#fcf6eae0','#fff9eab5','#ab927bb3'))
  polygon('#fff5d354',[a,212],[b,230],[-88,340],[-219,340])
  polygon('#fff7d943',[a,169],[a,201],[-242,330],[-254,304])
  polygon('#fff8e249',[a,27],[a,90],[-179,232],[-179,173])
  if(night){
   rect(-half,top,2*half,bottom-top,'#0d1c35c9')
   wash(-a,150,150,241,'#bc7d4459')
   wash(0,265,205,78,'#ffca7c6b')
  }
  data.drawn=true
 }
 c=canvas.getContext('2d')
 c.setTransform(1,0,0,1,0,0)
 // The camera eases in as the task light comes on. The static room
 // and the moving joinery share a projection, so contact points stay fixed.
 const push=demo||matchMedia('(prefers-reduced-motion: reduce)').matches?1:1+.055*ramp(t,.46,1)
 c.drawImage(data.wall,X*(1-push),Y*(1-push),W*push,H*push)
 transform()
 c.translate(0,120);c.scale(push,push);c.translate(0,-120)
 const skin=c.createPattern(oak,'repeat')
 skin.setTransform(new DOMMatrix().scale(.18,.48))
 const light=ramp(t,.71,.84)
 const steel=gradient(-104,0,-99,0,'#463a30','#d8bd84','#fff6db','#574c36')
 function wood(x,y,w,h,alpha=.32){
  c.save();c.globalAlpha*=alpha;rect(x,y,w,h,skin);c.restore()
 }
 function box(x,y,z,w,h,d,front,side,lid=side){
  const [a,b]=project(x,y,z),[u,v]=project(x+w,y+h,z)
  if(x>0)polygon(side,[a,b],[a,v],project(x,y+h,z-d),project(x,y,z-d))
  if(x+w<0)polygon(side,[u,b],[u,v],project(x+w,y+h,z-d),project(x+w,y,z-d))
  if(y>120)polygon(lid,[a,b],[u,b],project(x+w,y,z-d),project(x,y,z-d))
  if(y+h<120)polygon(side,[a,v],[u,v],project(x+w,y+h,z-d),project(x,y+h,z-d))
  rect(a,b,u-a,v-b,front)
 }
 function part(start,end,dx,dy,dz,fn){
  const p=ramp(t,start,end)
  if(!p)return
  c.save();c.globalAlpha=ramp(p,0,.26)
  c.translate((1-p)*dx,(1-p)*dy)
  fn((1-p)*dz);c.restore()
 }
 function stock(x,y,i){
  if(i%2){
   for(let j=0;j<3;j++){
    const a=x+10+j*12,h=10+j%2*4
    rect(a,y-h,10,h,gradient(a,0,a+10,0,'#695849','#dfc393','#897256'))
    rect(a-.5,y-h-1,11,2,'#433124')
   }
  }else{
   for(let j=0;j<5;j++){
    oval(x+31,y-1-j*2,17,2.15,'#7b6a54')
    oval(x+31,y-2-j*2,17,1.45,'#eae2d1')
   }
  }
 }
 // Registration marks fade as the real bays seat against the wall.
 if(t<.58){
  c.save()
  const ink='#25443f'
  c.globalAlpha=.76*(1-ramp(t,.31,.58))
  const weight=Math.max(.55,1/scale)
  line(ink,weight,[-150,-7],[-36,-7])
  line(ink,weight,[36,-7],[150,-7])
  for(const x of [-150,150])line(ink,weight,[x,-14],[x,5])
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
  c.font='500 '+Math.max(11,12/scale)+'px Manrope, sans-serif'
  c.fillText('3 000 '+(document.documentElement.lang==='en'?'mm':'мм'),0,-7)
  c.setLineDash([4,3])
  for(const [y,b] of [[16,90],[148,228]]){
   line(ink,weight,[-150,y],[150,y],[150,b],[-150,b],[-150,y])
   for(let x=-90;x<=90;x+=60)line(ink,weight,[x,y],[x,b])
  }
  c.restore()
 }
 // Five 60 cm bays. Fix the plinth before seating the base carcasses.
 wash(0,249,211,21,'#2d170fcb')
 c.save();c.globalAlpha=ramp(t,.33,.6)
 rect(-159,84,316,44,gradient(0,84,0,128,'#2a180c8e','#30190a2e','#30190a00'))
 rect(-164,14,9,74,gradient(-164,0,-155,0,'#30190a00','#30190a35'))
 c.restore()
 box(-148,228,52,296,10,51,'#3e3025','#221c19','#765940')
 for(const i of [0,4,1,3,2]){
  const x=i*60-150
  part(.003+i*.033,.146+i*.033,0,-17,93,z=>{
   box(x,152,57+z,60,76,55,'#604c39',edge,'#c29d73')
   box(x+2,154,57+z,56,72,0,gradient(0,155,0,238,'#392d21','#977252','#483322'),edge)
   box(x+2,190,57+z,56,1.7,2,'#bc976c',edge)
  })
 }
 part(.27,.425,0,-34,8,z=>{
  box(-151,148,63+z,302,4,63,topColor,'#766350',rich?'#72675e':'#f3efdd')
  box(-117,147.8,53+z,51,.5,39,'#665244','#a68e6b','#322a25')
  box(42,147.5,54+z,52,.65,42,'#25201c','#141413','#242426')
 })
 part(.41,.49,0,-19,0,()=>{
  c.beginPath();c.moveTo(-102,149);c.lineTo(-102,125)
  c.bezierCurveTo(-102,112,-86,112,-86,125)
  c.strokeStyle=steel;c.lineWidth=2.7;c.stroke()
  rect(-105,147,6,3,'#624f3a');rect(-100,138,4,2,'#947643')
 })
 for(const i of [0,4,1,3,2]){
  const x=i*60-150
  part(.338+i*.032,.49+i*.032,0,-36,58,z=>{
   box(x,16,34+z,60,74,32,rich?'#805d40':'#b79873',edge)
   const [a,b]=project(x+1.9,18,34+z),[u,v]=project(x+58,88,34+z)
   rect(a,b,u-a,v-b,gradient(a,b,u,v,'#452d1e','#ab8964','#684727'))
   for(let j=1;j<=2;j++){
    const y=b+(v-b)*j/2
    stock(a,y-2,i+j)
    rect(a,y-2,u-a,2,'#dfc09a')
   }
  })
 }
 function front(x,y,w,h,z,upper,i,opened=0){
  // Project the free edge after rotating around its vertical hinge.
  const dir=i===2?-1:1,hinge=dir===1?x:x+w
  const angle=opened*1.16
  const [a,b]=project(hinge,y,z),[,v]=project(hinge,y+h,z)
  const [u,q]=project(hinge+dir*w*Math.cos(angle),y,z+w*Math.sin(angle))
  const left=Math.min(a,u),width=Math.abs(u-a)
  const finish=upper&&rich?'#875737':face
  c.save()
  c.transform(1,(q-b)/(u-a),0,1,left,dir===1?b:q)
  const height=v-b+(b-q)*.45
  rect(0,0,width,height,finish)
  if(warm||upper&&rich)wood(0,0,width,height,.25)
  rect(0,0,width,height,gradient(-8,0,width*1.4,height*.6,'#1f130b44','#0000','#fffbd423'))
  if(acrylic){
   const glow=gradient(0,0,width,height*.18,'#fffbf428','#dae4ec09','#fffcdf38','#ffffff11')
   rect(0,0,width,height,glow)
   rect(width*.79,0,width*.085,height,'#fff9e710')
   rect(0,0,width,.96,'#fff9e7a6')
  }
  rect(0,0,width,.48,'#fff9df72');rect(0,0,.6,height,'#ffffff48')
  rect(0,height-.64,width,.64,'#2b1b10aa')
  if(!upper){
   const handle=acrylic?'#292b26':'#544438'
   const length=acrylic?.78:.43,start=width*(1-length)/2
   if(mood===1)rect(0,0,width,1.7,acrylic?'#727775':'#534f4a')
   else{
    rect(start,4.6,width*length,2,'#21180966')
    rect(start,4,width*length,1.5,handle)
    rect(start,4,width*length,.42,acrylic?'#fff5ce':'#dbc1a2')
   }
  }
  if(opened)rect(dir===1?width: -1.9,0,1.9,height,edge)
  c.restore()
 }
 for(let i=0;i<5;i++){
  const x=i*60-150
  part(.447+i*.024,.582+i*.024,0,7,86,z=>{
   if(i===3){
    box(x,152,60+z,60,76,24,'#151615','#242421')
    const [a,b]=project(x,152,60+z)
    rect(a+1,b+1,62,14,gradient(a,b,a+62,b,'#353433','#171612','#373531'))
    rect(a+5,b+22,54,47,gradient(a,b,a+40,b+70,'#373532','#111315','#2a2725'))
    rect(a+5,b+19,54,2.8,'#978979')
    for(const k of [9,55])oval(a+k,b+8,3.4,3.4,'#a09b8c')
    rect(a+28,b+7,8,1.5,'#eed2a0')
   }else{
    const drawers=i===0||i===2||i===4
    const n=drawers?3:1
    for(let j=0;j<n;j++)front(x+.36,152.3+j*76/n,59.28,76/n-.75,60+z,false,i)
   }
  })
  part(.51+i*.021,.632+i*.021,0,-4,86,z=>{
   const open=i===1||i===2?ramp(t,i===1?.844:.875,i===1?.974:1):0
   front(x+.32,16,59.36,74,36+z,true,i,open)
  })
 }
 // Countertop ceramics, a cutting board and an olive branch.
 part(.61,.715,0,-12,0,()=>{
  rect(-143,118,19,30,'#795033');rect(-136,110,5,10,'#795033')
  wood(-143,118,19,30)
  const r=noise(115)
  for(let i=0;i<(mood===1?2:6);i++){
   const dx=(r()-.5)*40,dy=-20-r()*17
   line(rich?'#ab905c':'#52452b',.56,[121,135],[121+dx,135+dy])
   for(let j=2;j<8;j++){
    c.save();c.translate(121+dx*j/7,135+dy*j/7);c.rotate((j%2?1:-1)*.75+dx/24)
    oval(0,-3,1.6,5,rich?(j%2?'#b28e53':'#a39568'):j%2?'#61633c':'#555432');c.restore()
   }
  }
  oval(121,150,16,2,'#48311d88')
  const glaze=rich?gradient(110,0,132,0,'#181612','#3d3931','#9e7d56'):gradient(110,0,132,0,'#887561','#d6bfa3','#fff0cf')
  rect(116,130,10,7,glaze);oval(121,141,11,10,glaze)
  if(mood===1)return
  for(let i=0;i<3;i++)oval(-25+i*6,143,4,5,i===0?'#b39540':'#b56f24')
  oval(-19,147,14,5,'#70573e');rect(-34,142,30,3,'#947456')
 })
 // Soft ambient falloff, glazing reflections and under-cabinet task lighting.
 if(night){
  rect(-162,11,324,236,gradient(0,11,0,247,'#0b153554','#0b15350f','#0b153548'))
  wash(0,113,230,173,'#f2ad511e')
 }
 else polygon('#fff3bf1c',[169,9],[169,68],[-177,203],[-177,149])
 if(light){
  c.save();c.globalAlpha=light
  rect(-154,89,308,61,mood===1?gradient(0,89,0,150,'#fffbdcb8','#fff9ee52','#fff7dd12'):gradient(0,89,0,150,'#ffbd6399','#ffda8c47','#ffc4600a'))
  wash(0,99,194,32,night?'#ffc260bb':'#ffdc8f93')
  rect(-155,88.3,310,1.7,'#fff1ac')
  if(night)wash(0,153,205,62,'#ffb4595e')
  c.restore()
 }
}
