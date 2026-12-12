"""More articles: grammar_more.py + more.py -> out_more.json (N4 06-07, N3 05-06, N1 01-03).
The correct option is written first in more.py; this script moves it to a varied position.
Articles with before="id" are placed just before that article; the rest go after their level's last article."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import gen
from grammar_more import GRAMMAR_MORE
from more import N4MORE, N3MORE, N1
from grammar import GRAMMAR_NEW
from grammar_n3 import GRAMMAR_N3
from grammar_n2 import GRAMMAR_N2
from grammar_n5 import GRAMMAR_N5
gram_all = set(GRAMMAR_MORE) | set(GRAMMAR_NEW) | set(GRAMMAR_N3) | set(GRAMMAR_N2) | set(GRAMMAR_N5)
for k in GRAMMAR_MORE: assert k not in (set(GRAMMAR_NEW) | set(GRAMMAR_N3) | set(GRAMMAR_N2) | set(GRAMMAR_N5)), "duplicate grammar key " + k
POS = [2, 0, 1, 2, 1, 0, 2, 1, 0, 1, 2, 0, 1, 2, 0, 2, 1, 0, 1, 2, 0, 0, 2, 1, 2, 1, 0, 1]
k = 0
used = set()
place = {}
for a in N4MORE + N3MORE + N1:
    assert len(a["quiz"]) == 4, a["id"]
    for g in a["grammarIds"]:
        assert g in GRAMMAR_MORE, g
        assert g in used or True
        used.add(g)
    for g in a["grammarIds"]:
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
assert used == set(GRAMMAR_MORE), set(GRAMMAR_MORE) - used
lines = []
j = gen.js
for key, g in GRAMMAR_MORE.items():
    lines.append("      %s:{pattern:%s,t_zh:%s,t_en:%s,b_zh:%s,b_en:%s,exJp:%s,ex_zh:%s,ex_en:%s}" % (key, j(g["pattern"]), j(g["t_zh"]), j(g["t_en"]), j(g["b_zh"]), j(g["b_en"]), j(g["exJp"]), j(g["ex_zh"]), j(g["ex_en"])))
out = {"grammar": ",\n".join(lines),
       "n4more": ",\n".join(gen.article(a, gram_all) for a in N4MORE),
       "n3more": ",\n".join(gen.article(a, gram_all) for a in N3MORE),
       "n1": ",\n".join(gen.article(a, gram_all) for a in N1),
       "_before": place}
json.dump(out, open(os.path.join(os.path.dirname(__file__), "out_more.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("ok", len(GRAMMAR_MORE), "grammar,", len(N4MORE) + len(N3MORE) + len(N1), "articles")
