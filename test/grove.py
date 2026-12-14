import shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844})
 errors=[]; p.on('pageerror',errors.append)
 p.route("**/*.supabase.co/**",lambda r:r.abort())
 p.goto('http://localhost:8791/')
 p.wait_for_timeout(900)
 p.screenshot(path='screens/start.png')
 p.locator('.grove canvas').click(position={'x':80,'y':180})
 assert p.locator('.scout').evaluate('e=>parseFloat(e.style.left)<30')
 for i in range(3):p.locator('.bud').nth(i).click(timeout=2000)
 assert "All pollinated" in p.locator(".garden-tip").inner_text()
 p.locator('.welcome-btns button').first.click()
 p.wait_for_timeout(400)
 p.screenshot(path='screens/login.png')
 p.locator('.guide-bee').click(timeout=2500)
 p.locator('.modal .btn').click()
 p.evaluate("""async()=>{const {S,me}=await import('./cloud.js');me.role='student';S.student={name:'Rose',bee:'pip',settings:{placed:true}};(await import('./ui.js')).go('/home')}""")
 p.wait_for_timeout(900)
 p.screenshot(path='screens/home.png')
 p.locator('.field-note').first.click(timeout=4000)
 p.wait_for_timeout(450)
 p.screenshot(path='screens/note.png')
 assert p.locator('.field-note.found').count()==1
 p.locator('.modal .btn').click()
 p.locator('.node.locked').first.click(timeout=4000)
 p.wait_for_timeout(2700)
 assert p.locator('.home').count()==1
 p.route('**/rest/v1/store_items**',lambda r:r.fulfill(json=[dict(id='neck_bow',slot='neck',name='Bow tie',price=5,kind='costume')]))
 p.evaluate("async()=>{(await import('./ui.js')).go('/store')}")
 p.locator('.try-on').click(timeout=4000)
 p.wait_for_timeout(500)
 p.screenshot(path='screens/costumes.png')
 assert p.locator('.fitting .cos-neck').count()==1
 p.locator('.fitting button').click()
 assert p.evaluate("async()=> (await import('./cloud.js')).S.inventory.length===0")
 p.set_viewport_size({'width':320,'height':568})
 p.emulate_media(reduced_motion='reduce')
 p.evaluate("async()=>{(await import('./ui.js')).go('/welcome')}")
 p.wait_for_timeout(300)
 p.screenshot(path='screens/small.png')
 assert p.locator('.welcome').evaluate('e=>e.scrollWidth===e.clientWidth')
 p.locator('.bud').first.focus()
 p.keyboard.press('Enter')
 assert '1 / 3' in p.locator('.garden-tip').inner_text()
 p.locator('.welcome-btns button').last.click()
 p.wait_for_selector('.auth',timeout=3000)
 assert not errors,errors
 # Check the picture-choice renderer at the smallest supported width.
 p.evaluate("""async()=>{
   const {render}=await import('./questions.js');
   const {screen}=await import('./ui.js');
   const body=screen('quiz');
   const choices=[['compass','Compass'],['ruler','Ruler'],['thermo','Thermometer'],['balance','Balance']];
   window.question=render({t:'pic',q:'Which tool helps you find north?',o:choices,a:0},body);
 }""")
 p.locator('.opt[data-i="0"]').click()
 assert p.evaluate('question.local()===1')
 p.wait_for_function("""()=>[...document.querySelectorAll('.opt')].every(b=>getComputedStyle(b).opacity==='1' && b.scrollWidth<=b.clientWidth+1)""",timeout=2500)
 p.screenshot(path='screens/quiz.png')
 p.evaluate("""async()=>{
   const {results}=await import('./learn.js');
   await results({kind:'lesson',ref:'c1s1',score:1,stars:3,earned:3,achievements:[],offline:false});
 }""")
 p.wait_for_timeout(500)
 assert p.locator('.res-stars .on svg').count()==3
 p.wait_for_function("()=>[...document.querySelectorAll('.res-stars span')].every(b=>b.getBoundingClientRect().width>25)",timeout=2500)
 p.screenshot(path='screens/rewards.png')
 # Exercise each object and character without a live student account.
 p.set_viewport_size({'width':720,'height':960})
 p.emulate_media(reduced_motion='no-preference')
 p.evaluate("""async()=>{
   const {Bee,CREW,MENTOR_INFO}=await import('./bee.js');
   const {px}=await import('./objects.js');
   const {ART_NAMES}=await import('./pixel.js');
   const {SPRITES}=await import('./sprites2.js');
   const gallery=document.createElement('div');
   document.body.replaceChildren(gallery);
   gallery.style.cssText='display:grid;grid-template-columns:repeat(6,1fr);padding:8px;background:#ffefd0';
   for(const id of [...CREW.map(b=>b.id),...Object.keys(MENTOR_INFO)]) {
     const box=document.createElement('div');
     box.style.cssText='width:110px;height:110px';
     gallery.append(box);new Bee(box,id);
   }
   for(const n of new Set([...ART_NAMES,...Object.keys(SPRITES)])){
     const box=document.createElement('div');
     box.style.cssText='display:grid;justify-items:center;align-content:center;height:100px;font-weight:bold';
     box.innerHTML=px(n,72)+'<span>'+n+'</span>';
     gallery.append(box);
     if(box.querySelector('svg').viewBox.baseVal.width!==32)throw Error(n);
   }
 }""")
 p.wait_for_timeout(300)
 p.screenshot(path='screens/collection.png',full_page=True)
 assert not errors,errors
