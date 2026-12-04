const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
// Requires Playwright; start the static site first (python3 -m http.server 8765).
// Optional: DARKMODE_URL, DARKMODE_OUTPUT_DIR, CHROMIUM_EXECUTABLE.
const out=process.env.DARKMODE_OUTPUT_DIR || require('node:os').tmpdir();
const base=process.env.DARKMODE_URL || 'http://127.0.0.1:8765';
async function colors(page, clip, name) {
 const png=await page.screenshot({clip, ...(name ? {path:path.join(out,name)} : {})});
 return page.evaluate(async data=>{
  const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;let pink=0,blue=0;
  for(let i=0;i<a.length;i+=4){const pos=i/4;if(Math.hypot(pos%c.width-c.width/2,Math.floor(pos/c.width)-c.height/2)>Math.min(c.width,c.height)*.49)continue;const [r,g,b]=a.slice(i,i+3);if(r>180&&r>g*1.6&&r>b*1.2)pink++;if(b>140&&b>r*1.1&&g>r*1.03)blue++}return {pink,blue};
 },png.toString('base64'));
}
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE});
try {for(const config of [
 {name:'desktop',viewport:{width:1440,height:1000}},
 {name:'mobile',viewport:{width:390,height:844},isMobile:true,hasTouch:true},
 {name:'fallback',viewport:{width:1440,height:1000},fallback:true},
 {name:'reduced-motion',viewport:{width:1440,height:1000},reducedMotion:'reduce'}
]){
 const {name,fallback,...options}=config;const ctx=await browser.newContext(options);const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/api/instagram*',route=>route.fulfill({status:503,body:'{}'}));
 await p.addInitScript(({fallback})=>{sessionStorage.setItem('lj-geladen','1');if(fallback)document.startViewTransition=undefined},{fallback});
 await p.goto(base,{waitUntil:'domcontentloaded'});await p.locator('#sonne').scrollIntoViewIfNeeded();
 const clip=await p.locator('#sonne').boundingBox();
 async function state(night){assert.deepEqual(await p.evaluate(()=>{let s=document.querySelector('#site');return {night:s.classList.contains('theme-nacht'),day:s.classList.contains('theme-tag'),body:document.body.classList.contains('is-nacht'),pressed:document.querySelector('#mode-btn').getAttribute('aria-pressed'),label:document.querySelector('.mode__label').textContent,meta:document.querySelector('meta[name="theme-color"]').content,storage:localStorage.getItem('lj-modus'),pending:document.documentElement.classList.contains('vt-wechsel'),switching:s.classList.contains('is-switching'),face:Math.round(new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#sonne > .keep-tr')).transform).m11)}}),{night,day:!night,body:night,pressed:String(night),label:night?'Tag':'Nacht',meta:night?'#25252D':'#FFFFFF',storage:night?'nacht':'tag',pending:false,switching:false,face:night?-1:1});const c=await colors(p,clip,`${name}-${night?'night':'day'}.png`);assert.ok(night?c.pink===0&&c.blue>100:c.blue===0&&c.pink>100,JSON.stringify(c));}
 // Real hero pointer click, then interrupted bursts through every supported entry point.
 await p.locator('#sonne').click();await p.waitForTimeout(1900);await state(true);
 for(const count of [40,41,20]){const was=await p.evaluate(()=>document.querySelector('#site').classList.contains('theme-nacht'));
 await p.evaluate(async count=>{for(let i=0;i<count;i++){const targets=[document.querySelector('#mode-btn'),document.querySelector('#sonne'),document.querySelector('.topbar .coin')];targets[i%3].click();await new Promise(r=>setTimeout(r,8))}},count);
 await p.waitForTimeout(2100);await state(count%2?!was:was);}
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(200);await state(false);
 // Keyboard activation and persistence across a service-page navigation.
 await p.locator('#sonne').scrollIntoViewIfNeeded();await p.locator('#sonne').focus();await p.keyboard.press('Enter');await p.waitForTimeout(1900);await state(true);
 await p.goto(new URL('/branding.html',base).href,{waitUntil:'domcontentloaded'});assert.equal(await p.locator('#mode-btn').getAttribute('aria-pressed'),'true');
 assert.deepEqual(errors,[]);console.log(`${name}: 103 switches, parity, face pixels, reload, keyboard, service page passed`);await ctx.close();
} } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
