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
 p.on('request',r=>{if(!r.url().startsWith(url))fail.push(r.url())})
 if(w===320)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.includes('webgl')?null:get.call(this,t,...args)}})
 const L=s=>p.locator(s),snap=async n=>p.screenshot({path:path.join(out,'catalog-'+w+'-'+n+'.png')})
 const center=async s=>{await L(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(340)}
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w+' '+p.url())


 await p.goto(url+'#catalog')
 await p.evaluate(()=>document.fonts.ready)
 const activate=async node=>w<500?node.tap():node.press('Enter')
 for(const [i,lang] of ['ru','ky','en'].entries()){
  await p.selectOption('#language-toggle',lang)
  for(const [type,count] of [['all',11],['wardrobe',2],['other',2],['kitchen',7]]){
   await L('[data-filter='+type+']').click()
   assert.equal(await L('.models article').count(),count)
  }
  const cards=L('.kitchen-concept')
  assert.equal(await cards.count(),5)
  const names=new Set()
  await L('#catalog').evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}))
  await p.waitForTimeout(800)
  await fit()
  await snap(lang)
  for(let j=0;j<5;j++){
   const card=cards.nth(j),img=card.locator('img'),opener=card.locator('.inspect')
   await card.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   const m=await p.evaluate(n=>window.jampoModels[n],j)
   assert.equal(await card.locator('h3').innerText(),m.name[i])
   assert.equal(await card.locator('p').textContent(),m.spec[i])
   assert((await card.locator('small').textContent()).includes(['Под заказ','Буйрутма','Made to order'][i]))
   names.add(m.name[i])
   await img.evaluate(e=>e.decode())
   const info=await img.evaluate(e=>[e.loading,e.currentSrc,e.alt,e.clientWidth/e.clientHeight])
   assert.equal(info[0],'lazy')
   assert(info[1].endsWith(m.thumb)||info[1].endsWith(m.image))
   assert.equal(info[2],m.alt[i])
   assert(Math.abs(info[3]-1.5)<.015)
   const a=card.locator('a'),href=new URL(await a.getAttribute('href'))
   assert.equal(href.origin+href.pathname,'https://wa.me/996555424216')
   assert.equal(await a.getAttribute('rel'),'noopener noreferrer')
   assert((await a.textContent()).includes(['Обсудить проект','Долбоорду талкуулоо','Discuss project'][i]))
   const text=href.searchParams.get('text')
   assert(text.includes(m.name[i])&&text.includes(['стоимость','баасы','price'][i]))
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
  assert.equal(names.size,5)
  await fit()
  assert.deepEqual(fail,[])
  console.log('PASS catalog',w,lang,'5/5, filters, images, zoom, drafts')
 }
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})
