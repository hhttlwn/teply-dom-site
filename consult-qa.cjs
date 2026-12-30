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
 for(const [width,height] of [[390,844],[320,740],[1440,960]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:width<800,hasTouch:width<800,reducedMotion:'reduce'})
  p.setDefaultTimeout(9000)
  const L=s=>p.locator(s)
  let capture=false,network=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
  p.on('request',r=>{
   if(capture)network.push(r.url())
   if(!r.url().startsWith(url)||r.method()!=='GET')errors.push(r.url())
  })
  await p.addInitScript(noGL=>{
   window.open=u=>{window.draft=u}
   if(noGL){
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(kind,...rest){return kind.includes('webgl')?null:get.call(this,kind,...rest)}
   }
  },width===320)
  const snap=async n=>{
   await p.evaluate(()=>document.fonts.ready)
   await p.waitForTimeout(220)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.screenshot({path:path.join(out,'consult-'+width+'-'+n+'.png')})
  }
  const response=await p.goto(url)
  if(process.env.PREVIEW)assert.match(await response.headerValue('x-robots-tag')||'',/noindex/i)
  await p.evaluate(()=>localStorage.setItem('jampo:brief:1','invalid'))
  await p.reload()
  const next=()=>L('.brief-next').press('Enter')
  for(const lang of ['ru','ky','en']){
   await p.selectOption('#language-toggle',lang)
   if(width<800){await L('.menu').click();await L('#nav .brief-link').click()}
   else await L('header .outline').click()
   await snap(lang+'-start')
   await L('#brief-x').fill('31');await next()
   assert.equal(await L('#brief-x').getAttribute('aria-invalid'),'true')
   await L('#brief-x').fill('12');await L('#brief-budget').fill('220000')
   await next()
   await p.selectOption('#brief-style','minimal')
   await p.selectOption('#brief-storage','drawers')
   await p.selectOption('#brief-light','cool')
   await p.selectOption('#brief-handle','profile')
   await snap(lang+'-preferences')
   await next()
   await L('.brief-check input').first().press('Space')
   await snap(lang+'-checks')
   await L('.brief-save button').first().click()
   await p.reload()
   assert.equal(await L('#brief-x').inputValue(),'12')
   await next();await next()
   assert.equal(await L('.brief-check input:checked').count(),1)
   await next()
   assert.match((await L('#brief strong').innerText()).replace(/\s/g,''),/204000–300000/)
   assert.equal(await L('.brief-ideas button').count(),2)
   await snap(lang+'-ideas')
   assert(!await L('.brief-ideas img[src*=compact]').count())
   await L('.brief-ideas button').last().click()
   await L('.brief-draft').click()
   assert.equal(await L('[name=sizes]').inputValue(),lang==='ru'?'12 пог. м':lang==='en'?'12 linear m':'12 м')
   await L('.request-actions button').first().press('Enter')
   const draft=new URL(await p.evaluate(()=>window.draft))
   assert.equal(draft.origin+draft.pathname,'https://wa.me/996555424216')
   assert.match(draft.searchParams.get('text'),/1\/5/)
   await L('.brief-open').click()
   for(const [sel,v] of [['#kitchen-length','12'],['#led','cool'],['.kitchen .handle','profile'],['.storage','drawers']])assert.equal(await L(sel).inputValue(),v)
   await L('#wardrobe .brief-jump').click()
   await L('.brief-back').click();await L('.brief-back').click()
   await L('#brief-x').fill('120');await L('#brief-y').fill('220')
   await L('#brief-budget').fill('150')
   await next();await p.selectOption('#brief-storage','rail');await next()
   for(const b of await L('.brief-check input').all())await b.check()
   await next()
   assert.match(await L('#brief strong').innerText(),/198–277 \$/)
   assert(!await L('.brief-ideas img[src*=walk-in]').count())
   await snap(lang+'-wardrobe')
   await L('.brief-ideas button').last().click()
   await L('.brief-review summary').click()
   await L('.brief-draft').click()
   assert.match(await L('[name=details]').inputValue(),/5\/5/)
   await snap(lang+'-draft')
   await L('.brief-open').click()
   assert.equal(await L('#filling').inputValue(),'rail')
   assert.equal(await L('#wardrobe-width').inputValue(),'120')
   const id=lang==='ky'?'#calculator':'#wardrobe'
   await L(id+' .try').click()
   const file=L('#room input[type=file]')
   await p.waitForLoadState('networkidle')
   capture=true
   const large=Buffer.alloc(45)
   Buffer.from('89504e470d0a1a0a0000000d49484452','hex').copy(large)
   large.writeUInt32BE(9000,16);large.writeUInt32BE(9000,20);large.write('IDAT',37)
   for(const buffer of [large,Buffer.from('not an image'),Buffer.alloc(12582913)]){
    await file.setInputFiles({name:'PRIVATE.png',mimeType:'image/png',buffer})
    await p.waitForTimeout(90)
    assert(await L('.room-scene').isHidden())
   }
   const ext={ky:'webp',en:'png',ru:'jpeg'}[lang]
   const buffer=ext==='png'?Buffer.from(await p.evaluate(()=>{
    const c=document.createElement('canvas'),ctx=c.getContext('2d')
    for(const [i,color] of ['#737d73','#c09059','#765037'].entries()){
     ctx.fillStyle=color;ctx.fillRect(i*100,0,100,150)
    }
    return c.toDataURL().split(',')[1]
   }),'base64'):fs.readFileSync(ext==='webp'?'panorama-1920.webp':'collection-room.jpeg')
   await file.setInputFiles({name:'PRIVATE.'+ext,mimeType:'image/'+ext,buffer})
   await L('.tone button').first().waitFor()
   assert(await L('.tone').count()>=2)
   if(ext==='png')for(const code of ['U665','K003','K004'])assert((await L('.tone-match').innerText()).includes(code))
   assert(await L('.room-scene canvas').evaluate(c=>Math.max(c.width,c.height)<=1440))
   await L('.tone-match').evaluate(e=>e.scrollIntoView({block:'center'}))
   await snap(lang+'-palette')
   assert.deepEqual(network,[])
   assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('PRIVATE')))
   capture=false
   const code=(await L('.tone button').first().textContent()).split(' ')[1]
   await L('.tone button').first().press('Enter')
   await L('#room').waitFor({state:'hidden'})
   assert.equal(await L(id+' .decor').inputValue(),code)
   await L('.brief-save button').last().click()
   assert.equal(await p.evaluate(()=>localStorage.getItem('jampo:brief:1')),null)
   await L('.brief-tabs button').first().click()
   if(lang==='en')assert(!/[а-яё]/i.test(await L('#brief').innerText()))
   assert.deepEqual(errors,[])
   console.log('PASS',width,lang,'guide, prices, storage, checklist, draft, both studios, private photo, invalid inputs')
  }
  await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
