# HTMLの入れ子の対応を標準ライブラリだけで確かめる（閉じ忘れ・閉じ間違い）
import sys, pathlib
from html.parser import HTMLParser
VOID = {'meta','link','br','img','input','hr','source','area','base','col','embed','param','track','wbr'}
OPTIONAL = {'p','li','dt','dd','tr','td','th','option','thead','tbody'}
class P(HTMLParser):
    def __init__(s): super().__init__(); s.stack=[]; s.err=[]
    def handle_starttag(s, t, a):
        if t not in VOID: s.stack.append((t, s.getpos()))
    def handle_endtag(s, t):
        if t in VOID: return
        while s.stack and s.stack[-1][0] != t and s.stack[-1][0] in OPTIONAL: s.stack.pop()
        if s.stack and s.stack[-1][0] == t: s.stack.pop()
        else: s.err.append(f'{s.getpos()} 閉じタグ </{t}> が対応しない（開いているのは {s.stack[-1][0] if s.stack else "なし"}）')
bad = 0
for f in sorted(pathlib.Path(sys.argv[1]).rglob('*.html')):
    p = P(); p.feed(f.read_text())
    left = [t for t, _ in p.stack if t not in OPTIONAL]
    if p.err or left:
        bad += 1; print(f, p.err[:3], '閉じていない:', left[:5])
print('HTML入れ子チェック', 'NG' if bad else 'ok', bad)
sys.exit(1 if bad else 0)
