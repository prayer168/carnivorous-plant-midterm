# Run from the project root. Uses isolated browser profiles and simulated data.
from pathlib import Path
import re
def read(p):return Path(p).read_text('utf8')
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'offline_v4_0_1/campus').resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 p=b.new_page(viewport=dict(width=768,height=1024),offline=True,has_touch=True)
 p.set_default_timeout(8000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((root/'index.html').as_uri())
 f=p.frame_locator('iframe:visible')
 def check():
  size=f.locator('body').evaluate('e=>[e.scrollWidth,innerWidth]')
  if size[0]>size[1]+2:print('overflow',p.inner_text('#trail b'),size,flush=True)
 for i in range(1,37):
  p.select_option('#week',str(i))
  f.locator('.v33-links').wait_for()
  assert f.locator('h1').inner_text().startswith(f'第 {i} 週')
  check()
 print('36 weeks OK',flush=True)
 def choose(g,i):
  p.tap('#menu')
  p.locator('#categories button').nth(g).tap()
  p.locator('#list button').nth(i).tap()
 for i in range(14):
  choose(i//8,i if i<8 else i-8)
  if i<8:
   if i in (0,5,6,7):
    f.locator('[name=bet]').first.tap()
    f.locator('#observe').tap()
    if i==7:
     for k in range(6):f.locator('.plant').nth(k).tap()
     f.locator('#avg0').fill('2');f.locator('#avg1').fill('4');f.locator('#checkAvg').tap()
    f.locator('#saveTrial').tap()
   elif i==1:
    f.locator('#name').select_option('3');f.locator('#evi').select_option('0');f.locator('#judge').tap()
   else:
    f.locator('#guess').select_option('0');f.locator('#run').tap()
    if i==3:f.locator('#run').tap()
  else:
   f.locator('#predictions label').first.tap();f.locator('#confirm').tap()
   if i==13:f.locator('#light').fill('85')
   f.locator('#controls button').first.tap()
   if i==10:f.locator('#controls button').first.tap()
   f.locator('#seek').fill('70')
  check()
  p.tap('#book')
  assert p.locator('#entries article strong').first.inner_text().endswith(p.inner_text('#trail b')),i
  p.tap('#journal .close')
  print(i+1,end=' ',flush=True)
 for i in range(8):
  choose(2,i)
  f.locator('h1,h2,h3').filter(visible=True).first.wait_for()
  if i==1:f.locator('.transport button').wait_for()
  if i not in [5,7]:f.get_by_text(['世界食蟲植物圖鑑','3D 捕蟲機制','栽培指南','科學探究','AI-SIM 智慧栽培','','證據判讀挑戰',''][i],exact=True).filter(visible=True).first.wait_for()
  check()
 print('extended OK',errors)
 assert not errors
 b.close()

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel="msedge",args=['--enable-unsafe-swiftshader'])
 for w,h in [(768,1024)]:
  off=w==768
  c=b.new_context(viewport=dict(width=w,height=h),has_touch=True,offline=off,reduced_motion='reduce')
  t=c.new_page()
  t.set_default_timeout(6000)
  err=[]
  t.on('pageerror',lambda e:err.append(str(e)))
  home=Path('offline_v4_0_1/index.html').resolve().as_uri() if off else 'http://127.0.0.1:8400/'
  def snap(name):
   print(name,w,t.evaluate('[document.documentElement.scrollWidth,document.documentElement.scrollHeight]'),err,flush=True)

  tap=t.tap
  t.goto(home)
  for i in [4,1,2,3,5,6,7,8]:
   print('run',i,err,flush=True);tap('.entries a:first-child')
   if i==1:snap('route')
   tap(f'.route li:nth-child({i}) a')
   t.wait_for_selector('#practice')
   if i==4:
    for j in range(2):
     tap('#closeGuess');tap('#practice');t.wait_for_selector('#signal:text("1 / 2")');tap('#practice');t.wait_for_selector('#outcome');tap('#practice')
    tap('#opt1')
   else:
    t.wait_for_selector('#guesses button')
    for n in [1,3]:
     tap(f'#conditions button:nth-child({n})')
     tap('#guesses button:first-child')
     tap('#space')
     if n==3:assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
     assert t.locator('#outcome').is_visible(),err
    tap('#compare');tap('#claim1');tap('#claim0');t.wait_for_selector('.seal svg')
   tap('#dismiss')
   assert t.evaluate('Expedition.summary().stars')==3
   tap('#free');t.wait_for_selector('#free[aria-current]')
   if i==4:
    tap('#pads button:first-child');tap('#practice')
   else:
    tap('#conditions button:nth-child(2)');tap('#practice')
   assert t.evaluate('Expedition.summary().trials')==3
   tap('header>a');t.wait_for_function('window.Expedition && document.querySelector(".entries")')
  print(t.evaluate('Expedition.total()'))
  assert t.evaluate('Expedition.total().stars')==24 and not err
  tap('[data-book]')
  snap('all')
  assert t.locator('#fieldBook tbody tr').count()==24
  c.close()
 b.close()
from openpyxl import load_workbook
from io import BytesIO
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 for w,base in [(768,Path('offline_v4_0_1').resolve().as_uri()+'/')]:
  c=b.new_context(offline=w==768,viewport=dict(width=w,height=768 if w>800 else 1024),has_touch=True,reduced_motion='reduce')
  t=c.new_page()
  t.set_default_timeout(5000)
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  def shot(name):
   t.wait_for_timeout(300)
   print(name,w,t.evaluate('[document.documentElement.scrollWidth,document.documentElement.scrollHeight]'),flush=True)

  tap=t.click
  t.goto(base+'index.html')
  shot('hub')
  tap('#enterHub');tap('#cloud');tap('#sampleJoin')
  t.wait_for_selector('#who:text("小組")',state='attached')
  tap('.entries a:first-child');tap('.route li:nth-child(2) a')
  tap('#guesses button:first-child');tap('#practice');tap('#practice')
  tap('#guesses button:first-child');tap('#practice');tap('#compare');tap('#claim0');tap('#dismiss')
  tap('#enterHub');t.fill('#memo4','比較黏珠證據');tap('#addNote');shot('note')
  tap('#openRelated')
  t.wait_for_selector('iframe:visible')
  t.frame_locator('iframe:visible').locator('#confirm').wait_for()
  shot('campus')
  tap('#menu');tap('#three')
  f=t.frame_locator('iframe:visible')
  f.locator('.transport button').first.click()
  t.wait_for_timeout(900)
  shot('three')
  tap('#plan')
  f.locator('.v33-links').wait_for()
  shot('plan')
  tap('#note');t.fill('#words','動畫觀察');tap('#keep');tap('#done')
  tap('#book')
  t.locator('#entries').get_by_text('動畫觀察',exact=True).wait_for()
  assert '比較黏珠證據' in t.inner_text('#entries')
  tap('#journal .close');t.wait_for_timeout(1200)
  t.goto(base+'campus/manage.html')
  t.locator('#timeline').get_by_text('動畫觀察',exact=True).wait_for()
  assert '比較黏珠證據' in t.inner_text('#timeline')
  assert '毛氈苔　★★★' in t.inner_text('#starGrid')
  shot('teacher');print(t.inner_text('#notice'),flush=True)
  with t.expect_download() as d:tap('#excel')
  from openpyxl import load_workbook
  print('downloaded',flush=True); wb=load_workbook(BytesIO(d.value.path().read_bytes()))
  assert wb.active['L2'].value==3
  print('offline Excel',wb.sheetnames,wb.active.max_column)
  assert any('比較黏珠證據' in str(row[-1].value) for row in wb.worksheets[2].rows)
  assert any(row[5].value=='模型操作' and row[2].value==7 for row in wb.worksheets[2].rows)
  wb.close()
  c.close()
 b.close()
from playwright.sync_api import sync_playwright
import json,mimetypes
from urllib.parse import urlsplit
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge')
 store={};blocked=False;actions=[]
 def route(r):
  url=urlsplit(r.request.url)
  if url.netloc=='classroom.invalid':
   p=Path('v4'+url.path)
   if p.is_file():r.fulfill(path=str(p))
   else:r.abort()
   return
  if url.path!='/rest/v1/rpc/plant_classroom':r.abort();return
  if blocked:r.abort();return
  d=r.request.post_data_json;a=d['action'];actions.append(a)
  assert d['secret']=='test-credential-only'
  if a=='login':res=dict(id='trial',alias='測試小組',room='測試班')
  else:
   assert a=='sync'
   for e in d['payload']['events']:
    assert 0<=e['i']<64 and 1<=e['w']<=36 and len(e['id'])<=100
    store[e['id']]=e
   res={'events':list(store.values())}
  r.fulfill(json=res,headers={'Access-Control-Allow-Origin':'*'})
 for i in range(2):
  c=b.new_context(reduced_motion='reduce')
  c.route('**/*',route)
  t=c.new_page()
  t.set_default_timeout(5500)
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto('https://classroom.invalid/station3.html?mode=free')
  tap=t.click
  tap('#enterHub');tap('#cloud')
  t.fill('#studentCode','test-credential-only');tap('#connectForm button:first-of-type')
  t.wait_for_selector('#cloud:text("已連線")',state='attached')
  if not i:
   blocked=True
   tap('#practice')
   t.wait_for_selector('#cloud:text("連線中斷")',state='attached')
   assert not store
   blocked=False
   t.evaluate("window.dispatchEvent(new Event('online'))")
   t.wait_for_selector('#cloud:text("已連線")',state='attached')
   assert len(store)==1
  else:
   assert t.evaluate('Expedition.summary(3).trials')==1
   tap('#enterHub');tap('#cloud');tap('#disconnect')
   t.wait_for_selector('#who:text("綠葉")',state='attached')
   assert t.evaluate('Expedition.summary(3).trials')==0
  c.close()
 print('Mock Supabase retry, download and isolation OK',actions)
 b.close()
