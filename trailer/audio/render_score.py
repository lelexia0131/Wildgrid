"""Perform and mix the original Wildgrid trailer score, 'Where the Map Opens'."""
import argparse
from copy import deepcopy
import hashlib
import json
from pathlib import Path
import subprocess
import wave

import numpy as np


HERE = Path(__file__).resolve().parent
SR = 48000
CUES = json.loads((HERE / "cues.json").read_text(encoding="utf8"))
BEAT = 60 / CUES["bpm"]
BAR = CUES["beatsPerBar"] * BEAT
DURATION = CUES["bars"] * BAR
FRAMES = round(SR * DURATION)
rng = np.random.default_rng(11974)

# Sounding bass, close upper voices. Inversions keep the inner lines moving.
HARMONY = {
    "C": (36, [60, 64, 67, 74]), "CE": (40, [60, 64, 67, 72]),
    "G": (43, [59, 62, 67, 69]), "GB": (35, [59, 62, 67, 74]),
    "Am": (33, [60, 64, 69, 71]), "F": (41, [57, 60, 65, 67]),
    "Dm": (38, [57, 62, 65, 69]), "Em": (40, [59, 64, 67, 74]),
    "Gs": (43, [60, 62, 67, 69]),
}
CHANGES = "C Am  C GB Am Em F G  Am F Gs C  F Dm Gs  CE Am G  F CE Dm G  C GB Am F  G C".split()

# Onsets and durations in quarter notes. G-C-D on the first downbeat returns
# an octave up as the airship clears the mountain ridge.
MELODY = [
    [(0,67,1.4),(1.5,72,.55),(2.12,74,.35),(2.65,79,1.1)],
    [(0,76,1.45),(1.65,74,.65),(2.5,72,.68),(3.5,69,.4)],
    # Day 15. Thin the upper line around the first placement and the fire.
    [(0,72,.58),(.75,76,.4),(1.25,74,1.2)],
    [(.25,71,.68),(1.25,74,.44),(2,79,.64),(3,74,.57)],
    [(0,76,1.05),(1.5,72,.42),(2,69,.8),(3.45,71,.36)],
    [(0,74,.65),(.76,71,.43),(1.5,67,1.08),(3,64,.6)],
    [(0,65,.85),(1.25,69,.42),(1.8,72,1.12),(3.45,74,.36)],
    [(0,71,1),(1.5,74,.63),(2.45,79,1.1)],
    # Day 56. Leave the cadence to the five-note victory chime.
    [(0,76,1.42),(1.62,79,.48),(2.25,81,.56)],
    [(0,84,1.5),(1.8,81,.55),(2.52,77,.93),(3.6,76,.28)],
    [(0,79,.78),(1,74,.74)],
    [(1.25,79,1.08),(2.75,76,.53),(3.45,72,.36)],
    # Survival. Short horn calls leave room on beats 4, 2, 4 and 2 for inputs.
    [(0,60,.6),(.75,65,.38),(1.35,67,.43),(2,69,.7),(3.5,65,.34)],
    [(0,62,.7),(1.5,65,.35),(2,69,.65),(3.5,65,.3)],
    [(0,67,.68),(1.75,62,.48),(2.5,65,.42),(3.15,67,.69)],
    # Local maps. Marimba answers the horn an octave up, then hands off to flute.
    [(0,67,.58),(.75,72,.48),(1.4,74,.32),(2.5,76,.84),(3.5,72,.28)],
    [(.5,69,.53),(1.25,72,.44),(2,76,.56),(2.73,79,.29),(3.5,81,.34)],
    [(0,79,1.2),(1.5,74,.44),(2.22,71,.59),(3,74,.86)],
    # Sandbox and creek.
    [(0,77,.6),(.75,72,.42),(1.5,69,.68),(2.5,72,.45),(3.32,77,.49)],
    [(0,76,1.05),(1.5,72,.44),(2.25,67,1.1)],
    [(0,74,.52),(.75,77,.47),(1.5,81,.66),(2.5,77,.47),(3.25,74,.56)],
    [(0,67,1.45),(1.75,71,.48),(2.5,74,.44),(3.25,79,.6)],
    # Day 45, second flight and a two-bar resolution over the campfire.
    [(0,84,1.55),(1.75,79,.44),(2.35,76,1.35)],
    [(0,79,1.35),(1.62,81,.5),(2.27,83,1.4)],
    [(0,79,1.4),(1.5,84,.55),(2.12,86,.35),(2.65,88,1.1)],
    [(0,77,.67),(.78,81,.58),(1.52,84,1.35),(3.22,81,.57)],
    [(0,74,1.4),(1.75,71,.75),(2.75,67,.62),(3.5,71,.39)],
    [(0,72,1.75)],
]


def seconds_axis(frames):
    return np.arange(frames, dtype=np.float64) / SR


def pan(signal, position):
    angle = (position + 1) * np.pi / 4
    return signal[:, None] * np.array([np.cos(angle), np.sin(angle)], np.float32)


def add(buffer, at, stereo):
    start = round(at * SR)
    if start < 0:
        stereo = stereo[-start:]
        start = 0
    length = min(len(buffer) - start, len(stereo))
    if length > 0:
        buffer[start:start + length] += stereo[:length]


class Players:
    def __init__(self):
        self.bank = {}
        for row in json.loads((HERE / "samples/manifest.json").read_text(encoding="utf8")):
            path = HERE / "samples" / row["file"]
            if hashlib.sha256(path.read_bytes()).hexdigest() != row["sha256"]:
                raise ValueError(f"Sample has changed: {path.name}")
            with wave.open(str(path)) as sample:
                mono = np.frombuffer(sample.readframes(sample.getnframes()), "<i2").astype(np.float32) / 32768
                self.bank.setdefault(row["instrument"], {})[row["root"]] = (mono, sample.getframerate())
        self.mix = np.zeros((FRAMES, 2), np.float32)

    def play(self, voice, pitch, at, duration, strength, position):
        samples = self.bank[voice]
        root = min(samples, key=lambda key: abs(key - pitch))
        data, source_rate = samples[root]
        rate = source_rate / SR * 2 ** ((pitch - root) / 12)
        release = .15 if voice in ("flute", "clar", "cello", "violin", "horn") else .09
        size = min(round((duration + release) * SR), int((len(data) - 1) / rate))
        indices = np.arange(size) * rate
        part = indices.astype(np.int32)
        audio = data[part] + (indices - part) * (data[part + 1] - data[part])
        t = seconds_axis(size)
        audio *= np.clip(1 - (t - duration) / release, 0, 1) ** 1.35
        audio *= np.minimum(1, t / .004)
        if voice in ("violin", "horn", "cello"):
            audio *= .84 + .16 * np.sin(np.pi * np.minimum(1, t / duration))
        add(self.mix, at, pan(audio.astype(np.float32) * strength, position))


def perform(players):
    if len(MELODY) != CUES["bars"]:
        raise ValueError("Score length differs from the cue sheet")
    timing = rng
    for i, (symbol, phrase) in enumerate(zip(CHANGES, MELODY, strict=True)):
        # The two variations share the sandbox's bass pickup. Keep the timing
        # of the original performance independent of the six added bars.
        if i == 12:
            timing = deepcopy(rng)
        elif i == 18:
            timing = rng
        start = i * BAR
        bass, chord = HARMONY[symbol]
        def note(voice, pitch, beat, length, amp, seat):
            # Small timing and intensity differences between players, with fixed seed.
            players.play(voice, pitch, max(0, start + beat * BEAT + timing.uniform(-.012,.012)),
                         length * BEAT, amp * timing.uniform(.95,1.04), seat + timing.uniform(-.025,.025))

        peak = 22 <= i <= 25
        puzzle = 2 <= i <= 6
        survival = 12 <= i <= 14
        maps = 15 <= i <= 17
        flute_lead = i < 2 or 7 <= i <= 11 or i == 21 or i >= 26
        for onset, pitch, dur in phrase:
            if survival:
                note("horn",pitch-12,onset,dur,.127,.23)
                note("viola",pitch,onset,.32,.074,-.32)
            elif maps:
                note("wood",pitch-12,onset,dur,.11,-.23)
                note("flute",pitch,onset+.024,dur,.103 if i==17 else .065,.21)
            elif peak:
                note("violin", pitch, onset, dur, .13, -.31)
                note("horn", pitch - 24, onset, dur, .102, .25)
                note("flute", pitch, onset + .025, dur * .94, .049, -.11)
            elif flute_lead:
                note("flute", pitch, onset, dur, .123, -.13)
                if i < 2:
                    note("horn", pitch-12, onset, dur, .098, .25)
                if 8 <= i <= 11 or i == 27:
                    note("violin", pitch - 12, onset + .035, dur * .95, .069, -.40)
            else:
                note("clar", pitch - (12 if i in (2,3,18,19) else 0), onset, dur, .105, .12)
                if i >= 18:
                    note("wood", pitch - 12, onset, dur, .032, -.03)
        floor = bass + 12 if bass < 38 else bass
        note("cello", floor + 12, .02, 2.15 if i == 27 else 3.65, .072 if puzzle else .081, .26)
        note("violin", chord[1] + (12 if 8 <= i < 22 and not survival else 0), .04, 2.0 if i == 27 else 3.7, .041 if puzzle else .053, -.44)
        if i == 27:
            for j, p in enumerate([48,55,60,64,67,72,79]):
                note("harp", p, j * .075, 2.55 - j * .05, .13 - j * .012, -.34 + j * .13)
            note("bell",84,.49,2.7,.036,.21)
            continue
        if i in (7,10,11,21,26):
            pattern = [(0,0),(1.5,2),(2.25,1),(3.5,3)]
        elif puzzle:
            pattern = [(.5,1),(1.5,2),(2.75,0),(3.5,2)]
        else:
            pattern = [(0,0),(.52,2),(1.02,1),(1.52,2),(2.03,3),(2.53,2),(3.03,1),(3.52,2)]
        for beat, tone in pattern:
            note("harp",chord[tone] + (12 if (maps or i in (8,9,24)) and tone==3 else 0),
                 beat,1.22,(.04 if survival else .063) + .016 * (beat % 2 < .1),-.36)
        if maps:
            note("pizz",floor,0,1.1,.11,.03)
            continue
        if i < 26 and i not in (7,10,11,21):
            for beat, pitch in [(0,floor),(2,floor+7)]:
                note("pizz",pitch,beat,.93,.16 if not peak else .2,.03)
            for b in ([.5,1.5,2.5,3.5] if puzzle or i >= 12 else [1.5,3.5]):
                note("viola",chord[1 if b in (1.5,3.5) else 0],b,.37,.072,-.24)
                if peak:
                    note("viola",chord[2],b,.38,.047,.30)
            for b in np.arange(.5,4,1 if puzzle else .5):
                note("shake",1 if int(b*2)%3 else 3,b,.26,.032 if b%1 else .017,.58)
        if survival:
            note("drum",2,0,1.2,.15 if i==12 else .119,0)
            note("drum",1,1.5,.6,.072,-.1)
            note("drum",1,2,.84,.085,.1)
        if puzzle or 18 <= i <= 20 or peak:
            for b in (1,3):
                note("snare",1 if b==1 else 2,b,.55,.027 if puzzle else .047,.22)
            if not puzzle or i in (2,4):
                note("drum",1,0,1.45,.10 if not puzzle else .066,0)
        if i in (0,7,8,22,24):
            note("bell", int(phrase[0][1]) + (12 if phrase[0][1] < 79 else 0), .025, 1.85, .031, .38)
        if peak:
            note("horn",chord[0],.03,3.72,.052,.35)
        if i in (0,8,22,24):
            note("cym",1,.02,3.2,.064,.49)
            note("drum",2,0,1.8,.15,-.03)
        if i in (7,21):
            for j in range(5):
                note("snare",1 if j%2 else 2,2.5 + j*.29,.34,.014+j*.009,.19)
    # Three facilities rise in quick succession on each beat, back row first.
    for group, notes in enumerate([(48,55,60),(52,60,64),(55,62,67),(60,67,72),(59,62,67),(62,67,74)]):
        for j, pitch in enumerate(notes):
            players.play("wood",pitch,52.8+group*BEAT+j*.1,.26,
                         .082-.012*j,-.28+.28*j)


def room(mix):
    # Short diffuse chamber with distinct first reflections in each channel.
    # Block FFT avoids allocating large arrays for a full-length convolution.
    result = mix.copy()
    for ch, delays in enumerate([[.018,.033,.052,.078],[.023,.042,.064,.093]]):
        x = mix[:, ch] * .70 + mix[:, 1-ch] * .30
        for j, delay in enumerate(delays):
            n = round(SR * delay)
            result[n:,ch] += x[:-n] * [.116,.068,.051,.038][j]
        n_ir = 31680
        t = seconds_axis(n_ir)
        noise = np.convolve(rng.normal(size=n_ir), [.14,.24,.24,.24,.14], "same")
        ir = noise * np.exp(-t*8.0) * np.minimum(1, t/.04)
        ir /= np.sqrt(np.sum(ir**2)) / .125
        size = 65536
        block = size - n_ir + 1
        response = np.fft.rfft(ir, n=size)
        for at in range(0, FRAMES, block):
            y = np.fft.irfft(np.fft.rfft(x[at:at+block], n=size) * response, n=size)
            take = min(size, FRAMES - at)
            result[at:at+take,ch] += y[:take]
    return result


def sound_design(music):
    sfx = np.zeros_like(music)
    envelope = np.ones(FRAMES, np.float32)
    extra = np.random.default_rng(3486)
    arps = {"select":[81], "place":[79,84], "rotate":[76,81], "win":[72,76,79,84,88]}
    for at, kind, _ in CUES["actions"]:
        if kind == "page":
            t = seconds_axis(round(.14*SR))
            source = extra if 28.8 < at < 43.2 else rng
            noise = np.convolve(source.standard_normal(len(t)), np.ones(18)/18, "same")
            noise -= np.convolve(noise, np.ones(75)/75, "same")
            paper = noise * np.minimum(t/.018,1) * np.exp(-np.maximum(t-.018,0)*27)
            add(sfx,at,pan(paper.astype(np.float32)*.22,.07))
        elif kind == "save":
            # Two bright, short bell strikes resolve on the fifth.
            t = seconds_axis(round(.55*SR))
            for j, pitch in enumerate([79,86]):
                phase = 2*np.pi*440*2**((pitch-69)/12)*t
                chime = np.sin(phase)*np.exp(-11*t)+.26*np.sin(phase*2.73)*np.exp(-34*t)
                add(sfx,at+j*.085,pan((chime*np.minimum(1,t/.004)*.126).astype(np.float32),.04))
        else:
            length = .75 if kind=="win" else .18
            t = seconds_axis(round(length*SR))
            for j, pitch in enumerate(arps[kind]):
                env = np.where(t < .012, t/.012, np.exp(-5.77*(t-.012)/(length-.012)))
                note = np.sin(2*np.pi*440*2**((pitch-69)/12)*t) * env
                add(sfx,at+j*(.14 if kind=="win" else .045),pan(note.astype(np.float32)*(.149 if kind=="win" else .13),.02))
        # Pull score down briefly so the actual facility and rotation tones read.
        loc = round((at-.06)*SR)
        t = seconds_axis(round((1.5 if kind=="win" else .49)*SR))
        shape = 1-.27*np.minimum(1,t/.06)*np.exp(-np.maximum(0,t-(.63 if kind=="win" else .14))/.12)
        envelope[loc:loc+len(t)] = np.minimum(envelope[loc:loc+len(t)],shape)
    for at in CUES["cuts"]:
        t = seconds_axis(round(.68*SR))
        source = extra if 28.8 < at <= 43.2 else rng
        grain = np.convolve(source.standard_normal(len(t)+72), np.hanning(73)/35, "valid")
        shape = np.minimum(1,t/.57)**2 * np.clip((.68-t)/.11,0,1)**1.5
        add(sfx,at-.57,pan((grain*shape*.20).astype(np.float32),-.15))
    # A few distinct, distance-panned calls surround the opening and closing
    # panoramas. Their pitch contours are synthesized here for this recording.
    for at, pos, root in [(2.68,-.67,2170),(3.74,.64,2840),(17.5,.59,1880),
                          (50.68,-.57,2110),(51.5,.65,1880),(60.3,-.5,2310)]:
        for j in range(2):
            t = seconds_axis(round((.16-.018*j)*SR))
            f = root + 540*np.sin(np.pi*t/t[-1]) - 230*t/t[-1] + 76*j
            call = np.sin(2*np.pi*np.cumsum(f)/SR + .27*np.sin(2*np.pi*28*t))
            add(sfx,at+.21*j,pan((call*np.sin(np.pi*t/t[-1])**2*.019).astype(np.float32),pos))
    # Sparse ember ticks in the fire shots. Short clusters alternate between
    # individual cracks and the quieter crackle of their reflections.
    for start, stop in [(16.8,19.2),(62.4,66.5)]:
        for at in rng.uniform(start,stop,round((stop-start)*3.5)):
            t = seconds_axis(round(rng.uniform(.012,.046)*SR))
            clicks = np.diff(rng.standard_normal(len(t)+1)) * np.exp(-t*rng.uniform(125,290))
            add(sfx,at,pan((clicks*np.minimum(t/.0015,1)*rng.uniform(.006,.018)).astype(np.float32),rng.uniform(-.25,.55)))
    # A low swell under each flight gives the airship weight, with a quick
    # pitch fall at the attack and a long release on the tonic.
    for at, hz in [(0,65.41),(57.6,55.)]:
        t = seconds_axis(SR)
        phase = 2*np.pi*(hz*t+1.4*(1-np.exp(-30*t)))
        swell = (np.sin(phase)+.3*np.sin(2*phase))*np.minimum(1,t/.01)*np.exp(-5*t)
        add(sfx,at,pan((swell*.085).astype(np.float32),0))
    t = seconds_axis(FRAMES)
    wind_time = np.arange(0,DURATION+1,.0016)
    n = round(6*BAR/.0016)
    wind_phase = t.copy()
    wind_phase[round(28.8*SR):round(43.2*SR)] = 28.8
    wind_phase[round(43.2*SR):] -= 6*BAR
    for ch in range(2):
        # Insert fresh wind into the original stereo bed without reseeding it.
        wind = np.insert(rng.standard_normal(len(wind_time)-n),round(28.8/.0016)+1,extra.standard_normal(n))
        breeze = np.interp(t,wind_time,wind)
        breeze -= np.interp(t,np.arange(0,DURATION+1,.005),breeze[np.minimum(FRAMES-1,(np.arange(0,DURATION+1,.005)*SR).astype(int))])
        level = np.interp(t,[0,.25,2.4,4.8,28.8,29.4,35,36,49.4,50.4,52.8,57.6,58.4,62.4,67.2],
                          [0,.012,.005,.001,.001,.006,.005,.001,.001,.008,.003,.004,.011,.003,0])
        sfx[:,ch] += breeze*level*(.75+.25*np.sin(.47*wind_phase+ch))
    return music * envelope[:,None] + sfx


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--ffmpeg", default="ffmpeg")
    cli.add_argument("--output", type=Path, default=HERE / "wildgrid-mix.flac")
    args = cli.parse_args()
    players = Players()
    perform(players)
    mixed = sound_design(room(players.mix))
    # Gentle bus saturation and final half-second taper preserve the landing.
    signal = np.tanh(mixed * 2.45)
    signal[-round(.65*SR):] *= np.linspace(1,0,round(.65*SR))[:,None]
    signal *= .84 / np.max(np.abs(signal))
    command = [args.ffmpeg,"-loglevel","error","-y","-f","f32le","-ar",str(SR),"-ac","2",
               "-i","pipe:0","-c:a","flac","-sample_fmt","s16","-compression_level","8",
               "-metadata","title=Where the Map Opens","-metadata","album=Wildgrid",str(args.output)]
    subprocess.run(command, input=signal.astype("<f4").tobytes(), check=True)
    print(f"{args.output}: {FRAMES} frames per channel / {SR} Hz / {DURATION:.3f} seconds")


if __name__ == "__main__":
    main()
