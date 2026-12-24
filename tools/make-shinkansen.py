#!/usr/bin/env python3
"""Draws the bullet-train mascot for the Ultimate (終極篇) station cards: assets/shinkansen.webp.

    python3 tools/make-shinkansen.py

Drawn at 4x and scaled down so the outlines stay smooth. Replace the file with a real illustration of
the same shape whenever one is ready, then rerun tools/make-placeholders.py ul-1 ul-2 ul-3 ul-4."""
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=4; W,H=430*S,330*S
OL="#2B3640"; LW=10*S
im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
def bez(p0,p1,p2,p3,n=40):
    out=[]
    for i in range(n+1):
        t=i/n; u=1-t
        out.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0], u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    return out
def sc(pts): return [(x*S,y*S) for x,y in pts]
# body outline path: rear top-left -> roof -> nose curve -> nose tip -> bottom
top=bez((70,96),(70,82),(80,76),(100,76),8)
roof=[(100,76),(215,76)]
nose=bez((215,76),(300,76),(370,150),(412,236),40)
tip=bez((412,236),(420,252),(412,272),(392,274),12)
bottom=[(392,274),(80,274)]
back=bez((80,274),(66,274),(60,262),(60,248),8)+[(60,110)]+bez((60,110),(60,100),(64,96),(70,96),6)
path=top+roof+nose+tip+bottom+back
d.polygon(sc(path), fill="#F7F6F0")
# stripe (red + gold) following the lower body
stripe_top=bez((60,206),(200,206),(330,206),(404,214),30)
red=stripe_top+[(409,230),(60,230)]
d.polygon(sc(red), fill="#C8323C")
gold=[(60,236),(410,236),(411,243),(60,243)]
d.polygon(sc(gold), fill="#E0A93B")
# keep only what lies inside the body, then put it over the rails and wheels
mask=Image.new("L",(W,H),0); ImageDraw.Draw(mask).polygon(sc(path), fill=255)
# rails, speed lines and wheels go underneath
base=Image.new("RGBA",(W,H),(0,0,0,0)); bd=ImageDraw.Draw(base)
bd.polygon(sc([(10,292),(420,292),(426,304),(4,304)]), fill="#8B6A4E", outline=OL, width=5*S)
for x in range(30,420,52):
    bd.rounded_rectangle(sc([(x-12,286),(x+12,312)]), 3*S, fill="#A07A58", outline=OL, width=4*S)
for (x0,y,x1) in ((6,120,52),(0,160,40),(8,200,50)):
    bd.line(sc([(x0,y),(x1,y)]), fill="#FFC24B", width=8*S)
# wheels/bogies
for cx in (110,180,300):
    bd.rounded_rectangle(sc([(cx-30,266),(cx+30,290)]), 8*S, fill="#55616A", outline=OL, width=5*S)
base.paste(im, (0,0), mask)
im=base; d=ImageDraw.Draw(im)
# side windows
for x in (82,120,158):
    d.rounded_rectangle(sc([(x,120),(x+26,150)]), 8*S, fill="#BFE0F3", outline=OL, width=5*S)
# windshield (cab) on the nose
ws=bez((214,96),(250,96),(282,112),(300,134),16)+[(300,134),(292,146)]+bez((292,146),(270,128),(240,120),(214,120),12)
d.polygon(sc(ws), fill="#BFE0F3", outline=OL, width=6*S)
d.line(sc(ws+[ws[0]]), fill=OL, width=6*S, joint="curve")
# face on the nose
for ex,ey in ((300,178),(344,196)):
    d.ellipse(sc([(ex-10,ey-13),(ex+10,ey+13)]), fill=OL)
    d.ellipse(sc([(ex-5,ey-9),(ex+1,ey-2)]), fill="#FFFFFF")
for cx,cy in ((284,204),(366,222)):
    d.ellipse(sc([(cx-13,cy-7),(cx+13,cy+7)]), fill="#F6A6A8")
d.chord(sc([(312,192),(342,222)]), 10, 190, fill="#E2554F", outline=OL, width=5*S)
# headlight near the tip
d.ellipse(sc([(386,248),(404,260)]), fill="#FFD25A", outline=OL, width=4*S)
# body outline on top
d.line(sc(path+[path[0]]), fill=OL, width=LW, joint="curve")
# the 極 badge on the side
f=ImageFont.truetype(os.path.join(ROOT, "tools", ".font-cache", "MPLUSRounded1c-Black.ttf"), 34*S)
d.rounded_rectangle(sc([(196,148),(240,192)]), 10*S, fill="#FFFFFF", outline=OL, width=5*S)
d.text(sc([(218,170)])[0], "極", font=f, fill="#8F2D1F", anchor="mm")
im=im.resize((W//S,H//S), Image.LANCZOS); im.save(os.path.join(ROOT, "assets", "shinkansen.webp"), "WEBP", quality=90, method=6, lossless=True)
