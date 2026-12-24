#!/usr/bin/env python3
"""Station-sign placeholder pictures for articles that have no illustration yet.

    pip install pillow
    python3 tools/make-placeholders.py

Writes assets/<name>.webp (1077x758) and assets/<name>-600.webp for every entry below.
Replace both files with a real illustration of the same size whenever one is ready.
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, "tools", ".font-cache", "MPLUSRounded1c-Black.ttf")
FONT_B = os.path.join(ROOT, "tools", ".font-cache", "MPLUSRounded1c-Bold.ttf")
W, H = 1077, 758
PAPER, PLATE, INK, INK2 = "#F4F5F0", "#FFFFFF", "#1E2A32", "#55616A"

# (file name, level code, station number, Japanese title, line colour, scene words)
CARDS = [
    ("beg-1", "初級", "01", "はじめまして", "#A4520C", "じこしょうかい"),
    ("beg-2", "初級", "02", "わたしの へや", "#1D7562", "へや・くまもとじょう"),
    ("beg-3", "初級", "03", "くまもとの てんき", "#C42E52", "なつ・ふゆ・てんき"),
    ("beg-4", "初級", "04", "わたしの かぞく", "#2463BD", "かぞく・いぬの モモ"),
    ("beg-5", "初級", "05", "わたしの いちにち", "#6F4CC4", "あさ・ひる・よる"),
    ("n5-4", "N5", "04", "図書館で", "#6F4CC4", "図書館・本・カフェ"),
    ("n5-5", "N5", "05", "雨の 日", "#2463BD", "傘・虹"),
    ("n5-6", "N5", "06", "映画を 見ませんか", "#C42E52", "映画館・ラーメン"),
    ("n5-7", "N5", "07", "誕生日の プレゼント", "#A4520C", "かばん・デパート"),
    ("n5-8", "N5", "08", "水前寺公園", "#1D7562", "庭・池・富士山"),
    ("n4-1", "N4", "01", "かぜを ひきました", "#2463BD", "病院・薬"),
    ("n4-2", "N4", "02", "アルバイトを 始めました", "#A4520C", "パン屋・レジ"),
    ("n4-3", "N4", "03", "阿蘇へ 行きました", "#1D7562", "草原・牛・火口"),
    ("n4-4", "N4", "04", "日本語の 授業", "#6F4CC4", "熊本弁・漢字"),
    ("n4-5", "N4", "05", "夏祭りの 夜", "#C42E52", "ゆかた・花火"),
    ("n4-6", "N4", "06", "台風が 来ました", "#2463BD", "雨・風・電池"),
    ("n4-7", "N4", "07", "日本の お正月", "#A4520C", "初詣・おせち"),
    ("n3-1", "N3", "01", "熊本城の 今", "#6F4CC4", "石垣・天守閣・修理"),
    ("n3-2", "N3", "02", "インターンシップ", "#2463BD", "旅行会社・敬語"),
    ("n3-3", "N3", "03", "熊本ラーメン", "#A4520C", "豚骨・マー油"),
    ("n3-4", "N3", "04", "防災訓練", "#1D7562", "消火器・避難所"),
    ("n3-6", "N3", "05", "熊本の 水", "#1D7562", "地下水・田んぼ"),
    ("n3-7", "N3", "06", "後輩が できました", "#6F4CC4", "チューター・区役所"),
    ("n3-5", "N3", "07", "卒業の あとで", "#C42E52", "就職・家族"),
    ("n2-1", "N2", "01", "社会人一年目", "#3B7A1F", "旅行会社・根回し"),
    ("n2-2", "N2", "02", "阿蘇の 野焼き", "#C42E52", "草原・火・ボランティア"),
    ("n2-3", "N2", "03", "人吉への ツアー", "#2463BD", "温泉・球磨川・復興"),
    ("n2-4", "N2", "04", "敬語と 熊本弁", "#6F4CC4", "敬語・方言"),
    ("n2-6", "N2", "05", "お客様の 声", "#2463BD", "バス・電話・手紙"),
    ("n2-7", "N2", "06", "天草の 海", "#1D7562", "教会・イルカ・島"),
    ("n2-5", "N2", "07", "五年後の 私へ", "#A4520C", "手紙・未来"),
    ("n1-1", "N1", "01", "変わりゆく 町", "#1E2A32", "工場・畑・渋滞"),
    ("n1-2", "N1", "02", "通訳と いう 仕事", "#1E2A32", "会議・単語帳"),
    ("n1-4", "N1", "03", "機械と 通訳", "#1E2A32", "アプリ・講習・現場"),
    ("n1-5", "N1", "04", "父の 来日", "#1E2A32", "空港・夕焼け・工場"),
    ("n1-3", "N1", "05", "五年前の 私へ", "#1E2A32", "手紙・二つの 故郷"),
    ("sp-1", "特別", "01", "クリーンルームの 入り口で", "#8A5A00", "防塵服・エアシャワー"),
    ("sp-2", "特別", "02", "ウェーハの 旅", "#8A5A00", "工程・黄光・歩留まり"),
    ("sp-3", "特別", "03", "突然の 薬品名", "#8A5A00", "フッ酸・超純水・SDS"),
    ("sp-4", "特別", "04", "薬品の ラベル", "#8A5A00", "絵表示・保管・小分け"),
    ("sp-5", "特別", "05", "廃液と 中和", "#8A5A00", "pH・排水・希釈"),
    ("sp-6", "特別", "06", "朝礼と KY活動", "#8A5A00", "足場・フルハーネス・ヨシ！"),
    ("sp-7", "特別", "07", "コンクリートを 打つ 日", "#8A5A00", "墨出し・配筋・打設"),
    ("ul-1", "終極", "01", "全線開業の 朝", "#8F2D1F", "一番列車・沿線・手を 振る"),
    ("ul-2", "終極", "02", "七分間の 舞台", "#8F2D1F", "清掃・お辞儀・安全"),
    ("ul-3", "終極", "03", "つながらない 線路", "#8F2D1F", "対面乗り換え・在来線"),
    ("ul-4", "終極", "04", "終点の 先へ", "#8F2D1F", "車窓・菜の花・始発駅"),
]


def fit(draw, text, font_path, max_w, start):
    size = start
    while size > 20:
        f = ImageFont.truetype(font_path, size)
        if draw.textlength(text, font=f) <= max_w:
            return f
        size -= 4
    return ImageFont.truetype(font_path, size)


def card(name, code, no, title, colour, scene):
    im = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(im)
    # the station plate
    x0, y0, x1, y1 = 70, 120, W - 70, H - 150
    d.rounded_rectangle((x0 + 6, y0 + 10, x1 + 6, y1 + 10), 36, fill="#E3E7DF")
    d.rounded_rectangle((x0, y0, x1, y1), 36, fill=PLATE)
    d.rounded_rectangle((x0, y1 - 96, x1, y1), 36, fill=colour)
    d.rectangle((x0, y1 - 96, x1, y1 - 60), fill=colour)
    # station number box
    bx, by = x0 + 50, y0 + 70
    d.rounded_rectangle((bx, by, bx + 150, by + 150), 26, outline=colour, width=12, fill=PLATE)
    fc = ImageFont.truetype(FONT, 34)
    fn = ImageFont.truetype(FONT, 72)
    d.text((bx + 75, by + 42), code, font=fc, fill=colour, anchor="mm")
    d.text((bx + 75, by + 100), no, font=fn, fill=colour, anchor="mm")
    # title and scene words
    ft = fit(d, title, FONT, x1 - (bx + 190) - 50, 92)
    d.text((bx + 190, by + 64), title, font=ft, fill=INK, anchor="lm")
    fs = ImageFont.truetype(FONT_B, 34)
    d.text((bx + 192, by + 130), scene, font=fs, fill=INK2, anchor="lm")
    # rail along the bottom of the plate
    fr = ImageFont.truetype(FONT_B, 30)
    ul = code == "終極"   # the Ultimate line is the Kyushu Shinkansen, with the bullet-train mascot
    d.text(((x0 + x1) // 2, y1 - 48), "九州新幹線  きゅうしゅうしんかんせん" if ul else "熊本線  くまもとせん", font=fr, fill="#FFFFFF", anchor="mm")
    # the mascot standing on the platform edge (draw the bullet train first with tools/make-shinkansen.py)
    m = Image.open(os.path.join(ROOT, "assets", "shinkansen.webp" if ul else "tram.webp")).convert("RGBA")
    mw = 300 if ul else 180
    m = m.resize((mw, int(mw * m.height / m.width)), Image.LANCZOS)
    im.paste(m, (x1 - mw - 20, y1 - 96 - m.height + 30), m)
    # track under the plate
    d.rectangle((0, H - 92, W, H - 80), fill=colour)
    for x in range(20, W, 70):
        d.rectangle((x, H - 100, x + 30, H - 72), fill="#D9DED5")
    d.rectangle((0, H - 92, W, H - 80), fill=colour)
    im.save(os.path.join(ROOT, "assets", name + ".webp"), "WEBP", quality=82, method=6)
    im.resize((600, round(H * 600 / W)), Image.LANCZOS).save(os.path.join(ROOT, "assets", name + "-600.webp"), "WEBP", quality=80, method=6)
    print(name)


if __name__ == "__main__":
    import sys
    only = set(sys.argv[1:])   # e.g. python3 tools/make-placeholders.py n4-6 n4-7 (no names: all cards)
    for c in CARDS:
        if not only or c[0] in only:
            card(*c)
