import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Procedural surfaces keep the preview independent of remote textures.
function texture(paint){
 const c=document.createElement('canvas')
 c.width=512;c.height=512
 paint(c.getContext('2d'))
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace
 return t
}
const woods=new Map()
function wood(index){
 if(woods.has(index))return woods.get(index)
 const t=texture(c=>{
  let seed=113
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  c.fillStyle=index===3?'#865538':'#d0a573';c.fillRect(0,0,512,512)
  for(let i=0;i<3200;i++){
    const x=random()*512, start=random()*640-190
    c.strokeStyle=random()>.49?'#49261118':'#ffedc925'
    c.lineWidth=random()*1.6
    c.beginPath();c.moveTo(x,start)
    c.bezierCurveTo(x+Math.sin(x*.05)*8,start+110,x-3,start+150,x+random()*3,start+310);c.stroke()
  }
 })
 woods.set(index,t);return t
}
const shadow=texture(c=>{
 c.translate(256,256);c.scale(1,.91)
 const g=c.createRadialGradient(0,0,20,0,0,255)
 g.addColorStop(0,'#34261294');g.addColorStop(.55,'#49301854');g.addColorStop(1,'#41351b00')
 c.fillStyle=g;c.fillRect(-256,-280,512,560)
})
function lining(on){
 return texture(c=>{
 c.drawImage(wood(0).image,0,0)
 const g=c.createLinearGradient(0,0,0,512)
 g.addColorStop(0,on?'#fff3ba':'#412613b0')
 g.addColorStop(.22,on?'#ffe0a156':'#57311366')
 g.addColorStop(.83,'#4225134d');g.addColorStop(1,'#26140695')
 c.fillStyle=g;c.fillRect(0,0,512,512)
 const a=c.createLinearGradient(0,0,512,0)
 a.addColorStop(0,'#28170da6');a.addColorStop(.19,'#4f2e1700');a.addColorStop(.82,'#4f2e1700');a.addColorStop(1,'#28170d99')
 c.fillStyle=a;c.fillRect(0,0,512,512)
 })
}
const backs=[lining(false),lining(true),texture(c=>{
 const g=c.createLinearGradient(0,0,0,512)
 g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#dfebf3');g.addColorStop(1,'#838889')
 c.fillStyle=g;c.fillRect(0,0,512,512)
})]
export function mount(el,state,reduced,fallback){
 const view=el.querySelector('.viewport')
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)return fallback()
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 canvas.addEventListener('webglcontextlost',fallback)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.01,40)
 const root=new T.Group()
 scene.add(root)
 scene.add(new T.HemisphereLight(0xfff9ec,0xdcd5c9,1.71))
 const key=new T.DirectionalLight(0xfff4dd,2.05);key.position.set(4,6,4);scene.add(key)
 const rim=new T.DirectionalLight(0xffefd8,.77);rim.position.set(-3,2,-4);scene.add(rim)
 let W,H,D,previous,frame,slider,drawers,hinges,anim=+state.open,yaw=state.angle
 const dark='#443a30',brass='#a78351',pale='#e3d6c0',ivory='#f0e8dc'
 function build(){
  root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
  root.clear()
  hinges=[];drawers=[];slider=[]
  const w=state.w
  const tech=state.design==='tech',cool=tech&&state.led==='cool'
  const wings=w||state.layout==='straight'?0:state.layout==='corner'?1:2
  const run=state.length
  const sideLength=wings?run*(wings===2?.26:.38):0
  W=w?state.width/100:run-sideLength*wings
  H=w?state.height/100:2.22
  D=w?.55:wings?Math.min(.61,W*.3):.61
  const oak=wood(0),back=backs[state.on&&cool?2:+state.on]
  const front=[oak,ivory,'#71775e',wood(3),'#454849'][state.color]
  function box(x,y,z,a,b,d,finish,parent=root,r=0){
   const geo=r?new RoundedBoxGeometry(a,b,d,2,r):new T.BoxGeometry(a,b,d)
   const mat=finish.isMaterial?finish:new T.MeshStandardMaterial(finish.isTexture?{map:finish,roughness:.67}:{color:finish,roughness:finish===brass?.32:.68,metalness:finish===brass?.56:0})
   const obj=new T.Mesh(geo,mat)
   parent.add(obj);obj.position.set(x,y,z);return obj
  }
  function pivot(x,y,z){
   const group=new T.Group();group.position.set(x,y,z);root.add(group);return group
  }
  function strip(x,y,z,width){
   box(x,y,z,width,.012,.014,new T.MeshBasicMaterial({color:state.on?(cool?0xe6f6ff:0xfff6c6):0x857361}))
  }
  const floor=new T.Mesh(new T.PlaneGeometry(W*1.54+.3,D*2.7),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
  floor.rotation.x=-Math.PI/2;floor.position.y=-.004;root.add(floor)
  box(0,.04,0,W-.07,.08,D-.08,dark)
  if(w){
   const sliding=state.kind==='sliding',n=Math.max(1,Math.round(W/.94)),bay=W/n
   box(0,H-.016,0,W,.032,D,oak)
   box(0,.09,0,W,.033,D,oak)
   for(let i=0;i<=n;i++)box((i-n/2)*(W-.029)/n,(H+.08)/2,0,.029,H-.08,D,oak)
   for(let i=0;i<n;i++){
    const x=-W/2+bay*(i+.5),b=bay-.032
    const shelf=y=>box(x,y,0,b,.024,D-.014,oak)
    const panel=(lo,hi)=>{
     box(x,(hi+lo)/2,-D/2+.01,b,hi-lo,.017,new T.MeshBasicMaterial({map:back}))
     strip(x,hi-.026,.205,b-.01)
    }
    const top=.8*H
    shelf(top);panel(top,H-.024)
    if(H>1.2){
     const bw=b*.55
     box(x-.055,top+.102,-.015,bw,.17,.34,i%2?'#95836c':'#d6c8ae',root,.012)
     box(x-.055,top+.164,-.013,bw+.012,.022,.355,pale)
     box(x-.055,top+.096,.159,.093,.024,.008,dark)
    }
    if((state.filling==='rail'||(state.filling!=='shelves'&&i%2===0))&&H>1.15){
     panel(.12,top)
     box(x,top-.11,0,b,.018,.018,brass)
     for(let j=0;j<6;j++){
      const cx=x+(j-2.5)*b*.115
      const coat=pivot(cx,top-.21,.01);coat.rotation.y=-.88
      box(0,.065,0,.014,.093,.014,brass,coat)
      const shade=['#bba17a','#ede4d6','#aa9073','#6c7063','#e2d6bf','#746454'][j]
      for(let side of [-1,1]){
       box(side*.085,-.005,0,.19,.026,.026,oak,coat).rotation.z=-side*.26
       box(side*.163,-H*.145,0,.072,H*.26,.054,shade,coat,.024).rotation.z=side*.09
      }
      box(0,-H*.17,0,.29,H*.34,.085,shade,coat,.04)
     }
     shelf(.24*H)
     box(x,(.24*H+.1)/2,.18,b-.03,.24*H-.135,.13,oak)
     box(x,.14*H+.05,.258,b*.27,.014,.026,brass)
    }else{
     for(let j=0;j<4;j++){
      const low=.11+j*(top-.11)/4,high=low+(top-.11)/4
      panel(low,high);shelf(low)
      if(H<1.25)continue
      if(j<2){
       box(x,(low+high)/2,.15,b-.016,high-low-.022,.205,oak)
       box(x,(low+high)/2,.268,b*.23,.015,.023,brass)
      }else{
       for(let k=0;k<3;k++)box(x+(j===2?-.12:.1)*b,low+.054+.069*k,.01,b*.57,.067,.35,[pale,'#968269',ivory][k],root,.025)
      }
     }
    }
    for(const side of [-1,1]){
     const group=pivot(x+side*bay/2,.075,D/2+.017)
     const dh=H-.081
     box(-side*bay/4,dh/2,0,bay/2-.006,dh,.034,front,group,.004)
     box(-side*(bay/2-.044),dh*.49,.034,.013,dh*.37,.028,brass,group,.004)
     if(sliding)slider.push({group,x:group.position.x,side,travel:bay/2-.022})
     else hinges.push({group,side})
    }
   }
  }else{
   const n=Math.max(1,Math.min(30,Math.round(W/.62))),b=W/n
   const fac=tech?(state.color===1?'#42474b':'#e6e4dc'):state.kind==='recommended'?ivory:front
   const trim=tech?'#212429':oak
   
   for(let j=0;j<wings;j++){
    const sign=j===0?-1:1
    const x=(W/2-D/2)*sign,z=sideLength/2+.309
    box(x,.44,z,D,.84,sideLength,trim)
    box(x,.87,z,D+.025,.038,sideLength+.012,tech?'#969798':pale)
    const count=Math.max(1,Math.round(sideLength/.58)),a=sideLength/count
    for(let k=0;k<count;k++){
     const mid=.31+(k+.5)*a
     box(x-sign*.31,.46,mid,.026,.75,a-.01,front)
     box(x-sign*.33,.732,mid,.015,.017,a-.015,dark)
    }
    box(x,.45,z+sideLength/2,D,.83,.03,front)
   }
   box(0,.466,0,W,.76,D-.026,dark)
   box(0,1.18,-.295,W,.62,.034,new T.MeshBasicMaterial({map:back}))
   box(0,1.85,-.129,W,.74,.35,dark)
   box(0,.87,0,W+.02,.038,D+.04,tech?'#999b9a':pale,root,.005)
   strip(0,1.474,.04,W)
   const sinkX=-W/2+b*((wings?Math.floor(n/2):Math.floor(n*.27))+.5)
   box(sinkX,.89,0,b*.79,.012,.36,'#777570')
   box(sinkX,.897,0,b*.71,.009,.32,'#494842')
   box(sinkX,1.026,-.219,.027,.28,.027,brass)
   box(sinkX,1.164,-.128,.027,.028,.20,brass)
   box(sinkX,1.129,-.035,.027,.077,.027,brass)
   for(let i=0;i<n;i++){
    const x=-W/2+b*(i+.5)
    box(x,1.85,.067,b-.007,.738,.035,fac,root,.005)
    box(x,.32,.304,b-.008,.469,.034,front,root,.006)
    const g=pivot(x,.7,.304)
    box(0,0,0,b-.008,.27,.034,front,g,.005)
    box(0,-.085,-.208,b-.047,.018,.4,oak,g)
    for(let sign of [-1,1])box(sign*(b-.065)/2,-.008,-.207,.015,.155,.396,oak,g)
    box(0,0,-.405,b-.06,.18,.018,oak,g)
    if(i===Math.floor(n/2))drawers.push({g,rest:.304-sideLength/2})
    if(tech){
     box(x,.558,.325,b-.01,.015,.018,'#111315')
     box(x,.84,.325,b-.01,.012,.018,'#131518')
     if(i===(wings?n-1:0)&&i!==Math.floor(n/2)){
       box(x,.456,.34,b*.95,.64,.036,'#15191a',root,.008)
       box(x,.404,.363,b*.82,.39,.016,'#2c3335')
       box(x,.64,.389,b*.84,.025,.043,'#989a99')
       box(x,.719,.363,.085,.018,.008,new T.MeshBasicMaterial({color:0xc3e0e1}))
     }
    }
    if(i===n-1&&n>=3&&!wings){
     box(x,.895,.005,b*.83,.012,.4,'#272727')
     for(let side of [-1,1])box(x+b*.19*side,.904,.02,b*.25,.008,.21,'#434343',root,.003)
    }
   }
  }
  root.position.y=-H/2
  root.position.z=-sideLength/2
  if(wings){
   for(const mesh of root.children){mesh.position.z-=sideLength/2}
   root.position.z=0
   W=Math.hypot(W,sideLength+.3)
  }
 }

 function draw(){
  frame=0
  if(!state.visible||!state.valid)return
  const signature=[state.width,state.height,state.length,state.color,state.kind,state.on,state.design,state.layout,state.led,state.filling].join('/')
  if(previous!==signature){build();previous=signature}
  const goal=Number(state.open)
  anim=reduced.matches?goal:anim+(goal-anim)*.135
  yaw=reduced.matches?state.angle:yaw+(state.angle-yaw)*.21
  if(Math.abs(goal-anim)<.001)anim=goal
  if(Math.abs(state.angle-yaw)<.0001)yaw=state.angle
  for(const {group,side} of hinges)group.rotation.y=side*anim*1.335
  for(const {group,x,side,travel} of slider){
    group.position.x=x+(side<0?travel*anim:0)
    group.position.z=D/2+(side<0?.072:.022)
  }
  drawers.forEach(({g,rest})=>g.position.z=rest+anim*.37)
  root.rotation.y=yaw
  const aspect=view.clientWidth/view.clientHeight
  const h=Math.max((H+.25)*1.075,(W+.58)/aspect,(H+.14+W*.09),W*(state.w?.12:state.layout==='straight'?.31:.6)+H*.88)
  Object.assign(cam,{left:-h*aspect/2,right:h*aspect/2,top:h/2,bottom:-h/2})
  cam.position.set(0,state.w?1.25:state.layout==='straight'?2.85:6.6,10);cam.lookAt(0,0,0);cam.updateProjectionMatrix()
  renderer.render(scene,cam)
  if(anim!==goal||yaw!==state.angle)request()
 }
 function request(){if(!frame&&state.visible&&state.valid)frame=requestAnimationFrame(draw)}
 function resize(){renderer.setSize(view.clientWidth,view.clientHeight,false);request()}
 new ResizeObserver(resize).observe(view)
 state.render=request
 resize();view.append(canvas)
}
