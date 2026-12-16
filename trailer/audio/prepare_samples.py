"""Recreate the compact orchestra from the pinned CC0 VSCO 2 CE recordings."""
from concurrent.futures import ThreadPoolExecutor
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
from urllib.parse import quote
from urllib.request import Request, urlopen
import wave

import numpy as np

HERE = Path(__file__).resolve().parent
REV = "440300901dfe9275fd84e0b7763af1f8443ae62e"
ROOT = f"https://raw.githubusercontent.com/sgossner/VSCO-2-CE/{REV}/"
SR = 32000
# Slots, articulation, filenames and maximum recorded length. The library uses
# different octave labels between recording sessions. Roots are concert pitches.
PATCHES = {
    "flute": ("Woodwinds/Flute/susvib", "LDFlute_susvib_{}_v1_1.wav", [("C4",72),("E4",76),("A4",81)], 3.8),
    "clar": ("Woodwinds/Clarinet/susLong", "DCClar_susLong_{}_v2_rr1_sum.wav", [("D3",62),("A#3",70),("D4",74)], 3.3),
    "violin": ("Strings/Violin Section/susVib", "VlnEns_susVib_{}_v2.wav", [("A3",69),("C4",72),("E4",76),("B4",83)], 4.4),
    "cello": ("Strings/Cello Section/susvib", "susvib_{}_v1_1.wav", [("D2",50),("F2",53),("C3",60)], 4),
    "viola": ("Strings/Viola Section/spic", "Violas_spic_{}_v1_rr1.wav", [("D3",62),("A3",69),("C4",72)], .9),
    "harp": ("Strings/Harp", "KSHarp_{}_mf.wav", [("C3",48),("G3",55),("D4",62),("F4",65),("A4",69)], 2.9),
    "pizz": ("Strings/Solo Contrabass/Pizz", "BKCtbss_Pizz_{}_v1_rr1.wav", [("C1",36),("E1",40),("A1",45),("C#2",49)], 1.25),
    "horn": ("Brass/F Horn/sus", "MOHorn_sus_{}_v2_1.wav", [("D2",50),("F2",53),("C3",60)], 3.3),
    "bell": ("Percussion/Glock", "glock_medium_{}.wav", [("G4",79),("C5",84)], 2.7),
    "wood": ("Percussion/Marimba", "Marimba_hit_Outrigger_{}_loud_01.wav", [("B2",59),("F3",65)], 1.2),
    "shake": ("VSCO 1 Percussion/varWood/Camo's Shaker", "shake{}.wav", [("1",1),("3",3)], .33),
    "drum": ("VSCO 1 Percussion/drums/bass", "bdrum_{}_1.wav", [("p",1),("f",2)], 2),
    "snare": ("VSCO 1 Percussion/drums/snare/OldSnare", "snare_{}.wav", [("p",1),("p2",2)], .9),
    "cym": ("VSCO 1 Percussion/varMetal/Cymbals/susp", "susp_hit_softmall_{}.wav", [("mp",1)], 3.7),
}


def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "Wildgrid-trailer-audio"}), timeout=90) as result:
        return result.read()


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--ffmpeg", default="ffmpeg")
    ffmpeg = cli.parse_args().ffmpeg
    jobs = []
    for patch, (folder, template, keys, limit) in PATCHES.items():
        for key, midi in keys:
            source = f"{folder}/{template.format(key)}"
            jobs.append((patch, midi, limit, source))
    dest = HERE / "samples"
    dest.mkdir(exist_ok=True)

    def render(job):
        patch, midi, limit, source = job
        original = fetch(ROOT + quote(source))
        header = f"blob {len(original)}\0".encode()
        blob = hashlib.sha1(header + original).hexdigest()
        decoded = subprocess.run([ffmpeg, "-loglevel", "error", "-threads", "1", "-i", "pipe:0", "-t", str(limit + .5),
                                  "-ar", str(SR), "-ac", "1", "-f", "f32le", "pipe:1"], input=original,
                                 stdout=subprocess.PIPE, check=True).stdout
        sample = np.frombuffer(decoded, "<f4")
        starts = np.flatnonzero(np.abs(sample) > np.max(np.abs(sample)) * .012)
        first = max(0, int(starts[0]) - int(.004 * SR))
        sample = sample[first:first + int(limit * SR)].astype(np.float32)
        sample /= max(.0001, np.max(np.abs(sample)))
        tail = min(int(.075 * SR), len(sample) // 5)
        sample[-tail:] *= np.linspace(1, 0, tail)
        filename = f"{patch}-{midi}.wav"
        with wave.open(str(dest / filename), "wb") as wav:
            wav.setparams((1, 2, SR, 0, "NONE", "not compressed"))
            wav.writeframes(np.rint(sample * 32000).astype("<i2").tobytes())
        print(filename, flush=True)
        return {"file": filename, "instrument": patch, "root": midi, "upstream": source,
                "git_blob": blob, "sha256": hashlib.sha256((dest / filename).read_bytes()).hexdigest()}

    with ThreadPoolExecutor(max_workers=5) as pool:
        entries = list(pool.map(render, jobs))
    (dest / "manifest.json").write_text(json.dumps(entries, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    main()
