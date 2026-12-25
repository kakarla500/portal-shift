#!/usr/bin/env python3
"""Bundle engine.html + levels.js into standalone index.html & android/assets/index.html."""
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(ROOT, "engine.html"), "r", encoding="utf-8") as f:
    eng = f.read()
with open(os.path.join(ROOT, "levels.js"), "r", encoding="utf-8") as f:
    lvl = f.read()

out = eng.replace("/*__LEVELS_PLACEHOLDER__*/", lvl)
targets = [
    os.path.join(ROOT, "index.html"),
    os.path.join(ROOT, "android", "assets", "index.html"),
]
for p in targets:
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"Wrote {p} ({len(out)} bytes)")
