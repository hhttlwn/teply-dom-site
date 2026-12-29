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

 const L=s=>p.locator(s),snap=async n=>p.screenshot({path:path.join(out,'lab-'+w+'-'+n+'.png')})
 const center=async s=>{await L(s).evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(340)}
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w+' '+p.url())
 const pause=async()=>p.waitForTimeout(w===1440?1750:230)
 const press=async s=>w<500?L(s).tap():L(s).click()
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 await p.fill('#kitchen-length','3.6')
 await center('.kitchen .stage')
 const c=L('.kitchen .stage canvas')
 await c.waitFor()
 await pause()
 await snap('assembled');await fit()
 await press('.kitchen .part-toggle')
 await pause()
 const original=await c.screenshot({path:path.join(out,'lab-'+w+'-start.png')})
 await press('.unpack')
 await pause()
 const apart=await c.screenshot()
 assert(!original.equals(apart))
 await snap('exploded')
 await press('.night');await pause()
 assert(!apart.equals(await c.screenshot()))
 await snap('evening')
 await L('.separate').press('Home');await pause()
 assert.equal(await L('.unpack').getAttribute('aria-pressed'),'false')
 assert.equal(await L('.kitchen .part-toggle').getAttribute('aria-pressed'),'true')
 await press('.night');await pause()
 const end=await c.screenshot({path:path.join(out,'lab-'+w+'-end.png')})
 // One channel can differ by a rounding level where glow blends with the viewport.
 const drift=await p.evaluate(async urls=>{
  const pixels=await Promise.all(urls.map(async data=>{
   const bytes=Uint8Array.from(atob(data),s=>s.charCodeAt(0))
   const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
   const c=new OffscreenCanvas(img.width,img.height).getContext('2d')
   c.drawImage(img,0,0);return c.getImageData(0,0,img.width,img.height).data
  }))
  return pixels[0].reduce((sum,v,i)=>sum+Math.abs(v-pixels[1][i]),0)/pixels[0].length
 },[original,end].map(b=>b.toString('base64')))
 console.log('Assembly mean absolute channel delta',w,drift)
 assert(drift<.1)
 await L('.separate').press('End');await pause()
 await press('.kitchen .part-toggle')
 assert.equal(await L('.separate').inputValue(),'0')
 await press('.night')
 await press('.kitchen .share')
 assert(new URL(await L('.kitchen .shared input').inputValue()).searchParams.get('evening')==='1')
 await center('.kitchen .stage')
 await press('.night')
 await press('.kitchen .finish summary')
 await center('.kitchen .finish')
 await press('.kitchen [data-texture=marble]')
 await press('.kitchen [data-texture=fluted]')
 await press('.kitchen [data-texture=black]')
 assert.equal(await L('.kitchen .countertop').inputValue(),'marble')
 await fit();await snap('samples')
 for(const kind of ['corner','u']){
  await p.fill('#kitchen-length',kind==='u'?'6':'4.8')
  await p.selectOption('#layout',kind)
  await center('.kitchen .stage')
  await press('.unpack');await pause();await snap(kind)
  await press('.unpack')
 }
 await p.selectOption('#language-toggle',lang)
 await center('.collection .cards')
 const opener=L('.collection .inspect').first()
 if(w===1440)await opener.press('Enter');else await opener.tap()
 await L('#viewer[open]').waitFor()
 await L('.pan img').evaluate(i=>i.decode())
 await press('.zoom')
 assert(await L('.pan').evaluate(el=>el.scrollWidth>el.clientWidth))
 await p.keyboard.press('ArrowRight')
 await snap('zoom')
 await press('.zoom')
 if(w===1440)await p.keyboard.press('ArrowRight')
 else {
  const session=await p.context().newCDPSession(p)
  for(const [type,x] of [['touchStart',260],['touchMove',155],['touchEnd',0]])await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:300}]:[]})
 }
 await p.waitForTimeout(400)
 assert.equal(await L('#viewer output').textContent(),'2 / 3')
 await snap('gallery')
 await p.keyboard.press('Escape')
 assert(await opener.evaluate(el=>document.activeElement===el))
 await center('.models')
 await L('.models .inspect').first().click()
 await L('#viewer[open]').waitFor()
 await press('.forward')
 await press('.exit')
 assert(!await L('#viewer').isVisible())
 await fit()
 assert.deepEqual(fail,[])
 console.log('PASS studio',w)
 await p.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})