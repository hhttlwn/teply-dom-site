// All measurements are integer centimetres. Rows pack from the origin of each wall.
// v1 has a fixed header (envelope, layout/door index) and bounded numeric tuples.
const PlanStudio=(()=>{
 const L=(ru,ky,en)=>[ru,ky,en][{ru:0,ky:1,en:2}[document.documentElement.lang]??0]
 const cm=()=>L('см','см','cm')
 const title=w=>w?L('Секции шкафа','Шкафтын бөлүктөрү','Wardrobe sections'):L('План кухни','Ашкананын планы','Kitchen plan')
 const types=()=>[L('Тумба','Тумба','Base cabinet'),L('Мойка','Раковина','Sink'),L('Варочная панель','Бышыруу панели','Hob'),L('Холодильник','Муздаткыч','Fridge'),L('Пенал','Бийик шкаф','Tall unit'),drawers(),L('Карго','Азык-түлүк шкафы','Pantry')]
 const drawers=()=>L('Ящики','Суурмалар','Drawers')
 const shelves=()=>L('Полки','Текчелер','Shelves')
 const rods=()=>L('Штанги','Кийим илгичтер','Rails')
 const styles=()=>[L('Сплошные','Туюк','Solid'),L('Сетчатые','Тордуу','Mesh')]
 const wall=()=>L('Стена','Дубал','Wall')
 const section=w=>w?L('Секция','Бөлүк','Section'):L('Модуль','Модуль','Module')
 const caution=()=>L('Эскиз для обсуждения. Углы, зазоры и открывание показаны условно. Состав и цену уточним после замера, без обязательств.','Талкуулоо үчүн эскиз. Бурчтар, жылчыктар жана ачылуу шарттуу көрсөтүлгөн. Курамын жана баасын өлчөгөндөн кийин тактайбыз. Буйрутма милдеттүү эмес.','Concept sketch. Corners, clearances and opening paths are illustrative. Contents and price need a site measurement. No commitment.')
 const options=w=>w?['hinged','sliding']:['straight','corner','u']
 const mode=w=>document.getElementById(w?'wardrobe-type':'layout')
 const between=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
 const limits=[[30,120],[50,120],[60,100],[60,100],[40,100],[30,100],[20,80]]
 const letters='ABC'
 const sum=items=>items.reduce((a,r)=>a+r[0],0)
 const row=(p,i)=>p.items.filter(r=>r[2]===i)
 const capacity=(p,i)=>i?p.y-60:p.x-60*p.m
 const total=p=>sum(p.items)+(p.w?0:60*p.m)
 const dimensions=p=>p.w?[total(p),p.y]:[total(p)/100]
 function issue(p){
  const {w,x,y,m,items}=p
  if(!between(m,0,w?1:2)||!between(x,w?40:120,w?600:1200)||!between(y,w?50:120,w?350:1200)||items.length>(w?10:18))
   return L('Проверьте размеры и количество.','Өлчөмдөрдү жана санын текшериңиз.','Check dimensions and quantity.')
  if(!w&&x<60*m+30)return L('Стена A слишком короткая для углов и тумбы. Нужно 150 см.','Бурчтар жана тумба үчүн A дубалы кеминде 150 см болушу керек.','Wall A needs 150 cm for two corners and a base unit.')
  if(!items.length)return L('Добавьте хотя бы один элемент.','Кеминде бир элемент кошуңуз.','Add at least one item.')
  for(const [i,r] of items.entries()){
   const [a,b,c,d,e]=r
   const label=section(w)+' '+(i+1)+' · '
   if(w){
    if(r.length!==5||!between(a,30,120)||!between(b,0,10)||!between(c,0,1)||!between(d,0,5)||!between(e,0,2))
     return label+L('Проверьте значения в полях.','Маанилерди текшериңиз.','Check field limits.')
    const need=10+20*b+18*d+80*e
    if(need>y)return label+L('Наполнение не помещается. Нужна высота от ','Батпайт. Керектүү бийиктик ','Contents clash. Minimum height ')+need+' '+cm()
   }else if(r.length!==3||!between(b,0,6)||!between(c,0,m)||!between(a,...limits[b])||a%10)
    return label+L('Проверьте стену и ширину (шаг 10 см).','Дубалды жана туурасын текшериңиз (кадам 10 см).','Check wall and width (10 cm steps).')
  }
  if(w){
   if(total(p)>x)return L('Шкаф шире ниши на ','Шкаф оюктан кенен ','Wardrobe exceeds opening by ')+(total(p)-x)+' '+cm()
   if(total(p)<(m?100:40))return L('Минимальная ширина шкафа ','Шкафтын эң аз туурасы ','Minimum wardrobe width ')+(m?100:40)+' '+cm()
  }else{
   for(let i=0;i<=m;i++){
    const excess=sum(row(p,i))-capacity(p,i)
    if(excess>0)return wall()+' '+letters[i]+' · '+L('не хватает ','жетишпейт ','short by ')+excess+' '+cm()+(m?L(' с учётом угла',' бурчту эске алганда',' including corner clearance'):'')
   }
   if(!between(total(p),50,3000))return L('Общая длина 50–3000 см.','Жалпы узундук 50–3000 см.','Total length 50–3000 cm.')
  }
  return ''
 }
 function incomplete(p){
  if(!p.w)for(let i=0;i<=p.m;i++)if(!row(p,i).length)return L('Добавьте модуль на стену ','Дубалга модуль кошуңуз ','Add a module to wall ')+letters[i]
  return ''
 }
 function encode(p){
  return ['1',p.x,p.y,p.m,...p.items.map(r=>r.join('-'))].join('.')
 }
 function decode(raw,w,fields){
  if(typeof raw!=='string'||raw.length>300||!/^1\.[0-9.-]+$/.test(raw))return
  const [,x,y,m,...rows]=raw.split('.')
  const p={w,x:+x,y:+y,m:+m,items:rows.map(r=>r.split('-').map(Number))}
  if(issue(p)||incomplete(p)||encode(p)!==raw||fields[mode(w).id]!==options(w)[p.m])return
  if(w?+fields['wardrobe-width']!==total(p)||+fields['wardrobe-height']!==p.y||fields.filling!=='standard':
   +fields['kitchen-length']!==total(p)/100||['storage','pitch','appliance','upper'].some(k=>fields[k]!=='base'))return
  return p
 }
 function describe(p){
  const head=(p.w?L('Ниша','Оюк','Opening'):L('Комната','Бөлмө','Room'))+' '+p.x+' × '+p.y+' '+cm()
  if(p.w)return head+' · '+p.items.map(([a,b,c,d,e],i)=>(i+1)+') '+a+' '+cm()+' · '+[b?shelves()+' '+b+' ('+styles()[c]+')':'',d?drawers()+' '+d:'',e?rods()+' '+e:''].filter(Boolean).join(', ')).join(' / ')
  const runs=Array.from({length:p.m+1},(_,i)=>letters[i]+' · '+row(p,i).map(r=>(p.items.indexOf(r)+1)+') '+types()[r[1]]+' '+r[0]).join(', '))
  return [head,...runs,...(p.m?[L('Угол','Бурч','Corner')+' 60 × 60 '+cm()+' × '+p.m]:[])].join(' / ')
 }
 function element(parent,tag,cls,text){
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text!=null)el.textContent=text
  parent.append(el)
  return el
 }
 function button(parent,cls,text,fn){
  const b=element(parent,'button',cls,text)
  b.type='button';b.onclick=fn
  return b
 }
 // A starts at the left, B and C run outwards from the back wall.
 function placement({items,w,m,x,y}){
  const cursor=[!w&&m===2?60:0,60,60]
  return items.map(([a,b,c,d,e],i)=>{
   const side=w?0:c,pos=cursor[side]
   cursor[side]+=a
   return {i,side,u:side?(side===1?x-60:0):pos,v:side?pos:0,
    h:w?y:side?a:60,l:side?60:a,width:a,kind:b,mesh:c,boxes:d,rails:e}
  })
 }
 function itemName(p,i){
  const [a,b,c]=p.items[i]
  return (p.w?section(true):letters[c])+' '+(i+1)+' · '+(p.w?'':types()[b]+' ')+a+' '+cm()
 }
 function graphic(p,colors,selected=-1,closed=false,pick){
  const {x,y,m,w,items}=p
  function svg(parent,tag,props){
   const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
   for(const [key,value] of Object.entries(props))el.setAttribute(key,value)
   parent?.append(el)
   return el
  }
  const pic=svg(null,'svg',{viewBox:'0 0 560 360',role:'img','aria-label':describe(p)})
  const scale=Math.min(478/x,284/y),left=(560-x*scale)/2,top=(360-y*scale)/2
  const ink='#154a47',paper='#fffdf8',oak='#c99a67'
  const line=(x1,y1,x2,y2,stroke=ink,width=1)=>svg(pic,'line',{x1:left+x1*scale,y1:top+y1*scale,x2:left+x2*scale,y2:top+y2*scale,stroke,'stroke-width':width})
  const rect=(a,b,c,d,fill,stroke=ink,width=1)=>svg(pic,'rect',{x:left+a*scale,y:top+b*scale,width:c*scale,height:d*scale,fill,stroke,'stroke-width':width})
  function label(a,b,s,size=17,color=ink,angle=0){
   const x=left+a*scale,y=top+b*scale
   svg(pic,'text',{x,y,fill:color,'font-size':size,'text-anchor':'middle','dominant-baseline':'central',transform:'rotate('+angle+' '+x+' '+y+')'}).textContent=s
  }
  const dim=20/scale
  rect(0,0,x,y,paper,'#73928d',1.5)
  line(0,-dim,0,-dim/3);line(x,-dim,x,-dim/3)
  label(x/2,-dim,(w?'':'A   ')+x+' '+cm())
  label(x+dim,y/2,(!w&&m?'B   ':'')+y+' '+cm(),17,ink,90)
  if(!w&&m===2)label(-dim,y/2,'C   '+y+' '+cm(),17,ink,-90)
  if(!w)for(const a of [x-60,0].slice(0,m)){
   rect(a,0,60,60,'#e1d8c9')
   line(a,0,a+60,60);line(a+60,0,a,60)
  }
  const highlights=[]
  placement(p).forEach(({i,side,u,v,l,h,width:a,kind:b,mesh:c,boxes:d,rails:e})=>{
   if(w){
    rect(u,0,a,y,colors.body,ink,2)
    rect(u+2,3,a-4,y-6,closed?colors.face:colors.inner)
    if(closed){
     if(m)line(u+5,5,u+5,y-5,ink,2)
     else line(u+a-6,y*.42,u+a-6,y*.58,ink,2)
    }else{
     const gap=(y-8-18*d-80*e)/(b+1)
     for(let n=1;n<=b;n++){
      const shelf=line(u+2,4+n*gap,u+a-2,4+n*gap,ink,2)
      if(c)shelf.setAttribute('stroke-dasharray','4 2')
     }
     for(let n=0;n<d;n++){
      const t=y-4-(n+1)*18
      rect(u+2,t,a-4,18,colors.face);line(u+a*.4,t+5,u+a*.6,t+5,ink,2)
     }
     for(let n=0;n<e;n++){
      const t=y-4-18*d-(n+1)*80+4
      line(u+4,t,u+a-4,t,ink,3)
      const mid=u+a/2
      line(mid,t,mid,t+7);line(mid,t+7,u+6,t+17);line(mid,t+7,u+a-6,t+17);line(u+6,t+17,u+a-6,t+17)
     }
    }
    label(u+a/2,y+dim,i+1,Math.min(17,a*scale*.7))
   }else{
    rect(u,v,l,h,i===selected?ink:colors.face)
    const dark=i===selected||['#454849','#80543c','#71775e'].includes(colors.face)
    const fg=dark?paper:ink
    const ox=u+l/2,oy=v+h/2
    // Local plan symbols rotate with each run. Numbers match the keyboard list.
    const g=svg(pic,'g',{transform:'translate('+(left+ox*scale)+' '+(top+oy*scale)+') rotate('+[0,90,-90][side]+') scale('+scale+')',stroke:fg,'stroke-width':1.8,fill:'none'})
    const path=d=>svg(g,'path',{d})
    const box=(x,y,width,height,rx=0)=>svg(g,'rect',{x,y,width,height,rx})
    const circle=(cx,cy,r)=>svg(g,'circle',{cx,cy,r})
    const edge=a/2-4
    path('M'+(-edge)+' 25 H'+edge)
    if(b===1){
     box(-20,-15,40,32,5);circle(0,4,2.5);path('M0 -23 V-6')
    }else if(b===2){
     box(-22,-22,44,42,3)
     for(const h of [-11,9])for(const v of [-10,10])circle(v,h,v>0?6:7)
    }else if(b===3){
     box(-23,-23,46,42,3);path('M0 -17 V13 M-13 -2 H13 M-10 -12 L10 8 M-10 8 L10 -12')
    }else if(b===4){
     box(-edge,-23,2*edge,42);path('M'+(-edge)+' -23 L'+edge+' 19 M'+edge+' -23 L'+(-edge)+' 19')
    }else if(b===5||b===6){
     for(const n of [-16,-2,12])box(-edge,n,2*edge,7,2)
     if(b===6)path('M0 -24 V21')
    }else path('M-8 19 H8')
    const offset=Math.min(14/scale,13)
    label(side?u+(side===1?-offset:60+offset):ox,side?oy:60+offset,i+1,Math.min(18,scale*a*.62))
   }
   highlights.push([u,v,l,h])
  })
  highlights.forEach(([u,v,l,h],i)=>{
   const hit=rect(u,v,l,h,'transparent',i===selected?oak:'none',3)
   if(pick){hit.setAttribute('cursor','pointer');hit.onclick=()=>pick(i)}
  })
  return pic
 }

 function seed(p){
  const {w,x,y,m}=p
  p.items=[]
  if(w){
   const count=Math.ceil(x/90)
   for(let i=0;i<count;i++){
    const width=Math.floor(x/count)+(i<x%count?1:0)
    const rail=+(i%2===0&&y>=110),boxes=i%2&&y>=140?2:0
    p.items.push([width,Math.min(rail?1:4,Math.floor((y-10-rail*80-boxes*18)/20)),0,boxes,rail])
   }
  }else{
   for(let k=0;k<=m;k++){
    const space=capacity(p,k)
    let remaining=Math.min(space,k?120:300)
    while(remaining>=30){
     const width=Math.min(60,Math.floor(remaining/10)*10)
     const kind=width===60?([0,1,5,2,3][p.items.length]??0):0
     p.items.push([width,kind,k]);remaining-=width
    }
   }
  }
 }
 function launch(initial,colors,commit){
  const p={...initial,items:initial.items.map(r=>r.slice())},w=p.w
  let current=initial.selected??0,closed=false,step=1,target=0,edited=!!initial.items.length
  const dlg=element(document.body,'dialog','blueprint')
  dlg.setAttribute('aria-labelledby','bp-title')
  dlg.onclose=()=>dlg.remove()
  const header=element(dlg,'div','bp-head')
  const heading=element(header,'div')
  const progress=element(heading,'small')
  element(heading,'h2','',title(w)).id='bp-title'
  const close=button(header,'bp-close','×',()=>dlg.close())
  close.setAttribute('aria-label',L('Отмена','Жокко чыгаруу','Cancel'))
  const body=element(dlg,'div','bp-main')
  const view=element(body,'div','bp-view')
  const diagram=element(view,'div','bp-graph')
  const status=element(view,'div','bp-metrics')
  status.setAttribute('role','status')
  const panel=element(body,'div','bp-panel')
  const error=element(dlg,'div','bp-error')
  error.setAttribute('role','alert')
  const footer=element(dlg,'div','bp-footer')
  const prev=button(footer,'bp-prev','',()=>{if(step===1)dlg.close();else{step=1;render()}})
  const next=button(footer,'bp-go','',()=>{
   if(!check())return
   if(step===1){step=2;render();return}
   commit(p,current);dlg.close()
  })
  function updateView(){
   diagram.replaceChildren(graphic(p,colors,step===1?-1:current,closed,step===1?null:select))
   status.replaceChildren()
   const free=L('свободно','бош','free')
   const metric=(key,n)=>element(status,'span','',key+'  '+n+' '+cm())
   if(w)metric(free,p.x-total(p))
   else for(let i=0;i<=p.m;i++)metric(letters[i]+' · '+free,capacity(p,i)-sum(row(p,i)))
   metric(L('Итого','Жалпы','Total'),total(p))
  }
  function check(){
   const problem=issue(p)
   const msg=problem||(step===2&&incomplete(p))
   error.textContent=msg
   next.disabled=!!msg
   if(!problem)updateView()
   return !msg
  }
  function select(i){
   current=i;render('item-'+i)
  }
  function render(focus){
   const measure=step===1
   progress.textContent='0'+step+' / 02     '+(measure?L('Замеры','Өлчөмдөр','Measurements'):L('Расстановка','Жайгаштыруу','Arrangement'))
   prev.textContent=measure?L('Отмена','Жокко чыгаруу','Cancel'):L('← Замеры','← Өлчөмдөр','← Measure')
   next.textContent=measure?L('К расстановке →','Жайгаштыруу →','Arrange →'):L('Применить','Колдонуу','Apply')
   panel.replaceChildren()
   const group=()=>element(panel,'div','bp-group')
   const note=s=>element(panel,'p','',s)
   function field(parent,name,key,ref,index,range,values){
    const wrap=element(parent,'label')
    element(wrap,'span','',name)
    const el=element(wrap,values?'select':'input')
    el.dataset.field=key
    if(values){
     values.forEach((v,i)=>el.add(new Option(v,i)))
     el.value=ref[index]
    }else{
     const [min,max,inc=1]=range
     Object.assign(el,{type:'number',min,max,step:inc,inputMode:'numeric',value:ref[index]})
     element(wrap,'small','',min+'–'+max+(inc===1?'':' / '+inc))
    }
    return el
   }
   let refreshList
   function adjust(el,obj,key){
    const perform=()=>{
     const old=obj[key],val=el.value===''?NaN:Number(el.value)
     obj[key]=val
     const msg=issue(p)
     if(msg){
      obj[key]=old
      error.textContent=msg
      el.setAttribute('aria-invalid','true')
      next.disabled=true
      return
     }
     el.removeAttribute('aria-invalid')
     if(!panel.querySelector('[aria-invalid=true]'))check()
     else updateView()
     if(!measure)refreshList()
    }
    if(el.tagName==='SELECT')el.onchange=perform
    else el.oninput=perform
   }
   if(measure){
    note(w?L('Измерьте нишу в нескольких местах. Укажите меньшую ширину и нужную высоту шкафа.','Оюкту бир нече жерден өлчөңүз. Эң кичине туурасын жана шкафтын керектүү бийиктигин жазыңыз.','Measure the opening in several places. Use the smallest width and your desired wardrobe height.'):
     L('Измерьте комнату от угла до угла. A — задняя стена, B — правая, C — левая. Учтите выступы и проёмы.','Бөлмөнү бурчтан бурчка чейин өлчөңүз. A — арткы, B — оң, C — сол дубал. Чыгып турган жерлерди жана эшиктерди эске алыңыз.','Measure corner to corner. A is the back wall, B the right and C the left. Allow for openings and projections.'))
    const opts=[...mode(w).options].map(o=>o.textContent)
    const kind=field(panel,w?L('Двери','Эшиктер','Doors'):L('Планировка','План','Layout'),'mode',p,'m',null,opts)
    const grid=group()
    const a=field(grid,(w?L('Ниша','Оюк','Opening'):'A')+', '+cm(),'x',p,'x',w?[40,600]:[120,1200])
    const b=field(grid,(w?L('Высота','Бийиктик','Height'):'B / C')+', '+cm(),'y',p,'y',w?[50,350]:[120,1200])
    const update=reset=>{
     const q={w,x:a.valueAsNumber,y:b.valueAsNumber,m:+kind.value,items:p.items}
     if(reset&&a.validity.valid&&b.validity.valid&&a.value&&b.value)seed(q)
     const msg=issue(q)
     error.textContent=msg
     next.disabled=!!msg
     if(msg){
      if(edited)error.textContent+=(msg.endsWith('.')?' ':'. ')+L('Исправьте замеры или заполните схему заново.','Өлчөмдү оңдоңуз же кайра толтуруңуз.','Adjust measurements or refill the sketch.')
      return
     }
     Object.assign(p,q);current=0;target=0;updateView()
    }
    a.oninput=b.oninput=kind.onchange=()=>update(!edited)
    button(panel,'bp-refill',L('Заполнить заново по размерам','Өлчөм боюнча кайра толтуруу','Refill to fit measurements'),()=>update(true))
    note(w?L('Ширина шкафа равна сумме секций. Для купе оставьте не менее 100 см.','Шкафтын туурасы бөлүктөрдүн суммасына барабар. Купеге кеминде 100 см калтырыңыз.','Wardrobe width is the sum of its sections. Allow at least 100 cm for sliding doors.'):
     L('Глубина модулей 60 см. На каждый угол отведено 60 × 60 см. Угол учтён в общей длине один раз.','Модулдардын тереңдиги 60 см. Ар бир бурчка 60 × 60 см бөлүнгөн. Бурч бир жолу эсептелет.','Modules are 60 cm deep. Each 60 × 60 cm corner counts once towards total length.'))
    note(caution())
    if(!p.items.length)update(true)
   }else{
    edited=true
    const tools=group()
    if(w){
     const toggle=button(tools,'bp-doors','',()=>{closed=!closed;render('doors')})
     toggle.dataset.focus='doors'
     toggle.textContent=closed?L('Показать внутри','Ичин көрсөтүү','See inside'):L('Показать двери','Эшиктерди көрсөтүү','Show doors')
    }else{
     const side=field(tools,wall(),'target',{target},'target',null,[...letters].slice(0,p.m+1))
     side.onchange=()=>{target=+side.value}
    }
    function change(items,i){
     const q={...p,items},msg=issue(q)
     if(msg){error.textContent=msg;return}
     p.items=items;select(i)
    }
    const add=button(tools,'bp-add',L('+ Добавить','+ Кошуу','+ Add'),()=>{
     const items=p.items.slice()
     let space=w?p.x-total(p):Math.floor((capacity(p,target)-sum(row(p,target)))/10)*10
     if(space<30){
      error.textContent=L('Нужно 30 см. Уменьшите ширину соседнего элемента или измените замеры.','30 см керек. Коңшу бөлүктү кичирейтиңиз же өлчөмдү өзгөртүңүз.','Allow 30 cm. Narrow another item or change measurements.')
      return
     }
     const r=w?[Math.min(space,60),1,0,0,0]:[Math.min(space,60),0,target]
     items.push(r);change(items,items.length-1)
    })
    add.disabled=p.items.length>=(w?10:18)
    const list=element(panel,'div','bp-list')
    refreshList=()=>{
     p.items.forEach(([a,b,c],i)=>{
      const btn=list.children[i]||button(list,'',null,()=>select(i))
      btn.textContent=(w?'':letters[c]+' ')+(i+1)+' · '+(w?'':types()[b]+' ')+a+' '+cm()
      btn.setAttribute('aria-pressed',i===current)
      btn.dataset.focus='item-'+i
     })
    }
    refreshList()
    const item=p.items[current]
    element(panel,'strong','bp-current',section(w)+' '+(current+1))
    const edit=group()
    const width=field(edit,L('Ширина','Туурасы','Width')+', '+cm(),'width',item,0,w?[30,120]:[...limits[item[1]],10])
    adjust(width,item,0)
    if(w){
     adjust(field(edit,shelves(),'shelves',item,1,[0,10]),item,1)
     adjust(field(edit,drawers(),'drawers',item,3,[0,5]),item,3)
     adjust(field(edit,rods(),'rods',item,4,[0,2]),item,4)
     adjust(field(panel,L('Тип полок','Текче түрү','Shelf style'),'style',item,2,null,styles()),item,2)
    }else{
     const type=field(edit,section(w),'kind',item,1,null,types())
     type.onchange=()=>{
      const kind=+type.value,[min,max]=limits[kind]
      const copy=p.items.slice()
      copy[current]=[Math.max(min,Math.min(max,item[0])),kind,item[2]]
      type.value=item[1]
      change(copy,current)
     }
     if(p.m){
      const move=field(panel,L('Перенести на стену','Дубалга которуу','Move to wall'),'side',item,2,null,[...letters].slice(0,p.m+1))
      move.onchange=()=>{
       const copy=p.items.slice()
       copy[current]=[item[0],item[1],+move.value]
       move.value=item[2];change(copy,current)
      }
     }
    }
    const actions=group()
    for(const delta of [-1,1]){
     let idx=current+delta
     while(p.items[idx]&&!w&&p.items[idx][2]!==item[2])idx+=delta
     const dir=delta<0?L('← Раньше','← Мурун','← Earlier'):L('Позже →','Кийин →','Later →')
     const btn=button(actions,delta<0?'bp-left':'bp-right',dir,()=>{
      const copy=p.items.slice()
      ;[copy[current],copy[idx]]=[copy[idx],copy[current]]
      change(copy,idx)
     })
     btn.disabled=!p.items[idx]
    }
    button(panel,'bp-delete',L('Удалить','Өчүрүү','Remove')+' · '+(current+1),()=>change(p.items.filter((_,i)=>i!==current),Math.max(0,current-1))).disabled=p.items.length===1
    note(w?L('На схеме условно показана одна дверь на секцию.','Схемада ар бир бөлүккө бирден шарттуу эшик көрсөтүлөт.','One illustrative door per section.'):L('Ряды начинаются от угла. При смене типа ширина подстраивается под его диапазон.','Катарлар бурчтан башталат. Түрү өзгөргөндө туурасы ылайыкталат.','Rows start at the corner. Changing type adjusts width to its allowed range.'))
   }
   if(!measure||p.items.length)check()
   if(dlg.open){
    const el=panel.querySelector('[data-focus="'+focus+'"]')||panel.querySelector('select,button')
    el?.focus({preventScroll:true})
    if(focus&&el?.matches(':focus-visible'))el.scrollIntoView({block:'nearest',behavior:'instant'})
    if(!focus){dlg.scrollTop=0;panel.scrollTop=0}
   }
  }
  render();dlg.showModal()
 }


 function mount(s,api){
  const unit=s.el.closest('.studio'),w=s.data.w
  const sizes=w?['wardrobe-width','wardrobe-height']:['kitchen-length']
  const inputs=sizes.map(id=>document.getElementById(id))
  const preset=w?unit.querySelector('#filling'):unit.querySelector('.modules')
  const entry=element(unit.querySelector('.studio-title'),'div','bp-entry')
  const start=button(entry,'bp-start','',()=>{
   const d=s.data
   const fallback={w,m:mode(w).selectedIndex,x:w?d.width||200:Math.min(1200,Math.max(240,Math.round((d.length||3)*100))),y:w?d.height||220:260,items:[]}
   launch(s.plan?{...s.plan,selected:s.data.selected}:fallback,colors(),(p,i)=>{
    s.plan=p;s.data.selected=i;s.fromLink=false
    if(!w)s.data.angle=p.m===1?.52:p.m===2?.05:.31
    s.data.zoom=1;s.data.tilt=undefined
    mode(w).value=options(w)[p.m]
    inputs.forEach((el,i)=>el.value=dimensions(p)[i])
    if(w)preset.value='standard'
    else preset.querySelectorAll('select').forEach(el=>el.value='base')
    api.refresh()
   })
  })
  start.setAttribute('aria-haspopup','dialog')
  const edit=button(unit.querySelector('.settings'),'bp-edit','',start.onclick)
  edit.setAttribute('aria-haspopup','dialog')
  inputs[0].closest(w?'.dims':'.dimension').after(edit)
  const summary=element(entry,'div','bp-summary')
  const unlink=button(entry,'bp-clear','',()=>{s.plan=null;s.data.selected=undefined;s.fromLink=false;api.refresh()})
  const mono=button(unit.querySelector('.mix'),'bp-mono','',()=>{
   unit.querySelector('.carcass').value='base'
   api.refresh()
  })
  const hint=element(unit.querySelector('.mix'),'small','bp-hint')
  function colors(){
   const d=s.data
   const face=d.decor?.color||api.front()
   const body=api.samples[d.carcass]||face
   return {face,body,inner:api.samples[d.interior]||body}
  }
  s.planGraphic=()=>graphic(s.plan,colors())
  s.data.pick=i=>{
   if(!s.plan?.items[i])return
   s.data.selected=i
   summary.querySelector('svg')?.replaceWith(graphic(s.plan,colors(),i,false,s.data.pick))
   s.data.highlight?.(i)
   s.data.focusPart?.(i)
   s.data.render?.()
  }
  s.paintPlan=()=>{
   const active=!!s.plan
   start.textContent=title(w)+'   ↗'
   edit.hidden=!active
   edit.textContent=L('Изменить размеры в плане','Пландагы өлчөмдү өзгөртүү','Edit dimensions in plan')+' ↗'
   unlink.hidden=summary.hidden=!active
   summary.replaceChildren()
   if(active){
    summary.append(graphic(s.plan,colors(),s.data.selected,false,s.data.pick))
    element(summary,'p','',describe(s.plan))
    element(summary,'p','',caution())
   }
   unlink.textContent=L('Вернуться к обычному расчёту','Жөнөкөй эсептөөгө кайтуу','Return to standard estimate')
   preset.hidden=active
   mode(w).disabled=active
   if(w)unit.querySelector('[for=filling]').hidden=active
   inputs.forEach(el=>{
    el.readOnly=active
    el.closest('.counter').querySelectorAll('button').forEach(b=>b.disabled=active)
   })
   mono.textContent=L('Однотонный','Бир түстүү','Single colour')
   mono.setAttribute('aria-pressed',unit.querySelector('.carcass').value==='base')
   hint.textContent=L('Корпус в тон фасаду. Оттенок на экране примерный.','Корпус фасаддын түсүндө. Экрандагы түс болжолдуу.','Match the case to the front. Screen colours are approximate.')
  }
 }
 return {placement,itemName,mount,encode,decode,describe,title,caution}
})()
