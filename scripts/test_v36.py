"""Check multi-room dashboard against local demo, without contacting production."""
from pathlib import Path
from tempfile import TemporaryDirectory
from openpyxl import load_workbook
from playwright.sync_api import sync_playwright
import sys
base='http://127.0.0.1:8360/'
import secrets
suffix=secrets.token_hex(3)
with TemporaryDirectory() as tmp, sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1440,'height':900})
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(base+'manage.html')
 L=p.locator
 hit=p.click
 def download(selector):
  with p.expect_download() as d:hit(selector)
  path=Path(tmp)/d.value.suggested_filename
  d.value.save_as(path)
  return path
 try:
  L('#list button').nth(11).wait_for()
  p.fill('#search','小組 01')
  wb=load_workbook(download('#excel'))
  assert wb.sheetnames==['班級總覽','每週進度','歷程明細']
  front,grid,detail=wb.worksheets
  print('rows',front.max_row,grid.max_column,detail.max_row)
  assert front.max_row==13 and grid.max_column==37
  assert sum(c.value for c in front['I'][1:])==detail.max_row-1
  assert grid['I2'].value=='已完成' and grid['I13'].value=='尚無紀錄'
  assert all(s.freeze_panes and s.auto_filter.ref for s in wb.worksheets)
  assert all(c.data_type not in ['e','f'] for s in wb.worksheets for row in s for c in row)
  assert front['D2'].value==8/36
  wb.close()
  hit('#addRoom');p.fill('#titleInput','六年丙班'+suffix);hit('#applyRoom')
  p.get_by_role('heading',name='六年丙班'+suffix).wait_for()
  p.wait_for_function("document.querySelector('#rooms').selectedOptions[0].textContent.includes('六年丙班')")
  hit('#batch');template=download('#template')
  L('#uploadRoster').set_input_files(template)
  p.get_by_text('預計新增 3 人',exact=False).wait_for()
  hit('#importNow');L('#saveCodes').wait_for()
  codes=load_workbook(download('#saveCodes')).active
  assert codes.max_row==4 and len({c.value for c in codes['C'][1:]})==3
  hit('#dismissBatch')
  L('#list button').nth(2).wait_for()
  hit('#batch');p.fill('#pasted','A01\nA03\nA04')
  assert L('#importNow').is_disabled()
  L('#uploadRoster').set_input_files({'name':'list.csv','mimeType':'text/csv','buffer':'學生代號,備註\nA04,忽略\n小組 01,忽略'.encode()})
  p.get_by_text('預計新增 2 人',exact=False).wait_for()
  hit('#importNow');L('#saveCodes').wait_for();hit('#dismissBatch')
  L('#list button').nth(4).wait_for()
  hit('#editRoom');p.fill('#titleInput','六年乙班'+suffix);hit('#applyRoom')
  p.get_by_role('heading',name='六年乙班'+suffix).wait_for()
  wb=load_workbook(download('#excel'))
  assert wb.active.max_row==6 and wb.worksheets[2].max_row==1
  assert wb.active['A2'].value=='六年乙班'+suffix
  p.select_option('#rooms',index=0)
  L('#list button').nth(11).wait_for()
  p.set_viewport_size({'width':768,'height':1024})
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print('multi-class switch/rename, template, CSV, XLSX, paste, separate credentials and report validated')
 except Exception:
  print(errors,p.locator('body').inner_text()[:320]);raise
 b.close()
