"""Cuts the octopus take: new words go in, pauses for the wordless scenes are added.
.venv/bin/python audio/octo-take.py  ->  audio/raw/octo.mp3 + octo.words.json
octo-take.mp3 is the spoken story, octo-word.mp3 says "Giant octopus! Octopus" in the same voice."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
RAW = Path(__file__).parent / "raw"; R = 44100
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], check=True, capture_output=True).stdout, "<f4").copy()
take = load(RAW / "octo-take.mp3"); f = RAW / "octo-word.mp3"
word = load(f) if f.exists() else np.zeros(int(3 * R), "f4")
NEW = json.loads((RAW / "octo-word.json").read_text()) if f.exists() else {"giant octopus!": [0, 1.15], "octopus": [1.3, 1.95]}
t = lambda s: [w for w in s.split()]
# ("say", from, to, [[word, start], ...])  ("new", name, caption words)  ("gap", seconds)
PLAN = [
  ("say", .10, 2.945, [["In", .14], ["this", .24], ["town,", .48], ["our", 1.04], ["whole", 1.4], ["city", 1.72], ["lives", 2.08], ["on", 2.28], ["the", 2.4], ["back", 2.52], ["of", 2.7], ["a", 2.8]]), ("new", "giant octopus!"), ("gap", .12),
  ("say", 6.245, 8.60, [["It", 6.26], ["even", 6.34], ["shoots", 6.64], ["the", 6.96], ["school", 7.1], ["bus", 7.36], ["to", 7.6], ["school!", 7.85]]), ("gap", .55),
  ("say", 8.60, 11.96, [["But", 8.64], ["every", 8.8], ["night,", 9.12], ["he", 9.68], ["sings", 9.84], ["the", 10.12], ["same", 10.36], ["sad", 10.75], ["song.", 11.15]]), ("gap", 2.2),
  ("say", 11.97, 14.80, [["And", 12.0], ["last", 12.16], ["night,", 12.46], ["something", 13.1], ["sang", 13.5], ["back!", 14.0]]), ("gap", 1.5),
  ("say", 14.80, 19.07, [["Two", 14.84], ["eyes", 15.1], ["opened", 15.5], ["under", 15.85], ["our", 16.08], ["town,", 16.24], ["each", 17.0], ["one", 17.18], ["bigger", 17.46], ["than", 17.8], ["our", 18.0], ["school.", 18.25]]), ("gap", .25),
  ("say", 19.07, 20.36, [["Sea", 19.1], ["monster!", 19.34]]), ("gap", .5),
  ("say", 20.37, 20.71, [["But", 20.4], ["our", 20.56]]), ("new", "octopus"), ("say", 20.95, 21.85, [["was", 20.98], ["crying.", 21.14]]), ("gap", 1.1),
  ("say", 21.98, 24.2, [["So", 22.05], ["me", 22.5], ["and", 22.68], ["my", 22.8], ["penguin", 22.94], ["went", 23.26], ["down.", 23.55]]), ("gap", 2.2),
  ("say", 24.2, 27.24, [["The", 24.24], ["monster", 24.45], ["opened", 24.8], ["its", 25.1], ["mouth,", 25.26], ["and", 25.8], ["sang", 25.95], ["his", 26.22], ["song.", 26.55]]), ("gap", 2.3),
  ("say", 27.24, 28.66, [["It", 27.28], ["was", 27.44], ["his", 27.62], ["mom!", 27.82]]), ("gap", .8),
  ("say", 28.67, 29.305, [["Our", 28.72], ["giant", 28.9]]), ("new", "octopus"), ("say", 29.59, 30.84, [["is", 29.6], ["just", 29.74], ["a", 30.0], ["baby!", 30.1]]), ("gap", .5),
  ("say", 30.84, 31.86, [["And", 30.88], ["on", 31.0], ["her", 31.1], ["back?", 31.26]]), ("gap", .4),
  ("say", 31.86, 33.30, [["A", 31.88], ["whole", 32.05], ["country!", 32.38]]), ("gap", .9),
  ("say", 33.31, 34.17, [["So,", 33.44], ["baby", 33.88]]), ("say", 34.57, 35.285, [["or", 34.6], ["mama?", 34.89]]), ("gap", .2)]
out, words, T = [], [], 0.
def piece(x):
    global T
    n = int(.006 * R); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n * 2:] *= np.linspace(1, 0, n * 2); out.append(x); T += len(x) / R
for p in PLAN:
    if p[0] == "gap": out.append(np.zeros(int(p[1] * R), "f4")); T += p[1]; continue
    if p[0] == "say": _, a, b, ws = p; src = take
    else: a, b, src = *NEW[p[1]], word; ws = [[w, a + k * (b - a) * .42] for k, w in enumerate(p[1].split())] if p[1] != "octopus" else [["octopus", a]]
    for i, (w, s) in enumerate(ws): words.append([w, round(T + s - a, 3), round(T + (ws[i + 1][1] if i + 1 < len(ws) else b - .05) - a, 3)])
    piece(src[int(a * R):int(b * R)])
x = np.concatenate(out); subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", "192k", str(RAW / "octo.mp3")], input=x.astype("<f4").tobytes(), check=True)
(RAW / "octo.words.json").write_text(json.dumps(words)); print(round(T, 2), "s raw,", round(T / 1.2, 2), "s in the video")
