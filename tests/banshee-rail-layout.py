from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=(root/'assets/renderer-inject.js').read_text('utf8')
binding=source[source.index('  window[STATE_KEY]?.disposeRail?.();'):source.index('  const frameSources =')]
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 t=b.new_page(viewport={'width':1200,'height':700})
 t.set_content("""<html class="codex-dream-skin dream-pack-banshee" data-dream-pack-ready="banshee-v1"><style>main{position:relative;width:980px;margin:auto;--dream-rail-top:100px;--dream-rail-height:465px;--dream-safe-x:50px}nav{position:absolute;left:-26px}button{width:36px;border:none;padding:0;box-sizing:border-box}#rail{display:flex;flex-direction:column;overflow-y:auto}</style><main data-dream-integrated-bar><nav><div id="rail" data-thread-user-message-navigation-rail-list><div></div></div></nav></main></html>""")
 t.add_style_tag(content=(root/'styles/banshee/style.css').read_text('utf8'))
 t.evaluate('''()=>{const STATE_KEY="test";'''+binding+'''
 window.fill=n=>{rail.firstChild.replaceChildren();for(let i=0;i<n;i++){
 if(i%20===0) rail.firstChild.append(document.createElement("div"));
 let e=document.createElement("button");e.onclick=()=>window.clicked=i;
 rail.firstChild.lastChild.append(e);if(i===n-1)e.setAttribute("aria-current","true")}};
 fill(5);bindRail(rail);window.dispose=disposeRail}''')
 for n in [5,46,47,120,20]:
  t.evaluate('fill('+str(n)+')');t.wait_for_timeout(270)
  a=t.evaluate("""()=>{let m=document.querySelector('.dream-rail-mirror'),l=Array.from(rail.querySelectorAll('button')).map(b=>b.getBoundingClientRect().top),r=Array.from(m.querySelectorAll('i')).map(b=>b.getBoundingClientRect().top);return [l[0],l.at(-1),Math.min(...l.slice(1).map((v,i)=>v-l[i])),rail.scrollTop,m.scrollTop,Math.max(...l.map((v,i)=>Math.abs(v-r[i])))]}""")
  print(n,a,t.evaluate("[rail.scrollHeight,rail.clientHeight,rail.firstChild.offsetHeight]"))
  assert a[2]>=9.99 and a[3]==a[4] and a[5]<1 and abs(a[1]-563)<1
  if n==120:
   t.mouse.move(1100,222);t.locator('.dream-rail-mirror').hover();t.mouse.wheel(0,-180);t.wait_for_timeout(150)
   assert t.evaluate("rail.scrollTop===document.querySelector('.dream-rail-mirror').scrollTop && rail.scrollTop<735")
 t.locator('.dream-rail-mirror i').nth(6).click();assert t.evaluate("window.clicked")==6
 t.evaluate("dispose()");assert not t.locator('.dream-rail-mirror').count()
 b.close()
