"""Ultimate edition (終極篇): grammar_ul.py + ultimate.py -> out_ul.json (level "ul", after the special edition).
The correct option is written first in ultimate.py; this script moves it to a varied position.
It also checks that every word with kanji has a reading.

usage: python3 tools/content/gen_ul.py && python3 tools/content/splice.py tools/content/out_ul.json
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import gen
from grammar_ul import GRAMMAR_UL as GRAMMAR_SP
from grammar_sp import GRAMMAR_SP as GRAMMAR_SP1
from grammar_sp2 import GRAMMAR_SP2
from ultimate import ULTIMATE as SPECIAL
from grammar import GRAMMAR_NEW
from grammar_n3 import GRAMMAR_N3
from grammar_n2 import GRAMMAR_N2
from grammar_n5 import GRAMMAR_N5
from grammar_more import GRAMMAR_MORE
from grammar_more2 import GRAMMAR_MORE2
older = set(GRAMMAR_NEW) | set(GRAMMAR_N3) | set(GRAMMAR_N2) | set(GRAMMAR_N5) | set(GRAMMAR_MORE) | set(GRAMMAR_MORE2) | set(GRAMMAR_SP1) | set(GRAMMAR_SP2)
for k in GRAMMAR_SP: assert k not in older, "duplicate grammar key " + k
gram_all = older | set(GRAMMAR_SP)
KANJI = re.compile(r"[\u3400-\u9fff々]")
POS = [2, 1, 0, 1, 0, 2, 1, 2, 0, 0, 2, 1]
k = 0
used = set()
for a in SPECIAL:
    assert len(a["quiz"]) == 4, a["id"]
    for g in a["grammarIds"]:
        assert g in GRAMMAR_SP, g
        used.add(g)
        assert any(("!" + g) in p for p in a["paragraphs"]), (a["id"], g, "grammar never tagged")
    for v in a["vocab"]:
        assert any(("#" + v) in p for p in a["paragraphs"]), (a["id"], v, "vocab never used")
    for p in a["paragraphs"]:
        for t in p.split("|"):
            s = t.split("!")[0].split("#")[0]
            surf = s.split("@")[0]
            assert not KANJI.search(surf) or "@" in s, (a["id"], "no reading", surf)
    quiz = []
    for q in a["quiz"]:
        assert q[2] == 0 and len(q[1]) == 3, (a["id"], q[0])
        opts = list(q[1]); right = opts.pop(0); p = POS[k % len(POS)] % (len(opts) + 1); k += 1
        opts.insert(p, right)
        quiz.append((q[0], opts, p, q[3], q[4]))
    a["quiz"] = quiz
assert used == set(GRAMMAR_SP), set(GRAMMAR_SP) - used
lines = []
j = gen.js
for key, g in GRAMMAR_SP.items():
    lines.append("      %s:{pattern:%s,t_zh:%s,t_en:%s,b_zh:%s,b_en:%s,exJp:%s,ex_zh:%s,ex_en:%s}" % (key, j(g["pattern"]), j(g["t_zh"]), j(g["t_en"]), j(g["b_zh"]), j(g["b_en"]), j(g["exJp"]), j(g["ex_zh"]), j(g["ex_en"])))
arts = []
for a in SPECIAL:
    block = gen.article(a, gram_all)
    if a.get("glossary"):
        block = block.replace("        minutes:", "        glossary:true, minutes:", 1)
    arts.append(block)
out = {"grammar": ",\n".join(lines), "ul": ",\n".join(arts)}
json.dump(out, open(os.path.join(os.path.dirname(__file__), "out_ul.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("ok", len(GRAMMAR_SP), "grammar,", len(SPECIAL), "articles,", sum(len(a["vocab"]) for a in SPECIAL), "terms")
