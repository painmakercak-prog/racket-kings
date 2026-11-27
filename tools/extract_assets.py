"""One-time migration: split the v11 single-file index.html into
index.html + css/game.css + js/assets.js + js/game.js + assets/.

Run from the repo root on the v11 index.html:
    python3 tools/extract_assets.py
"""
import base64
import json
import os
import re

SRC = "index.html"
EXT = {"image/webp": "webp", "image/png": "png", "audio/mp4": "m4a", "font/woff2": "woff2"}

html = open(SRC, encoding="utf-8").read()
lines = html.split("\n")


def write_data(uri, path):
    mime, b64 = uri[5:].split(";base64,")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(base64.b64decode(b64))
    return path


m = re.search(r"const IMG=(\{.*?\});const SND=(\{.*?\});", html, re.S)
IMG, SND = json.loads(m.group(1)), json.loads(m.group(2))
img_paths, snd_paths = {}, {}
for k, v in IMG.items():
    mime = v[5:v.index(";")]
    img_paths[k] = write_data(v, f"assets/img/{k}.{EXT[mime]}")
for k, v in SND.items():
    snd_paths[k] = write_data(v, f"assets/audio/{k}.m4a")

DATA = re.compile(r"data:([a-z]+/[a-z0-9.+-]+);base64,[A-Za-z0-9+/=]+")

icon_uri = DATA.search(lines[2]).group(0)
write_data(icon_uri, "assets/icons/app-icon.png")
head = lines[0] + "\n" + lines[1] + "\n" + DATA.sub("assets/icons/app-icon.png", lines[2])
head = head.replace("<title>Cowboy Grinder (Mmhmm Honey)</title>", "<title>Cowboy Grinder</title>")

style_start = lines.index("<style>")
style_end = next(i for i, l in enumerate(lines) if l.startswith("</style>"))
css = "\n".join(lines[style_start + 1:style_end])
wood = None
for uri in DATA.finditer(css):
    mime = uri.group(1)
    if mime == "font/woff2":
        write_data(uri.group(0), "assets/fonts/westhorn.woff2")
    elif mime == "image/webp":
        wood = uri.group(0)
if wood:
    write_data(wood, "assets/img/wood.webp")
css = DATA.sub(lambda u: "../assets/fonts/westhorn.woff2" if u.group(1) == "font/woff2" else "../assets/img/wood.webp", css)
os.makedirs("css", exist_ok=True)
open("css/game.css", "w", encoding="utf-8").write(css + "\n")

body = "\n".join(lines[style_end:])
body = body.replace("</style></head><body>", '<link rel="stylesheet" href="css/game.css"></head><body>', 1)
script_open = body.index("<script>const IMG=")
markup = body[:script_open]
rest = body[script_open + len("<script>"):]
tables = re.match(r"const IMG=\{.*?\};const SND=\{.*?\};", rest, re.S)
code = rest[tables.end():]
code = code[:code.rindex("</script>")]

os.makedirs("js", exist_ok=True)
with open("js/assets.js", "w", encoding="utf-8") as f:
    f.write("const IMG=" + json.dumps(img_paths, indent=0).replace("\n", "") + ";\n")
    f.write("const SND=" + json.dumps(snd_paths, indent=0).replace("\n", "") + ";\n")
open("js/game.js", "w", encoding="utf-8").write(code.lstrip("\n"))

out = head + "\n" + markup + '<script src="js/assets.js"></script>\n<script src="js/game.js"></script>\n</body></html>\n'
open(SRC, "w", encoding="utf-8").write(out)
print("images", len(img_paths), "audio", len(snd_paths), "css", len(css), "js", len(code))
