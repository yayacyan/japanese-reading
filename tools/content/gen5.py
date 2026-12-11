import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import gen
from grammar_n5 import GRAMMAR_N5 as GRAMMAR_N3
from n5more import N5MORE as N3
from grammar import GRAMMAR_NEW
gram_all = set(GRAMMAR_N3) | set(GRAMMAR_NEW)
for a in N3:
    assert len(a["quiz"]) == 4
    for g in a["grammarIds"]: assert g in GRAMMAR_N3, g
    for q in a["quiz"]: assert 0 <= q[2] < len(q[1])
lines = []
for k, g in GRAMMAR_N3.items():
    j = gen.js
    lines.append("      %s:{pattern:%s,t_zh:%s,t_en:%s,b_zh:%s,b_en:%s,exJp:%s,ex_zh:%s,ex_en:%s}" % (k, j(g["pattern"]), j(g["t_zh"]), j(g["t_en"]), j(g["b_zh"]), j(g["b_en"]), j(g["exJp"]), j(g["ex_zh"]), j(g["ex_en"])))
out = {"grammar": ",\n".join(lines), "n5": ",\n".join(gen.article(a, gram_all) for a in N3)}
json.dump(out, open(os.path.join(os.path.dirname(__file__), "out5.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("ok", len(GRAMMAR_N3), "grammar,", len(N3), "n5")
