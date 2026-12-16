"""Materialize shared HTML and ordered style sources, keeping GitHub Pages URLs stable."""
import re
from pathlib import Path

root=Path(__file__).resolve().parents[1]
parts=root/'scripts/layout'
menu=[
 ('','◆','ホーム'),('beginner','◆','初心者向け情報'),('battle','◆','戦闘'),
 ('crafter','◆','クラフター'),('gatherer','◆','ギャザラー'),('other','＋','その他'),
 ('tools','⚒','効率化ツール一覧'),('battle/wishlist','☆','ほしいアイテムリスト')]
def sidebar(path):
    home=path=='index.html'
    prefix='/ff14-profit-calculator/' if path=='404.html' else '../'*path.count('/') or './'
    current='battle/wishlist' if path.startswith('battle/wishlist/') else path.split('/')[0] if '/' in path else ''
    rows=['<nav aria-label="メインメニュー" class="nav">']
    for key,icon,label in menu:
        group={'':'MAIN MENU' if home else 'PORTAL','battle':'CATEGORY','tools':'TOOLS'}.get(key)
        if group:rows.append(f'<p class="nav-label">{group}</p>')
        classes=['portal-wishlist-nav'] if key=='battle/wishlist' else []
        selected=key==current
        if selected:classes.extend(['active','is-selected'])
        attrs=' class="'+' '.join(classes)+'"' if classes else ''
        if selected:attrs+=' aria-current="page"'
        url=prefix+(key+'/' if key else '')+'index.html'
        rows.append(f'<a{attrs} href="{url}"><span class="nav-icon" aria-hidden="true">{icon}</span><span>{label}</span></a>')
    rows.append('</nav>')
    return (parts/('home.part' if home else 'page.part')).read_text().format(nav='\n'.join(rows))

for page in root.rglob('*.html'):
    s=page.read_text()
    if '<aside class="sidebar"' not in s:continue
    s=re.sub('<aside class="sidebar".*?</aside>',sidebar(page.relative_to(root).as_posix()),s,flags=re.S)
    s=re.sub('<div class="site-rights".*?</div></div>',(parts/'footer.part').read_text(),s,flags=re.S)
    s=s.replace('assets/js/portal.js"', 'assets/js/portal.js?v=renewal1"')
    s=re.sub(r'(assets/css/portal.css)(?:\?v=[^"]*)?"', r'\1?v=renewal1"',s)
    s=re.sub(r'(assets/js/pages/(?:battle-dungeons|battle-high-end|battle-normal-raid|gatherer-fishing|gatherer-timed-nodes)\.js)(?:\?v=[^"]*)?"',r'\1?v=renewal1"',s)
    theme_prefix='/ff14-profit-calculator/' if page.name=='404.html' else '../'*page.relative_to(root).as_posix().count('/') or './'
    theme=f'<link rel="stylesheet" href="{theme_prefix}assets/css/evergreen.css?v=contrast3"/>'
    if 'assets/css/evergreen.css' in s:
        s=re.sub(r'<link rel="stylesheet" href="[^"]*assets/css/evergreen[.]css[^"]*"/>',theme,s)
    else:
        s=s.replace('</head>', theme+'\n</head>')
    page.write_text(s)
(root/'assets/css/portal.css').write_text(''.join(p.read_text() for p in sorted(parts.glob('*.css'))))

# Regenerate searchable destinations from published titles and guide headings.
import json, html
pages=[['other/index.html#backup','保存データの引き継ぎ','バックアップ 復元 機種変更']]
for page in sorted(root.rglob('*.html')):
    source=page.read_text()
    path=page.relative_to(root).as_posix()
    if '<aside class="sidebar"' not in source or path in ('404.html','index.html','battle/item/index.html'):continue
    title=html.unescape(re.search('<title>(.*?)</title>',source,re.S)[1].split('|')[0].strip())
    terms=[]
    if path.startswith('beginner/'):
        terms=[html.unescape(re.sub('<[^>]+>','',s)).strip() for s in re.findall(r'<(?:h[23]|summary)\b[^>]*>(.*?)</(?:h[23]|summary)>',source,re.S)]
    pages.append([path,title,' '.join(terms)])
(root/'assets/data/pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=1)+'\n')
(root/'assets/css/portal-search.css').write_text((parts/'06-portal.css').read_text())
