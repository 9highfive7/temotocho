# 説明文の使い回しチェック: ツール間で同じ文（句点区切り）や長い言い回し（20字の連続）が重なっていないか
import re, sys, json, pathlib, itertools, html
root = pathlib.Path(sys.argv[1])
strict = '--strict' in sys.argv
texts = {}
for d in sorted((root / 'src/tools').iterdir()):
    meta = json.loads((d / 'tool.json').read_text())
    g = (d / 'guide.html').read_text() + (d / 'body.html').read_text()
    t = html.unescape(re.sub(r'<[^>]+>', '', g))
    t = re.sub(r'\s+', '', t)
    texts[d.name] = (t, meta['lead'], meta['description'])
sents = {}
for k, (t, lead, desc) in texts.items():
    for s in re.split(r'[。]', t):
        if len(s) >= 15:
            sents.setdefault(s, set()).add(k)
dups = {s: v for s, v in sents.items() if len(v) > 1}
print('同じ文が複数ページにある:', len(dups))
for s, v in dups.items(): print('  ', sorted(v), s[:60])
N = 20
grams = {}
for k, (t, *_ ) in texts.items():
    for i in range(len(t) - N):
        grams.setdefault(t[i:i+N], set()).add(k)
shared = {}
for g, v in grams.items():
    if len(v) > 1:
        for a, b in itertools.combinations(sorted(v), 2):
            shared[(a, b)] = shared.get((a, b), 0) + 1
print('20字以上の連続一致（ペアごとの重なり文字位置の数）:')
for p, n in sorted(shared.items(), key=lambda x: -x[1])[:12]: print('  ', p, n)
for k, (t, lead, desc) in texts.items(): print(k, '本文', len(t), '字')
if strict and dups:
    print('NG: 同じ文を複数ページで使い回しています'); sys.exit(1)
