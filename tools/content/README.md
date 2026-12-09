# 文章原稿

網站的文章與文法資料都寫在 `index.html` 裡（`GRAMMAR`、`ARTICLES`）。這個資料夾放的是原稿，以及把原稿轉成網站資料的產生器。

## 檔案

| 原稿 | 產生器 | 輸出 |
| --- | --- | --- |
| `grammar.py`（初級、N4 文法）、`beginner.py`、`n4.py` | `gen.py` | `out.json` |
| `grammar_n5.py`、`n5more.py`（N5 04–08） | `gen5.py` | `out5.json` |
| `grammar_n3.py`、`n3.py` | `gen3.py` | `out3.json` |
| `grammar_n2.py`、`n2.py` | `gen2.py` | `out2.json` |

N5 01–03 是早期直接寫在 `index.html` 裡的，沒有原稿。

## 寫法

文章段落用 `|` 分隔每個詞：`表面@讀音#單字鍵!文法鍵`，`@`、`#`、`!` 後面的部分都可以省略。

- `@讀音`：只有含漢字的詞才需要。
- `#單字鍵`：要對應到該篇 `vocab` 裡的鍵，會變成可以點的藍色單字。
- `!文法鍵`：要列在該篇 `grammarIds` 裡，會變成紫色文法亮點。

產生器會檢查：單字鍵、文法鍵都存在，每篇剛好 4 題測驗，答案索引在範圍內。

## 更新流程

1. 改原稿，執行對應的產生器，例如 `python3 tools/content/gen3.py`。
2. 執行 `python3 tools/content/splice.py tools/content/out3.json`（換成對應的輸出檔）。相同 id 的文法和文章會被取代，新的會加在最後。
3. 執行 `python3 tools/build-fonts.py`。字型只收網站用到的字，新文章有新字時一定要重做。
4. 新文章要有站牌圖：在 `tools/make-placeholders.py` 的 `CARDS` 加一筆，再執行它。
5. 跑 `tools/tests/` 的測試。
