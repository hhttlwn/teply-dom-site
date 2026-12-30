// All examples resolve to controls already supported by the two studios.
const Cinema=(()=>{
 const $=sel=>document.querySelector(sel)
 const L=(ru,ky,en)=>({ru,ky,en})[document.documentElement.lang]||ru
 function translate(ky,en){
  const labels=[
   ['Шоурум','Шоурум','Showroom'],['Мебель','Эмерек','Furniture'],['по вашей мерке','өз өлчөмүңүздө','made to fit'],
   ['Как собирается кухня','Ашкана кантип чогултулат','Watch the kitchen come together'],
   ['Сборка кухни','Ашкананы чогултуу','Kitchen assembly'],['Пропустить ↓','Өткөрүү ↓','Skip ↓'],
   ['Кухня с выдвижными ящиками, духовкой и навесными шкафами','Суурмалары, меши жана асма шкафтары бар ашкана','Kitchen with drawers, oven and wall cabinets'],
   ['Столешница','Үстөл тактайы','Worktop'],['Свет','Жарык','Lighting'],
   ['Виртуальный шоурум','Виртуалдык шоурум','Virtual showroom'],['До и после','Мурда жана кийин','Before & after'],
   ['Эскиз интерьера без точного масштаба. Передвиньте разделитель, чтобы увидеть пустую комнату.','Бөлмөнүн эскизи так масштабда эмес. Бош бөлмөнү көрүү үчүн сызыкты жылдырыңыз.','Slide the divider to reveal the empty room. This illustration is not to scale.'],
   ['Время суток','Күндүн маалы','Time of day'],['День','Күндүз','Day'],['Ночь','Түн','Night'],
   ['Кухня в интерьере','Бөлмөдөгү ашкана','Kitchen in the room'],['Доля пустой комнаты','Бош бөлмөнүн үлүшү','Empty room percentage'],
   ['Без мебели','Эмерексиз','Empty'],['С мебелью','Эмерек менен','Furnished'],
   ['Стиль интерьера','Интерьердин стили','Interior style'],['Уют','Жайлуулук','Cosy'],['Люкс','Люкс','Luxury'],
   ['Идея из каталога','Каталогдон идея','Catalogue inspiration'],
   ['Настроить в 3D ↗','3D режиминде өзгөртүү ↗','Customise in 3D ↗'],
   ['Модель в 3D передаёт стиль приблизительно. Материалы и цену уточните у мастера.','3D модель стилди болжолдуу көрсөтөт. Материалдарды жана бааны устадан тактаңыз.','The 3D model approximates the style. Confirm materials and pricing with the maker.'],
   ['Выбрать идею','Идея тандоо','Choose a concept'],['Подобрать фасад','Фасад тандоо','Pick a finish'],['Связаться','Байланышуу','Get in touch']
  ]
  for(const [key,k,e] of labels){ky[key]=k;en[key]=e}
 }
 const kitchen=(color,layout='straight',extra={},design='classic',size=layout==='u'?5.4:layout==='corner'?4.5:3)=>({color,extra,layout,design,size})
 const closet=(color,width=180,extra={},sliding=false,inside=false)=>({color,width,extra,sliding,inside})
 const examples={
  'kitchen-terracotta':kitchen(3,'corner',{carcass:'ivory'}),
  'kitchen-white-oak-island':kitchen(1,'straight',{carcass:'oak',handle:'profile'},'tech',4.2),
  'mono-beige-kitchen':kitchen(1,'straight',{decor:'U702',carcass:'linen',surface:'matte'}),
  'mono-black-kitchen':kitchen(4,'straight',{surface:'matte',countertop:'graphite',upper:'open'},'tech'),
  'kitchen-industrial':kitchen(4,'corner',{carcass:'oak',handle:'black'},'tech'),
  'kitchen-blue-shaker':kitchen(4,'straight',{countertop:'marble'}),
  'kitchen-warm-beige':kitchen(1,'straight',{decor:'U702',countertop:'oak'}),
  'kitchen-black-wood':kitchen(3,'straight',{carcass:'graphite',handle:'profile',countertop:'graphite'},'tech',4.2),
  'kitchen-compact-cream':kitchen(1,'straight',{},'classic',2.4),
  'kitchen-basic-white':kitchen(1,'straight',{handle:'black'}),
  'kitchen-two-tone':kitchen(2,'straight',{carcass:'ivory'}),
  'kitchen-white-black':kitchen(1,'corner',{handle:'black',countertop:'graphite'}),
  'kitchen-white-acrylic':kitchen(1,'straight',{surface:'gloss'}),
  'kitchen-laminate-grey':kitchen(4,'corner',{carcass:'ivory'}),
  'kitchen-graphite-walnut':kitchen(4,'straight',{carcass:'walnut',countertop:'graphite'},'tech',3.6),
  'kitchen-ivory-classic':kitchen(1,'corner',{countertop:'marble'}),
  'kitchen-nordic-oak':kitchen(0,'corner',{carcass:'ivory'}),
  'kitchen-cappuccino-gloss':kitchen(1,'u',{decor:'1917L',surface:'gloss'}),
  'kitchen-olive-island':kitchen(2,'straight',{carcass:'walnut',handle:'black'},'tech',4.2),
  'mono-milk-wardrobe':closet(1,180,{handle:'profile'}),
  'walk-in-graphite':closet(4,300,{},false,true),
  'wardrobe-blue':closet(4,180,{handle:'black'}),
  'mono-graphite-wardrobe':closet(4,240,{handle:'profile'}),
  'walk-in-white':closet(1,240,{},false,true),
  'wardrobe-classic-dark':closet(2,180,{surface:'matte'}),
  'wardrobe-open-dressing':closet(0,360,{},false,true),
  'wardrobe-corner':closet(1,240,{carcass:'oak'}),
  'wardrobe-minimal':closet(1,240,{decor:'U702',handle:'profile'}),
  'wardrobe-sliding-white':closet(1,270,{handle:'black'},true),
  'wardrobe-sliding':closet(0,270,{},true),
  'wardrobe-modern-led':closet(4,240,{carcass:'walnut'}),
  'wardrobe-budget-white':closet(1),
  'wardrobe-budget-oak':closet(0,240),
  'wardrobe-classic':closet(1,200,{surface:'matte'})
 }
 const slug=m=>m.image.replace(/\.webp$/,'')
 function resolve(m){
  const wardrobe=m.category==='wardrobe',key=slug(m)
  const ex=Object.hasOwn(examples,key)?examples[key]:null
  if(!m.options&&!ex)return null
  const options=m.options||(wardrobe?{
   'wardrobe-type':ex.sliding?'sliding':'hinged','wardrobe-width':ex.width,'wardrobe-height':230,filling:'standard'
  }:{design:ex.design,layout:ex.layout,'kitchen-length':ex.size,'kitchen-package':m.segment==='budget'?'economy':'recommended'})
  return {wardrobe,options:wardrobe?options:{led:'warm',...options},extra:ex?.extra||{},color:ex?.color??m.color,
   inside:!!ex?.inside,evening:false,open:wardrobe&&(!!ex?.inside||!ex&&options['wardrobe-type']==='hinged')}
 }
 function link(a,m,open,viewer){
  const preset=resolve(m)
  a.hidden=!preset
  if(!preset){a.removeAttribute('href');a.onclick=null;return}
  const url=new URL(location.href)
  url.search=new URLSearchParams({idea:slug(m),lang:document.documentElement.lang})
  url.hash=preset.wardrobe?'wardrobe':'calculator'
  a.href=url.href
  a.textContent=viewer?'3D ↗':L('Похожая модель в 3D ↗','Окшош модель 3D форматында ↗','Similar model in 3D ↗')
  a.setAttribute('aria-label',L('Похожая модель в 3D','Окшош модель 3D форматында','Similar model in 3D')+' · '+L(...m.name))
  a.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   viewer?.close('preset')
   open(preset)
   if(location.protocol!=='file:')history.pushState(null,'',url)
   $(url.hash).scrollIntoView()
  }
 }
 function idea(){
  if(location.search.length>1201)return
  const q=new URLSearchParams(location.search)
  if(q.has('model')||q.getAll('idea').length!==1)return
  const m=window.jampoModels.find(item=>slug(item)===q.get('idea'))
  return m&&resolve(m)
 }
 function start({rates,openPreset,gallery,minimal}){
  addEventListener('popstate',()=>{
   const preset=idea()
   if(preset&&location.hash===(preset.wardrobe?'#wardrobe':'#calculator'))openPreset(preset)
  })
  const photos=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
    e.target.classList.add('near')
    photos.unobserve(e.target)
   }
  },{rootMargin:'700px'})
  photos.observe($('#collection'));photos.observe($('#request'))
  const film=$('#assembly'),screen=$('.screen'),room=$('#showroom')
  const steps=[...film.querySelectorAll('button')],points=[.29,.46,.715,.84,1]
  const demo={mood:0,night:0,acrylic:0},range=$('.threshold input'),reference=$('.reference')
  const ideas=['kitchen-nordic-oak','kitchen-white-acrylic','kitchen-graphite-walnut'].map(id=>window.jampoModels.find(m=>slug(m)===id))
  const manual=matchMedia('(max-height: 540px)')
  const isManual=()=>minimal.matches||manual.matches
  let selected=4,paint,frame,visible=false,shown=false,loading=false
  function queue(){if(!frame)frame=requestAnimationFrame(render)}
  function render(){
   frame=0
   if(!paint)return
   if(visible){
    const distance=film.offsetHeight-screen.offsetHeight
    const t=isManual()?points[selected]:Math.max(0,Math.min(1,(parseFloat(getComputedStyle(screen).top)-film.getBoundingClientRect().top)/Math.max(1,distance)))
    const at=points.findIndex((v,i)=>t<=(v+(points[i+1]??1))/2)
    steps.forEach((b,i)=>b.setAttribute('aria-pressed',i===at))
    film.style.setProperty('--progress',t*100+'%')
    paint(film.querySelector('canvas'),{t,mood:0,night:0,acrylic:0})
   }
   if(shown)paint($('.threshold canvas[role]'),{...demo,t:.84})
  }
  function unavailable(){
   film.hidden=true
   room.querySelector('.room-view').hidden=true
   room.querySelector('.room-title p').hidden=true
   room.querySelector('h2').textContent=L('Отделка кухни','Ашкананын жасалгасы','Kitchen finishes')
   room.classList.add('offline')
   $('.film-link').hidden=true
  }
  const observer=new IntersectionObserver(async entries=>{
   for(const entry of entries){
    if(entry.target===film)visible=entry.isIntersecting
    else shown=entry.isIntersecting
   }
   if((visible||shown)&&!loading){
    loading=true
    try{paint=(await import('./interior.js')).paint}
    catch{unavailable()}
   }
   queue()
  },{rootMargin:'0px'})
  if(!film.querySelector('canvas').getContext('2d'))unavailable()
  else{observer.observe(film);observer.observe(room)}
  const resize=new ResizeObserver(queue)
  resize.observe(screen);resize.observe($('.threshold'))
  addEventListener('scroll',()=>{if(visible&&!isManual())queue()},{passive:true})
  minimal.addEventListener('change',queue)
  manual.addEventListener('change',queue)
  steps.forEach((b,i)=>b.onclick=()=>{
   selected=i
   if(isManual())queue()
   else scrollTo({top:scrollY+film.getBoundingClientRect().top-parseFloat(getComputedStyle(screen).top)+points[i]*(film.offsetHeight-screen.offsetHeight),behavior:'smooth'})
  })
  function divide(value){
   range.value=value
   $('.threshold').style.setProperty('--edge',value+'%')
   range.setAttribute('aria-valuetext',value+'% '+L('без мебели','эмерексиз','empty'))
  }
  range.oninput=()=>divide(range.value)
  $('.endpoints button').onclick=()=>divide(100)
  $('.endpoints button:last-child').onclick=()=>divide(0)
  function label(){
   const m=ideas[demo.mood]
   reference.querySelector('img').src=m.thumb
   reference.querySelector('strong').textContent=L(...m.name)
   const r=demo.acrylic?rates.recommended:rates.economy
   $('.comparison-note').textContent=L(r.detail,r.detailKy,r.detailEn)
   divide(range.value)
   queue()
  }
  reference.onclick=()=>gallery(ideas,ideas[demo.mood],reference)
  for(const [sel,key] of [['.time-choice','night'],['.packages','acrylic'],['.moods','mood']]){
   const buttons=[...document.querySelectorAll(sel+' button')]
   buttons.forEach((b,i)=>b.onclick=()=>{
    demo[key]=i
    buttons.forEach(node=>node.setAttribute('aria-pressed',node===b))
    if(+range.value>80)divide(15)
    label()
    if(!minimal.matches) $('.threshold canvas[role]').animate([{opacity:.72},{opacity:1}],{duration:300,easing:'ease-out'})
   })
  }
  label()
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  $('.configure').onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   const preset=resolve(ideas[demo.mood])
   Object.assign(preset.options,{layout:'straight','kitchen-length':3,'kitchen-package':demo.acrylic?'recommended':'economy',design:'classic'})
   preset.extra=demo.mood===2?{carcass:'walnut',countertop:'graphite'}:{}
   preset.evening=!!demo.night
   openPreset(preset)
   if(location.protocol!=='file:')history.pushState(null,'',location.pathname+'#calculator')
   $('#calculator').scrollIntoView()
  }
 }
 return {start,link,translate,idea,resolve}
})()
