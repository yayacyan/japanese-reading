#!/usr/bin/env python3
"""Turn the compact article notation in grammar.py / beginner.py / n4.py into the site's JS data.

Token notation (tokens separated by "|"):  surface@reading#vocabKey!grammarKey   (every part after the surface is optional)
"""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from grammar import GRAMMAR_NEW
from beginner import BEGINNER
from n4 import N4

def js(v):
    return json.dumps(v, ensure_ascii=False)

def token(raw, prefix, vocab, grammar_ids, gram_all):
    s, r, v, g = raw, "", "", ""
    if "!" in s: s, g = s.split("!", 1)
    if "#" in s: s, v = s.split("#", 1)
    if "@" in s: s, r = s.split("@", 1)
    if v:
        assert v in vocab, "unknown vocab %s in %s" % (v, prefix)
        v = prefix + "_" + v
    if g:
        assert g in gram_all, "unknown grammar %s" % g
        assert g in grammar_ids, "grammar %s tagged but not listed in %s" % (g, prefix)
    args = [js(s)]
    if r or v or g: args.append(js(r))
    if v or g: args.append(js(v))
    if g: args.append(js(g))
    return "T(%s)" % ",".join(args)

def article(a, gram_all):
    pre = a["id"]
    vocab = a["vocab"]
    out = []
    out.append("      {")
    out.append('        id:%s, level:%s, img:%s, accent:%s, accentT:%s,' % (js(a["id"]), js(a["level"]), js(a["img"]), js(a["accent"]), js(a["accentT"])))
    out.append('        titleJp:%s, t_zh:%s, t_en:%s,' % (js(a["titleJp"]), js(a["t_zh"]), js(a["t_en"])))
    out.append('        theme_zh:%s, theme_en:%s,' % (js(a["theme_zh"]), js(a["theme_en"])))
    out.append('        intro_zh:%s,' % js(a["intro_zh"]))
    out.append('        intro_en:%s,' % js(a["intro_en"]))
    out.append('        minutes:%d, grammarIds:%s,' % (a["minutes"], js(a["grammarIds"])))
    out.append("        vocab:{")
    items = []
    for k, e in vocab.items():
        w, r, pos, zh, en, exJp, ex_zh, ex_en = e
        items.append("          %s_%s:{w:%s,r:%s,pos:%s,zh:%s,en:%s,exJp:%s,ex_zh:%s,ex_en:%s}" % (pre, k, js(w), js(r), js(pos), js(zh), js(en), js(exJp), js(ex_zh), js(ex_en)))
    out.append(",\n".join(items))
    out.append("        },")
    out.append("        paragraphs:[")
    paras = []
    for p in a["paragraphs"]:
        toks = [token(t.strip(), pre, vocab, a["grammarIds"], gram_all) for t in p.split("|") if t.strip()]
        paras.append("          [" + ",".join(toks) + "]")
    out.append(",\n".join(paras))
    out.append("        ],")
    out.append("        quiz:[")
    qs = []
    for q in a["quiz"]:
        qs.append("          {q:%s,opts:%s,ans:%d,why_zh:%s,why_en:%s}" % (js(q[0]), js(q[1]), q[2], js(q[3]), js(q[4])))
    out.append(",\n".join(qs))
    out.append("        ]")
    out.append("      }")
    return "\n".join(out)

def grammar_js():
    lines = []
    for k, g in GRAMMAR_NEW.items():
        lines.append("      %s:{pattern:%s,t_zh:%s,t_en:%s,b_zh:%s,b_en:%s,exJp:%s,ex_zh:%s,ex_en:%s}" % (
            k, js(g["pattern"]), js(g["t_zh"]), js(g["t_en"]), js(g["b_zh"]), js(g["b_en"]), js(g["exJp"]), js(g["ex_zh"]), js(g["ex_en"])))
    return ",\n".join(lines)

if __name__ == "__main__":
    gram_all = set(GRAMMAR_NEW) | set(sys.argv[1].split(",")) if len(sys.argv) > 1 else set(GRAMMAR_NEW)
    for a in BEGINNER + N4:
        for g in a["grammarIds"]:
            assert g in gram_all, (a["id"], g)
        assert len(a["quiz"]) == 4, a["id"]
        for q in a["quiz"]:
            assert 0 <= q[2] < len(q[1]), (a["id"], q[0])
    out = {"grammar": grammar_js(), "beginner": ",\n".join(article(a, gram_all) for a in BEGINNER), "n4": ",\n".join(article(a, gram_all) for a in N4)}
    json.dump(out, open(os.path.join(os.path.dirname(__file__), "out.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print("ok", len(GRAMMAR_NEW), "grammar,", len(BEGINNER), "beginner,", len(N4), "n4")
