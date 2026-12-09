"""N2: grammar_n2.py + n2.py -> out2.json. The correct option is written first in n2.py; this script moves it to a varied position."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import gen
from grammar_n2 import GRAMMAR_N2
from n2 import N2
from grammar import GRAMMAR_NEW
gram_all = set(GRAMMAR_N2) | set(GRAMMAR_NEW)
POS = [1, 0, 2, 1, 2, 0, 0, 2, 1, 2, 1, 0, 0, 1, 2, 2, 0, 1, 2, 1]   # answer positions, question by question
k = 0
for a in N2:
    assert len(a["quiz"]) == 4, a["id"]
    for g in a["grammarIds"]: assert g in GRAMMAR_N2, g
    quiz = []
    for q in a["quiz"]:
        assert q[2] == 0, (a["id"], q[0])
        opts = list(q[1]); right = opts.pop(0); p = POS[k % len(POS)] % (len(opts) + 1); k += 1
        opts.insert(p, right)
        quiz.append((q[0], opts, p, q[3], q[4]))
    a["quiz"] = quiz
lines = []
j = gen.js
for key, g in GRAMMAR_N2.items():
    lines.append("      %s:{pattern:%s,t_zh:%s,t_en:%s,b_zh:%s,b_en:%s,exJp:%s,ex_zh:%s,ex_en:%s}" % (key, j(g["pattern"]), j(g["t_zh"]), j(g["t_en"]), j(g["b_zh"]), j(g["b_en"]), j(g["exJp"]), j(g["ex_zh"]), j(g["ex_en"])))
out = {"grammar": ",\n".join(lines), "n2": ",\n".join(gen.article(a, gram_all) for a in N2)}
json.dump(out, open(os.path.join(os.path.dirname(__file__), "out2.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("ok", len(GRAMMAR_N2), "grammar,", len(N2), "n2")
