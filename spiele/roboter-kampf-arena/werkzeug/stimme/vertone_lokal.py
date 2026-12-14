#!/usr/bin/env python3
"""Vertont Kommentar-Bausteine lokal mit Chatterbox und prüft jeden Take mit Whisper.

Wird von vertone-lokal.mjs aufgerufen, nicht direkt. Liest eine Auftragsliste (JSON) und schreibt pro Baustein den
besten Take als WAV. Pro Zeile auf stdout ein JSON-Ergebnis, damit das Node-Skript mitschreiben kann.

Ablauf je Baustein: ein Take, Whisper hört ab. Passt der Text (Ähnlichkeit >= GUT) und ufert der Clip nicht aus, ist
er fertig. Sonst bis zu MAX_TAKES weitere Takes, der beste gewinnt.

Umgebung: ~/.cache/botschmiede-stimme/venv (Python 3.11, chatterbox-tts, mlx-whisper, setuptools<81).
"""
import sys, json, re, difflib, os

import torch, torchaudio, mlx_whisper
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

GUT = 0.92          # ab dieser Text-Ähnlichkeit gilt ein Take als sauber
MAX_TAKES = int(os.environ.get("STIMME_TAKES", 4))   # höchstens so viele Versuche je Baustein
KURZ_TAKES = int(os.environ.get("STIMME_KURZ_TAKES", 2))  # ganz kurze Ausrufe („Rot?!“): Whisper verhört sich eh
SEED = int(os.environ.get("STIMME_SEED", 100))        # Nachbesserung (--schwach) nimmt andere Startwerte, sonst kämen dieselben Takes
WHISPER = "mlx-community/whisper-large-v3-turbo"

auftrag = json.load(open(sys.argv[1]))
REF = auftrag["referenz"]   # {"A": pfad.wav, "B": pfad.wav}
jobs = auftrag["jobs"]      # [{id, wer, text, sprech, ziel}]

geraet = "mps" if torch.backends.mps.is_available() else "cpu"
modell = ChatterboxMultilingualTTS.from_pretrained(device=geraet)


EINER = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf",
         "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"]
ZEHNER = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]


def zahlwort(n):
    """Whisper schreibt „10“ statt „zehn“ – zum Vergleichen beides in Worte (0 bis 999)."""
    if n < 20:
        return EINER[n]
    if n < 100:
        e, z = n % 10, n // 10
        return (("ein" if e == 1 else EINER[e]) + "und" if e else "") + ZEHNER[z]
    h, r = divmod(n, 100)
    return ("ein" if h == 1 else EINER[h]) + "hundert" + (zahlwort(r) if r else "")


def norm(t):
    t = re.sub(r"\d{1,3}", lambda m: " " + zahlwort(int(m.group())) + " ", t)
    t = t.lower().replace("-", " ")
    t = re.sub(r"[^a-zäöüß ]", "", t)
    t = re.sub(r"(.)\1{2,}", r"\1\1", t)  # JAAAA = JAA
    return " ".join(t.split())


def laut(text):
    buchstaben = [c for c in text if c.isalpha()]
    return bool(buchstaben) and sum(c.isupper() for c in buchstaben) > len(buchstaben) * 0.4


def bewerte(pfad, text, dauer):
    gehoert = mlx_whisper.transcribe(pfad, path_or_hf_repo=WHISPER, language="de")["text"].strip()
    aehnlich = difflib.SequenceMatcher(None, norm(text), norm(gehoert)).ratio()
    zu_lang = max(0.0, dauer - (len(text) * 0.11 + 1.5))  # grob: 0,11 s je Zeichen plus Luft
    return aehnlich - 0.08 * zu_lang, aehnlich, zu_lang, gehoert


for j in jobs:
    os.makedirs(os.path.dirname(j["ziel"]), exist_ok=True)
    ex = 0.9 if laut(j["text"]) else 0.75
    bester = None
    takes = KURZ_TAKES if len(norm(j["text"]).replace(" ", "")) <= 6 else MAX_TAKES
    for take in range(takes):
        torch.manual_seed(SEED + take)
        wav = modell.generate(j["sprech"], language_id="de", audio_prompt_path=REF[j["wer"]],
                              exaggeration=ex, cfg_weight=0.5, temperature=0.75)
        tmp = f"{j['ziel']}.take{take}.wav"
        torchaudio.save(tmp, wav, modell.sr)
        score, aehnlich, zu_lang, gehoert = bewerte(tmp, j["text"], wav.shape[-1] / modell.sr)
        if bester is None or score > bester["score"]:
            if bester:
                os.remove(bester["tmp"])
            bester = {"tmp": tmp, "score": score, "aehnlich": aehnlich, "gehoert": gehoert, "takes": take + 1}
        else:
            os.remove(tmp)
        if aehnlich >= GUT and zu_lang == 0:
            break
    bester["takes"] = take + 1
    os.replace(bester["tmp"], j["ziel"])
    print(json.dumps({"id": j["id"], "score": round(bester["score"], 3), "takes": bester["takes"],
                      "gehoert": bester["gehoert"]}, ensure_ascii=False), flush=True)
