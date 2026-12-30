// Presentation is a view of the live editor. Only lighting belongs to the project.
const StudioTour=(()=>{
 const L=(ru,ky,en)=>({ru,ky,en})[document.documentElement.lang]||ru
 const kelvin={warm:2700,cool:4000,ice:6500}
 function valid(q){
  for(const k of ['led','level','light','evening'])if(q.getAll(k).length>1)return false
  return (!q.has('led')||Object.hasOwn(kelvin,q.get('led'))) &&
   (!q.has('level')||/^(?:0|[1-9]\d?|100)$/.test(q.get('level'))) &&
   ['light','evening'].every(k=>!q.has(k)||/^[01]$/.test(q.get(k)))
 }
 function describe(d){
  const night=d.evening===true||d.evening==='1'
  return (night?L('Вечер','Кеч','Evening'):L('День','Күндүз','Day'))+' · LED '+(d.on===false||d.light==='0'?L('выкл.','өчүк','off'):d.level+'% · '+kelvin[d.led]+' K')
 }
 function mount(s,{refresh,finishes,finishTitle,led,samples,boards}){
  const {el,data:d}=s,w=d.w,unit=el.closest('.studio'),view=el.querySelector('.viewport')
  const key='jampo:light:v1:'+unit.id
  const tempHome=led.parentNode
  if(!new URLSearchParams(location.search).has('model'))try{
   const raw=localStorage.getItem(key)
   if(raw&&raw.length<64){
    const q=new URLSearchParams(raw)
    if(valid(q)&&['led','light','level','evening'].every(k=>q.has(k))){
     Object.assign(d,{led:q.get('led'),level:+q.get('level'),on:q.get('light')==='1',evening:q.get('evening')==='1'})
     if(!w)led.value=d.led
    }
   }
  }catch{}
  d.saveLight=()=>{
   try{localStorage.setItem(key,new URLSearchParams({light:+d.on,level:d.level,led:d.led,evening:+!!d.evening}).toString())}catch{}
  }
  function add(parent,tag,cls,text){
   const e=document.createElement(tag)
   e.className=cls
   if(text)e.textContent=text
   parent.append(e)
   return e
  }
  function button(parent,cls,fn){
   const b=add(parent,'button',cls)
   b.type='button';b.onclick=fn
   return b
  }
  const pressed=(b,on)=>b.setAttribute('aria-pressed',String(!!on))
  const bar=w?add(el,'div','lab wardrobe-lab'):el.querySelector('.lab')
  const xr=w&&button(bar,'xray',()=>{d.xray=!d.xray;paint();d.render?.()})
  const night=w&&button(bar,'ambient',()=>{d.evening=!d.evening;d.saveLight();refresh()})
  const enter=button(el,'tour-enter',open)
  const panel=add(el,'section','tour-panel')
  const head=add(panel,'div','tour-head')
  const heading=add(head,'strong','')
  const close=button(head,'tour-exit',exit)
  const nav=add(panel,'div','tour-nav')
  const tabs=[],pages=[]
  let tab=0,live=false,native=false,blocked=[]
  for(let i=0;i<3;i++){
   tabs.push(button(nav,'',()=>choose(i)))
   pages.push(add(panel,'div','tour-page'))
  }
  const [camera,light,compare]=pages
  const presets=add(camera,'div','tour-grid')
  function setCamera(angle,tilt,zoom){
   Object.assign(d,{angle,tilt,zoom})
   scale.value=Math.round(zoom*100)
   output.textContent=scale.value+'%'
   d.render?.()
  }
  const front=button(presets,'front',()=>setCamera(0,0,1))
  const side=button(presets,'side',()=>setCamera(d.angle>.8?-1.02:1.02,.28,1))
  const detail=button(presets,'detail',()=>setCamera(w?-.3:d.units?.[d.selected]?.side===1?.83:d.units?.[d.selected]?.side===2?-.83:.38,w?.12:.44,1.75))
  const reset=button(presets,'overview',()=>setCamera(w?-.32:d.plan?.m===1?.52:d.plan?.m===2?.05:.31,undefined,1))
  function slider(parent,cls,min,max,step,value,action){
   const row=add(parent,'label','tour-slider'),title=add(row,'span',''),out=add(row,'output','')
   const range=add(row,'input',cls)
   Object.assign(range,{type:'range',min,max,step,value})
   out.textContent=value+'%'
   range.oninput=()=>{out.textContent=range.value+'%';action(+range.value)}
   return [title,out,range]
  }
  const [zoomTitle,output,scale]=slider(camera,'zoom-model',65,240,5,100,n=>setCamera(d.angle,d.tilt,n/100))
  const focus=add(camera,'select','unit-select')
  focus.onchange=()=>d.pick(+focus.value)
  const help=add(camera,'p','')
  const note=add(camera,'p','tour-note')
  const anatomy=add(camera,'div','tour-grid')
  const roles=['front','case','runner','shelf']
  const explanations=roles.map(role=>button(anatomy,'',()=>d.explain(role)))
  const [ledTitle,power,brightness]=slider(light,'led-power',0,100,1,d.level,n=>{
   d.level=n;d.on=true;d.saveLight();refresh()
  })
  const tempLabel=add(light,'label','tour-temp'),tempTitle=add(tempLabel,'span','')
  const temp=w?add(tempLabel,'select','temp-wardrobe'):led
  if(w){
   for(const k of Object.keys(kelvin))temp.add(new Option('',k))
   temp.onchange=()=>{d.led=temp.value;d.saveLight();refresh()}
  }
  const ambient=add(light,'strong','light-status')
  const accuracy=add(light,'p','')
  const ab=add(el,'div','ab-labels')
  const hint=add(compare,'p','')
  const options=[],spots=[],apply=[]
  const menu=()=>[
   ...(!w?['economy','recommended'].map((id,i)=>({id,package:true,title:unit.querySelector('#kitchen-package').options[i].textContent,
    color:samples[boards[d.color][0]],finish:i?'gloss':(['oak','walnut'].includes(boards[d.color][0])?boards[d.color][0]:'matte')})):[]),
   ...finishes.map(f=>({...f,title:finishTitle(f)}))
  ]
  for(let i=0;i<2;i++){
   const letter='AB'[i]
   add(ab,'b','',letter)
   const card=add(compare,'div','tour-choice')
   const opt=add(card,'select','choice-'+letter)
   opt.onchange=()=>{if(options[1-i].value===opt.value)options[1-i].value=d.pair[1-i].id===opt.value?d.pair[i].id:d.pair[1-i].id;updatePair()}
   options.push(opt)
   const spot=add(card,'div','tour-spot')
   spot.tabIndex=0
   spot.setAttribute('role','group')
   let x=32,y=40
   function move(a,b){
    x=Math.min(100,Math.max(0,a));y=Math.min(100,Math.max(0,b))
    spot.style.setProperty('--sx',x+'%');spot.style.setProperty('--sy',y+'%')
   }
   function point(e){
    const r=spot.getBoundingClientRect()
    move(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)
   }
   spot.onpointerdown=e=>{spot.setPointerCapture(e.pointerId);point(e)}
   spot.onpointermove=e=>{if(e.pointerType==='mouse'||spot.hasPointerCapture(e.pointerId))point(e)}
   spot.onkeydown=e=>{
    const shift={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key]
    if(shift){e.preventDefault();move(x+shift[0],y+shift[1])}
   }
   spots.push(spot)
   apply.push(button(card,'apply-'+letter,()=>{
    const choice=d.pair[i].id,isDecor=finishes.some(f=>f.id===choice)
    unit.querySelector('.decor').value=isDecor?choice:'base'
    unit.querySelector('.surface').value='base'
    if(!w&&!isDecor)unit.querySelector('#kitchen-package').value=choice
    if(el.classList.contains('static')){exit();refresh()}
    else{choose(0);refresh();tabs[0].focus()}
   }))
  }
  const disclaimer=add(compare,'p','')
  compare.classList.add('pair-page')
  function updatePair(){
   const all=menu()
   d.pair=options.map((o,i)=>all.find(f=>f.id===o.value)||all[i])
   spots.forEach((spot,i)=>{
    const f=d.pair[i]
    const tone=f.package?boards[d.color][0]:f.finish
    spot.dataset.grain=f.package&&['oak','walnut'].includes(tone)?tone:f.finish
    ab.children[i].textContent='AB'[i]+' · '+(f.package?f.title.split(' · ').pop():d.tr(f.finish==='gloss'?'Глянец':f.finish==='matte'?'Матовый':'Дерево'))
    options[i].title=f.title
    spot.style.setProperty('--tone',f.color)
    spot.style.setProperty('--shine',d.on?({warm:'#ffdea6',cool:'#fff9ee',ice:'#c3e6ff'})[d.led]:'#ffffff')
    spot.style.setProperty('--strength',String((d.evening?.15:.36)+(d.on?d.level*.005:0)))
    spot.setAttribute('aria-label',f.title+' · '+hint.textContent)
    spot.replaceChildren()
    d.sample?.(spot,{...f,finish:spot.dataset.grain})
   })
   d.render?.()
  }
  function choose(n){
   if(tab!==n)d.explain?.(null)
   tab=n
   tabs.forEach((b,i)=>{pressed(b,n===i);pages[i].hidden=n!==i})
   d.compare=live&&n===2
   ab.hidden=!d.compare||el.classList.contains('static')
   el.classList.toggle('is-pair',!ab.hidden)
   if(d.compare)updatePair()
   else spots.forEach(spot=>spot.replaceChildren())
   d.render?.()
  }
  function open(){
   if(!d.valid||live)return
   live=true
   el.classList.add('presenting')
   document.documentElement.classList.add('with-tour')
   for(let p=el;p!==document.body;p=p.parentElement){
    for(const other of p.parentElement.children)if(other!==p&&!other.inert){other.inert=true;blocked.push(other)}
   }
   if(!w)tempLabel.append(led)
   paint()
   choose(el.classList.contains('static')?2:0)
   close.focus({preventScroll:true})
   el.requestFullscreen?.().catch(()=>{}) // fixed layout also works without the API
  }
  function exit(){
   if(!live)return
   live=false;native=false;d.explain(null)
   if(document.fullscreenElement===el)document.exitFullscreen().catch(()=>{})
   if(!w)tempHome.append(led)
   for(const e of blocked)e.inert=false
   blocked=[]
   el.classList.remove('presenting')
   document.documentElement.classList.remove('with-tour')
   choose(0)
   enter.focus({preventScroll:true})
  }
  document.addEventListener('fullscreenchange',()=>{
   if(document.fullscreenElement===el){native=true;if(!live)document.exitFullscreen().catch(()=>{})}
   else if(native)exit()
  })
  document.addEventListener('keydown',e=>{if(live&&e.key==='Escape'){e.preventDefault();exit()}})
  view.addEventListener('keydown',e=>{
   if(['+','=','-','ArrowUp','ArrowDown','Home'].includes(e.key)){
    e.preventDefault()
    if(e.key==='Home')reset.click()
    else if(e.key.startsWith('Arrow'))setCamera(d.angle,Math.min(1.15,Math.max(-.16,(d.tilt??(w?.13:.38))+(e.key==='ArrowUp'?.09:-.09))),d.zoom)
    else setCamera(d.angle,d.tilt,Math.min(2.4,Math.max(.65,d.zoom+(e.key==='-'?-.1:.1))))
   }
  })
  d.highlight=i=>{focus.value=i}
  function paint(){
   const fallback=el.classList.contains('static')
   scale.value=Math.round(d.zoom*100);output.textContent=scale.value+'%'
   enter.hidden=!d.valid
   enter.textContent=fallback?L('Образцы','Үлгүлөр','Samples'):L('Обзор','Көрүү','Tour')+'  ⛶'
   heading.textContent=w?L('Шкаф','Шкаф','Wardrobe'):L('Кухня','Ашкана','Kitchen')
   close.textContent=L('Выйти','Чыгуу','Exit')+'  ×'
   tabs[0].textContent=L('Камера','Камера','Camera')
   tabs[1].textContent=L('Свет','Жарык','Light')
   tabs[2].textContent=L('Фасады A/B','Фасад A/B','Fronts A/B')
   tabs[0].hidden=tabs[1].hidden=fallback
   if(w){
    night.textContent=d.evening?L('День','Күндүз','Day'):L('Вечер','Кеч','Evening')
    pressed(night,d.evening)
    xr.textContent=L('Без дверей','Эшиксиз','X-ray');pressed(xr,d.xray)
    for(const [i,k] of Object.keys(kelvin).entries())temp.options[i].textContent=led.options[i].textContent+' · '+kelvin[k]+' K'
    temp.value=d.led
   }
   front.textContent=L('Спереди','Алдынан','Front')
   side.textContent=L('Сбоку','Капталдан','Side')
   detail.textContent=L('Детали','Деталдар','Details')
   reset.textContent=L('Общий вид','Жалпы көрүнүш','Overview')
   zoomTitle.textContent=L('Масштаб','Масштаб','Zoom')
   focus.hidden=!d.plan
   focus.setAttribute('aria-label',PlanStudio.title(w))
   if(d.plan){
    focus.replaceChildren(...d.units.map(({i})=>new Option(d.itemName(i),i)))
    focus.value=d.selected??0
   }
   help.textContent=L('Поверните мебель пальцем или стрелками. + и − меняют масштаб. Home возвращает общий вид.','Эмеректи манжа же жебелер менен буруңуз. + жана − масштабды өзгөртөт. Home жалпы көрүнүшкө кайтарат.','Drag or use arrow keys to orbit. Use + and − to zoom, Home to reset.')
   const names=[L('Фасад','Фасад','Front panel'),L('Корпус','Корпус','Case'),L('Фурнитура','Фурнитура','Hardware'),L('Полки','Текчелер','Shelves')]
   explanations.forEach((b,i)=>b.textContent=names[i])
   note.textContent=w?L('Снимите двери, чтобы выдвинуть ящики и рассмотреть направляющие.','Суурмаларды жана багыттагычтарды көрүү үчүн эшиктерди жашырыңыз.','Use X-ray to pull out drawers and inspect the runners.'):L('Нажмите «Разобрать», затем выберите деталь на модели.','«Бөлүү» баскычын басып, моделден деталды тандаңыз.','Explode the kitchen, then select a part on the model.')
   ledTitle.textContent=L('Яркость LED','LED жарыктыгы','LED intensity')
   brightness.value=d.level;power.textContent=d.level+'%'
   tempTitle.textContent=L('Оттенок света','Жарыктын өңү','Light colour')
   ambient.textContent=describe(d)
   accuracy.textContent=L('Свет и блики показаны приблизительно. Значок солнца включает и выключает LED.','Жарык менен чагылуу болжолдуу. Күн белгиси LED жарыгын күйгүзөт жана өчүрөт.','Light and reflections are approximate. The sun switches the LEDs on or off.')
   hint.textContent=L('Перемещайте блик по образцу пальцем или стрелками.','Жарыкты үлгүдө манжа же жебелер менен жылдырыңыз.','Move the highlight by touch or with arrow keys.')
   disclaimer.textContent=L('Цвет условный. Наличие и стоимость уточняются отдельно.','Түс болжолдуу. Бар-жогу жана баасы өзүнчө такталат.','Approximate colours. Confirm availability and price separately.')
   options.forEach((o,i)=>{
    const value=o.value||['1918L','1917L'][i]
    o.replaceChildren(...menu().map(f=>new Option('AB'[i]+' · '+f.title,f.id)))
    o.value=value
    o.setAttribute('aria-label',tabs[2].textContent+' · '+'AB'[i])
    apply[i].textContent=L('Применить','Колдонуу','Apply')+' '+'AB'[i]
   })
   if(fallback){
    view.querySelector('svg')?.remove()
    if(s.plan)view.append(s.planGraphic())
    if(live)choose(2)
   }
   if(d.compare)updatePair()
  }
  const tip=button(el,'part-tip',()=>d.explain(null))
  tip.hidden=true
  tip.setAttribute('aria-live','polite')
  d.explain=role=>{
   tip.hidden=!role
   if(!role)return
   const text={
    front:L('Фасад закрывает корпус. Цвет и блеск меняются в разделе A/B.','Фасад корпусту жабат. Түс менен жылтыракты A/B бөлүмүнөн тандаңыз.','The front covers the cabinet. Try colour and sheen in A/B.'),
    runner:L('Фурнитура помогает открывать фасады и перемещать ящики.','Фурнитура эшиктерди ачып, суурмаларды жылдырууга жардам берет.','Hardware supports door movement and drawer travel.'),
    shelf:L('Горизонтальные панели разделяют объём и служат опорой.','Туурасынан коюлган тактайлар мейкиндикти бөлүп, таяныч болот.','Horizontal panels divide space and support loads.'),
    case:L('Боковины и задняя стенка задают форму корпуса.','Каптал жана арткы тактайлар корпустун формасын берет.','Side and back panels define the cabinet shape.')
   }
   tip.textContent=text[role]+'  ×'
  }
  d.paintTour=paint
  choose(0)
 }
 return {mount,valid,describe}
})()
