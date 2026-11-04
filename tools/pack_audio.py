#!/usr/bin/env python3
"""Step 2. Join ElevenLabs MP3 parts per chapter, shrink to 64 kbps mono, make upload-ready files.

Put the MP3s you downloaded in one folder, named like the text parts: 01-1.mp3, 01-2.mp3, 02-1.mp3 ...
Usage:  python3 pack_audio.py <folder-with-mp3s> --id blackbeauty
Needs ffmpeg (https://ffmpeg.org). Output ./pack-<id>/<id>/<chapter-index>.mp3 and audio.sql
Then in the site: Admin > Catalog > the book > upload each file on its chapter row.
"""
import argparse, glob, os, re, shutil, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument("folder"); ap.add_argument("--id", required=True)
ap.add_argument("--kbps", type=int, default=64); a = ap.parse_args()
if not shutil.which("ffmpeg"): sys.exit("ffmpeg not found. Install it first.")
groups = {}
for f in sorted(glob.glob(os.path.join(a.folder, "*.mp3"))):
    m = re.match(r"(\d+)-(\d+)\.mp3$", os.path.basename(f))
    if m: groups.setdefault(int(m.group(1)), []).append((int(m.group(2)), f))
if not groups: sys.exit("No files named like 01-1.mp3 found")
out = f"pack-{a.id}/{a.id}"; os.makedirs(out, exist_ok=True); sql = []; MB = 1048576
for ch in sorted(groups):
    parts = [f for _, f in sorted(groups[ch])]; dst = f"{out}/{ch-1}.mp3"
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as lst:
        lst.write("".join("file '" + os.path.abspath(p).replace("'", "'\\''") + "'\n" for p in parts))
    r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst.name,
                        "-ac", "1", "-b:a", f"{a.kbps}k", dst])
    os.unlink(lst.name)
    if r.returncode: sys.exit(f"ffmpeg failed on chapter {ch}")
    size = os.path.getsize(dst) / MB
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst]))
    print(f"Chapter {ch}: {len(parts)} part(s) -> {dst}  {size:.1f} MB, {int(dur//60)}:{int(dur%60):02d}" + ("   TOO BIG for the free 50 MB limit, split this chapter" if size > 49 else ""))
    sql.append(f"update public.chapters set audio_path='{a.id}/{ch-1}.mp3' where book_id='{a.id}' and idx={ch-1};")
open(f"pack-{a.id}/audio.sql", "w").write("\n".join(sql) + "\n")
print(f"\nDone. Upload the files in {out}/ from the site's Admin > Catalog. (The site sets audio_path itself, audio.sql is only a backup.)")
