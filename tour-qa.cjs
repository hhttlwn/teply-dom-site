// Run from repository root using Node + playwright-core 1.62.1 and installed Chrome.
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

 const errors=[]
 for(const [width,height,lang] of [[1440,960,'ru'],[390,844,'ky'],[320,740,'en']]){
  const mobile=width<500
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
  p.setDefaultTimeout(9500)
  p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,350));errors.push(m.text())}})
  p.on('request',r=>{if(!r.url().startsWith(url)||r.method()!=='GET')errors.push(r.url())})
  if(width===320)await p.addInitScript(()=>{Element.prototype.requestFullscreen=undefined})
  const entry=await p.goto(url)
  if(process.env.PREVIEW)assert.match(await entry.headerValue('x-robots-tag')||'',/noindex/i)
  for(const [k,v] of Object.entries(headers))assert.equal(await entry.headerValue(k),v,k)
  const L=s=>p.locator(s)
  const press=s=>mobile?L(s).tap():L(s).click()
  const tick=()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
  const snap=async n=>{
   await tick()
   await p.screenshot({path:path.join(out,'tour-'+width+'-'+n+'.png')})
   const overflow=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.presenting,.presenting .tour-page,.presenting .tour-panel')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
   assert.deepEqual(overflow,[])
  }
  await L('#language-toggle').selectOption(lang)
  await press('.spot[href="#calculator"]')
  for(const w of [false,true]){
   const id=w?'wardrobe':'calculator',u='#'+id+' ',stage=u+'.stage ',c=L(stage+'.viewport canvas')
   const hit=k=>press(stage+'.'+k)
   const pic=async()=>{await tick();return c.screenshot()}
   const change=async fn=>{const before=await pic();await fn();assert(!before.equals(await pic()),String(fn))}
   await press(u+'.bp-start')
   const field=k=>L('[data-field='+k+']')
   await field('x').fill(w?'240':'360')
   if(!w)await field('mode').selectOption('1')
   await press('.bp-go')
   if(w){
    await field('width').fill('50')
    await field('style').selectOption('1')
    await field('drawers').fill('2')
    await field('shelves').fill('3')
    await press('[data-focus=item-2]')
    await field('rods').fill('2')
   }else{
    await press('[data-focus=item-5]')
    await field('kind').selectOption('4')
    await press('[data-focus=item-6]')
    await field('kind').selectOption('6')
   }
   await press('.bp-go')
   await L(u+'.stage').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   await c.waitFor();await tick()
   const parts=L(stage+'.part-list')
   const items=await parts.locator('option').allTextContents()
   console.log(width,id,items.length)
   assert.equal(await L(stage+'.unit-select option').count(),w?3:7)
   if(w)assert.equal(items.filter(t=>t.includes('50 ')).length,3)
   else assert(items.some(t=>t.includes('B 7')))
   await snap(id)
   if(w){
    await change(()=>hit('xray'))
    await parts.selectOption({index:0})
    await change(()=>hit('part-toggle'))
    await snap('inside')
    await hit('part-toggle')
   }else{
    await change(()=>hit('open'))
    await snap('pantry-open')
    await hit('open')
   }
   await hit('tour-enter')
   await L(u+'.presenting').waitFor();await tick()
   console.log('fullscreen',await p.evaluate(()=>!!document.fullscreenElement))
   if(width===1440)assert(await p.evaluate(()=>!!document.fullscreenElement))
   await change(()=>hit('front'))
   await change(()=>hit('side'))
   await change(()=>hit('detail'))
   await L(stage+'.viewport').press('Home')
   await L(stage+'.viewport').press('+')
   assert.equal(await L(stage+'.zoom-model').inputValue(),'110')
   await hit('overview')
   await L(stage+'.unit-select').selectOption('1')
   await snap(id+'-full')
   assert((await parts.locator('option:checked').textContent()).includes(w?'80 ':'A 2'))
   await hit('tour-page:not([hidden]) .tour-grid:last-child button:first-child')
   await L(stage+'.part-tip').waitFor()
   await hit('part-tip')
   await hit('tour-nav button:nth-child(2)')
   await change(()=>hit(w?'ambient':'night'))
   await change(()=>L(stage+'.led-power').press('Home'))
   await L(stage+'.led-power').press('End')
   await change(()=>L(stage+'.tour-temp select').selectOption('ice'))
   await snap(id+'-night')
   if(w){await hit('xray');await hit('open')}
   await hit('tour-nav button:last-child')
   await tick()
   await change(()=>L(stage+'.choice-A').selectOption('K004'))
   const spot=L(stage+'.tour-spot').first()
   if(mobile)await spot.tap()
   const initial=await spot.evaluate(e=>e.style.getPropertyValue('--sx'))
   await spot.press('ArrowRight')
   assert.notEqual(initial,await spot.evaluate(e=>e.style.getPropertyValue('--sx')))
   await snap(id+'-pair')
   await hit('apply-B')
   assert.equal(await L(u+'.decor').inputValue(),'1917L')
   if(w)await hit('tour-exit')
   else await p.keyboard.press('Escape')
   await L(u+'.presenting').waitFor({state:'detached'})
   await press(u+'.share')
   const link=await L(u+'.shared input').inputValue()
   const q=new URL(link).searchParams
   assert.equal(q.get('led'),'ice');assert.equal(q.get('level'),'100');assert.equal(q.get('evening'),'1')
   await press(u+'.pin')
   await p.goto(link)
   await L(u+'.stage').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   await c.waitFor()
   assert(await L(u+'.stage.dusk').count())
   assert.equal(await L(stage+'.led-power').inputValue(),'100')
   assert.equal(await L(u+(w?'.temp-wardrobe':'#led')).inputValue(),'ice')
   await tick()
   const ms=await p.evaluate(async sel=>{
    const v=document.querySelector(sel),now=performance.now()
    for(let i=0;i<12;i++){
     v.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
     await new Promise(requestAnimationFrame)
    }
    return Math.round((performance.now()-now)/12)
   },stage+'.viewport')
   console.log('rotation interval ms',ms)
   if(!w&&width===1440){
    const uPlan=new URL(link)
    uPlan.searchParams.set('plan','1.420.260.2.90-0-0.60-1-0.60-2-0.90-5-0.60-3-1.40-6-1.80-4-2')
    uPlan.searchParams.set('kitchen-length','6')
    uPlan.searchParams.set('layout','u')
    await p.goto(uPlan.href)
    await L(u+'.stage').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
    await c.waitFor();await tick()
    assert((await parts.locator('option').allTextContents()).some(t=>t.includes('C 7')))
    await snap('u')
   }
   if(w){
    for(const [k,val] of [['led','<script>'],['evening','9'],['level','101']]){
     const bad=new URL(link);bad.searchParams.set(k,val)
     await p.goto(bad.href)
     assert.equal(await L(u+'.bp-summary svg').count(),0)
    }
   }
   await p.goto(url)
   assert.equal(await L(u+'.bp-summary svg').count(),1)
   assert.equal(await L(stage+'.led-power').inputValue(),'100')
   assert.deepEqual(errors,[])
  }
  await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)}})
  await p.goto(url+'?fallback=1#calculator')
  await L('.kitchen .stage').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  await L('.kitchen .stage.static .viewport svg').waitFor()
  await press('.kitchen .tour-enter')
  await snap('fallback')
  await press('.kitchen .tour-exit')
  assert.deepEqual(errors,[])
  console.log('PASS',width,lang)
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
