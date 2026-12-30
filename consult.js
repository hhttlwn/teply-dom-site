// Local room analysis. Only a catalogue finish may leave this dialog.
const Consultation=(()=>{
 const $=s=>document.querySelector(s)
 const L=(ru,ky,en)=>({ru,ky,en})[document.documentElement.lang]||ru
 const el=(parent,tag,text,cls)=>{
  const a=document.createElement(tag)
  if(text!=null)a.textContent=text
  if(cls)a.className=cls
  parent.append(a)
  return a
 }
 function button(parent,text,fn,cls){
  const b=el(parent,'button',text,cls)
  b.type='button'
  b.onclick=fn
  return b
 }
 // Inspect dimensions before handing compressed bytes to the browser.
 function dimensions(v,type){
  const ascii=(i,n)=>String.fromCharCode(...new Uint8Array(v.buffer,i,n))
  if(type==='image/png'&&v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&v.getUint32(8)===13&&ascii(12,4)==='IHDR'){
   for(let i=33;i+8<=v.byteLength;i+=12+v.getUint32(i)){
    if(ascii(i+4,4)==='acTL')throw Error()
    if(ascii(i+4,4)==='IDAT')return [v.getUint32(16),v.getUint32(20)]
   }
  }
  if(type==='image/jpeg'&&v.getUint16(0)===0xffd8){
   for(let i=2;i+9<=v.byteLength&&v.getUint8(i)===255;){
    while(v.getUint8(i)===255)i++
    const tag=v.getUint8(i++),n=v.getUint16(i)
    if(n<2||tag===218||tag===217)break
    if([192,193,194].includes(tag)&&n>=8)return [v.getUint16(i+5),v.getUint16(i+3)]
    i+=n
   }
  }
  if(type==='image/webp'&&ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP'){
   let canvas
   for(let i=12,n;i+8<=v.byteLength;i+=8+n+(n%2)){
    n=v.getUint32(i+4,true)
    const kind=ascii(i,4),p=i+8
    let size
    if(kind==='VP8X'){
     if(n!==10||v.getUint8(p)&2)throw Error()
     canvas=[1+(v.getUint32(p+3,true)>>>8),1+(v.getUint32(p+6,true)>>>8)]
    }else if(kind==='VP8 ')size=[v.getUint16(p+6,true)&16383,v.getUint16(p+8,true)&16383]
    else if(kind==='VP8L'){
     const bits=v.getUint32(p+1,true)
     size=[1+(bits&16383),1+((bits>>>14)&16383)]
    }
    if(size){
     if(canvas&&String(canvas)!==String(size))throw Error()
     return size
    }
   }
  }
  throw Error()
 }
 async function decode(f,current){
  if(!f.size||f.size>12*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error()
  const [w,h]=dimensions(new DataView(await f.slice(0,1048576).arrayBuffer()),f.type)
  if(!current()||!w||!h||Math.max(w,h)>8192||w*h>24000000)throw Error()
  const image=await createImageBitmap(f,{imageOrientation:'from-image'})
  try{
   if(!current()||image.width*image.height!==w*h)throw Error()
   const c=document.createElement('canvas'),ratio=Math.min(1,1440/Math.max(w,h))
   c.width=Math.max(1,Math.round(image.width*ratio))
   c.height=Math.max(1,Math.round(image.height*ratio))
   c.getContext('2d').drawImage(image,0,0,c.width,c.height)
   return c
  }finally{image.close()}
 }
 const distance=(a,b)=>2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2
 function tones(source){
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=c.height=80
  ctx.drawImage(source,0,0,80,80)
  const data=ctx.getImageData(0,0,80,80).data,bins=new Map()
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<128)continue
   const key=(data[i]>>5)*64+(data[i+1]>>5)*8+(data[i+2]>>5)
   const bin=bins.get(key)||[0,0,0,0]
   for(let j=0;j<3;j++)bin[j]+=data[i+j]
   bin[3]++
   bins.set(key,bin)
  }
  const result=[]
  for(const bin of [...bins.values()].sort((a,b)=>b[3]-a[3])){
   const rgb=bin.slice(0,3).map(v=>Math.round(v/bin[3]))
   if(result.every(a=>distance(a,rgb)>10500))result.push(rgb)
   if(result.length===3)break
  }
  return result
 }
 function match(source,finishes,title,apply){
  const area=$('.tone-match')
  area.replaceChildren()
  const colors=tones(source)
  if(!colors.length)throw Error()
  el(area,'h3',L('Из комнаты в палитру','Бөлмөнүн түстөрү','Your room palette'))
  el(area,'p',L('Слева — частые оттенки фото, справа — ближайшие образцы. Свет и экран искажают цвет. Сверьте его и наличие с мастером.','Солдо сүрөттөгү негизги түстөр, оңдо окшош үлгүлөр. Жарык жана экран түстү өзгөртөт. Түсүн жана бар-жогун устадан тактаңыз.','Photo tones on the left, closest samples on the right. Light and screens affect colour. Confirm physical samples and availability.'))
  for(const rgb of colors){
   const score=d=>distance(rgb,d.color.slice(1).match(/../g).map(x=>parseInt(x,16)))
   const nearest=finishes.reduce((a,b)=>score(a)<=score(b)?a:b)
   const row=el(area,'div',null,'tone')
   const chip=el(row,'i')
   chip.style.background='linear-gradient(90deg,rgb('+rgb.join(',')+') 50%,'+nearest.color+' 50%)'
   const options=el(row,'div')
   for(const d of finishes.filter(d=>d.color===nearest.color)){
    const b=button(options,title(d)+' ↗',()=>apply(d))
    b.setAttribute('aria-label',L('На фасад','Фасадга колдонуу','Apply to fronts')+' · '+title(d))
   }
  }
  el(area,'p',L('Выберите образец, чтобы применить его к фасаду и закрыть фото.','Үлгүнү тандасаңыз, ал фасадга колдонулуп, сүрөт жабылат.','Choose a sample to apply it to the fronts and close the photo.'))
 }

 function mount({rates,wardrobeRates,studios,openPreset,refresh,requestForm,updateOtherFurnitureField,fmt}){
  const root=$('#brief'),key='jampo:brief:1'
  const studio=w=>studios[w?0:1]
  const unit=w=>studio(w).el.closest('.studio')
  const blank=()=>({x:'',y:'',budget:'',style:'modern',storage:'base',light:'warm',handle:'base',door:'hinged',checks:0})
  const drafts=[blank(),blank()]
  let w=false,step=0,selected=0,status='',lastDraft='',lastSize=''
  const state=()=>drafts[+w]
  const inputs=ward=>ward?[$('#wardrobe-width'),$('#wardrobe-height')]:[$('#kitchen-length')]
  function number(value,field,ward){
   return typeof value==='string'&&(ward?/^\d{1,3}$/:/^\d{1,2}([.,]\d)?$/).test(value)&&
    +value.replace(',','.')>=+field.dataset.min&&+value.replace(',','.')<=+field.dataset.max
  }
  const budgetOk=v=>typeof v==='string'&&(!v||/^[1-9]\d{0,7}$/.test(v))
  const available=ward=>window.jampoModels.filter(m=>m.category===(ward?'wardrobe':'kitchen')&&m.kind!=='dressing'&&Cinema.resolve(m))
  const allowed=(sel,v)=>[...$(sel).options].some(o=>o.value===v)
  function valid(d,ward){
   return d&&inputs(ward).every((field,i)=>number(i?d.y:d.x,field,ward))&&budgetOk(d.budget)&&
    available(ward).some(m=>m.style===d.style)&&allowed('#led',d.light)&&allowed('.handle',d.handle)&&
    allowed('#wardrobe-type',d.door)&&(d.storage==='base'||allowed(ward?'#filling':'.storage',d.storage))&&
    Number.isInteger(d.checks)&&d.checks>=0&&d.checks<32
  }
  try{
   const raw=localStorage.getItem(key)
   if(raw&&raw.length<1100){
    const saved=JSON.parse(raw)
    for(const i of [0,1]){
     const data=saved?.[i]
     if(valid(data,!!i)){
      for(const k of Object.keys(blank()))if(k!=='y'||i)drafts[i][k]=data[k]
      if(saved.active===i)w=!!i
     }
    }
   }
  }catch{}
  const label=(sel,v)=>[...$(sel).options].find(o=>o.value===v)?.textContent
  const cat=ward=>ward?L('Шкаф','Шкаф','Wardrobe'):L('Кухня','Ашкана','Kitchen')
  const title=()=>L('Подбор мебели','Эмерек тандоо','Furniture guide')
  const checks=()=>[
   w?L('Измерьте нишу внизу, посередине и вверху. Запишите меньшую ширину.','Оюктун туурасын астынан, ортосунан жана үстүнөн өлчөп, эң кичинесин жазыңыз.','Measure the recess at the bottom, middle and top. Record the smallest width.'):
    L('Измерьте каждую стену на трёх высотах. Отметьте углы и выступы.','Ар бир дубалды үч бийиктикте өлчөңүз. Бурчтарды жана чыгып турган жерлерди белгилеңиз.','Measure each wall at three heights. Mark corners and projections.'),
   w?L('Сравните высоту по краям и в центре. Проверьте глубину и плинтус.','Бийиктикти эки четинен жана ортосунан салыштырыңыз. Тереңдикти жана плинтусту текшериңиз.','Compare heights at both ends and the centre. Check depth and skirting.'):
    L('Запишите высоту потолка, подоконника и размеры техники.','Шыптын, терезе текчесинин бийиктигин жана техниканын өлчөмүн жазыңыз.','Record ceiling and sill heights and appliance dimensions.'),
   L('Проверьте проход при открытых дверях, окнах и ящиках.','Эшиктер, терезелер жана суурмалар ачылганда өтмөктү текшериңиз.','Check clearance with doors, windows and drawers open.'),
   L('Отметьте розетки и трубы. Укажите расстояния от пола и угла.','Розеткаларды жана түтүктөрдү белгилеңиз. Полдон жана бурчтан аралыкты жазыңыз.','Mark sockets and pipes with distances from the floor and corner.'),
   w?L('Измерьте длинную одежду и коробки для полок.','Узун кийимдерди жана текчеге коюлуучу кутуларды өлчөңүз.','Measure long garments and storage boxes.'):
    L('Проверьте место для посуды, запасов и сортировки отходов.','Идиштерге, азыктарга жана таштандыны бөлүүгө орун текшериңиз.','Allow space for dishes, pantry items and recycling.')
  ]
  const topics=()=>[L('Стены','Дубалдар','Walls'),w?L('Высота','Бийиктик','Height'):L('Техника','Техника','Appliances'),L('Проход','Өтмөк','Clearance'),L('Коммуникации','Түтүктөр, электр','Utilities'),L('Хранение','Сактоо','Storage')]
  const storageLabels=()=>w?[['base',L('Разные вещи','Ар түрдүү буюмдар','Mixed storage')],['shelves',L('Складываю вещи','Кийимди бүктөйм','Mostly folded')],['rail',L('Вешаю одежду','Кийимди илем','Mostly hanging')]]:
   [['base',L('Смешанное','Аралаш','Mixed storage')],['drawers',L('Часто готовлю · ящики','Көп тамак жасайм · суурмалар','Frequent cooking · drawers')],['doors',L('Запасы · дверцы','Азык-түлүк · эшиктер','Pantry · doors')]]
  const som=()=>L('сом','сом','som')
  const size=d=>w?d.x+' × '+d.y+' '+L('см','см','cm'):d.x+' '+L('пог. м','м','linear m')
  function result(d){
   const amount=w?+d.x*d.y/10000:+d.x.replace(',','.')
   const pack=d.budget&&+d.budget>=amount*rates.recommended.min?'recommended':'economy'
   const rate=w?wardrobeRates[d.door]:rates[pack]
   const money=w?'$':som()
   const range=[rate.min,rate.max].map(n=>fmt.format(Math.round(n*amount))).join('–')+' '+money
   const base=label(w?'#wardrobe-type':'#kitchen-package',w?d.door:pack)
   const low=d.budget&&+d.budget<Math.round(amount*rate.min)
   const segment=low||(!w&&pack==='economy'&&d.budget)?'budget':'midrange'
   const score=m=>{
    const p=Cinema.resolve(m),v=p.options
    const span=+v[w?'wardrobe-width':'kitchen-length']
    const gap=Math.abs(Math.log(span/(w?+d.x:amount)))
    const matchLight=d.light==='cool'&&p.color===4||d.light==='warm'&&[0,1].includes(p.color)
    return (m.segment===segment?3:0)+(p.extra.handle===d.handle?1:0)+(matchLight ? 0.35 : 0)
     +(p.inside&&d.storage!=='base'?1:0)-gap
   }
   const styled=available(w).filter(m=>m.style===d.style&&(amount<=3||m.image!=='kitchen-compact-cream.webp'))
   const matching=w?styled.filter(m=>Cinema.resolve(m).options['wardrobe-type']===d.door):styled
   const pool=matching.length?matching:styled
   const modest=pool.filter(m=>m.segment!=='premium')
   const ideas=(d.budget&&modest.length?modest:pool).sort((a,b)=>score(b)-score(a)).slice(0,2)
   return {ideas,pack,base,range,low,adapt:!matching.length}
  }
  function go(n){
   step=n;selected=0;status='';render()
   root.querySelector('h3').focus({preventScroll:true})
   root.scrollIntoView({block:'start'})
  }
  const entries=[]
  for(const ward of [false,true]){
   const entry=unit(ward).querySelector('.bp-entry')
   entries.push(button(entry,'',()=>{
    w=ward
    const d=state(),s=studio(w).data
    if(s.valid){
     const x=String(w?s.width:s.length),y=w?String(s.height):''
     if(+x!==+d.x.replace(',','.')||y!==d.y)d.checks=0
     Object.assign(d,{x,y,door:w?s.kind:'hinged'})
    }
    go(s.valid&&valid(d,ward)?2:0)
   },'brief-jump'))
  }
  function render(){
   const d=state()
   entries.forEach(b=>b.textContent=L('Чек-лист замера','Өлчөө тизмеси','Measurement checklist')+' ↘')
   document.querySelectorAll('.brief-link').forEach(a=>a.textContent=title())
   document.querySelectorAll('.studio .try').forEach(b=>b.textContent=L('Фото комнаты и оттенки','Бөлмө сүрөтү жана түстөр','Room photo & colours'))
   $('.file-box span').textContent=L('Выбрать фото и подобрать оттенки','Сүрөт жана түстөрдү тандоо','Choose photo & match colours')
   $('.room-limit').textContent=L('До 24 Мп · сторона до 8192 пикселей · без анимации','24 Мп чейин · капталы 8192 пикселге чейин · анимациясыз','Up to 24 MP · 8192 px per side · still images only')
   root.replaceChildren()
   const left=el(root,'div',null,'brief-cover')
   const img=el(left,'img')
   img.alt='';img.loading='lazy'
   if(matchMedia('(min-width:901px)').matches)img.src=w?'wardrobe-modern-led.webp':'kitchen-warm-beige.webp'
   else img.src=w?'wardrobe-modern-led-690.webp':'kitchen-warm-beige-690.webp'
   const caption=el(left,'div')
   el(caption,'span','JAMPO   /   0'+(step+1)+' — 04')
   el(caption,'h2',title())
   const bar=el(caption,'div',null,'brief-progress')
   for(let i=0;i<4;i++)el(bar,'i',null,i<=step?'done':'')
   const main=el(root,'div',null,'brief-body')
   const heads=[L('Что будем создавать?','Эмне жасайбыз?','What are we making?'),L('Стиль и привычки','Стиль жана адаттар','Style & routines'),L('Проверка замеров','Өлчөмдөрдү текшерүү','Measurement checklist'),L('Ваш подбор','Сиздин тандооңуз','Your shortlist')]
   el(main,'h3',heads[step]).tabIndex=-1
   const grid=el(main,'div',null,'brief-grid')
   const group=(name,text)=>{
    const box=el(grid,'label')
    el(box,'span',text)
    const input=el(box,name)
    return input
   }
   function select(k,text,options){
    const input=group('select',text)
    input.id='brief-'+k
    for(const [value,name] of options)input.add(new Option(name,value))
    input.value=d[k]
    input.onchange=()=>d[k]=input.value
   }
   const options=sel=>[...$(sel).options].map(o=>[o.value,o.textContent])
   const fields=[]
   function field(k,text,source){
    const input=group('input',text)
    fields.push(input)
    input.id='brief-'+k;input.inputMode=source&&!w?'decimal':'numeric'
    input.maxLength=source?5:8;input.value=d[k]
    input.oninput=()=>{
     if(source&&input.value!==d[k])d.checks=0
     d[k]=input.value
     input.removeAttribute('aria-invalid')
    }
    input.check=()=>source?number(input.value,source,w):budgetOk(input.value)
   }
   if(!step){
    const buttons=el(grid,'div',null,'brief-tabs')
    for(const ward of [false,true]){
     const b=button(buttons,cat(ward),()=>{w=ward;status='';render();root.querySelector('[aria-pressed=true]').focus({preventScroll:true})})
     b.setAttribute('aria-pressed',String(w===ward))
    }
    for(const [i,input] of inputs(w).entries()){
     const desc=w?(i?L('Высота','Бийиктик','Height'):L('Ширина','Туурасы','Width')):L('Длина кухни','Узундугу','Total length')
     field(i?'y':'x',desc+' · '+input.dataset.min+'–'+input.dataset.max+' '+(w?L('см','см','cm'):L('м','м','m')),input)
    }
    if(w)select('door',L('Двери','Эшиктер','Doors'),options('#wardrobe-type'))
    field('budget',L('Бюджет до','Бюджет чеги','Budget up to')+' · '+(w?'$':som()))
    el(main,'p',L('Бюджет можно пропустить. Введите целую сумму без пробелов.','Бюджет милдеттүү эмес. Бүтүн сумманы боштуксуз жазыңыз.','Budget is optional. Enter a whole amount without spaces.'))
   }
   if(step===1){
    select('style',L('Стиль','Стиль','Style'),options('#catalog-style').filter(([v])=>available(w).some(m=>m.style===v)))
    select('storage',topics()[4],storageLabels())
    select('light',L('Подсветка','Жарык','Lighting'),options('#led'))
    select('handle',L('Фурнитура','Фурнитура','Hardware'),options('.handle'))
   }

   if(step===2){
    const count=el(main,'p')
    count.setAttribute('role','status')
    const update=()=>count.textContent=cat(w)+' · '+size(d)+'   /   '+topics().filter((_,i)=>d.checks&(1<<i)).length+' / 5'
    update()
    for(const [i,text] of checks().entries()){
     const row=el(main,'label',null,'brief-check')
     const input=el(row,'input')
     input.type='checkbox';input.checked=!!(d.checks&(1<<i))
     input.onchange=()=>{d.checks^=1<<i;update()}
     el(row,'span',text)
    }
    el(main,'p',L('Можно продолжить без отметок. Перед изготовлением нужен профессиональный замер.','Белгисиз уланта аласыз. Жасоодон мурда адис өлчөшү керек.','You may skip these checks. Professional measurement is required before production.'))
   }
   const alert=el(main,'p',status,'brief-alert')
   alert.setAttribute('role','status')
   function check(){
    for(const input of fields)if(!input.check()){
     input.setAttribute('aria-invalid','true');input.focus()
     alert.textContent=L('Проверьте диапазон и формат. До десятых метра или целые сантиметры.','Чекти жана форматты текшериңиз. Метрди ондукка чейин же сантиметрди бүтүн жазыңыз.','Check range and format. Use tenths of a metre or whole centimetres.')
     return false
    }
    return valid(d,w)
   }
   if(step===3){
    const {ideas,pack,base,range,low,adapt}=result(d)
    const name=m=>L(...m.name)
    const parts=[label('#catalog-style',d.style),storageLabels().find(([v])=>v===d.storage)[1],label('#led',d.light)+' LED',
     L('Ручки','Туткалар','Handles')+' · '+label('.handle',d.handle)]
    el(main,'p',size(d)+' · '+parts.join(' · '))
    const cards=el(main,'div',null,'brief-ideas')
    for(const [i,m] of ideas.entries()){
     const b=button(cards,'',()=>{
      selected=i
      ;[...cards.children].forEach((node,index)=>node.setAttribute('aria-pressed',String(index===i)))
      summary.textContent=message()
     })
     b.setAttribute('aria-pressed',String(selected===i))
     const img=el(b,'img')
     img.alt='';img.src=m.thumb||m.image
     el(b,'span',name(m))
    }
    el(main,'strong',L('Базовый ориентир','Болжолдуу негизги баа','Base estimate')+' · '+base+' · '+range)
    if(adapt)el(main,'p',L('В этом стиле показаны другие двери. В эскизе применим ваш выбор.','Бул стилде башка эшиктер көрсөтүлгөн. Эскизде сиз тандаган эшиктер болот.','This style shows different doors. Your choice will be used in the sketch.'))
    if(low)el(main,'p',L('Бюджет ниже ориентира. Попросите подобрать более доступный вариант.','Бюджет болжолдонгон баадан төмөн. Арзаныраак вариант сураңыз.','Below the base estimate. Ask about lower-cost options.'))
    el(main,'p',L('Фото показывает стиль. Для выбранных деталей нужен индивидуальный расчёт, возможны варианты дешевле.','Сүрөт стилди көрсөтөт. Тандалган тетиктер өзүнчө эсептелет, арзаныраак варианттар болушу мүмкүн.','Images illustrate style. Your configuration needs a separate quote. Lower-cost options may be possible.'))
    function message(){
     const todo=topics().filter((_,i)=>!(d.checks&(1<<i)))
     return [name(ideas[selected]),...parts,base,d.budget&&L('Бюджет до ','Бюджет чеги ','Budget up to ')+d.budget+' '+(w?'$':som()),
      L('Замер','Өлчөө','Measurement')+' '+(5-todo.length)+'/5',todo.length&&L('Проверить','Текшерүү','Check')+': '+todo.join(', '),
      L('Нужны замер мастера и расчёт.','Адистин өлчөөсү жана баа эсеби керек.','Please measure on site and quote.')].filter(Boolean).join(' · ')
    }
    const preview=el(main,'details',null,'brief-review')
    el(preview,'summary',L('Черновик для мастера','Устага билдирүү','Review draft'))
    const summary=el(preview,'p',message(),'brief-summary')
    const tools=el(main,'div',null,'brief-tools')
    button(tools,L('В заявку WhatsApp','WhatsApp өтүнмөсүнө','Prepare WhatsApp draft')+' ↓',()=>{
     const f=requestForm.elements
     if((f.details.value&&f.details.value!==lastDraft)||(f.sizes.value&&f.sizes.value!==lastSize)||f.otherFurniture.value){
      if(!confirm(L('Заменить размеры и пожелания в заявке?','Өтүнмөдөгү өлчөмдөрдү жана каалоолорду алмаштырасызбы?','Replace the dimensions and preferences in your enquiry?')))return
     }
     f.type.value=w?'Шкаф':'Кухня';updateOtherFurnitureField()
     f.sizes.value=lastSize=size(d);f.details.value=lastDraft=message()
     f.details.focus({preventScroll:true})
     requestForm.scrollIntoView({block:'center'})
    },'brief-draft')
    button(tools,L('Настроить в 3D','3D режиминде өзгөртүү','Customise in 3D')+' ↗',()=>{
     const p=Cinema.resolve(ideas[selected])
     const options=w?{'wardrobe-width':d.x,'wardrobe-height':d.y,'wardrobe-type':d.door,filling:d.storage==='base'?'standard':d.storage}:
      {'kitchen-length':d.x.replace(',','.'),'kitchen-package':pack,led:d.light,layout:'straight'}
     const extra={...p.extra,handle:d.handle}
     if(!w)extra.storage=d.storage
     openPreset({...p,options:{...p.options,...options},extra,open:false,inside:false})
     studio(w).data.led=d.light
     refresh()
     if(location.protocol!=='file:')history.pushState(null,'',location.pathname+'#'+unit(w).id)
     unit(w).scrollIntoView({block:'start'})
    },'brief-open')
    el(main,'p',L('В 3D откроется новый эскиз по вашим размерам. Планировку и фото комнаты можно настроить там.','3D режиминде өлчөмдөрүңүз менен жаңы эскиз ачылат. Ал жерден планды жана бөлмө сүрөтүн тандаңыз.','Opens a new sketch with your measurements. Adjust the layout or try a room photo there.'))
   }
   const nav=el(main,'div',null,'brief-nav')
   if(step)button(nav,'← '+L('Назад','Артка','Back'),()=>go(step-1),'brief-back')
   if(step!==3)button(nav,(step===2?L('Подобрать','Тандоо','See matches'):L('Далее','Улантуу','Continue'))+' →',()=>{if(check())go(step+1)},'brief-next')
   main.append(alert)
   const actions=el(main,'div',null,'brief-save')
   button(actions,L('Сохранить на устройстве','Түзмөккө сактоо','Save on device'),()=>{
    if(!check())return
    try{
     let data
     try{data=JSON.parse(localStorage.getItem(key)?.slice(0,1100)||'null')}catch{}
     const saved={active:+w,[+w]:d}
     if(valid(data?.[+!w],!w))saved[+!w]=Object.fromEntries(Object.keys(blank()).map(k=>[k,k==='y'&&w?'':data[+!w][k]]))
     localStorage.setItem(key,JSON.stringify(saved))
     alert.textContent=L('Ответы и отметки сохранены в браузере.','Жооптор жана белгилер браузерде сакталды.','Answers and checks saved in this browser.')
    }catch{alert.textContent=L('Не удалось сохранить.','Сактоо мүмкүн эмес.','Could not save.')}
   })
   button(actions,L('Сбросить подбор','Тандоону тазалоо','Reset guide'),()=>{
    drafts[0]=blank();drafts[1]=blank()
    const f=requestForm.elements
    if(f.details.value===lastDraft)f.details.value=''
    if(f.sizes.value===lastSize)f.sizes.value=''
    go(0)
    try{localStorage.removeItem(key)}catch{$('.brief-alert').textContent=L('Проверьте хранилище браузера.','Браузер сактагычын текшериңиз.','Check browser storage.')}
   })
  }
  render()
  return render
 }
 return {mount,match,decode}
})()
