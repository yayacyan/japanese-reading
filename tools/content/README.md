# 文章原稿

網站的文章與文法資料都寫在 `index.html` 裡（`GRAMMAR`、`ARTICLES`）。這個資料夾放的是原稿，以及把原稿轉成網站資料的產生器。

## 檔案

| 原稿 | 產生器 | 輸出 |
| --- | --- | --- |
| `grammar.py`（初級、N4 文法）、`beginner.py`、`n4.py` | `gen.py` | `out.json` |
| `grammar_n5.py`、`n5more.py`（N5 04–08） | `gen5.py` | `out5.json` |
| `grammar_n3.py`、`n3.py` | `gen3.py` | `out3.json` |
| `grammar_n2.py`、`n2.py` | `gen2.py` | `out2.json` |
| `grammar_more.py`、`more.py`（N4 06–07、N3 05–06、N1 01–03） | `gen_more.py` | `out_more.json` |
| `grammar_more2.py`、`more2.py`（N2 05–06、N1 03–04） | `gen_more2.py` | `out_more2.json` |
| `grammar_sp.py`、`special.py`（特別篇 01–03：半導體現場） | `gen_sp.py` | `out_sp.json` |
| `grammar_sp2.py`、`special2.py`（特別篇 04–07：化學品、建築工地） | `gen_sp2.py` | `out_sp2.json` |
| `grammar_ul.py`、`ultimate.py`（終極篇 01–04：新幹線） | `gen_ul.py` | `out_ul.json` |

N5 01–03 是早期直接寫在 `index.html` 裡的，沒有原稿。

特別篇（級別 `sp`）接在 N1 後面。文章加了 `glossary:true`，閱讀頁會多一張「本篇用語表」，把每個單字的日文、讀音、中文、英文並排列出，所以這三篇的 `zh`、`en` 要寫業界實際用的說法。`gen_sp.py` 另外會檢查每個含漢字的詞都有讀音。

## 寫法

文章段落用 `|` 分隔每個詞：`表面@讀音#單字鍵!文法鍵`，`@`、`#`、`!` 後面的部分都可以省略。

- `@讀音`：只有含漢字的詞才需要。
- `#單字鍵`：要對應到該篇 `vocab` 裡的鍵，會變成可以點的藍色單字。
- `!文法鍵`：要列在該篇 `grammarIds` 裡，會變成紫色文法亮點。

產生器會檢查：單字鍵、文法鍵都存在，每篇剛好 4 題測驗，答案索引在範圍內。

## 更新流程

1. 改原稿，執行對應的產生器，例如 `python3 tools/content/gen3.py`。
2. 執行 `python3 tools/content/splice.py tools/content/out3.json`（換成對應的輸出檔）。相同 id 的文法和文章會被取代。新文章會接在同級別最後一篇後面（「下一站」照陣列順序走）；原稿寫了 `before="n3e"` 的會放在那一篇前面；還沒有文章的級別放在最後。
3. 執行 `python3 tools/build-fonts.py`。字型只收網站用到的字，新文章有新字時一定要重做。
4. 新文章要有站牌圖：在 `tools/make-placeholders.py` 的 `CARDS` 加一筆，再執行它。只想產生某幾張就把名字接在後面，例如 `python3 tools/make-placeholders.py n4-6 n4-7`。站號是依級別內的順序算的，插隊的文章會讓後面幾站的號碼跟著變，記得重做那幾張。
5. 跑 `tools/tests/` 的測試。

終極篇（級別 `ul`）接在特別篇後面，比 N1 更難，用報紙專欄和隨筆的書面語寫。讀音和 N2、N1 一樣預設隱藏（`FURI_HI`）。首頁選到終極篇時，路線上的小火車會換成新幹線（`SHINKANSEN`）。站牌圖的吉祥物是 `assets/shinkansen.webp`，用 `tools/make-shinkansen.py` 畫，再跑 `python3 tools/make-placeholders.py ul-1 ul-2 ul-3 ul-4`。
