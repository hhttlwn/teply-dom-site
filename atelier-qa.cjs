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
 for(const [w,h,lang] of [[1440,960,'ru'],[390,844,'ky'],[320,740,'en']]){
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<500,isMobile:w<500,reducedMotion:w===1440?'no-preference':'reduce'})
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>fail.push(e.message))
 p.on('console',m=>{if(m.type()==='error')fail.push(m.text().slice(0,170))})
 p.on('response',r=>{if(r.status()>=400)fail.push(r.url())})
 p.on('request',r=>{if(!r.url().startsWith(url))fail.push(r.url())})
 if(w===320)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)}})
 const L=s=>p.locator(s),snap=async n=>p.screenshot({path:path.join(out,'atelier-'+w+'-'+n+'.png')})
 const center=async s=>{await L(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(340)}
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w+' '+p.url())

 const outgoing=[]
 p.on('request',r=>{if(r.method()!=='GET'||r.url().includes('PRIVATE'))outgoing.push(r.method()+' '+r.url())})
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(url)
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Performance.enable')
 await p.evaluate(()=>document.fonts.ready)
 const press=async selector=>w<500?L(selector).tap():L(selector).click()
 const settle=async()=>p.waitForTimeout(w===1440?850:190)
 await settle();await fit();await snap('home')
 if(w===1440){
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
  const first=await metrics()
  const hz=await p.evaluate(async()=>{
   const target=document.querySelector('.material-jump i')
   target.animate([{transform:'translateX(0)'},{transform:'translateX(4px)'}],500)
   const frames=[]
   await new Promise(done=>requestAnimationFrame(function count(t){frames.push(t);if(t-frames[0]<510)requestAnimationFrame(count);else done()}))
   return Math.round((frames.length-1)*1000/(frames.at(-1)-frames[0]))
  })
  console.log('Chrome rAF Hz; Layout delta',hz,(await metrics()).LayoutCount-first.LayoutCount)
 }
 await center('#atelier');await settle();await fit();await snap('palette')
 assert.equal(await L('.sample-card').count(),6)
 await press('[data-brand=EGGER]');assert.equal(await L('.sample-card').count(),2)
 await press('[data-id=U702]');await press('.apply-w')
 assert.equal(await L('.wardrobe .decor').inputValue(),'U702')
 assert.match(await L('#wardrobe-som').innerText(),/Индивидуальный/)
 await center('.wardrobe .stage')
 if(w!==320){
  await L('.wardrobe .stage canvas').waitFor()
  await press('.wardrobe .open');await settle()
  const a=await L('.wardrobe .stage canvas').screenshot()
  await p.selectOption('.wardrobe .decor','K004');await center('.wardrobe .stage')
  assert(!a.equals(await L('.wardrobe .stage canvas').screenshot()))
 }
 await p.selectOption('.wardrobe .decor','base')
 await p.fill('#wardrobe-width','120')
 await press('.wardrobe .pin')
 assert.equal(await L('.saved-list article').count(),1)
 assert.match(await L('.saved-list strong').innerText(),/198–277/)
 await press('[data-brand=Kronospan]')
 await press('[data-id=K003]');await press('.apply-k')
 await center('.kitchen .stage')
 const canvas=L('.kitchen .stage canvas')
 if(w!==320)await canvas.waitFor()
 await p.fill('#kitchen-length','3.6')
 await center('.kitchen .stage')
 await press('.modules summary');await center('.kitchen .stage')
 for(const [key,val] of [['decor','1917L'],['pitch','narrow'],['upper','open'],['storage','doors'],['appliance','none'],['appliance','hob'],['led','cool']]){
   const before=w===320?null:await canvas.screenshot()
   await p.selectOption(key==='led'?'#led':'.kitchen .'+key,val)
   await center('.kitchen .stage')
   if(before)assert(!before.equals(await canvas.screenshot()),key)
 }
 await fit();await snap('kitchen')
 await press('.kitchen .pin');await settle()
 assert.equal(await L('.saved-list article').count(),2)
 await p.reload()
 await center('#saved');await settle();await fit();await snap('saved')
 assert.equal(await L('.saved-list article').count(),2)
 await L('.compare-plan').first().click()
 await L('.compare-plan').last().click()
 await settle();await fit()
 assert.equal(await L('#compare-plans a').count(),2)
 assert((await L('#compare-plans').innerText()).includes('1917L'))
 await snap('comparison')
 for(const langCode of ['ky','en','ru']){
   await p.selectOption('#language-toggle',langCode);await fit()
   if(langCode==='en')assert(!/[а-яё]/i.test(await L('body').innerText()),'untranslated: '+(await L('body').innerText()).split('\n').filter(l=>/[а-яё]/i.test(l)).join(' '))
   for(const a of await L('.saved-list article').last().locator('[href^="https://wa.me"]').all()){
    const href=new URL(await a.getAttribute('href'))
    assert(href.searchParams.get('text').includes('1917L'))
    assert(href.searchParams.get('text').includes('appliance=hob'))
   }
 }
 await L('.edit-plan').last().click()
 await p.waitForURL(/model=calculator/)
 assert.equal(await L('.kitchen .decor').inputValue(),'1917L')
 assert.equal(await L('.appliance').inputValue(),'hob')
 await center('.kitchen .stage');await settle()
 await press('.kitchen .save')
 await L('#pdf[open]').waitFor()
 await p.pdf({path:path.join(out,'atelier-'+w+'.pdf'),preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false})
 await press('.dismiss')
 await press('.kitchen .try')
 const uploader=L('#room input[type=file]')
 await uploader.setInputFiles({name:'PRIVATE.png',mimeType:'image/png',buffer:Buffer.from('not an image')})
 assert(await L('.room-scene').isHidden())
 const photo={name:'PRIVATE.jpeg',mimeType:'image/jpeg',buffer:fs.readFileSync('collection-room.jpeg')}
 await uploader.setInputFiles(photo)
 const result=L('.room-scene canvas')
 await result.waitFor();await settle();await fit();await snap('room')
 const before=await result.screenshot()
 await result.press('ArrowLeft');await L('#scale').press('Home')
 await p.waitForTimeout(150)
 assert(!before.equals(await result.screenshot()))
 await press('.recenter');await p.waitForTimeout(150)
 assert.equal(await L('#scale').inputValue(),'77')
 await press('.forget')
 assert.equal(await uploader.inputValue(),'')
 assert.equal(await result.evaluate(c=>c.width),1)
 await uploader.setInputFiles(photo);await result.waitFor()
 await p.keyboard.press('Escape');await p.waitForTimeout(230)
 assert.equal(await result.evaluate(c=>c.width),1)
 assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('PRIVATE')))
 await L('.saved-list .remove-plan').first().click()
 await p.reload();assert.equal(await L('.saved-list article').count(),1)
 await L('.saved-list .remove-plan').first().click()
 assert.equal(await L('.saved-list article').count(),0)
 assert.deepEqual(outgoing,[])
 assert.deepEqual(fail,[])
 console.log('PASS atelier',w)
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})