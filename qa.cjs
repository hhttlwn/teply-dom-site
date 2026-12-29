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
 for(const [mode,width,height] of [['desktop',1440,960],['phone',390,844],['fallback',320,740]]){
 const mobile=mode!=='desktop', errors=[]
 const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:mode==='fallback'?'reduce':'no-preference'})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,190))})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 p.on('request',r=>{if(!r.url().startsWith(url))errors.push('external '+r.url())})
 await p.addInitScript(disabled=>{
  if(disabled){const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.includes('webgl')?null:orig.call(this,t,...a)}}
  new PerformanceObserver(list=>window.lcp=list.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})
  window.open=(href)=>window.captured=href
 },mode==='fallback')
 const L=s=>p.locator(s), txt=async s=>(await L(s).innerText()).replace(/\s/g,'')
 const snap=async name=>p.screenshot({path:path.join(out,mode+'-'+name+'.png')})
 const center=async sel=>{await L(sel).evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));await p.waitForTimeout(350)}
 const input=async(s,n)=>{await L(s).focus();await L(s).selectText();await p.keyboard.press('Backspace');assert.equal(await L(s).inputValue(),'');await L(s).pressSequentially(n);assert.equal(await L(s).inputValue(),n)}
 const valid=async(w,re)=>{for(const i of ['one','two']){
  const href=await L('#'+(w?'wardrobe-':'')+'whatsapp-'+i).getAttribute('href')
  if(!re){assert.equal(href,null);continue}
  assert(href.startsWith('https://wa.me/'+(i==='one'?'996555424216':'996556117760')+'?text='))
  assert(!href.includes(' '));assert.match(new URL(href).searchParams.get('text'),re)
 }}
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(900)
 await snap('hero')
 console.log(mode,await p.evaluate(()=>({lcp:Math.round(window.lcp),load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),bytes:performance.getEntriesByType('resource').reduce((a,e)=>a+e.encodedBodySize,0),overflow:document.documentElement.scrollWidth-innerWidth})))
 assert.equal(await L('.spot').getAttribute('href'),'#calculator')
 await L('.photo-light').click();assert(await L('.dim').count())
 await L('.button[href="#wardrobe"]').click()
 await p.waitForTimeout(1100)
 await center('#wardrobe .stage')
 await snap('wardrobe')
 for(const id of ['#wardrobe','#calculator']){
  const s=id+' .stage'
  await center(s)
  if(mode==='fallback'){await L(s+'.static .fallback').waitFor();assert(await L(s+' img').evaluate(e=>e.naturalWidth>0));continue}
  const c=L(s+' canvas');await c.waitFor()
  const shot=()=>c.screenshot()
  let last=await shot()
  const change=async label=>{await p.waitForTimeout(460);let next=await shot();assert(!last.equals(next),label);last=next}
  await L(s+' .part-list option').first().waitFor({state:'attached'});await L(s+' .open').click();await change('open')
  await L(s+' .light').click();await change('LED')
  await L(s+' .rotate').first().click();await change('rotate')
  await L(s+' .viewport').press('ArrowRight');await change('keyboard')
  const b=await c.boundingBox()
  await p.mouse.move(b.x+80,b.y+80);await p.mouse.down();await p.mouse.move(b.x+155,b.y+80,{steps:6});await p.mouse.up()
  await change('drag')
  await L(id+' .swatches button').nth(2).click();await center(s);await change('finish')
  await p.selectOption(id==='\x23wardrobe'?'#wardrobe-type':'#kitchen-package',id==='#wardrobe'?'sliding':'recommended')
  await center(s);await change('type')
  await snap(id==='#wardrobe'?'sliding':'kitchen')
 }
 await p.selectOption('#wardrobe-type','hinged');await p.selectOption('#kitchen-package','economy')
 const w='#wardrobe-width',h='#wardrobe-height',k='#kitchen-length'
 await input(w,'120');assert.equal(await txt('#wardrobe-usd'),'198–277$');await valid(true,/120 см/)
 await input(h,'220');assert.equal(await txt('#wardrobe-som'),'17300–24200сом')
 await input(k,'12');assert.equal(await txt('#estimate-total'),'204000–300000сом');await valid(false,/12 пог/)
 for(const [field,min,max,bad,isW] of [[k,'0.5','30','30.1',false],[w,'40','600','601',true],[h,'50','350','351',true]]){
  for(const value of ['',bad,'-1','abc','0','1e3']){
   await L(field).fill(value);await valid(isW,null);assert.equal(await txt(isW?'#wardrobe-usd':'#estimate-total'),'—')
  }
  const stem=field.replace('kitchen-','')
  for(const [limit,action] of [[min,'minus'],[max,'plus']]){
   await input(field,limit);await L(stem+'-'+action).click();assert.equal(await L(field).inputValue(),limit);await valid(isW,/./)
  }
 }
 for(const v of ['2.5','2,5']){await input(k,v);assert.equal(await txt('#estimate-total'),'42500–62500сом')}
 await L('#length-plus').click();assert.equal(await L(k).inputValue(),'2.6')
 await input(w,'120');await input(h,'220');await p.selectOption('#wardrobe-type','sliding')
 assert.equal(await txt('#wardrobe-usd'),'317–475$')
 await p.selectOption('#kitchen-package','recommended');assert.equal(await txt('#estimate-total'),'57200–83200сом')
 for(const [lang,re] of [['en',/^Hello/],['ky',/^Саламатсызбы/],['ru',/^Здравствуйте/]]){
   await p.selectOption('#language-toggle',lang)
   assert.equal(await L('html').getAttribute('lang'),lang)
   await valid(true,re);await valid(false,re)
   const project=new URL(await L('#project-link').getAttribute('href'))
   assert.equal(project.origin+project.pathname,'https://wa.me/996555424216')
   assert.match(project.searchParams.get('text'),lang==='en'?/paid 3D/:lang==='ky'?/акы төлөнүүчү 3D/:/платный 3D/)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+mode+' '+lang)
   if(lang==='en')assert(!/[а-яё]/i.test(await L('body').innerText()))
   await p.selectOption('[name=type]','Другая мебель')
   await p.fill('[name=otherFurniture]','Desk & <abc> ?')
   await L('.request-actions button').last().click()
   const msg=await p.evaluate(()=>window.captured);assert(msg.startsWith('https://wa.me/996556117760?text='));assert(msg.includes('%26%20%3Cabc%3E'))
   await p.selectOption('[name=type]','Кухня');assert(await L('#other-furniture-field').isHidden())
 }
 await center('#catalog')
 await snap('catalog')
 assert.equal(await L('.models article').count(),61)
 for(const f of ['other','wardrobe','kitchen']){
  await L('[data-filter='+f+']').click()
  assert.equal(await L('.models article').count(),{kitchen:21,wardrobe:17,other:23}[f])
  assert((await L('.models a[target]').first().getAttribute('href')).includes('?text='))
 }
 while(await L('.catalog-more button').isVisible())await L('.catalog-more button').click()
 await L('.models article').last().locator('a').first().click()
 await center('#calculator .stage')
 assert.equal(await L('#design').inputValue(),'tech')
 assert.equal(await L('#layout').inputValue(),'corner')
 assert.equal(await txt('#estimate-total'),'Индивидуальныйрасчёт')
 await valid(false,/Хай-тек.*Угловая.*4,5.*LED.*Нейтральный/)
 await snap('tech')
 const canvas=L('#calculator .stage canvas')
 const initial=mobile?null:await canvas.screenshot()
 await p.selectOption('#layout','u')
 await center('#calculator .stage')
 if(!mobile)assert(!initial.equals(await canvas.screenshot()))
 await valid(false,/П-образная/)
 await p.selectOption('#led','warm')
 await valid(false,/Тёплый/)
 await p.selectOption('#filling','shelves')
 await valid(true,/Полки и ящики/)
 assert.equal(await txt('#wardrobe-usd'),'')
 for(const [code,match] of [['ky',/Жеке/],['en',/Custom/],['ru',/Индивидуальный/]]){
  await p.selectOption('#language-toggle',code)
  assert.match(await txt('#estimate-total'),match)
  assert.match(await txt('#wardrobe-som'),match)
  if(code==='en')assert(!/[а-яё]/i.test(await L('body').innerText()))
 }
 await L(k).fill('');await valid(false,null)
 await p.selectOption('#design','classic');await p.selectOption('#layout','straight')
 await input(k,'12');await valid(false,/12 пог/)
 await p.selectOption('#filling','standard');await valid(true,/120 см/)
 if(!mobile){
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
  await p.waitForTimeout(200)
  await p.evaluate(()=>scrollTo({top:360,behavior:'instant'}))
  await p.waitForTimeout(250)
  console.log('Scrolled transform',await L('.frame').evaluate(e=>getComputedStyle(e).transform))
 }
 assert.deepEqual(errors,[])
 console.log(mode,'PASS')
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})


