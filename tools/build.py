#!/usr/bin/env python3
"""בונה את app.js מהקבצים שב-src/.

הקוד של האפליקציה נמצא ב-src/, מחולק לפי נושאים. הקבצים מחוברים לפי סדר השמות
(00-start.js פותח את הפונקציה העוטפת, ו-99-end.js סוגר אותה), ולכן כולם חולקים את אותו scope.
מוסיפים קובץ חדש עם מספר שממקם אותו בסדר הנכון.

שימוש: python3 tools/build.py          בונה את app.js
       python3 tools/build.py --check  בודק ש-app.js תואם ל-src/ (קוד 1 אם לא)
"""
import pathlib, sys

root = pathlib.Path(__file__).resolve().parent.parent
parts = sorted((root / 'src').glob('*.js'))
if not parts:
    sys.exit('src/ ריקה')
chunks = []
for p in parts:
    t = p.read_text(encoding='utf-8')
    chunks.append(t[:-1] if t.endswith('\n') else t)
out = '\n'.join(chunks) + '\n'
target = root / 'app.js'
if '--check' in sys.argv:
    same = target.exists() and target.read_text(encoding='utf-8') == out
    print('app.js תואם ל-src/' if same else 'app.js לא תואם ל-src/. מריצים: python3 tools/build.py')
    sys.exit(0 if same else 1)
target.write_text(out, encoding='utf-8')
print(f'app.js נבנה מ-{len(parts)} קבצים')
