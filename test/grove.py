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
 for i in range(3):p.locator('.bud').nth(i).click(timeout=2000)
 assert "All pollinated" in p.locator(".garden-tip").inner_text()
 p.locator('.welcome-btns button').first.click()
 p.wait_for_timeout(400)
 p.screenshot(path='screens/login.png')
 p.evaluate("""async()=>{const {S,me}=await import('./cloud.js');me.role='student';S.student={name:'Rose',bee:'pip',settings:{placed:true}};(await import('./ui.js')).go('/home')}""")
 p.wait_for_timeout(900)
 p.screenshot(path='screens/home.png')
 p.locator('.field-note').first.click(timeout=4000)
 assert p.locator('.field-note.found').count()==1
 p.locator('.node.locked').first.click(timeout=4000)
 assert p.locator('.home').count()==1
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
