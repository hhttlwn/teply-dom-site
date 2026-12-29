// Run from repository root using Node + playwright-core 1.56.1 and installed Chrome.
const {chromium}=require('playwright-core'),fs=require('fs'),http=require('http'),assert=require('node:assert/strict')
const path=require('path')
const headers=Object.fromEntries(fs.readFileSync('_headers','utf8').trim().split('\n').slice(1).map(line=>{let i=line.indexOf(':');return [line.slice(0,i).trim(),line.slice(i+1).trim()]}))
const server=http.createServer((req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(!/^[\w.-]+$/.test(file)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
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

 for(const [mode,width,height] of [['wide',1440,960],['compact',390,844],['small',320,740]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,190))})
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 const L=s=>p.locator(s)
 const capture=async name=>p.screenshot({path:path.join(out,mode+'-'+name+'.png')})
 const center=async s=>{await L(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(220)}
 const tick=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 await capture('home')
 await center('#project')
 await capture('service')
 for(const id of ['#wardrobe','#calculator']){
  const w=id==='#wardrobe',stage=id+' .stage'
  const c=L(stage+' canvas'),select=L(stage+' .part-list'),one=L(stage+' .part-toggle'),all=L(stage+' .open')
  const buttons=async()=>select.locator('option').allTextContents()
  const count=async()=> (await buttons()).filter(v=>v.includes('✓')).length
  await center(stage)
  if(w){await p.selectOption('#wardrobe-type','sliding');await p.fill('#wardrobe-width','240');await p.fill('#wardrobe-height','230')}
  await center(stage)
  await c.waitFor()
  for(const variant of w?['sliding','hinged']:['straight','corner','u']){
   if(!w){
    await p.fill('#kitchen-length',variant==='straight'?'3.6':variant==='corner'?'4.8':'6')
    await p.selectOption('#design',variant==='u'?'tech':'classic')
   }
   await p.selectOption(w?'#wardrobe-type':'#layout',variant)
   await center(stage)
   await tick()
   if(await count())await all.click()
   await tick()
   assert.equal(await count(),0)
   const n=(await buttons()).length
   console.log(mode,variant,n)
   assert(n>=2)
   await capture(variant+'-closed')
   const closed=await c.screenshot()
   if(mode==='wide'||variant==='sliding'){
    for(let j=0;j<n;j++){
     await select.selectOption({index:j})
     await one.press('Enter');await tick()
     assert.equal(await count(),1)
     assert((await buttons())[j].includes('✓'))
     await one.press('Space');await tick()
     assert.equal(await count(),0)
    }
   }
   if(variant==='sliding'||variant==='straight'){
    const r=await c.boundingBox()
    const x=r.x+r.width*(variant==='sliding'?.33:.38),y=r.y+r.height*(w?.48:.26)
    if(width<500)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
    await tick()
    assert.equal(await count(),1,'tap '+variant)
    await capture(variant+'-single')
    await all.click();await tick()
   }
   await all.click();await tick()
   assert.equal(await count(),variant==='sliding'?n/2:n)
   await capture(variant+'-open')
   assert(!(await c.screenshot()).equals(closed))
   await all.click();await tick();assert.equal(await count(),0)
   for(let j=0;j<3;j++)await L(stage+' .rotate').last().click()
   await tick();assert(!(await c.screenshot()).equals(closed))
   for(let j=0;j<3;j++)await L(stage+' .rotate').first().click()
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
 }
 assert.deepEqual(errors,[])
 console.log(mode,'OK')
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
