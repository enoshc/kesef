#!/usr/bin/env python3
"""מעדכן את מספר הגרסה בכל המקומות בבת אחת.

שימוש: python3 tools/bump.py        מעלה ב-1 את הגרסה שב-version.json
       python3 tools/bump.py 60     קובע גרסה מסוימת

מעדכן: version.json, ‏BUILD ו-?v= ב-index.html, ושם המטמון ו-?v= ב-sw.js.
"""
import json, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
vj = root / 'version.json'
cur = int(json.loads(vj.read_text(encoding='utf-8')).get('build', 0))
n = int(sys.argv[1]) if len(sys.argv) > 1 else cur + 1
if n <= cur and len(sys.argv) > 1:
    sys.exit(f'הגרסה החדשה ({n}) חייבת להיות גדולה מהנוכחית ({cur})')

ASSET = re.compile(r'((?:app\.js|app\.css|compat\.js|early\.js)\?v=)\d+')

def edit(path, subs):
    p = root / path
    t = p.read_text(encoding='utf-8')
    o = t
    for rx, rep in subs:
        t = re.sub(rx, rep, t)
    if t != o:
        p.write_text(t, encoding='utf-8')

edit('index.html', [(r'data-build="\d+"', f'data-build="{n}"'), (ASSET, rf'\g<1>{n}')])
edit('early.js', [(r'var BUILD=\d+', f'var BUILD={n}')])
edit('sw.js', [(r"kesef-v\d+", f'kesef-v{n}'), (ASSET, rf'\g<1>{n}')])
vj.write_text(json.dumps({'build': n}) + '\n', encoding='utf-8')
print(n)
