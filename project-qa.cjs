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
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<500,isMobile:w<500,reducedMotion:'reduce'})
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>fail.push(e.message))
 p.on('console',m=>{if(m.type()==='error')fail.push(m.text().slice(0,170))})
 p.on('response',r=>{if(r.status()>=400)fail.push(r.url())})
 p.on('request',r=>{if(!r.url().startsWith(url))fail.push(r.url())})
 if(w===320)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)}})
 const L=s=>p.locator(s),snap=async n=>p.screenshot({path:path.join(out,'studio-'+lang+'-'+n+'.png')})
 const center=async s=>{await L(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(340)}
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w+' '+p.url())
 const response=await p.goto(url)
 if(url.startsWith('https:')){assert.equal(response.headers()['x-robots-tag'],'noindex');assert(response.headers()['content-security-policy'].includes("script-src 'self'"))}
 await p.selectOption('#language-toggle',lang)
 await p.fill('[name=name]','PRIVATE_test')
 await p.fill('[name=details]','NEVER_EXPORT')
 await center('#compare');await L('.split input').press('ArrowRight')
 assert.equal(await L('.split input').inputValue(),'51')
 await snap('comparison')
 await L('.quick button').click();assert(await L('#shortcuts').isVisible());await p.keyboard.press('Escape')
 for(const id of ['#wardrobe','#calculator']){
  const wardrobe=id==='#wardrobe',unit=L(id)
  if(wardrobe){await p.selectOption('#wardrobe-type','sliding');await p.fill('#wardrobe-width','120')}
  else await p.fill('#kitchen-length','3.6')
  await center(id+' .stage')
  if(w!==320)await L(id+' .stage canvas').waitFor()
  await unit.locator('.finish summary').click()
  const c=unit.locator('.stage canvas')
  for(const [k,v] of [['surface','gloss'],['surface','fluted'],['handle','black'],['handle','profile'],...(!wardrobe?[['countertop','graphite'],['countertop','marble']]:[])]){
   await center(id+' .stage')
   const last=w===320?null:await c.screenshot()
   await unit.locator('.'+k).selectOption(v)
   await center(id+' .stage')
   if(last)assert(!last.equals(await c.screenshot()),'material '+k+' '+v)
   assert.match(await unit.locator('.quote strong').innerText(),/Индивидуальный|Жеке|Custom/)
  }
  await fit()
  await unit.locator('.share').click()
  const link=await unit.locator('.shared input').inputValue()
  assert(!link.includes('PRIVATE')&&!link.includes('NEVER'))
  assert(link.includes('fluted')&&link.includes('profile'))
  const t=await browser.newPage()
  await t.goto(link)
  assert.equal(await t.locator(id+' .surface').inputValue(),'fluted')
  assert.equal(await t.locator('html').getAttribute('lang'),lang)
  await t.close()
  if(wardrobe){
    await unit.locator('.surface').selectOption('base')
    await unit.locator('.handle').selectOption('base')
    assert.match(await L('#wardrobe-usd').innerText(),/317–475/)
  }
  await unit.locator('.save').click()
  await L('#pdf[open]').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  assert(!/PRIVATE|NEVER/.test(await L('#pdf').innerText()))
  if(w!==320)assert(await L('#pdf canvas').evaluate(c=>c.width>200&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)))
  else await L('#pdf img').evaluate(e=>e.decode())
  await snap(wardrobe?'cabinet':'kitchen')
  await p.pdf({path:path.join(out,'Jampo-'+lang+'-'+(wardrobe?'wardrobe':'kitchen')+'.pdf'),preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false})
  await L('.dismiss').click()
  await unit.locator('input[inputmode]').first().fill('')
  assert(await unit.locator('.save').isDisabled())
  assert(await unit.locator('.share').isDisabled())
 }
 assert.deepEqual(await L('.guides a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),['kitchens/','wardrobes/'].map(route=>route+(lang==='ru'?'':lang+'/')))
 const sitemap=await (await p.request.get(url+'sitemap.xml')).text()
 assert((await (await p.request.get(url+'robots.txt')).text()).includes('https://jampo-style.pages.dev/sitemap.xml'))
 for(const route of ['kitchens/','wardrobes/']){
  const sub=route+(lang==='ru'?'':lang+'/')
  const r=await p.goto(url+sub)
  assert.equal(r.status(),200);assert.equal(await L('html').getAttribute('lang'),lang)
  const canonical='https://jampo-style.pages.dev/'+sub
  assert.equal(await L('link[rel=canonical]').getAttribute('href'),canonical)
  assert.equal(JSON.parse(await L('script[type="application/ld+json"]').textContent()).url,canonical)
  if(url.startsWith('https:'))assert.equal(r.headers()['x-robots-tag'],'noindex')
  assert(sitemap.includes(canonical))
  await fit();await snap(route.slice(0,-1))
  await L('.button').click();await p.waitForURL(/model=/)
  if(route==='wardrobes/')assert.equal(await L('#wardrobe-type').inputValue(),'sliding')
 }
 await p.goto(url+'?model=wardrobe&wardrobe-width=7777&surface=invalid&finish=55#wardrobe')
 assert.equal(await L('#wardrobe-width').inputValue(),'200')
 assert.equal(await L('#wardrobe .surface').inputValue(),'base')
 assert.deepEqual(fail,[])
 console.log('PASS',w,lang)
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})