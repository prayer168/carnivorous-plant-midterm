from pathlib import Path
import zipfile
root=Path(__file__).resolve().parents[1]
out=root/'offline_v35'
names=(root/'scripts/public_v33.txt').read_text('utf8').splitlines()+['離線使用說明.txt','studio.html','demo.js','bear/atlas.html','bear/evidence.html','bear/posters.html','project.html','weeks.js','theme.css','course.js','inside.css','bridge.js','catalog.js','manage.html','manage.js','room-api.js','sync.js','classes.js','exceljs.min.js','exceljs-LICENSE.txt']
assert len(set(names))==288
for name in names:
    assert (out/name).resolve().is_relative_to(out) and (out/name).is_file()
with zipfile.ZipFile((root/'offline_v36.zip'),'x',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as z:
    for name in names:z.write(out/name,name)
with zipfile.ZipFile((root/'offline_v36.zip')) as z:
    assert set(z.namelist())==set(names)
    for name in names:assert z.read(name)==(out/name).read_bytes(),name
    print('ZIP OK',len(names))
