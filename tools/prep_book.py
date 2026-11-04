#!/usr/bin/env python3
"""Step 1. Turn one book text file into ElevenLabs-ready parts + the SQL for Supabase.

Book file format (UTF-8): a line starting with "# " begins a chapter. Example:
  # My Early Home
  The first place that I can well remember...
  # My Breaking In
  ...
Usage:
  python3 prep_book.py book.txt --id blackbeauty --title "Black Beauty" --author "Anna Sewell" --lang en \
      [--en-title "Black Beauty"] [--blurb "..."] [--max 4500]
Output folder ./out-<id>/ :
  parts/01-1.txt, 01-2.txt ...   paste each into ElevenLabs, save audio as 01-1.mp3 ...
  book.sql                        run in Supabase SQL Editor
"""
import argparse, os, re, sys, random

ap = argparse.ArgumentParser()
ap.add_argument("file"); ap.add_argument("--id", required=True); ap.add_argument("--title", required=True)
ap.add_argument("--author", default=""); ap.add_argument("--lang", choices=["en", "bn"], required=True)
ap.add_argument("--en-title", default=""); ap.add_argument("--blurb", default="")
ap.add_argument("--max", type=int, default=4500, help="max characters per ElevenLabs part")
a = ap.parse_args()
if not re.fullmatch(r"[a-z0-9-]+", a.id): sys.exit("--id: use lowercase letters, numbers, dashes only")

chapters, cur = [], None
for line in open(a.file, encoding="utf-8").read().splitlines():
    if line.startswith("# "):
        cur = [line[2:].strip(), []]; chapters.append(cur)
    elif cur is not None and line.strip():
        cur[1].append(line.strip())
    elif cur is None and line.strip():
        sys.exit("Text found before the first '# Chapter title' line")
if not chapters: sys.exit("No chapters found. Start each chapter with '# Title'")

SENT = re.compile(r"[^।.!?]+[।.!?”\"']*\s*")
def split(text, mx):
    parts, buf = [], ""
    for s in SENT.findall(text):
        if len(buf) + len(s) > mx and buf: parts.append(buf.strip()); buf = ""
        while len(s) > mx: parts.append(s[:mx]); s = s[mx:]   # one huge sentence
        buf += s
    if buf.strip(): parts.append(buf.strip())
    return parts

out = f"out-{a.id}"; os.makedirs(out + "/parts", exist_ok=True)
q = lambda s: "$q$" + s.replace("$q$", "") + "$q$"
random.seed(a.id); hue = random.randint(0, 359)
sql = [f"-- {a.title}. Run in Supabase SQL Editor.",
       f"insert into public.books(id,title,en_title,author,lang,blurb,color1,color2,glyph,sort) values({q(a.id)},{q(a.title)},{q(a.en_title)},{q(a.author)},{q(a.lang)},{q(a.blurb)},"
       f"'hsl({hue},55%,28%)','hsl({(hue+40)%360},60%,45%)',{q(a.title[:2])},(select coalesce(max(sort),0)+1 from public.books)) on conflict(id) do nothing;"]
total = 0
for i, (title, paras) in enumerate(chapters):
    text = "\n".join(paras); total += len(text)
    sql.append(f"insert into public.chapters(book_id,idx,title,free) values({q(a.id)},{i},{q(title)},{str(i == 0).lower()}) on conflict do nothing;")
    sql.append(f"insert into public.chapter_text(book_id,idx,body) values({q(a.id)},{i},{q(text)}) on conflict do nothing;")
    ps = split(text, a.max)
    for j, p in enumerate(ps, 1):
        open(f"{out}/parts/{i+1:02d}-{j}.txt", "w", encoding="utf-8").write(p)
    print(f"Chapter {i+1}: {title}  ({len(text):,} chars, {len(ps)} part{'s' if len(ps)>1 else ''})")
open(f"{out}/book.sql", "w", encoding="utf-8").write("\n".join(sql) + "\n")
print(f"\n{len(chapters)} chapters, {total:,} characters in total.")
print(f"ElevenLabs uses about 1 credit per character, so this book needs about {total:,} credits.")
print(f"Next: paste each file in {out}/parts into ElevenLabs. Save the audio with the same name, e.g. 01-1.mp3.")
