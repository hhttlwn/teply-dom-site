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

 const p=await browser.newPage({viewport:{width:1800,height:1200},deviceScaleFactor:1.5,reducedMotion:'reduce'})
 p.on('pageerror',e=>console.log(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))})
 await p.goto(url+'#calculator')
 await p.locator('#calculator .stage canvas').waitFor({timeout:6000})
 for(const n of ['oak','stone']){
 if(n==='stone'){
 await p.locator('.kitchen .swatches button').last().click()
 await p.locator('.kitchen summary').click()
 await p.selectOption('.countertop','marble')
 await p.selectOption('.kitchen .handle','profile')
 await p.locator('.kitchen .light').click()
 }
 await p.locator('#calculator .stage').evaluate(e=>e.scrollIntoView({block:'center'}))
 await p.waitForTimeout(500)
 const data=await p.locator('#calculator .stage canvas').evaluate(async c=>{
 const b=c.closest('.stage').querySelector('.light')
 b.click();await new Promise(requestAnimationFrame);b.click();await new Promise(requestAnimationFrame)
 return c.toDataURL('image/webp',.95)
 })
 fs.writeFileSync(n+'.webp',Buffer.from(data.split(',')[1],'base64'))
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()})