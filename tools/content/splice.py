"""Put a generator's output into index.html: replace grammar entries and articles with the same id, append new ones.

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
    for k, block in out.items():
        if k == "grammar": continue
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
                if lines[a1 - 1] == "      }": lines[a1 - 1] = "      },"
                lines[a1:a1] = new; added += 1
    open(HTML, "w", encoding="utf-8").write("\n".join(lines))
    print("added", added, "replaced", replaced)

if __name__ == "__main__":
    main(sys.argv[1])
