"""More articles, round 2: grammar_more2.py + more2.py -> out_more2.json (N2 05-06, N1 03-04).
The correct option is written first in more2.py; this script moves it to a varied position.
Articles with before="id" are placed just before that article; the rest go after their level's last article.

usage: python3 tools/content/gen_more2.py && python3 tools/content/splice.py tools/content/out_more2.json
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import gen
from grammar_more2 import GRAMMAR_MORE2
from more2 import N2MORE, N1MORE
from grammar import GRAMMAR_NEW
from grammar_n3 import GRAMMAR_N3
from grammar_n2 import GRAMMAR_N2
from grammar_n5 import GRAMMAR_N5
from grammar_more import GRAMMAR_MORE
older = set(GRAMMAR_NEW) | set(GRAMMAR_N3) | set(GRAMMAR_N2) | set(GRAMMAR_N5) | set(GRAMMAR_MORE)
for k in GRAMMAR_MORE2: assert k not in older, "duplicate grammar key " + k
gram_all = older | set(GRAMMAR_MORE2)
POS = [1, 2, 0, 2, 0, 1, 1, 0, 2, 0, 2, 1, 2, 1, 0, 0]
k = 0
used = set()
place = {}
for a in N2MORE + N1MORE:
    assert len(a["quiz"]) == 4, a["id"]
    for g in a["grammarIds"]:
        assert g in GRAMMAR_MORE2, g
        used.add(g)
        assert any(("!" + g) in p for p in a["paragraphs"]), (a["id"], g, "grammar never tagged")
    for v in a["vocab"]:
        assert any(("#" + v) in p for p in a["paragraphs"]), (a["id"], v, "vocab never used")
    quiz = []
    for q in a["quiz"]:
        assert q[2] == 0 and len(q[1]) == 3, (a["id"], q[0])
        opts = list(q[1]); right = opts.pop(0); p = POS[k % len(POS)] % (len(opts) + 1); k += 1
        opts.insert(p, right)
        quiz.append((q[0], opts, p, q[3], q[4]))
    a["quiz"] = quiz
    if a.get("before"): place[a["id"]] = a["before"]
assert used == set(GRAMMAR_MORE2), set(GRAMMAR_MORE2) - used
lines = []
j = gen.js
for key, g in GRAMMAR_MORE2.items():
    lines.append("      %s:{pattern:%s,t_zh:%s,t_en:%s,b_zh:%s,b_en:%s,exJp:%s,ex_zh:%s,ex_en:%s}" % (key, j(g["pattern"]), j(g["t_zh"]), j(g["t_en"]), j(g["b_zh"]), j(g["b_en"]), j(g["exJp"]), j(g["ex_zh"]), j(g["ex_en"])))
out = {"grammar": ",\n".join(lines),
       "n2more": ",\n".join(gen.article(a, gram_all) for a in N2MORE),
       "n1more": ",\n".join(gen.article(a, gram_all) for a in N1MORE),
       "_before": place}
json.dump(out, open(os.path.join(os.path.dirname(__file__), "out_more2.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("ok", len(GRAMMAR_MORE2), "grammar,", len(N2MORE) + len(N1MORE), "articles")
