"""檢查靜態 HTML 的相對連結與片段。"""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.links=[]; self.ids=set()
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if attrs.get("id"): self.ids.add(attrs["id"])
        if tag == "a" and attrs.get("name"): self.ids.add(attrs["name"])
        for key in ("href", "src"):
            if attrs.get(key): self.links.append(attrs[key])

def load(path):
    page=Page(); page.feed(path.read_text(encoding="utf-8", errors="replace")); return page
pages={p.resolve():load(p) for p in ROOT.rglob("*.html") if ".git" not in p.parts and not p.relative_to(ROOT).parts[0].startswith("offline_v")}
errors=[]
for source,page in pages.items():
    for url in page.links:
        ref=urlsplit(url)
        if ref.scheme or ref.netloc or url.startswith(("//", "#")) and not ref.fragment: continue
        if ref.scheme in ("data", "javascript", "mailto", "tel"): continue
        target=(source.parent / unquote(ref.path)).resolve() if ref.path else source
        if target.is_dir(): target=target / "index.html"
        if not target.exists(): errors.append(f"{source.relative_to(ROOT)}: 找不到 {url}"); continue
        # React 圖鑑以 hash 切換模組，實際渲染由 test_studio.py 確認。
        if target == ROOT / "bear" / "atlas.html" and ref.fragment in {f"m{i:02}" for i in range(1,13)}: continue
        if ref.fragment and target.name == "index.html" and target.parent.name == "deck" and ref.fragment.isdigit() and 1 <= int(ref.fragment) <= 40: continue
        if ref.fragment and target in pages and unquote(ref.fragment) not in pages[target].ids:
            errors.append(f"{source.relative_to(ROOT)}: 找不到片段 {url}")
if errors:
    print("\n".join(errors)); print(f"共 {len(errors)} 項問題"); sys.exit(1)
print(f"已檢查 {len(pages)} 個 HTML 頁面，靜態相對連結與片段均存在。")
