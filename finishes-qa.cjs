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

 const L=s=>p.locator(s),snap=async n=>p.screenshot({path:path.join(out,'finishes-'+w+'-'+n+'.png')})
 const center=async s=>{await L(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(340)}
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w+' '+p.url())


 p.on('pageerror',e=>console.log(e.message))
 const press=async el=>w<500?el.tap():el.click()
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(750)
 await fit()
 for(const id of ['wardrobe','calculator']){
  const root='#'+id,stage=root+' .stage',unit=L(root),C=s=>unit.locator(s)
  const c=C('.stage canvas'),all=C('.open')
  const check=async(name,previous)=>{
   await center(stage)
   await p.waitForTimeout(w===1440?550:80)
   await fit()
   const shot=await c.screenshot({path:path.join(out,'view-'+w+'-'+id+'-'+name+'.png')})
   if(previous)assert(!shot.equals(previous),'no change: '+id+' '+name)
   return shot
  }
  await center(stage);await c.waitFor()
  if(await all.getAttribute('aria-pressed')==='true')await press(all)
  const before=await check('default')
  const choose=async(zone,tone)=>{
   await press(C('[data-zone='+zone+']'))
   await press(C('.zone-palette [data-tone='+tone+']'))
   assert.equal(await C('.'+zone).inputValue(),tone)
  }
  await choose('carcass','graphite')
  let shell=await check('case',before)
  await press(C('[data-zone=face]'))
  await press(C('.swatches button').nth(1))
  assert.equal(await C('.carcass').inputValue(),'graphite')
  let face=await check('face',shell)
  await choose('plinth','walnut')
  const base=await check('plinth',face)
  await press(all)
  const open=await check('open',base)
  await choose('interior','ivory')
  const inside=await check('inside',open)
  assert.equal(await all.getAttribute('aria-pressed'),'true')
  await choose('carcass','walnut')
  assert.equal(await C('.interior').inputValue(),'ivory')
  assert.equal(await C('.swatches [aria-pressed=true]').getAttribute('aria-label'),'Молочный')
  await check('walnut',inside)
  if(id==='calculator')await choose('countertop','marble')
  await center(root+' .mix');await fit();await snap(id+'-palette')
  await center(stage);await snap(id+'-result')
  await press(C('.recipes summary'));await press(C('[data-set=night]'))
  assert.equal(await C('.carcass').inputValue(),'walnut')
  assert.equal(await C('.interior').inputValue(),'linen')
  await check('night',inside)
  await press(C('[data-set=nord]'));await check('nord')
  await choose('carcass','graphite')
  await choose('interior','walnut')
  await choose('plinth','olive')
  await check('final')
  await press(C('.save'))
  const pdf=L('#pdf')
  await pdf.waitFor()
  for(const text of ['Корпус','Графит','Внутри','Орех','Цоколь','Олива'])assert((await pdf.innerText()).includes(text),text)
  await p.pdf({path:path.join(out,'finishes-'+w+'-'+id+'.pdf'),preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false})
  await press(L('.dismiss'))
  await press(C('.share'))
  const share=await C('.shared input').inputValue()
  for(const pair of ['carcass=graphite','interior=walnut','plinth=olive'])assert(share.includes(pair))
  for(const link of await C('.wa a').all()){
   const text=new URL(await link.getAttribute('href')).searchParams.get('text')
   assert(/Корпус · Графит.*Внутри · Орех.*Цоколь · Олива/.test(text))
  }
  await press(C('.pin'))
  if(id==='wardrobe'){
   await p.selectOption('#wardrobe-type','sliding')
   const left=await check('sliding')
   await press(all)
   const shifted=await check('shifted',left)
   await choose('interior','oak')
   await check('sliding-oak',shifted)
   assert.equal(await all.getAttribute('aria-pressed'),'true')
  }
  await press(C('.restore-mix'))
  for(const k of ['carcass','interior','plinth'])assert.equal(await C('.'+k).inputValue(),'base')
  assert.match(await C('.quote strong').innerText(),/[0-9]/)
  console.log(w,id,'PASS')
 }
 await p.reload()
 assert.equal(await L('.saved-list article').count(),2)
 await L('.compare-plan').first().click()
 await L('.compare-plan').last().click()
 assert((await L('#compare-plans').innerText()).includes('Цоколь'))
 assert((new URL(await L('#compare-plans a').last().getAttribute('href'))).searchParams.get('text').includes('Корпус · Графит'))
 for(const loc of ['ky','en',lang]){
   await p.selectOption('#language-toggle',loc);await fit()
   assert.equal(await L('html').getAttribute('lang'),loc)
   if(loc==='en')assert(!/[а-яё]/i.test(await L('body').innerText()))
 }
 await L('.edit-plan').last().click()
 await p.waitForURL(/model=calculator/)
 assert.equal(await L('.kitchen .interior').inputValue(),'walnut')
 assert.equal(await L('.kitchen .carcass').inputValue(),'graphite')
 assert.equal(await L('.kitchen .plinth').inputValue(),'olive')
 await p.goto(url+'?model=wardrobe&carcass=invalid#wardrobe')
 assert.equal(await L('.wardrobe .carcass').inputValue(),'base')
 await fit()
 assert.deepEqual(fail,[])
 console.log('PASS',w)
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})