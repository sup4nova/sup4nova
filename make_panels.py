#!/usr/bin/env python3
"""
Génère les blocs texte du README (fond blanc, bordure bleue, style fenêtre Vista).

Usage (en local, depuis le dossier du repo) :
    python make_panels.py

Modifie les textes ci-dessous, relance le script, puis commit les .svg dans assets/.
Types de lignes :  ("title", "...")  ("p", "...")  ("li", "...")
"""
import textwrap
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).parent / "assets"
OUT.mkdir(exist_ok=True)

FONT = ("Segoe UI, Segoe UI Symbol, Noto Sans Symbols 2, "
        "Arial Unicode MS, Tahoma, Arial, sans-serif")
BLUE, DEEP, TEXT, GREEN = "#1b94e6", "#0a3f80", "#2b4d70", "#2a9d3a"
W = 800

# ----------------------------------------------------------------- TEXTES
PANELS = {
    "panel-about": [
        ("title", "hi, i'm sup4nova aka anaïs ₍ᵔ•⩊•ᵔ₎"),
        ("p", "i make things where code and sound meet ! a model that turns images into music, "
              "a beatmap generator that learns from songs, loops written as code, and whatever "
              "backend holds it all together."),
        ("p", "i like building the whole thing end-to-end, from the first weird idea to something "
              "that runs, and i'm always chasing what lies beyond the familiar."),
        ("p", "music is the thread behind almost everything i make."),
        ("p", "based in france ⋆ fr / eng"),
    ],
    "panel-cyber": [
        ("p", "the other half of my brain lives on the security side. i play ctfs (breizhctf, mostly "
              "crypto : broken lwe, rsa oracles, side channels), train on the yeswehack dojo and "
              "portswigger labs, and go to cyber conferences whenever i can."),
        ("p", "i like security that ships : github actions pipelines with a test gate and trivy "
              "scans, docker images pushed to ghcr, and a vps i keep hardened (ufw, fail2ban, "
              "lynis audits) behind caddy and tls."),
        ("p", "on the list : a small code + security validation pipeline, and a scanner that sniffs "
              "out hidden ai usage in repos (imports, hardcoded api keys) and gates it in ci."),
    ],
    "panel-exploring": [
        ("li", "audio ml : spectrograms, onset detection, embeddings"),
        ("li", "generative music and live coding with strudel"),
        ("li", "pytorch, one model at a time, starting from synorva's valence/arousal idea"),
        ("li", "security automation : policies as code, ci gates"),
        ("li", "applied llm workflows"),
    ],
    "panel-beyond": [
        ("p", "long hikes and solo trips ⋆ ctf nights, cyber conferences & bug-bounty ⋆ games"),
        ("p", "and music, always : fl studio ⋆ cakewalk ⋆ live coding with strudel ⋆ "
              "and whatever else makes noise"),
    ],
    "panel-reach": [
        ("p", "say hi, i'm always happy to talk about weird music and code projects ₍ᐢ. ̫ .ᐢ₎"),
    ],
}

# (fichier, nom, tag ou "", description)
CARDS = [
    ("card-synorva", "Synorva", "",
     "reads the emotion of an image and writes a matching audio track. "
     "valence/arousal model, opencv, fastapi + vue 3."),
    ("card-osu", "OsuBeatmapGenerator", "",
     "a pytorch crnn that learns where hit objects land from a song's spectrogram, "
     "an osu! beatmap maker born from synorva's architecture."),
    ("card-randomspotify", "RandomSpotify", "wip",
     "a real-time multiplayer spotify party game. fastapi + websockets, oauth 2.0 pkce, vue spa."),
    ("card-livecoding", "live-coding-notes", "",
     "notes from learning live coding with strudel : loops written as code, played in the browser."),
    ("card-brume", "Brume", "",
     "a contemplative hiking game in godot : walk, watch wildlife, camp under the stars."),
    ("card-jobscraper", "JobScraper", "",
     "a job-discovery app : resilient scrapers behind fastapi, a discord bot, a tinder-style "
     "vue swipe ui, ai-assisted cv generation."),
    ("card-javacrypto", "JavaCryptoTool", "",
     "aes encryption/decryption with a web interface and a java servlet backend (school project)."),
]
# ------------------------------------------------------------------------

WRAP = 100  # caractères par ligne (≈ 700 px à 14 px)


def frame(h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h}" '
            f'viewBox="0 0 {W} {h}" role="img"><title>{escape(title)}</title>'
            f'<rect x="3" y="5" width="{W-6}" height="{h-7}" rx="9" fill="{BLUE}" opacity="0.14"/>'
            f'<rect x="2" y="2" width="{W-4}" height="{h-6}" rx="8" fill="#ffffff" '
            f'stroke="{BLUE}" stroke-width="2"/>{body}</svg>')


def panel(name, lines):
    y, parts, plain = 34, [], []
    for kind, text in lines:
        plain.append(text)
        if kind == "title":
            parts.append(f'<text x="24" y="{y}" font-family="{FONT}" font-size="17" '
                         f'font-weight="bold" fill="{DEEP}">{escape(text)}</text>')
            y += 28
        elif kind == "li":
            parts.append(f'<text x="24" y="{y}" font-family="{FONT}" font-size="14" fill="{BLUE}">⋆</text>'
                         f'<text x="44" y="{y}" font-family="{FONT}" font-size="14" fill="{TEXT}">{escape(text)}</text>')
            y += 24
        else:
            for ln in textwrap.wrap(text, WRAP):
                parts.append(f'<text x="24" y="{y}" font-family="{FONT}" font-size="14" '
                             f'fill="{TEXT}">{escape(ln)}</text>')
                y += 21
            y += 9
    h = y + 6
    (OUT / f"{name}.svg").write_text(frame(h, "".join(parts), " ".join(plain)), encoding="utf-8")


def card(name, project, tag, desc):
    parts = [f'<text x="24" y="30" font-family="{FONT}" font-size="15" font-weight="bold" '
             f'fill="{DEEP}"><tspan fill="{BLUE}">✦</tspan> {escape(project)}</text>']
    if tag:
        parts.append(f'<rect x="{W-72}" y="14" width="46" height="19" rx="9" fill="{GREEN}"/>'
                     f'<text x="{W-49}" y="28" text-anchor="middle" font-family="{FONT}" '
                     f'font-size="11" font-weight="bold" fill="#fff">{escape(tag)}</text>')
    y = 52
    for ln in textwrap.wrap(desc, WRAP + 8):
        parts.append(f'<text x="24" y="{y}" font-family="{FONT}" font-size="13" fill="{TEXT}">{escape(ln)}</text>')
        y += 18
    h = y + 2
    (OUT / f"{name}.svg").write_text(frame(h, "".join(parts), f"{project} - {desc}"), encoding="utf-8")


if __name__ == "__main__":
    for n, l in PANELS.items():
        panel(n, l)
    for c in CARDS:
        card(*c)
    print(f"{len(PANELS)} blocs + {len(CARDS)} cartes écrits dans {OUT}")
