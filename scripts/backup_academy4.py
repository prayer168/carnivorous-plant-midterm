from pathlib import Path
import sys,zipfile,hashlib,re
root=Path(__file__).resolve().parents[1]
version=sys.argv[1] if len(sys.argv)>1 else 'offline_v4_0_1'
assert re.fullmatch('offline_v4_[0-9_]+',version)
out=root/version
archive=root/(version+'.zip')
digest=root/(version+'_SHA256.txt')
if any(p.exists() for p in [out,archive,digest]):raise FileExistsError('拒絕覆寫，請指定新版本名稱')
base=root/'v4'
names=set('index.html home.js home.css data.js field.js field.css ledger.js hub.js hub.css flytrap.html lab.css mission.js trap.js progress.js vendor/LICENSE vendor/three.min.js art/forest.webp art/portrait.svg art/crest.svg art/bear.svg'.split())
for i in (1,2,3,5,6,7,8):names.update((f'station{i}.html',f'model{i}.js'))
names.update("""
campus/1.html
campus/academy.css
campus/animations/app.js
campus/animations/index.html
campus/animations/sim.html
campus/animations/style.css
campus/assets/lab-catalog.jpg
campus/assets/lab-cultivation.jpg
campus/assets/lab-inquiry.jpg
campus/assets/lab-mechanism.jpg
campus/assets/session-1.jpeg
campus/assets/session-2.jpeg
campus/assets/session-3.jpeg
campus/bear/atlas.html
campus/bear/evidence.html
campus/bear/posters.html
campus/bridge.js
campus/catalog.js
campus/classes.js
campus/classroom.html
campus/course.js
campus/cover.png
campus/demo.js
campus/exceljs-LICENSE.txt
campus/exceljs.min.js
campus/forms.pdf
campus/index.html
campus/inside.css
campus/lab.html
campus/lesson.css
campus/lesson.js
campus/lessons.html
campus/manage.html
campus/manage.js
campus/plant0.png
campus/plant1.png
campus/plant2.png
campus/plant3.png
campus/presentation.js
campus/room-api.js
campus/student/01.jpg
campus/student/02.jpg
campus/student/03.jpg
campus/student/04.jpg
campus/student/05.jpg
campus/student/06.jpg
campus/student/07.jpg
campus/student/08.jpg
campus/student/09.jpg
campus/student/10.jpg
campus/student/11.jpg
campus/student/12.jpg
campus/student/13.jpg
campus/student/14.jpg
campus/student/15.jpg
campus/student/16.jpg
campus/student/17.jpg
campus/student/18.jpg
campus/student/19.jpg
campus/student/20.jpg
campus/student/21.jpg
campus/student/22.jpg
campus/student/23.jpg
campus/student/24.jpg
campus/student/25.jpg
campus/student/26.jpg
campus/student/27.jpg
campus/student/28.jpg
campus/student/29.jpg
campus/student/30.jpg
campus/student/data.js
campus/student/index.html
campus/student/students.pdf
campus/student/students.pptx
campus/sync.js
campus/task-enhance.js
campus/task-extra.css
campus/task-extra.js
campus/task1.html
campus/task2.html
campus/task3.html
campus/task4.html
campus/task5.html
campus/task6.html
campus/task7.html
campus/task8.html
campus/theme.css
campus/v3.css
campus/v33-integration.css
campus/videos/ep01.mp4
campus/videos/ep01.srt
campus/videos/ep04.mp4
campus/videos/ep04.srt
campus/videos/ep05.mp4
campus/videos/ep05.srt
campus/videos/ep06.mp4
campus/videos/ep06.srt
campus/videos/ep07.mp4
campus/videos/ep07.srt
campus/videos/ep08.mp4
campus/videos/ep08.srt
campus/week01.html
campus/week02.html
campus/week03.html
campus/week04.html
campus/week05.html
campus/week06.html
campus/week07.html
campus/week08.html
campus/week09.html
campus/week10.html
campus/week11.html
campus/week12.html
campus/week13.html
campus/week14.html
campus/week15.html
campus/week16.html
campus/week17.html
campus/week18.html
campus/week19.html
campus/week20.html
campus/week21.html
campus/week22.html
campus/week23.html
campus/week24.html
campus/week25.html
campus/week26.html
campus/week27.html
campus/week28.html
campus/week29.html
campus/week30.html
campus/week31.html
campus/week32.html
campus/week33.html
campus/week34.html
campus/week35.html
campus/week36.html
campus/weeks.js
campus/worksheets/01.pdf
campus/worksheets/02.pdf
campus/worksheets/03.pdf
campus/worksheets/04.pdf
campus/worksheets/05.pdf
campus/worksheets/06.pdf
campus/worksheets/07.pdf
campus/worksheets/08.pdf
campus/worksheets/09.pdf
campus/worksheets/card4.pdf
campus/worksheets/card5.pdf
""".splitlines()[1:])
assert all((base/n).is_file() and (base/n).resolve().is_relative_to(base.resolve()) for n in names)
out.mkdir()
guide="""南科綠手指 ｜ 食蟲植物探究冒險學院 V4.0.1　離線報告版

請先完整解壓縮，將整個資料夾放在報告電腦的本機硬碟，使用 Chrome 或 Edge 開啟 index.html。
使用 Google 雲端硬碟時，出發前請將資料夾設為「可離線使用」，或把 ZIP 複製到本機並解壓縮。請勿只複製首頁。

建議報告流程
1. 首頁 → 學習中心 → 示範班登入 → 體驗小組 01。登入後使用獨立的虛構代號。
2. 冒險闖關 → 毛氈苔 → 預測後依序試 1 顆、5 顆黏珠 → 比較證據，領取星章。
3. 筆記與同步 → 寫下發現並存入觀察筆記 → 延伸科學動畫與模型。先預測，再操作或拖曳時間軸。
4. 從選單開啟 3D 捕蟲機制，可操作模型。切到第 7 週查看教案、學習單與推薦任務。「完成這一項」用來自行標記進度。
5. 首頁 → 教師管理 → 五年甲班 → 小組 01。查看筆記、實驗、八站星章，再匯出全班 Excel。
6. 班級總覽的週進度計算每週推薦任務，星章另外統計。可用自訂虛構代號體驗新增班級、批次匯入。請勿使用真實學生資料。

離線限制
本版只連到同一瀏覽器內的虛構班級，不連正式資料庫。離線模式無法跨電腦同步。網站檔案不包含瀏覽器內的使用者歷程，移機時可在完整歷程匯出及匯入 JSON。
建議使用同一部電腦、同一瀏覽器的普通視窗。若瀏覽器限制本機儲存或不同檔案無法共用儲存空間，仍可展示教材，跨頁紀錄可能無法保留。
八站、六套動畫、3D、36 週教案及教學影片第 1、4 至 8 集可離線。第 2、3 集和外部延伸閱讀需要網路。
若 3D 顯示異常，請改用支援 WebGL 的 Chrome 或 Edge 並確認硬體加速可用。
"""
def record(n,d):
 p=out/n;p.parent.mkdir(parents=True,exist_ok=True)
 with p.open('xb') as f:f.write(d)
record('00_離線報告說明.txt',guide.encode('utf-8-sig'))
for n in sorted(names):
 d=(base/n).read_bytes()
 if n=='campus/room-api.js':d=b"async function requestRoom(action,secret='',body={}){return presentation(action,secret,body)}"
 if n=='campus/presentation.js':d=re.sub(rb'const localDemo=.*?;',b'const localDemo=true;',d)
 record(n,d)
names.add('00_離線報告說明.txt')
hashes=[]
with zipfile.ZipFile(archive,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=2) as z:
 for n in sorted(names):z.write(out/n,n)
with zipfile.ZipFile(archive) as z:
 assert set(z.namelist())==names
 for n in sorted(names):
  data=z.read(n)
  assert data==(out/n).read_bytes(),n
  assert b'sb_publishable_' not in data and b'sb_secret_' not in data
  hashes.append(hashlib.sha256(data).hexdigest()+'  '+n)
hashes.insert(0,hashlib.sha256(archive.read_bytes()).hexdigest()+'  '+archive.name)
with digest.open('x',encoding='utf-8-sig') as f:f.write('\n'.join(hashes))
print('Verified',len(names),archive.stat().st_size,hashes[0])