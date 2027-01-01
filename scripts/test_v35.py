from playwright.sync_api import sync_playwright
from pathlib import Path
base='http://127.0.0.1:8350/'
with sync_playwright() as pw:
 b=pw.chromium.launch()
 c=b.new_context(viewport=dict(width=768,height=1024),has_touch=True)
 t=b.new_page(viewport=dict(width=1366,height=900))
 s=c.new_page()
 errors=[]
 for p in (s,t):
  p.set_default_timeout(8500)
  p.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(base+'manage.html')
 t.wait_for_selector('#list button')
 assert t.locator('#list button').count()==12
 t.click('#new');t.fill('#alias','測試組');t.click('#create button')
 t.wait_for_function("document.querySelector('#code').innerText.includes('一次')")
 code=t.inner_text('#code').split()[0];t.click('#issue .close')
 s.goto(base)
 s.click('#cloud');s.fill('#studentCode',code);s.click('#connectForm button')
 s.wait_for_function("document.querySelector('#cloud').innerText.includes('已連線')")
 c.set_offline(True)
 f=s.frame_locator('iframe:visible')
 f.locator('#guess').select_option('0');f.locator('#run').tap();f.locator('#run').tap()
 s.tap('#note');s.fill('#words','離線測試紀錄');s.tap('#keep');s.tap('#done')
 s.wait_for_function("document.querySelector('#cloud').innerText.includes('待同步 3')")
 c.set_offline(False)
 s.wait_for_function("document.querySelector('#cloud').innerText.includes('已連線')")
 t.click('#refresh');t.fill('#search','測試組')
 t.get_by_text('離線測試紀錄',exact=True).wait_for()
 assert t.locator('#timeline article').count()==3
 assert '已完成' in t.inner_text('#person')
 t.select_option('#kind',label='實驗紀錄')
 assert '閉合' in t.inner_text('#timeline')
 s.reload();s.click('#book');s.locator('#entries article').nth(2).wait_for()
 assert not errors,errors
 print('teacher roster, student code, offline replay, completion, entry filter and refresh OK')
 b.close()