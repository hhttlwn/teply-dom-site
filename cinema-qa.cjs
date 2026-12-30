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

 const errors=[]
 for(const [width,height] of [[320,740],[390,844],[1440,960]]){
  const mobile=width<800
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
  p.on('request',r=>{if(!r.url().startsWith(url)||r.method()!=='GET')errors.push(r.url())})
  p.setDefaultTimeout(14000)
  if(width===320)await p.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)}
  })
  const L=s=>p.locator(s)
  const wait=ms=>p.waitForTimeout(ms)
  const go=async s=>{await L(s).evaluate(e=>e.scrollIntoView({behavior:'instant'}));await wait(150)}
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+p.url())
  const hit=async s=>mobile?L(s).tap():L(s).click()
  const snap=async n=>{await wait(300);await p.screenshot({path:path.join(out,'cinema-'+width+'-'+n+'.png')})}
  const pixels=sel=>L(sel).evaluate(c=>{
   const a=c.getContext('2d'),temp=document.createElement('canvas')
   temp.width=96;temp.height=72
   const b=temp.getContext('2d');b.drawImage(c,0,0,96,72)
   return Array.from(b.getImageData(0,0,96,72).data).reduce((n,v)=>(n*31+v)>>>0,0)
  })
  const film=async t=>{
   await p.evaluate(v=>{
    const a=document.querySelector('#assembly'),b=a.firstElementChild
    scrollTo({behavior:'instant',top:scrollY+a.getBoundingClientRect().top-parseFloat(getComputedStyle(b).top)+v*(a.offsetHeight-b.offsetHeight)})
   },t)
   await wait(170)
  }
  const res=await p.goto(url)
  for(const [k,v] of Object.entries(headers))assert.equal(await res.headerValue(k),v)
  if(process.env.PREVIEW)assert.match(await res.headerValue('X-Robots-Tag')||'',/noindex/i)
  await p.evaluate(()=>document.fonts.ready)
  await wait(500)
  const resources=await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name.split('/').pop()))
  assert(!resources.some(f=>/^(studio\.js|collection-|living-room)/.test(f)))
  for(const lang of ['ru','ky','en']){
   await go('#top')
   await p.selectOption('#language-toggle',lang)
   await p.evaluate(()=>document.fonts.ready)
   await fit()
   await snap(lang+'-home')
   assert.equal(await L('.models article').count(),61)
   assert.equal(await L('.models a[href*="idea="]').count(),38)
   if(lang==='en')assert(!/[а-яё]/i.test(await L('body').innerText()))
   if(mobile){
    await hit('.menu');assert(await L('#nav').isVisible());await p.keyboard.press('Escape')
   }
   const canv='#assembly canvas',room='.threshold canvas[role]'
   await film(.04)
   await L('.sequence button[aria-pressed=true]').waitFor()
   const samples=[]
   for(const t of [.04,.29,.46,.715,.84,.999]){
    await film(t)
    samples.push(await pixels(canv))
    if(lang==='ru'&&[.29,.46,.715,.999].includes(t))await snap('step-'+t)
   }
   assert.equal(new Set(samples).size,6)
   assert.equal(await L('.sequence button:last-child').getAttribute('aria-pressed'),'true')
   await hit('.sequence button:nth-child(2)')
   await wait(1050)
   assert.equal(await L('.sequence button:nth-child(2)').getAttribute('aria-pressed'),'true')
   await go('#showroom')
   await L('.empty-room').waitFor()
   await fit()
   await hit('.time-choice button:first-child')
   await hit('.moods button:first-child')
   await hit('.packages button:first-child')
   const divider=L('.threshold input')
   await hit('.endpoints button:first-child')
   assert.equal(await divider.inputValue(),'100')
   await hit('.endpoints button:last-child')
   assert.equal(await divider.inputValue(),'0')
   await divider.press('ArrowRight')
   assert.equal(await divider.inputValue(),'1')
   if(mobile)await divider.tap({position:{x:width*.28,y:120}})
   else await divider.click({position:{x:240,y:240}})
   assert(+await divider.inputValue()>15&&+await divider.inputValue()<38)
   await snap(lang+'-room')
   const scene=async()=>{await wait(125);return pixels(room)}
   const hash=[await scene()]
   await hit('.moods button:nth-child(2)');hash.push(await scene())
   await hit('.moods button:last-child');hash.push(await scene())
   await hit('.packages button:last-child');hash.push(await scene())
   await hit('.time-choice button:last-child');hash.push(await scene())
   assert.equal(new Set(hash).size,5)
   assert.equal(await L('.reference img').getAttribute('src'),'kitchen-graphite-walnut-690.webp')
   await go('#showroom')
   await snap(lang+'-evening')
   await hit('.configure')
   assert.equal(await L('#kitchen-package').inputValue(),'recommended')
   assert(await L('#calculator .stage').evaluate(e=>e.classList.contains('dusk')||e.classList.contains('static')))
   await wait(1050)
   await go('#catalog')
   await hit('.models article:first-child .inspect')
   await L('#viewer img').evaluate(e=>e.decode())
   await snap(lang+'-detail')
   await hit('.detail-config')
   assert.equal(await L('#layout').inputValue(),'corner')
   assert(await L('#calculator h2').evaluate(e=>document.activeElement===e))
   await wait(1250)
   await fit()
   await go('#catalog')
   await hit('.models article:nth-child(2) a:not([target])')
   assert.equal(await L('#wardrobe-width').inputValue(),'180')
   assert.equal(await L('#wardrobe .handle').inputValue(),'profile')
   await wait(1150)
   assert(await L('#wardrobe h2').evaluate(e=>document.activeElement===e))
   await L(width===320?'#wardrobe .static':'#wardrobe .viewport canvas').waitFor()
   await fit()
   assert.deepEqual(errors,[])
   console.log('PASS',width,lang,'assembly, slider, touch/keyboard, lighting, packages, concepts, focus')
  }
  await p.emulateMedia({reducedMotion:'reduce'})
  await go('#assembly')
  assert.equal(await L('.screen').evaluate(e=>getComputedStyle(e).position),'relative')
  for(const i of [1,5]){
   await hit('.sequence button:nth-child('+i+')')
   await wait(160)
   assert.equal(await L('.sequence button:nth-child('+i+')').getAttribute('aria-pressed'),'true')
  }
  await p.setViewportSize({width:height,height:width})
  await fit()
  await go('#showroom')
  await fit()
  await p.setViewportSize({width,height})
  await p.goto(url+'?idea=kitchen-cappuccino-gloss&lang=ky#calculator')
  await L('#calculator .stage'+(width===320?'.static':' .viewport canvas')).waitFor()
  assert.equal(await L('#layout').inputValue(),'u')
  assert.equal(await L('#calculator .decor').inputValue(),'1917L')
  assert.equal(await L('html').getAttribute('lang'),'ky')
  await p.goto(url+'?idea=wardrobe-sliding-white&lang=en#wardrobe')
  assert.equal(await L('#wardrobe-type').inputValue(),'sliding')
  await p.goto(url+'?idea=missing&lang=ru#catalog')
  const unknown=await p.evaluate(()=>{
   const failures=[]
   for(const anchor of document.querySelectorAll('.models a[href*="idea="]')){
    const link=new URL(anchor.href)
    history.replaceState(null,'',link)
    const preset=Cinema.idea(),container=document.querySelector(link.hash)
    if(!preset||preset.wardrobe!==(link.hash==='#wardrobe'))failures.push(link.search)
    else{
     for(const [id,v] of Object.entries(preset.options)){
      const field=container.querySelector('#'+id)
      if(!field||(field.options?![...field.options].some(o=>o.value===v):+v<+field.dataset.min||+v>+field.dataset.max))failures.push([id,v])
     }
     for(const [key,v] of Object.entries(preset.extra)){
      if(![...container.querySelector('.'+key).options].some(o=>o.value===v))failures.push([key,v])
     }
    }
   }
   return failures
  })
  assert.deepEqual(unknown,[])
  await p.goto(url+'?idea=missing&idea=wardrobe-blue&lang=ru#catalog')
  assert.equal(await L('#wardrobe-width').inputValue(),'200')
  assert.equal(await L('#layout').inputValue(),'straight')
  assert.deepEqual(errors,[])
  console.log('PASS',width,'resize, reduced, direct URLs and unknown idea')
  await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
