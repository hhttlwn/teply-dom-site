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
const brushed=texture(c=>{
 c.fillStyle='#dddcd9';c.fillRect(0,0,512,512)
 for(let i=0;i<1700;i++){
  c.fillStyle=i%2?'#ffffff65':'#33271920'
  c.fillRect((i*117.3)%580-70,(i*37.64)%512,35+i%120,.78)
 }
})
const woods=new Map()
function wood(index){
 if(woods.has(index))return woods.get(index)
 const t=texture(c=>{
  let seed=113
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  c.fillStyle=index===3?'#865538':'#d0a573';c.fillRect(0,0,512,512)
  for(let j=0;j<12;j++){
   const x=random()*512,y=random()*620
   for(let n=0;n<22;n++){
    c.strokeStyle=n%3?'#6d33130d':'#fff6cf1a';c.lineWidth=1+random()*1.8
    c.beginPath();c.ellipse(x,y,4+n*1.2,60+n*11,.017,0,Math.PI*2);c.stroke()
   }
  }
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
// Fixed-size light maps. The rear panel always uses the selected carcass finish.
const linings=new Map()
function lining(finish,on,cool){
 const id=(finish.isTexture?finish.uuid:finish)+':'+(on?cool?'cool':'warm':'off')
 if(linings.has(id))return linings.get(id)
 const t=texture(c=>{
  if(finish.isTexture)c.drawImage(finish.image,0,0)
  else {c.fillStyle=finish;c.fillRect(0,0,512,512)}
  const g=c.createLinearGradient(0,0,0,512)
  g.addColorStop(0,on?(cool?'#f4fdffc7':'#ffedb9c7'):'#1e17148c')
  g.addColorStop(.22,on?(cool?'#cce6ff36':'#ffe0a136'):'#281b113d')
  g.addColorStop(.83,'#22150c43');g.addColorStop(1,'#160e086f')
  c.fillStyle=g;c.fillRect(0,0,512,512)
  const a=c.createLinearGradient(0,0,512,0)
  a.addColorStop(0,'#20160f69');a.addColorStop(.17,'#20160f00');a.addColorStop(.83,'#20160f00');a.addColorStop(1,'#20160f69')
  c.fillStyle=a;c.fillRect(0,0,512,512)
 })
 linings.set(id,t)
 return t
}
const halo=texture(c=>{
 const g=c.createLinearGradient(0,0,0,512)
 for(const [n,a] of [[0,0],[.35,.1],[.43,.92],[.53,.37],[1,0]])g.addColorStop(n,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,512,512)
})
const white=texture(c=>{c.fillStyle="white";c.fillRect(0,0,512,512)})
const marble=texture(c=>{
 c.fillStyle='#f2efe8';c.fillRect(0,0,512,512)
 for(let i=0;i<96;i++){
  const x=(i%7)*93-96+Math.sin(i*11)*13
  c.strokeStyle=i%4?'#796f6414':'#766f6635';c.lineWidth=.5+i%3
  c.beginPath();c.moveTo(x,0);for(let y=0;y<=512;y+=4){
   const drift=45*Math.sin(y/75+i%7)+7*Math.sin(y/21+i%7)+2*Math.sin(i*y)
   c.lineTo(x+y*.24+drift,y)
  }
  c.stroke()
 }
})
const graphite=texture(c=>{
 c.fillStyle='#32383a';c.fillRect(0,0,512,512)
 for(let i=0;i<5500;i++){
  c.fillStyle=i%2?'#d5d6d656':'#1618196b'
  c.fillRect((i*233.72)%512,(i*i*.59)%512,1+i%3,1+i%3)
 }
})
export function mount(el,state,reduced,fallback){
 const view=el.querySelector('.viewport')
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl)return fallback()
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 canvas.addEventListener('webglcontextlost',fallback)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 const unitEl=el.closest('.studio')
 const maps={marble,graphite,oak:wood(0),base:brushed}
 const samples=[
  [unitEl.querySelector('.swatches button:first-child'),wood(0)],
  [unitEl.querySelector('.swatches button:nth-child(4)'),wood(3)],
  ...[...unitEl.querySelectorAll('.countertop-tray button:not([data-texture=base]),.handle-tray button[data-texture=base]')].map(b=>[b,maps[b.dataset.texture]])
 ]
 for(const [button,map] of samples){
  const chip=document.createElement('canvas')
  chip.width=144;chip.height=96
  const c=chip.getContext('2d')
  c.drawImage(map.image,0,0,144,96)
  if(map===brushed){c.globalCompositeOperation='multiply';c.fillStyle='#cda265';c.fillRect(0,0,144,96)}
  button.append(chip)
 }
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.01,40)
 const root=new T.Group()
 scene.add(root)
 const sky=new T.HemisphereLight(0xfff9ec,0xdcd5c9,1.42)
 scene.add(sky)
 const ledWash=new T.PointLight(0xffcc82,0,2.8,1.6)
 scene.add(ledWash)
 const key=new T.DirectionalLight(0xfff4dd,2.35);key.position.set(4,6,4);scene.add(key)
 const rim=new T.DirectionalLight(0xffefd8,.77);rim.position.set(-3,2,-4);scene.add(rim)

 let lastFinish,finishFade
 let W,H,D,previous,frame,yaw=state.angle,parts=[],layoutKey,stamp
 let layers=[],spread=0,evening=0,fronts=[],variants=[],linked=[],markers=[],lamps=[]
 const glowLevel={value:0},glowColor={value:new T.Color()}
 const floorShade=new T.MeshStandardMaterial({color:'#cfc5b4',roughness:.89})
 state.sample=(spot,f)=>{
  const c=document.createElement('canvas')
  c.width=320;c.height=200
  const ctx=c.getContext('2d')
  if(['oak','walnut'].includes(f.finish))ctx.drawImage(wood(f.finish==='oak'?0:3).image,42,30,240,170,0,0,320,200)
  else{
   ctx.fillStyle=f.color;ctx.fillRect(0,0,320,200)
   ctx.globalAlpha=f.finish==='gloss'?.035:.14
   ctx.drawImage(brushed.image,0,0,320,200)
  }
  spot.append(c)
 }
 // A layer's origin stays fixed. Animated joints are nested below their layer.
 function layer(node,x,y,z){
  layers.push({node,base:node.position.clone(),delta:new T.Vector3(x,y,z)})
  return node
 }
 const dark='#443a30',brass='#a78351',pale='#e3d6c0',ivory='#f0e8dc'
 const metal='#837562',steel='#a3a4a1',black='#202325'
 const ray=new T.Raycaster()
 const selector=el.querySelector('.part-list'),single=el.querySelector('.part-toggle')
 const globalButton=el.querySelector('.open')
 const label=part=>(part.unit!=null&&state.plan?.items[part.unit]?state.itemName(part.unit)+' · ':'')+state.tr(part.name)+' '+part.number
 function controls(){
   if(!parts.length)return
   const selected=parts[selector.selectedIndex]||parts[0]
   parts.forEach((part,i)=>{
    const title=label(part)+(part.goal?' ✓':'')
    if(selector.options[i].text!==title)selector.options[i].text=title
   })
   single.textContent=state.tr(selected.goal?'Закрыть':'Открыть')
   single.setAttribute('aria-label',single.textContent+' · '+label(selected))
   single.setAttribute('aria-pressed',String(!!selected.goal))
   state.open=parts.some(p=>p.goal)
   globalButton.setAttribute('aria-pressed',String(state.open))
   globalButton.querySelector('span').textContent=state.tr(state.open?'Закрыть всё':state.kind==='sliding'?'Сдвинуть двери':'Открыть всё')
 }
 function operate(i){
  const p=parts[i]
  if(!p||!state.valid)return
  if(state.spread)state.assemble?.()
  selector.selectedIndex=i
  if(p.unit!=null)state.pick(p.unit)
  if(state.w){
   if(!p.drawer&&state.xray)for(const q of parts)if(q.drawer)q.goal=0
   state.xray=!!p.drawer
   state.paintTour()
  }
  p.goal=1-p.goal
  if(p.pair&&p.goal)p.pair.goal=0
  controls();request()
 }
 selector.onchange=()=>{
  const item=parts[selector.selectedIndex]?.unit
  if(item!=null)state.pick(item)
  controls();request()
 }
 single.onclick=()=>operate(selector.selectedIndex)
 state.all=()=>{
  if(state.spread)state.assemble?.()
  for(const p of parts)p.goal=Number(!state.open&&!p.rear)
  if(state.w){
   if(state.open)state.xray=false
   else if(state.kind==='sliding'&&parts.some(p=>p.drawer))state.xray=true
   state.paintTour()
  }
  controls();request()
 }
 state.sync=controls
 state.hit=(x,y)=>{
  const rect=canvas.getBoundingClientRect()
  const u=(x-rect.left)/rect.width
  ray.setFromCamera({x:2*(state.compare?u*2%1:u)-1,y:1-2*(y-rect.top)/rect.height},cam)
  const hit=ray.intersectObject(root,true).find(({object})=>{
   if(!object.isMesh||object.material.transparent)return false
   for(let n=object;n;n=n.parent)if(!n.visible)return false
   return true
  })
  if(!hit)return
  if(state.spread){
   state.explain(hit.object.userData.role||'case')
   return
  }
  for(let node=hit.object;node;node=node.parent){
   if(node.userData.part!==undefined){operate(node.userData.part);return}
   if(node.userData.unit!=null){state.pick(node.userData.unit);return}
  }
 }
 function build(){
  const key=[state.geometry,state.kind==="sliding"&&!state.plan&&!!state.xray,state.kind,state.layout,state.design,state.width,state.height,state.length,state.filling,state.pitch,state.upper,state.storage,state.appliance,state.reset].join('/')
  const saved=key===layoutKey?parts:[]
  const selection=selector.selectedIndex
  layoutKey=key
  const defaultOpen=state.w&&state.kind==='hinged'
  layers=[];linked=[];markers=[];lamps=[];fronts=[]
  variants.forEach(v=>v.materials.forEach(m=>m.dispose()));variants=[]
  let current
  parts=[]
  const counts=new Map()
  function moving(node,name,apply,rear=false,drawer=false){
    const i=parts.length,number=(counts.get(name)||0)+1
    counts.set(name,number)
    const goal=saved[i]?.goal??Number(defaultOpen&&!drawer)
    node.userData.part=i
    const part={node,unit:current,drawer,name,number,apply,goal,at:saved[i]?.at??goal,rear}
    parts.push(part);return part
  }
  root.traverse(o=>{if(o.geometry){o.geometry.dispose();if(o.material!==floorShade)o.material.dispose()}})
  root.clear()

  const w=state.w,plan=state.plan,units=state.units
  const tech=state.design==='tech',cool=state.led==='cool'
  const wings=w||state.layout==='straight'?0:state.layout==='corner'?1:2
  const run=w?0:Math.max(state.length,wings===2?4.6:wings?2.9:.5)
  const sideLength=wings?run*(wings===2?.235:.34):0
  W=w?state.width/100:run-sideLength*wings
  H=w?state.height/100:2.22
  D=w?.55:.6
  const oak=wood(0)
  const decor=state.decor
  const colour=decor?(decor.finish==='oak'?wood(0):decor.finish==='walnut'?wood(3):decor.color):[oak,ivory,'#71775e',wood(3),'#454849'][state.color]
  const board=key=>({oak,walnut:wood(3),ivory,olive:'#71775e',graphite:'#454849',linen:'#b9ad9d'})[key]
  const match=Symbol('linked'),shell=board(state.carcass)||match
  const inside=board(state.interior)||shell
  const base=board(state.plinth)||shell
  const back=lining(shell===match?colour:shell,false,false)
  function litPanel(map=back){
   const mat=new T.MeshStandardMaterial({map,roughness:.9})
   mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{glowLevel,glowColor})
    shader.fragmentShader='uniform float glowLevel; uniform vec3 glowColor;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float wash = exp(-4.5*(1.-vMapUv.y));
     outgoingLight += glowLevel * glowColor * (wash*.85+.085) * (.33+diffuseColor.rgb);
     #include <opaque_fragment>`)
   }
   return mat
  }
  function bulb(){
   const m=new T.MeshBasicMaterial()
   lamps.push(m);return m
  }
  function facade(colour,gloss,surface){
  const front=new T.MeshStandardMaterial({
    ...(colour.isTexture?{map:colour}:{color:colour}),
    roughness:gloss?.29:surface==="matte"?.96:.72,metalness:gloss?.11:0
  })
  if(gloss){
   front.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float streak=vViewPosition.x-.32*vViewPosition.y+normal.x*1.85;
      float reflection = (1.-smoothstep(.18,.26,abs(streak))) + .43*(1.-smoothstep(.04,.085,abs(streak-.36)));
      outgoingLight += vec3(.135,.145,.15) * reflection * max(0.,normal.z);
      #include <opaque_fragment>`)
   }
  }
  if(surface==='fluted'){
    const baseMap=colour.isTexture?colour:null
    front.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float fluting=sin(vMapUv.x*150.);
      outgoingLight *= .85+.14*fluting;
      #include <opaque_fragment>`)
    }
    front.map=baseMap||white
  }
  return front
  }
  const front=facade(colour,decor?decor.finish==='gloss':state.surface==='gloss'||state.surface==='base'&&state.kind==='recommended',state.surface)
  state.makeVariant=f=>{
   const tone=f.package?[oak,ivory,'#71775e',wood(3),'#454849'][state.color]:f.finish==='oak'?wood(0):f.finish==='walnut'?wood(3):f.color
   const face=facade(tone,f.finish==='gloss','base')
   const body=new T.MeshStandardMaterial(tone.isTexture?{map:tone,roughness:.67}:{color:tone})
   const panel=litPanel(lining(tone,false,false))
   return {name:f.id,face,body,panel,materials:[face,body,panel]}
  }
  const hardware=state.handle==='profile'||(state.handle==='base'&&tech)
  const pull=state.handle==='black'?black:brass
  function box(x,y,z,a,b,d,finish,parent=root,r=0){
   const follows=finish===match
   if(follows)finish=colour
   const geo=r?new RoundedBoxGeometry(a,b,d,2,r):new T.BoxGeometry(a,b,d)
   const mat=finish.isMaterial?finish:new T.MeshStandardMaterial(finish.isTexture?{map:finish,roughness:.67}:{color:finish,roughness:finish===brass?.32:.68,metalness:finish===brass?.56:0})
   if(finish===metal||finish===steel||finish===brass||finish===black){
     mat.map=brushed;mat.metalness=.39;mat.roughness=.33
   }
   // Face grain runs along the long axis. Thin cuts use narrow grain bands at the edge.
   if(!r&&finish.isTexture&&(finish===oak||finish===wood(3))){
    const uv=geo.getAttribute('uv')
    const sizes=[[d,b],[d,b],[a,d],[a,d],[a,b],[a,b]]
    for(let i=0;i<uv.count;i++){
     const [width,height]=sizes[Math.floor(i/4)]
     const u=uv.getX(i),v=uv.getY(i)
     const band=Math.max(.025,Math.min(width,height)/Math.max(width,height))
     const offset=(1-band)*(.5+.45*Math.sin((x*7+y*5+z)*4))
     uv.setXY(i,(width>height?v:u)*band+offset,width>height?u:v)
    }
   }
   const obj=new T.Mesh(geo,mat)
   if(follows||shell===match&&mat.map===back)linked.push({obj,lit:mat.map===back,original:mat})
   if(finish===front){fronts.push(obj);obj.userData.role='front'}
   else if(finish===steel||finish===metal||finish===brass||finish===black)obj.userData.role='runner'
   else if(b<.055&&d>.5&&a>.1)obj.userData.role='shelf'
   if(current!=null)obj.userData.unit=current
   parent.add(obj);obj.position.set(x,y,z);return obj
  }
  function pivot(x,y,z,parent=root){
   const group=new T.Group();group.position.set(x,y,z);parent.add(group);return group
  }
  function strip(x,y,z,width){
   box(x,y,z,width,.012,.014,bulb())
  }

  function round(parent,x,y,z,r,h,color,top=r){
    const m=new T.Mesh(new T.CylinderGeometry(top,r,h,28),new T.MeshStandardMaterial({color,roughness:.45}))
    parent.add(m);m.position.set(x,y,z);return m
  }
  function ring(parent,x,y,z,r,t,color){
   const m=new T.Mesh(new T.TorusGeometry(r,t,6,40),new T.MeshStandardMaterial({color}))
   parent.add(m);m.position.set(x,y,z);m.rotation.x=Math.PI/2;return m
  }
  function hinge(parent,x,y,z,width,height,side,finish,name){
    const g=pivot(x+side*(width/2-.015),y,z,parent)
    const middle=-side*(width/2-.015)
    box(middle,0,0,width-.014,height,.021,finish,g,.003)
    for(const sign of [-1,1]){
      round(g,-side*.005,sign*height*.33,-.008,.009,.052,metal)
      box(-side*.038,sign*height*.33,-.015,.058,.035,.009,steel,g)
    }
    if(!hardware)box(-side*(width-.056),0,.022,state.handle==='black'?.025:.013,Math.min(height*.51,.68),.022,pull,g,.003)
    else if(w)box(-side*(width-.03),0,.015,.026,height-.012,.014,black,g)
    else box(middle,height*.46,.012,width-.023,.014,.009,black,g)
    if(!w){
      layer(g,0,y>1?.32:0,y>1?.72:.9)
      layer(g.children.at(-1),0,0,.19)
    }
    moving(g,name,t=>g.rotation.y=side*t*1.37)
  }
  function ground(parent,x,z,a,d){
   const floor=new T.Mesh(new T.PlaneGeometry(a*1.52+.2,d*2.7),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
   floor.rotation.x=-Math.PI/2;floor.position.set(x,plan?-.07:-.004,z);parent.add(floor)
   if(plan){
    const tile=box(x,-.026,z,a,.04,d,floorShade,parent)
    tile.userData.role='case'
   }
  }
  function mark(parent,i,x,y,z,a,h,depth){
   const outline=new T.Box3Helper(new T.Box3(new T.Vector3(x-a/2,y-h/2,z-depth/2),new T.Vector3(x+a/2,y+h/2,z+depth/2)),0x179488)
   outline.material.transparent=true
   outline.material.opacity=.94
   outline.material.depthWrite=false;outline.renderOrder=3
   outline.visible=false
   parent.add(outline);markers[i]=outline
  }
  if(!plan||w)ground(root,0,0,W,D)
  if(w)box(0,plan?.015:.04,0,W-.042,plan?.03:.08,D-.05,base)
  if(w){
   const sliding=state.kind==='sliding'
   const pairs=Math.max(1,Math.ceil(W/2.55))
   const n=units?.length||(sliding?pairs*2:Math.max(1,Math.round(W/.94)))
   const bottomY=plan?.04:.106
   function pullout(x,y,b,h){
    const g=pivot(x,y,.235)
    box(0,0,0,b-.012,h-.014,.018,inside,g,.003)
    box(0,.016,.019,b*.28,.013,.021,pull,g)
    box(0,-h*.38,-.22,b-.036,.014,.415,inside,g)
    for(const sign of [-1,1]){
     box(sign*(b/2-.021),0,-.22,.014,h*.69,.42,inside,g)
     box(sign*(b/2-.01),-h*.21,-.22,.008,.027,.4,steel,g)
    }
    box(0,0,-.42,b-.04,h*.68,.015,inside,g)
    if(b>.36)box(0,-h*.06,-.22,b*.63,h*.48,.275,pale,g,.02)
    moving(g,'Ящик',t=>g.position.z=.235+t*.35,false,true)
   }
   box(0,H-.016,sliding?.055:0,W,.032,D+(sliding?.11:0),shell)
   box(0,bottomY-.015,sliding?.055:0,W,.03,D+(sliding?.11:0),shell)
   for(let i=0;i<=n;i++){
    const extension=sliding&&(i===0||i===n)?.11:0
    const outside=i===0||i===n
    const x=plan?(i===n?W/2-.011:units[i].u/100-W/2+(i?0:.011)):(i-n/2)*(W-.022)/n,thickness=outside?.022:.018
    box(x,(H+bottomY-.032)/2,extension/2,thickness,H-bottomY-.032,D+extension,outside?shell:inside)
    box(x,(H+bottomY-.032)/2,D/2+extension+.001,thickness-.001,H-bottomY-.034,.002,outside?shell:inside)
    if(!outside&&H>1.1&&n<=8){
     for(const height of [.38,.6,.72]){
      for(const dy of [-.032,0,.032]){
       const pin=round(root,x,height*H+dy,D/2-.042,.0025,.02,metal)
       pin.rotation.z=Math.PI/2
      }
     }
    }
   }
   for(let i=0;i<n;i++){
    current=plan?i:undefined
    const u=units?.[i],bay=u?u.width/100:W/n
    const x=u?(u.u+u.width/2)/100-W/2:-W/2+bay*(i+.5),b=bay-.032
    if(u)mark(root,i,x,H/2,.025,bay,H,D+.06)
    const shelf=y=>{
     box(x,y,0,b+.008,.019,D-.016,inside)
     box(x,y,D/2-.007,b+.008,.018,.002,inside)
     if(n<=6)for(const sign of [-1,1]){
       box(x+sign*(b/2-.001),y-.014,.174,.01,.008,.022,steel)
     }
    }
    box(x,(H+bottomY-.032)/2,-D/2+.003,b+.01,H-bottomY-.032,.006,shell)
    const panel=(lo,hi)=>{
     box(x,(hi+lo)/2,-D/2+.01,b,hi-lo,.017,litPanel())
     strip(x,hi-.026,.205,b-.01)
    }
    if(u){
     const low=bottomY+.18*u.boxes+.8*u.rails
     const gap=(H-.04-low)/(u.kind+1)
     panel(bottomY,H-.032)
     for(let j=0;j<u.kind;j++){
      const y=H-.04-gap*(j+1)
      if(u.mesh){
       for(const z of [-.23,.23])box(x,y,z,b,.014,.012,steel)
       for(let k=0;k<=12;k++)box(x+(k/12-.5)*b,y,0,.005,.007,.46,steel)
       for(let k=-2;k<=2;k++)box(x,y,k*.074,b,.005,.006,steel)
      }else shelf(y)
      if(gap>.17&&b>.34&&j%2===0){
       for(let k=0;k<2;k++)box(x+.08*b,y+.039+k*.055,0,b*.63,.054,.36,k?pale:'#8c8376',root,.02)
      }
     }
     for(let j=0;j<u.boxes;j++)pullout(x,bottomY+.09+.18*j,b,.18)
     for(let j=0;j<u.rails;j++){
      const y=bottomY+u.boxes*.18+j*.8+.76
      round(root,x,y,0,.012,b,steel).rotation.z=Math.PI/2
      const count=Math.max(1,Math.min(6,Math.floor(b/.11)))
      for(let k=0;k<count;k++){
       const hanger=pivot(x+(k-(count-1)/2)*.101,y-.086,0)
       hanger.rotation.y=-1.26
       const shade=[pale,'#6b716a','#9c7b5f',ivory][k%4]
       round(hanger,0,.05,0,.005,.09,metal)
       for(const sign of [-1,1]){
        box(sign*.09,-.015,0,.2,.018,.018,oak,hanger).rotation.z=-sign*.28
        box(sign*.16,-.263,0,.07,.417,.053,shade,hanger,.021).rotation.z=sign*.09
       }
       box(0,-.32,0,.28,.592,.072,shade,hanger,.033)
       box(0,-.32,.036,.009,.55,.004,pale,hanger)
      }
     }
    }else{
    const top=.8*H
    shelf(top);panel(top,H-.024)
    if(H>1.2&&b>.33){
     const bw=b*.55
     box(x-.055,top+.102,-.015,bw,.17,.34,i%2?'#95836c':'#d6c8ae',root,.012)
     box(x-.055,top+.164,-.013,bw+.012,.022,.355,pale)
     box(x-.055,top+.096,.159,.093,.024,.008,dark)
    }
    if((state.filling==='rail'||(state.filling!=='shelves'&&i%2===0))&&H>1.15&&b>.37){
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
     if(!sliding||state.xray)pullout(x,(.24*H+.1)/2,b,.24*H-.135)
     else box(x,.17*H,0,b*.61,.15,.36,pale,root,.018)
    }else{
     for(let j=0;j<4;j++){
      const low=.11+j*(top-.11)/4,high=low+(top-.11)/4
      panel(low,high);shelf(low)
      if(H<1.25||b<.25)continue
      if(j<2){
       if(!sliding||state.xray)pullout(x,(low+high)/2,b,high-low-.022)
       else box(x,(low+high)/2,0,b*.7,high-low-.06,.33,pale,root,.018)
      }else{
       for(let k=0;k<3;k++)box(x+(j===2?-.12:.1)*b,low+.054+.069*k,.01,b*.57,.067,.35,[pale,'#968269',ivory][k],root,.025)
      }
     }
    }

    }
    if(!sliding&&u&&bay<=.62)hinge(root,x,(H+.03)/2,D/2+.024,bay,H-.045,i<n/2?-1:1,front,'Дверь')
    else if(!sliding)for(const side of [-1,1]){
      hinge(root,x+side*bay/4,(H+.085)/2,D/2+.024,bay/2,H-.094,side,front,'Дверь')
    }
   }
   current=undefined
   if(sliding){
    const interior=W-.066,bottom=.132,top=H-.058
    const rail=interior/pairs,leaf=rail*.5+.008
    const trim=state.handle==='black'?'#13161a':hardware?'#999b99':'#51473e'
    for(const y of [.117,H-.044]){
     box(0,y,.331,interior,.018,.105,trim)
     for(const z of [.304,.353])box(0,y+.003,z,interior,.022,.012,steel)
    }
    for(let i=0;i<pairs;i++){
     const center=(i+.5)*rail-interior/2,travel=rail-leaf-.008
     let first
     for(const side of [-1,1]){
      const start=center+side*travel/2,z=side<0?.353:.304
      const g=pivot(start,(bottom+top)/2,z),h=top-bottom
      box(0,0,0,leaf-.023,h-.029,.018,front,g)
      for(const edge of [-1,1]){
       const a=edge*(leaf/2-.009)
       box(a,0,0,.018,h,.029,trim,g)
       box(a-edge*.005,0,.016,hardware?.014:.004,h-.01,.004,hardware?steel:pull,g)
       box(0,edge*(h/2-.012),0,leaf-.012,.024,.024,trim,g)
       if(h>.9)box(a-edge*.011,0,.015,.012,h*.47,.009,metal,g)
      }
      if(h>1.2)box(0,h*.27,.01,leaf-.024,.009,.006,trim,g)
      const p=moving(g,'Полотно',t=>g.position.x=start-side*travel*t,side>0)
      if(first){first.pair=p;p.pair=first}else first=p
     }
    }
   }
  }else{

   const fac=front
   const edge=shell,stone=({marble,graphite,oak})[state.counter]||(tech?'#b4b2ad':'#ded0b7')
   function drawer(unit,x,y,a,h,upper){
    const g=pivot(x,y,.012,unit)
    layer(box(0,0,0,a-.012,h-.01,.023,front,g,.003),0,0,.32)
    layer(box(0,h*.3,.018,a*(hardware?.93:.42),hardware?.024:.015,.019,hardware?black:pull,g),0,0,.51)
    const bottom=-h*.39
    box(0,bottom,-.258,a-.068,.016,.49,inside,g)
    for(const side of [-1,1]){
     box(side*(a/2-.038),0,-.26,.016,h*.77,.49,inside,g)
     box(side*(a/2-.026),bottom+.026,-.26,.008,.031,.473,steel,g)
     layer(box(side*(a/2-.019),bottom+.026,-.26,.006,.02,.485,metal,g),side*.012,0,-.32)
    }
    box(0,0,-.497,a-.071,h*.76,.014,inside,g)
    if(upper){
     for(const t of [-1,0,1])box(t*(a-.09)/4,bottom+.046,-.26,.01,.085,.46,inside,g)
     for(let j=0;j<4;j++){
      const cx=(j-1.5)*(a-.09)/4
      box(cx,bottom+.025,-.21,.013,.012,.205,steel,g)
      round(g,cx,bottom+.025,-.343,.027,.012,steel)
     }
    }else{
     for(let j=0;j<4;j++)round(g,0,bottom+.02+j*.029,-.237,Math.min(.14,a*.29),.027,j%2?pale:ivory,Math.min(.15,a*.32))
    }
    moving(g,'Ящик',(t,f)=>g.position.z=.012+t*.388+f*.58)
   }
   function dishes(parent,x,y,z,a,variant){
    if(variant%2===0){
     for(let i=0;i<5;i++)round(parent,x,y+.014+i*.021,z,Math.min(.092,a*.31),.022,ivory,Math.min(.113,a*.35))
    }else{
     for(const side of [-1,1]){
      round(parent,x+side*a*.19,y+.07,z,.055,.14,side<0?'#b8956b':'#958571')
      round(parent,x+side*a*.19,y+.15,z,.059,.018,pale)
     }
    }
   }
   function oven(unit,x,a){
    if(state.appliance!=='hob'){
    const inside='#171b1d',g=pivot(x,.113,.018,unit)
    box(x,.46,-.26,a-.035,.69,.46,inside,unit)
    for(let n=0;n<3;n++)box(x,.21+.16*n,-.02,a-.08,.012,.058,steel,unit)
    box(0,.285,0,a-.012,.57,.028,black,g,.006)
    box(0,.26,.017,a-.092,.407,.011,'#3f494e',g,.008)
    box(0,.26,.024,a-.134,.36,.005,'#252c30',g)
    for(let k=0;k<3;k++)box(0,.175+k*.082,.028,a-.16,.005,.003,'#465154',g)
    box(0,.514,.054,a-.081,.026,.036,steel,g,.005)
    for(const side of [-1,1])box(side*(a/2-.065),.514,.032,.027,.025,.045,metal,g)
    layer(g,0,0,.9)
    for(const piece of g.children.slice(6))layer(piece,0,0,.16)
    moving(g,'Духовка',t=>g.rotation.x=t*1.37)
    box(x,.769,.018,a-.012,.154,.034,'#282a2a',unit)
    for(const side of [-1,1])round(unit,x+side*a*.32,.77,.051,.032,.034,steel).rotation.x=Math.PI/2
    box(x,.77,.036,a*.25,.059,.006,black,unit)
    for(let j=0;j<4;j++)box(x+(j-1.5)*.018,.77,.041,.01,.016,.002,new T.MeshBasicMaterial({color:0xffcf87}),unit)
    }
    const stoveStart=unit.children.length
    box(x,.9,-.286,a-.02,.013,.49,'#171b1d',unit,.005)
    for(const i of [-1,1])for(const j of [-1,1]){
     const radius=Math.min(a*.183,.094)*(i===j?1:.76)
     const cx=x+i*a*.235,cz=-.294+j*.112
     round(unit,cx,.908,cz,radius,.004,'#303537')
     ring(unit,cx,.912,cz,radius,.0035,'#b9bbb7')
     ring(unit,cx,.912,cz,radius*.67,.0022,'#888c8b')
    }
    for(let j=0;j<5;j++)round(unit,x+(j-2)*.024,.91,-.065,.006,.004,ivory)
    unit.children.slice(stoveStart).forEach(o=>layer(o,0,.47,.19))
    box(x,1.467,-.337,a-.008,.058,.51,metal,unit)
    box(x,1.459,-.078,a-.018,.039,.016,black,unit)
    for(let j=0;j<3;j++)box(x+.05+j*.025,1.461,-.067,.012,.007,.003,steel,unit)
   }
   function sink(unit,x,a){
    const sinkStart=unit.children.length
    for(const side of [-1,1]){
     box(x+side*a*.403,.894,-.278,a*.04,.012,.388,steel,unit,.002)
     box(x,.894,-.278+side*.184,a*.79,.012,.02,steel,unit,.002)
     box(x+side*a*.375,.812,-.278,a*.02,.166,.35,steel,unit)
     box(x,.812,-.278+side*.17,a*.75,.166,.012,steel,unit)
    }
    const y=plan?.735:.892
    box(x,y,-.278,a*.768,.006,.351,'#646b6e',unit)
    round(unit,x,y+.004,-.31,.032,.004,'#393d3f')
    ring(unit,x,y+.006,-.31,.029,.004,steel)
    const pipe=new T.CatmullRomCurve3([[-.51,.9],[-.51,1.128],[-.478,1.199],[-.4,1.232],[-.318,1.194],[-.303,1.122]].map(([z,y])=>new T.Vector3(x,y,z)))
    unit.add(new T.Mesh(new T.TubeGeometry(pipe,26,.013,10),new T.MeshStandardMaterial({color:tech?steel:brass,metalness:.42,roughness:.35})))
    round(unit,x,.949,-.51,.024,.105,metal)
    box(x+.04,.976,-.51,.065,.015,.019,metal,unit)
    unit.children.slice(sinkStart).forEach(o=>layer(o,0,.39,0))
   }
   function runUnits(unit,len,sideRun=false){
    const n=Math.min(28,Math.max(1,Math.round(len/(state.pitch==="narrow"?.45:state.pitch==="wide"?.78:.596)))),a=len/n
    layer(box(0,.049,-.3,len-.014,.098,.506,base,unit),0,-.17,0)
    layer(box(0,.87,-.278,len,.038,.653,stone,unit,.002),0,.32,0)
    layer(box(0,.47,-.58,len,.754,.018,shell,unit),0,0,-.35)
    function uprights(y,z,h,depth){
     for(let j=0;j<=n;j++){
      const x=(j-n/2)*(len-.018)/n,material=j===0||j===n?shell:inside
      box(x,y,z,.018,h,depth,material,unit)
      box(x,y,z+depth/2+.001,.017,h-.001,.002,material,unit)
     }
    }
    uprights(.47,-.295,.755,.58)
    layer(box(0,.839,-.28,len-.036,.016,.544,shell,unit),0,.04,0)
    if(!sideRun){
     layer(box(0,1.184,-.583,len,.59,.023,litPanel(),unit),0,0,-.35)
     layer(box(0,1.837,-.584,len,.72,.018,shell,unit),0,0,-.35)
     box(0,1.494,-.405,len,.024,.385,edge,unit)
     layer(box(0,2.205,-.405,len,.03,.385,edge,unit),0,.47,0)
     uprights(1.85,-.401,.69,.37)
     {
      const glow=new T.Mesh(new T.PlaneGeometry(len,.37),new T.MeshBasicMaterial({map:halo,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,color:cool?0xcceeff:0xffbd65}))
      glow.position.set(0,1.45,-.219);unit.add(glow);lamps.push(glow.material)
     }
     box(0,1.476,-.233,len,.015,.015,bulb(),unit)
    }
    const stove=state.appliance!=="none"&&n>=2&&!sideRun?Math.max(1,n-2):-1
    const basin=n>=4?1:0
    for(let i=0;i<n;i++){
     const x=-len/2+(i+.5)*a
     if(!sideRun){
      const upper=pivot(x,0,-.21,unit)
      box(0,1.847,-.17,a-.018,.018,.33,inside,upper)
      if(n<=10){
       dishes(upper,0,1.859,-.151,a,i)
       dishes(upper,0,1.511,-.161,a,i+1)
      }
      if(state.upper!=='open')hinge(upper,0,1.858,.01,a,.704,i<n/2?-1:1,fac,'Верхняя дверца')
     }
     box(x,.105,-.286,a-.022,.02,.56,edge,unit)
     if(i===stove){
      oven(unit,x,a)
      if(state.appliance!=='hob')continue
     }
     if((sideRun||i!==basin)&&(state.storage==='drawers'||state.storage!=='doors'&&(sideRun||i%2===0||n===3))){
      drawer(unit,x,.22,a,.224,false)
      drawer(unit,x,.45,a,.233,false)
      drawer(unit,x,.71,a,.279,true)
     }else{
      if(!sideRun&&i===basin)sink(unit,x,a)
      box(x,.46,-.26,a-.02,.019,.49,inside,unit)
      if(n<=10){dishes(unit,x,.48,-.257,a,i);dishes(unit,x,.12,-.249,a,i+1)}
      hinge(unit,x,.477,.014,a,.735,i<n/2?-1:1,front,'Нижняя дверца')
     }
    }
   }
   if(plan){
    // The same centimetre rectangles drive the plan and scene. Local +Z faces into the room.
    const span=plan.m?plan.x/100:state.length
    const depth=Math.max(...units.map(u=>u.v+u.h))/100
    W=span;D=depth
    ground(root,0,0,W+.12,D+.2)
    for(const sign of [1,-1].slice(0,plan.m)){
     const corner=pivot(sign*(W/2-.3),0,.3-D/2)
     box(0,.048,0,.54,.096,.54,base,corner)
     box(0,.474,0,.594,.748,.594,shell,corner)
     layer(box(0,.87,0,.6,.038,.6,stone,corner),0,.32,0)
     box(0,1.18,-.29,.6,.58,.02,shell,corner)
     box(sign*.29,1.18,0,.02,.58,.6,shell,corner)
    }
    for(const u of units){
     const {i,side,width,kind}=u,a=width/100
     current=i
     const unit=pivot((u.u+u.l/2)/100-W/2,0,(u.v+u.h/2)/100-D/2)
     unit.rotation.y=[0,-Math.PI/2,Math.PI/2][side]
     unit.translateZ(.3);unit.userData.unit=i
     mark(unit,i,0,1.11,-.281,a,2.23,.67)
     const shade=new T.Mesh(new T.PlaneGeometry(a*1.55,1.01),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
     shade.rotation.x=-Math.PI/2;shade.position.set(0,.001,-.196);unit.add(shade)
     const fridge=kind===3,tall=fridge||kind===4,pantry=kind===6
     const finish=fridge?ivory:inside
     const high=tall?2.22:.85
     const dir=side===1?-1:side===2?1:u.u<plan.x/2?-1:1
     function doors(y,h,upper=false){
      const base=upper?pivot(0,0,-.212,unit):unit
      const name=upper?'Верхняя дверца':'Нижняя дверца'
      if(a>.68&&!fridge)for(const sign of [-1,1])hinge(base,sign*a/4,y,.014,a/2,h,sign,front,name)
      else hinge(base,0,y,.014,a,h,dir,front,name)
     }
     layer(box(0,.05,-.312,a-.01,.1,.5,base,unit),0,-.18,0)
     layer(box(0,(high+.1)/2,-.588,a,high-.1,.022,fridge?ivory:shell,unit),0,0,-.25)
     for(const sign of [-1,1]){
      box(sign*(a/2-.009),(high+.1)/2,-.29,.018,high-.1,.58,shell,unit)
     }
     for(const y of (kind===1?[.11]:[.11,high-.01]))box(0,y,-.29,a-.036,.02,.58,finish,unit)
     if(tall){
      for(let j=0;j<5;j++){
       const y=.42+j*.345
       box(0,y,-.29,a-.036,.017,.54,finish,unit)
       if(fridge){
        box(0,y,-.02,a-.04,.021,.014,steel,unit)
        if(j<2){
         box(0,y-.14,-.159,a-.058,.22,.29,'#a3b6ba',unit,.009)
         box(0,y-.07,-.013,a-.115,.019,.02,ivory,unit)
        }else for(const k of [-1,0,1]){
         const x=k*a*.21
         round(unit,x,y+.11,-.22,.048,.2,k===0?'#697d53':ivory)
         round(unit,x,y+.222,-.22,.028,.032,metal)
        }
       }else dishes(unit,0,y+.01,-.23,a,j)
      }
      if(fridge){
       doors(.43,.647);doors(1.49,1.435)
       const door=parts.at(-1).node
       box(-dir*a*.5,.14,.016,.118,.216,.012,black,door)
       for(let k=0;k<3;k++)box(-dir*a*.5,.19-k*.045,.024,.053,.008,.003,bulb(),door)
       for(let k=0;k<4;k++)box(0,.022+k*.018,-.057,a-.08,.008,.018,black,unit)
      }else{doors(.91,1.604);doors(1.975,.46)}
      continue
     }
     if(kind===1){
      for(const sign of [-1,1]){
       layer(box(sign*a*.442,.87,-.284,a*.116,.038,.632,stone,unit),0,.32,0)
       layer(box(0,.87,-.281+sign*.245,a*.768,.038,.14,stone,unit),0,.32,0)
      }
     }else layer(box(0,.87,-.284,a,.038,.632,stone,unit,.002),0,.32,0)
     layer(box(0,1.182,-.586,a,.586,.023,litPanel(),unit),0,0,-.28)
     layer(box(0,1.85,-.584,a,.74,.02,shell,unit),0,0,-.28)
     for(const sign of [-1,1])box(sign*(a/2-.009),1.85,-.4,.018,.738,.38,shell,unit)
     for(const y of [1.49,1.85,2.21])layer(box(0,y,-.4,a-.036,.02,.38,inside,unit),0,y>2?.44:0,0)
     if(a>=.32)dishes(unit,0,1.864,-.385,a,i)
     if(a>=.32&&kind!==2)dishes(unit,0,1.505,-.378,a,i+1)
     box(0,1.476,-.23,a-.024,.015,.012,bulb(),unit)
     doors(1.854,.696,true)
     if(kind===2)oven(unit,0,a)
     else if(kind===5){
      drawer(unit,0,.22,a,.224,false);drawer(unit,0,.45,a,.233,false);drawer(unit,0,.71,a,.279,true)
     }else if(pantry){
      const rack=pivot(0,0,0,unit)
      layer(box(0,.477,.013,a-.012,.736,.021,front,rack,.003),0,0,.31)
      layer(box(0,.735,.039,a*.56,.019,.024,pull,rack),0,0,.5)
      for(const y of [.147,.493]){
       box(0,y,-.26,a-.048,.017,.49,inside,rack)
       for(const sign of [-1,1])box(sign*(a/2-.029),y+.105,-.26,.009,.016,.49,steel,rack)
       for(let k=0;k<3;k++){
        round(rack,0,y+.136,-.11-.145*k,.049,.245,k===1?'#856338':'#686d51')
        round(rack,0,y+.277,-.11-.145*k,.026,.042,brass)
       }
      }
      box(0,.354,-.507,a-.048,.44,.016,inside,rack)
      moving(rack,'Ящик',(t,f)=>rack.position.z=t*.414+f*.55)
     }else{
      if(kind===1){
       sink(unit,0,a)
       box(0,.704,-.29,a*.74,.052,.323,steel,unit,.016)
       round(unit,0,.562,-.29,.026,.24,ivory)
       round(unit,0,.45,-.438,.029,.297,ivory).rotation.x=Math.PI/2
       round(unit,0,.48,-.29,.045,.108,ivory)
      }else{
       box(0,.46,-.26,a-.036,.019,.49,inside,unit)
       dishes(unit,0,.48,-.257,a,i);dishes(unit,0,.12,-.249,a,i+1)
      }
      doors(.477,.735)
     }
    }
    current=undefined
   }else{
   // A fixed corner return and an open niche separate perpendicular moving fronts.
   const margin=.666,cabinetWidth=W-wings*margin
   const main=pivot(wings===1?margin/2:0,0,.3-sideLength/2)
   runUnits(main,cabinetWidth)
   for(let j=0;j<wings;j++){
    const sign=j===0?-1:1
    const end=pivot(sign*(W/2-.3),0,.3-sideLength/2)
    box(0,.46,-.3,.599,.79,.599,edge,end)
    box(0,.04,-.3,.574,.09,.55,base,end)
    layer(box(-sign*.033,.87,-.278,.666,.038,.653,stone,end),0,.32,0)
    box(-sign*.033,1.184,-.583,.666,.59,.023,litPanel(),end)
    const clearance=Math.min(.69,sideLength*.63)
    const side=pivot(sign*(W/2-.6),0,.3+(clearance/2),root)
    // Slide the return clear of the perpendicular fronts before its drawers extend.
    layer(side,sign*.24,0,.77)
    side.rotation.y=-sign*Math.PI/2
    runUnits(side,sideLength-clearance,true)
    const niche=pivot(sign*(W/2-.6),0,.3-sideLength/2+clearance/2)
    niche.rotation.y=side.rotation.y
    for(const y of [.108,.486,.87])layer(box(0,y,-.3,clearance,.036,.6,y>.8?stone:y>.3?inside:shell,niche),0,y>.8?.32:0,0)
    box(0,.45,-.579,clearance,.83,.038,edge,niche)
    box(0,.049,-.3,clearance,.098,.49,base,niche)
    dishes(niche,0,.509,-.267,clearance,1)
    box(sign*(W/2-.633),.468,.3-sideLength/2,.066,.77,.035,edge)
   }
   if(wings)W=Math.hypot(W,sideLength+.6)
   }
  }
  root.position.y=-H/2
  selector.replaceChildren(...parts.map(p=>new Option(label(p))))
  selector.selectedIndex=saved.length?Math.max(0,Math.min(selection,parts.length-1)):0
  state.focusPart=i=>{
   const idx=parts.findIndex(p=>p.unit===i)
   if(idx>=0&&parts[selector.selectedIndex]?.unit!==i)selector.selectedIndex=idx
   controls()
  }
  state.focusPart(state.selected)
 }
 function draw(time){
  frame=0
  if(!state.visible||!state.valid)return
  const signature=[state.geometry,state.kind==="sliding"&&!state.plan&&!!state.xray,state.width,state.height,state.length,state.color,state.kind,state.design,state.layout,state.filling,state.reset,state.surface,state.handle,state.counter,state.carcass,state.interior,state.plinth,state.decor?.id,state.pitch,state.upper,state.storage,state.appliance].join('/')
  if(previous!==signature){
   const change=[state.color,state.decor?.id,state.carcass,state.interior,state.plinth,state.counter,state.surface,state.handle].join('/')
   if(lastFinish&&lastFinish!==change&&!reduced.matches){
    finishFade?.cancel()
    finishFade=canvas.animate([{opacity:.76},{opacity:1}],{duration:260,easing:'cubic-bezier(.16,.72,.2,1)'})
   }
   lastFinish=change
   build();previous=signature
  }
  const dt=Math.min(48,time-(stamp||time-16));stamp=time
  const follow=(from,to,speed)=>reduced.matches||Math.abs(from-to)<.001?to:to+(from-to)*Math.exp(-dt/speed)
  yaw=follow(yaw,state.angle,56)
  const target=state.spread||0,dusk=Number(!!state.evening)
  spread=follow(spread,target,125)
  evening=follow(evening,dusk,155)
  const f=spread*spread*(3-2*spread)
  let active=yaw!==state.angle||spread!==target||evening!==dusk
  sky.intensity=1.42-evening*.88
  sky.color.setRGB(1-.37*evening,.95-.19*evening,.84+.16*evening)
  key.intensity=2.35-evening*1.53
  rim.intensity=.77+evening*.65
  ledWash.position.set(0,-.015,.8)
  const level=state.on?state.level/100:0
  glowColor.value.set(({warm:0xffb454,cool:0xfff4dc,ice:0xa2d7ff})[state.led])
  glowLevel.value=level
  ledWash.color.copy(glowColor.value)
  ledWash.intensity=level*(.35+evening*1.08)
  for(const mat of lamps){
   mat.color.set(0x534b44).lerp(glowColor.value,level)
   if(mat.transparent)mat.opacity=.5*level
  }
  markers.forEach((m,i)=>m.visible=state.selected===i&&!state.compare&&!target)
  for(const {node,base,delta} of layers)node.position.copy(base).addScaledVector(delta,f)
  for(const part of parts){
   part.node.visible=!state.w||!state.xray||part.drawer
   part.at=follow(part.at,part.goal,92)
   part.apply(part.at*(1-f),f)
   active||=part.at!==part.goal
  }
  root.rotation.y=yaw+f*.32
  root.position.y=-H/2-.09*f
  root.position.x=0;root.position.z=-.23*f
  const width=view.clientWidth,height=view.clientHeight
  if(!width||!height)return
  const aspect=width/height/(state.compare?2:1)
  const tilt=state.tilt??Math.atan(state.w?.128:state.layout==='straight'?.395:.68)
  const ca=Math.abs(Math.cos(root.rotation.y)),sa=Math.abs(Math.sin(root.rotation.y))
  const extent=W*ca+D*sa
  const rise=H*Math.cos(tilt)+(D*ca+W*sa)*Math.abs(Math.sin(tilt))
  const h=(state.plan?Math.max((extent+.55+f*1.6)/aspect,rise+.42+f*1.9):
   Math.max((H+.25)*1.07+1.1*f,(W+.47+1.4*f)/aspect,W*(state.w?.13:state.layout==='straight'?.38:.62)+H*.88+(state.layout==='straight'?0:f*.92),state.tilt!=null?rise+.28:0))/state.zoom
  Object.assign(cam,{left:-h*aspect/2,right:h*aspect/2,top:h/2,bottom:-h/2,far:90})
  if(state.plan&&state.zoom>1){
   const p=markers[state.selected]
   if(p){
    const center=p.parent.localToWorld(p.box.getCenter(new T.Vector3()))
    const amount=Math.min(1,(state.zoom-1)*1.65)
    root.position.x-=center.x*amount
    root.position.z-=center.z*amount
   }
  }
  cam.position.set(0,35*Math.sin(tilt),35*Math.cos(tilt));cam.lookAt(0,0,0);cam.updateProjectionMatrix()
  if(state.compare){
   // Two viewport passes share one tree, one set of joints, lights and camera.
   const original=fronts.map(o=>o.material)
   for(const [i,opt] of state.pair.entries()){
    if(variants[i]?.name!==opt.id){
     variants[i]?.materials.forEach(m=>m.dispose())
     variants[i]=state.makeVariant(opt)

    }
    for(const o of fronts)o.material=variants[i].face
    for(const {obj,lit} of linked)obj.material=lit?variants[i].panel:variants[i].body
    renderer.setScissorTest(true)
    renderer.setScissor(width*i/2,0,width/2,height)
    renderer.setViewport(width*i/2,0,width/2,height)
    renderer.render(scene,cam)
   }
   fronts.forEach((o,i)=>o.material=original[i])
   for(const {obj,original} of linked)obj.material=original
   renderer.setScissorTest(false)
   renderer.setViewport(0,0,width,height)
  }else renderer.render(scene,cam)
  if(active)request()
 }
 function request(){if(!frame&&state.visible&&state.valid)frame=requestAnimationFrame(draw)}
 function resize(){renderer.setSize(view.clientWidth,view.clientHeight,false);request()}
 new ResizeObserver(resize).observe(view)
 state.snapshot=target=>{
  if(gl.isContextLost()||!state.valid)return false
  const visible=state.visible
  state.visible=true
  cancelAnimationFrame(frame)
  draw(performance.now())
  state.visible=visible
  target.width=canvas.width;target.height=canvas.height
  target.getContext('2d').drawImage(canvas,0,0)
  return true
 }
 state.render=request
 resize();view.append(canvas)
}
