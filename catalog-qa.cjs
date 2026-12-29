// Run from repository root using Node + playwright-core 1.56.1 and installed Chrome.
const {chromium}=require('playwright-core'),fs=require('fs'),http=require('http'),assert=require('node:assert/strict')
const path=require('path')
const headers=Object.fromEntries(fs.readFileSync('_headers','utf8').trim().split('\n').slice(1).map(line=>{let i=line.indexOf(':');return [line.slice(0,i).trim(),line.slice(i+1).trim()]}))
const server=http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(file.endsWith('/'))file+='index.html'
 if(!/^(?:(?:kitchens|wardrobes)\/(?:ky\/|en\/)?)?[\w.-]+$/.test(file)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',woff2:'font/woff2',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',jpeg:'image/jpeg'}
 res.writeHead(200,{...headers,'Content-Type':mime[path.extname(file).slice(1)]||'text/plain'})
 fs.createReadStream(file).pipe(res)
})
const out=process.env.QA_DIR||'../'
;(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url=process.env.PREVIEW||'http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 console.log('Chrome',browser.version())

 const fail=[]
 for(const [w,h] of [[1440,960],[390,844],[320,740]]){
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<500,isMobile:w<500,reducedMotion:w===1440?'no-preference':'reduce'})
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>fail.push(e.message))
 p.on('console',m=>{if(m.type()==='error')fail.push(m.text().slice(0,170))})
 p.on('response',r=>{if(r.status()>=400)fail.push(r.url())})
 p.on('request',r=>{if(!r.url().startsWith(url)||r.method()!=='GET')fail.push(r.method()+' '+r.url())})
 if(w===320)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)}})
 const L=s=>p.locator(s),snap=async n=>p.screenshot({path:path.join(out,'catalog-'+w+'-'+n+'.png')})
 const center=async s=>{await L(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(340)}
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w+' '+p.url())


 const entry=await p.goto(url)
 assert(entry.ok())
 for(const [key,value] of Object.entries(headers))assert.equal(await entry.headerValue(key),value,key)
 if(process.env.PREVIEW)assert.match(await entry.headerValue('X-Robots-Tag')||'',/noindex/i)
 await p.evaluate(()=>document.fonts.ready)
 await L('.hero-links [href="#catalog"]').click()
 await p.waitForURL(url+'#catalog')
 await center('.catalog-filters')
 const activate=async node=>w<500?node.tap():node.press('Enter')
 const models=await p.evaluate(()=>window.jampoModels)
 assert.equal(models.length,61)
 assert.equal(new Set(models.map(m=>m.image)).size,61)
 assert.equal(models.filter(m=>m.collection==='mono').length,5)
 const mono=L('[data-collection=mono]')
 for(const [i,lang] of ['ru','ky','en'].entries()){
  await p.selectOption('#language-toggle',lang)
  if(w<500)await activate(L('.refine'))
  assert(await L('.catalog-filters button:visible').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth&&b.offsetHeight>=44)))
  const counts={all:[61,13,14,11],kitchen:[21,6,9,6],wardrobe:[17,7,5,5],other:[23,0,0,0]}
  for(const [type,row] of Object.entries(counts)){
   await L('[data-filter='+type+']').click()
   for(const [n,segment] of ['all','budget','midrange','premium'].entries()){
    await L('[data-segment='+segment+']').click()
    assert.equal(await L('[data-filter][aria-pressed=true]').getAttribute('data-filter'),type)
    assert.equal(await L('[data-segment][aria-pressed=true]').getAttribute('data-segment'),segment)
    const expected=models.filter(m=>(type==='all'||m.category===type)&&(segment==='all'||m.segment===segment))
    assert.equal(expected.length,row[n])
    assert.deepEqual(await L('.models h3').allTextContents(),expected.map(m=>m.name[i]))
    const status=await L('.catalog-results [role=status]').textContent()
    assert(row[n]?status.endsWith(' '+row[n]):status.includes(['не указан','көрсөтүлгөн эмес','no assigned range'][i]))
    await fit()
    if(type==='wardrobe'&&segment==='premium'){
     await activate(L('.models .inspect').first())
     assert.equal(await L('#viewer output').textContent(),'1 / 5')
     await activate(L('#viewer .forward'))
     assert.equal(await L('#viewer img').getAttribute('src'),expected[1].image)
     await activate(L('#viewer .exit'))
    }
   }
  }
  await L('.catalog-results button').click()
  for(const [kind,total] of Object.entries({dressing:3,sofa:5,bed:4,dresser:5,tv:4,table:5})){
   await activate(L('[data-filter='+kind+']'))
   const items=models.filter(m=>m.kind===kind)
   assert.equal(items.length,total)
   assert.deepEqual(await L('.models h3').allTextContents(),items.map(m=>m.name[i]))
   await fit()
   await activate(L('.models .inspect').first())
   assert.equal(await L('#viewer output').textContent(),'1 / '+total)
   assert.equal(await L('#viewer .forward').isDisabled(),total===1)
   if(total>1){
    await p.keyboard.press('ArrowLeft')
    assert.equal(await L('#image-title').textContent(),items.at(-1).name[i])
   }
   await p.keyboard.press('Escape')
  }
  await L('[data-filter=all]').click()
  for(const [style,total] of Object.entries({modern:22,minimal:15,nordic:11,classic:8,loft:5})){
   await p.selectOption('#catalog-style',style)
   assert.equal(await L('.models article').count(),total)
  }
  await p.selectOption('#catalog-style','all')
  await activate(mono)
  assert(await L('#mono-note').isVisible())
  assert.deepEqual(await L('.models h3').allTextContents(),models.filter(m=>m.collection==='mono').map(m=>m.name[i]))
  await L('[data-filter=kitchen]').click()
  assert.equal(await L('.models article').count(),2)
  await p.selectOption('#catalog-style','modern')
  await L('[data-segment=midrange]').click()
  assert.equal(await L('.models h3').innerText(),models.find(m=>m.image==='mono-beige-kitchen.webp').name[i])
  assert.equal(new URL(p.url()).searchParams.get('collection'),'mono')
  await activate(L('.models .inspect'))
  assert(await L('#viewer .forward').isDisabled())
  await p.keyboard.press('Escape')
  await activate(mono)
  assert(await L('#mono-note').isHidden())
  assert.equal(await L('#catalog-style').inputValue(),'modern')
  assert.equal(await L('[data-segment=midrange]').getAttribute('aria-pressed'),'true')
  await L('[data-segment=all]').click()
  for(const style of ['loft','modern','minimal','classic','nordic']){
   await p.selectOption('#catalog-style',style)
   const items=models.filter(m=>m.category==='kitchen'&&m.style===style)
   assert(items.length)
   assert.deepEqual(await L('.models h3').allTextContents(),items.map(m=>m.name[i]))
   await fit()
  }
  await L('[data-segment=premium]').click()
  assert.equal(await L('.models article').count(),0)
  assert.equal(await L('.catalog-results [role=status]').innerText(),['Нет совпадений','Табылган жок','No matches'][i])
  await L('[data-filter=dressing]').click()
  await p.selectOption('#catalog-style','modern')
  assert.equal(await L('.models article').count(),2)
  const link=new URL(p.url())
  assert.equal(link.searchParams.get('gallery'),'dressing')
  assert.equal(link.searchParams.get('style'),'modern')
  assert.equal(link.searchParams.get('range'),'premium')
  if(i===0){
   await p.reload()
   await L('.models .inspect').first().waitFor()
   assert.equal(await L('.models article').count(),2)
   assert.equal(await L('.models h3').first().innerText(),models.find(m=>m.kind==='dressing'&&m.segment==='premium').name[i])
  }else if(w<500)await activate(L('.refine'))
  await L('.catalog-results button').click()
  assert.equal(p.url(),url+'#catalog')
  const cards=L('.models article')
  assert.equal(await cards.count(),61)
  assert.equal(await L('.design-concept').count(),55)
  assert(await L('.catalog-results button').isHidden())
  if(lang==='en')assert(!/[а-яё]/i.test(await L('#catalog').innerText()))
  const names=new Set()
  await L('#catalog').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
  await p.waitForTimeout(800)
  await fit()
  await p.mouse.move(0,0)
  await snap(lang)
  assert.equal(await L('.models article:visible').count(),6)
  await activate(L('.models .inspect').first())
  assert.equal(await L('#viewer output').textContent(),'1 / 61')
  await p.keyboard.press('ArrowLeft')
  assert.equal(await L('#viewer output').textContent(),'61 / 61')
  if(w<500){
   const cdp=await p.context().newCDPSession(p)
   const box=await L('#viewer .pan').boundingBox()
   for(const [type,x] of [['touchStart',.8],['touchMove',.5],['touchMove',.2],['touchEnd',0]]){
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:box.x+x*box.width,y:box.y+.5*box.height}]:[]})
   }
   await p.waitForFunction(()=>document.querySelector('#viewer output').textContent==='1 / 61')
   await cdp.detach()
  }
  await p.keyboard.press('Escape')
  for(let n=12;n<models.length+6;n+=6){
   await activate(L('.catalog-more button'))
   assert.equal(await L('.models article:visible').count(),Math.min(n,models.length))
   assert(await cards.nth(n-6).locator('.inspect').evaluate(e=>document.activeElement===e))
  }
  assert(await L('.catalog-more button').isHidden())
  for(const [j,m] of models.entries()){
   const card=cards.nth(j),img=card.locator('img'),opener=card.locator('.inspect')
   await card.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   assert.equal(await card.locator('h3').innerText(),m.name[i])
   assert.equal(await card.locator('p').textContent(),m.spec[i])
   names.add(m.name[i])
   await img.evaluate(e=>e.decode())
   assert.deepEqual(await img.evaluate(e=>[e.loading,+e.getAttribute('width'),+e.getAttribute('height')]),['lazy',...(m.size||[1536,1024])])
   const a=card.locator('a[target]'),href=new URL(await a.getAttribute('href'))
   assert.equal(href.origin+href.pathname,'https://wa.me/996555424216')
   assert.equal(await a.getAttribute('rel'),'noopener noreferrer')
   const text=href.searchParams.get('text')
   assert(text.includes(m.name[i]))
   if(!m.concept){
    await activate(opener)
    await L('#viewer img').evaluate(e=>e.decode())
    assert.equal(await L('#image-title').textContent(),m.name[i])
    await activate(L('.zoom'))
    assert.equal(await L('.zoom').getAttribute('aria-pressed'),'true')
    await p.keyboard.press('Escape')
    continue
   }
   assert((await card.locator('small').textContent()).includes(['Под заказ','Буйрутма','Made to order'][i]))
   assert((await card.locator('span').textContent()).includes(['ИИ','ЖИ','AI'][i]))
   const styleLabel=await L('#catalog-style [value='+m.style+']').innerText()
   assert.equal(await card.locator('b').innerText(),m.segment?(await L('[data-segment='+m.segment+']').innerText())+' · '+styleLabel:styleLabel)
   const info=await img.evaluate(e=>[e.loading,e.currentSrc,e.alt,e.clientWidth/e.clientHeight])
   assert.equal(info[0],'lazy')
   assert(info[1].endsWith(m.thumb)||info[1].endsWith(m.image))
   assert.equal(info[2],m.alt[i])
   assert(Math.abs(info[3]-1.5)<.015)
   assert((await a.textContent()).includes(['Обсудить проект','Долбоорду талкуулоо','Discuss project'][i]))
   assert(text.includes(['стоимость','баасы','price'][i]))
   const nouns={kitchen:['кухня','ашканасы','kitchen'],wardrobe:['шкаф','шкафы','wardrobe'],dressing:['гардеробная','гардеробу','dressing room'],
    sofa:['диван','диваны','sofa'],bed:['кровать','керебети','bed'],dresser:['комод','комоду','dresser'],tv:['ТВ-тумба','ТВ-тумбасы','TV unit'],table:['стол','үстөлү','table']}
   assert(text.includes(nouns[m.kind||m.category][i]))
   await activate(opener)
   await L('#viewer[open]').waitFor()
   const full=L('#viewer img')
   await full.evaluate(e=>e.decode())
   assert.deepEqual(await full.evaluate(e=>[e.naturalWidth,e.naturalHeight,e.alt]),[1536,1024,m.alt[i]])
   assert.equal(await full.getAttribute('src'),m.image)
   assert.equal(await L('#image-title').textContent(),m.name[i])
   assert((await L('.viewer-foot p').textContent()).includes(['ИИ','ЖИ','AI'][i]))
   await fit()
   if(j===4&&i===0){await p.waitForTimeout(390);await snap('open')}
   await activate(L('.zoom'))
   assert.equal(await L('.zoom').getAttribute('aria-pressed'),'true')
   if(j%2===0)await p.keyboard.press('Escape')
   else await activate(L('#viewer .exit'))
   await L('#viewer').waitFor({state:'hidden'})
   if(w===1440)assert(await opener.evaluate(e=>document.activeElement===e))
  }
  assert.equal(names.size,61)
  await fit()
  assert.deepEqual(fail,[])
  console.log('PASS catalog',w,lang,'61 cards, categories, collection, ranges, styles, links, images, zoom, drafts')
 }
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
