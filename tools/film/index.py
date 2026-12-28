"""Lists every frame in the finished films, so lib/frames.ts can draw them itself when a phone refuses to play video.
Run after make.py, once the films are in public/film."""
import base64, json, subprocess
D = "public/film/"
for f in ("wide", "phone"):
    raw = open(f"{D}{f}.mp4", "rb").read()
    i = raw.find(b"avcC")
    desc = raw[i + 4 : i - 4 + int.from_bytes(raw[i - 4 : i], "big")]
    out = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time,pos,size,flags:stream=width,height", "-of", "json", f"{D}{f}.mp4"]))
    p, s = out["packets"], out["streams"][0]
    start = min(float(x["pts_time"]) for x in p)
    rows = [[int(x["pos"]), int(x["size"]), round((float(x["pts_time"]) - start) * 24), int("K" in x["flags"])] for x in p]
    json.dump({"codec": "avc1." + desc[1:4].hex(), "desc": base64.b64encode(desc).decode(), "w": s["width"], "h": s["height"], "fps": 24, "rows": rows}, open(f"{D}{f}.json", "w"), separators=(",", ":"))
    print(f, len(rows), "frames,", sum(r[3] for r in rows), "keys", max(r[2] for r in rows))
