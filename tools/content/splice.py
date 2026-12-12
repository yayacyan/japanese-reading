"""Put a generator's output into index.html: replace grammar entries and articles with the same id, add new ones.

A new article goes after the last article of its level (the reader's "next station" follows array order),
or just before the article named in the output's "_before" map ({"n3f": "n3e"}); with no article of its level yet, at the end.

usage: python3 tools/content/splice.py tools/content/out2.json
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HTML = os.path.join(ROOT, "index.html")

def main(path):
    out = json.load(open(path, encoding="utf-8"))
    lines = open(HTML, encoding="utf-8").read().split("\n")
    g0 = lines.index("    var GRAMMAR = {")
    g1 = next(i for i in range(g0, len(lines)) if lines[i] == "    };")
    added = replaced = 0
    for gl in out.get("grammar", "").split(",\n"):
        if not gl.strip(): continue
        key = re.match(r"\s*(\w+):\{", gl).group(1)
        hit = [i for i in range(g0, g1) if re.match(r"\s*" + key + r":\{", lines[i])]
        if hit:
            lines[hit[0]] = gl + ("," if lines[hit[0]].rstrip().endswith(",") else ""); replaced += 1
        else:
            if not lines[g1 - 1].rstrip().endswith(","): lines[g1 - 1] += ","
            lines.insert(g1, gl); g1 += 1; added += 1
    a0 = lines.index("    var ARTICLES = [")
    before = out.get("_before", {})
    for k, block in out.items():
        if k == "grammar" or k.startswith("_"): continue
        for art in re.split(r"(?<=\n      \}),\n(?=      \{)", block):
            aid = re.search(r'id:"([^"]+)"', art).group(1)
            a1 = next(i for i in range(a0, len(lines)) if lines[i] == "    ];")
            start = next((i - 1 for i in range(a0, a1) if lines[i].startswith('        id:"%s"' % aid)), None)
            new = art.split("\n")
            if start is not None:
                end = next(i for i in range(start + 1, a1) if lines[i] in ("      }", "      },"))
                comma = lines[end] == "      },"
                if comma: new[-1] += ","
                lines[start:end + 1] = new; replaced += 1
            else:
                level = re.search(r'level:"([^"]+)"', art).group(1)
                at = None
                if aid in before:
                    at = next(i - 1 for i in range(a0, a1) if lines[i].startswith('        id:"%s"' % before[aid]))
                else:
                    same = [i for i in range(a0, a1) if lines[i].startswith("        id:") and ('level:"%s"' % level) in lines[i]]
                    if same: at = next(i for i in range(same[-1], a1) if lines[i] in ("      }", "      },")) + 1
                if at is None or at >= a1:
                    if lines[a1 - 1] == "      }": lines[a1 - 1] = "      },"
                    lines[a1:a1] = new
                else:
                    if lines[at - 1] == "      }": lines[at - 1] = "      },"
                    new[-1] += ","
                    lines[at:at] = new
                added += 1
    open(HTML, "w", encoding="utf-8").write("\n".join(lines))
    print("added", added, "replaced", replaced)

if __name__ == "__main__":
    main(sys.argv[1])
