"""Audit Wildgrid_Demo.mp4, its cover, audio master and real input logs."""
from array import array
from collections import Counter
from fractions import Fraction
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import statistics
import subprocess
import sys


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
QA = HERE / "work/qa"
PLAN = json.loads((HERE / "timeline.json").read_text(encoding="utf8"))
GAME = {"adventure", "sky", "survival", "library", "sandbox"}
FPS = PLAN["fps"]
FRAMES = sum(round(s["seconds"] * FPS) for s in PLAN["shots"])
DURATION = FRAMES / FPS


def executable(name):
    for candidate in (os.environ.get(name.upper()), shutil.which(name),
                      f"D:/视频下载助手CoApp/DownloadHelper CoApp/{name}.exe",
                      f"D:/m4a转mp3/{name}.exe"):
        if candidate and Path(candidate).is_file():
            return str(candidate)
    raise FileNotFoundError(f"Set {name.upper()} to the {name} executable")


def run(name, arguments):
    result = subprocess.run([executable(name), *map(str, arguments)], capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.decode("utf8", "replace")[-1800:])
    return result


def streams(file):
    return json.loads(run("ffprobe", ["-v","error","-show_streams","-show_format","-of","json",file]).stdout)


def sha256(file):
    digest = hashlib.sha256()
    with file.open("rb") as source:
        for block in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def sections():
    offset = 0
    for shot in PLAN["shots"]:
        end = offset + round(shot["seconds"] * FPS)
        yield shot["name"], offset / FPS, end / FPS
        offset = end


def cut_alignment(film, width):
    # Compare the outgoing picture with its unedited reel throughout the former
    # dissolve window. Exclude the caption band at the bottom of the picture.
    count = round(.6*FPS)
    pixels = 160*66
    def pictures(file, end):
        data = run("ffmpeg", ["-v","error","-ss",f"{end-count/FPS:.6f}","-i",file,
                   "-frames:v",count,"-vf","scale=160:90:flags=area,crop=160:66:0:0",
                   "-pix_fmt","gray","-f","rawvideo","pipe:1"]).stdout
        if len(data) != pixels*count:
            raise ValueError(f"Missing frames at {end} in {file}")
        return data

    cuts = []
    for shot, (_, start, end) in zip(PLAN["shots"][:-1], sections()):
        name = shot["file"].replace("gameplay/", "gameplay4k/") if width == 3840 else shot["file"]
        source = pictures(HERE/"work"/name, shot["seconds"])
        output = pictures(film, end)
        errors = [sum(abs(a-b) for a,b in zip(source[i:i+pixels],output[i:i+pixels]))/pixels
                  for i in range(0,len(output),pixels)]
        cuts.append({"cut_seconds":end, "outgoing":shot["name"], "frames":count,
                     "max_frame_mean_luma_error_8bit":round(max(errors),3)})
    return {"cuts":cuts, "pass":all(c["max_frame_mean_luma_error_8bit"] < 3 for c in cuts)}


def cover_stats(file):
    video = streams(file)["streams"][0]
    # Decode to a tiny RGB thumbnail to check content independently of PNG metadata.
    rgb = run("ffmpeg", ["-v","error","-xerror","-i",file,"-frames:v","1","-vf","scale=96:54:flags=area",
                         "-f","rawvideo","-pix_fmt","rgb24","pipe:1"]).stdout
    std = [round(statistics.pstdev(rgb[k::3]), 2) for k in range(3)]
    return {"file": file.name, "sha256": sha256(file), "codec": video["codec_name"],
            "dimensions": [video["width"], video["height"]], "rgb_standard_deviations": std,
            "pass": video["codec_name"] == "png" and video["width"] >= 1920 and
                    video["height"]*16 == video["width"]*9 and len(rgb) == 96*54*3 and max(std) > 12}


def video_pass(file):
    # Every video and audio frame passes through a software decoder. Downscaling
    # comes after decode; showinfo still sees every presentation timestamp.
    chain = ("scale=480:270:flags=area,format=yuv420p,blackframe=amount=99:threshold=24,"
             "freezedetect=n=-68dB:d=0.5,showinfo")
    command = ["-hide_banner","-nostats","-xerror","-err_detect","explode","-threads","6","-i",file,
               "-map","0:v:0","-map","0:a:0?","-vf",chain,"-f","null","-"]
    log = run("ffmpeg", command).stderr.decode("utf8", "replace")
    base = Fraction(re.search(r"config in time_base:\s*(\d+/\d+)", log)[1])
    rows = re.findall(r"Parsed_showinfo[^\n]*?\bn:\s*(\d+) pts:\s*(-?\d+).*?checksum:([\dA-F]+).*?"
                      r"stdev:\[([\d.]+) ([\d.]+) ([\d.]+)\]", log)
    pts = [int(row[1]) for row in rows]
    expected_step = Fraction(1, FPS) / base
    deviations = [int(n) for n, p, *_ in rows if abs(int(p) - int(n)*expected_step) > Fraction(1, 2)]
    longest_still = 0
    streak = 0
    prev = None
    for _, _, digest, *_ in rows:
        streak = streak + 1 if prev == digest else 0
        longest_still = max(longest_still, streak)
        prev = digest
    black_frames = [int(frame) for frame in re.findall(r"Parsed_blackframe[^\n]*?frame:(\d+) pblack:", log)]
    black_intervals = []
    for frame in black_frames:
        if black_intervals and black_intervals[-1][1] == frame:
            black_intervals[-1][1] += 1
        else:
            black_intervals.append([frame,frame+1])
    freezes = []
    for mark, value in re.findall(r"lavfi\.freezedetect\.freeze_(start|end):\s*([\d.]+)", log):
        if mark == "start":
            freezes.append({"start": float(value), "end": len(pts)/FPS})
        else:
            freezes[-1]["end"] = float(value)
    for item in freezes:
        item["seconds"] = round(item["end"]-item["start"], 4)
        item["shots"] = [name for name, start, end in sections() if item["start"] < end and item["end"] > start]
        item["scope"] = "gameplay UI" if all(name in GAME for name in item["shots"]) else "camera shot"
    mean_chroma_std = [round(statistics.fmean(float(row[channel]) for row in rows),3) for channel in (4,5)]
    constant_rate = len(pts)==FRAMES and all(int(row[0]) == i for i,row in enumerate(rows)) and not deviations
    return {
        "full_audio_and_video_decode": "completed with -xerror -err_detect explode",
        "decoded_frames": len(pts), "expected_frames": FRAMES, "decoded_time_base": str(base),
        "presentation_step_histogram_ticks": dict(Counter(b-a for a,b in zip(pts,pts[1:]))),
        "off_grid_frame_count": len(deviations), "first_off_grid_frames": deviations[:15],
        "constant_frame_rate": constant_rate,
        "first_frame_seconds": float(pts[0]*base), "last_frame_seconds": round(float(pts[-1]*base),6),
        "analysis_pixels": [480,270], "mean_spatial_chroma_stddev_u_v": mean_chroma_std,
        "black_detection": ">=99% of pixels with limited-range Y below 24, every frame",
        "black_intervals_start_end_seconds": [[round(a/FPS,4),round(b/FPS,4)] for a,b in black_intervals],
        "freeze_detection": "FFmpeg freezedetect, -68 dB, minimum 0.5 seconds; UI reading holds are reported",
        "freeze_intervals_seconds": freezes,
        "longest_run_of_adjacent_equal_thumbnail_checksums_seconds": round(longest_still/FPS,4),
        "pass": constant_rate and not black_intervals and min(mean_chroma_std)>2 and
                all(f["scope"]=="gameplay UI" and f["seconds"]<3 for f in freezes)
    }


def mono_8k(file):
    output = run("ffmpeg", ["-v","error","-xerror","-i",file,"-map","0:a:0","-ac","1",
                            "-ar","8000","-f","s16le","pipe:1"]).stdout
    samples = array("h")
    samples.frombytes(output)
    if sys.byteorder != "little":
        samples.byteswap()
    return samples


def correlation(film, master):
    encoded, reference = mono_8k(film), mono_8k(master)
    tests = []
    # Search ±240 ms at 1 kHz first, then at the full analysis rate. Normalize
    # by local energy so that a different gain cannot look like a timing error.
    for at in (1.2, 6.6, 13.2, 21, 25.8, 30.6, 34.2, 37.2, 40.2, 45.6, 52.8, 57.6, 64.8):
        pos, length = round(at*8000), 4000
        def measure(lag, stride):
            a = encoded[pos+lag:pos+lag+length:stride]
            b = reference[pos:pos+length:stride]
            count = len(b)
            if len(a) != count:
                return 0
            sa, sb = sum(a), sum(b)
            aa = sum(x*x for x in a) - sa*sa/count
            bb = sum(x*x for x in b) - sb*sb/count
            ab = sum(x*y for x,y in zip(a,b)) - sa*sb/count
            return ab / math.sqrt(aa*bb) if aa>0 and bb>0 else 0
        coarse = max(range(-1920,1921,8),key=lambda lag:measure(lag,8))
        coeff, lag = max((measure(lag,1),lag) for lag in range(coarse-8,coarse+9))
        tests.append({"seconds":at,"lag_ms":lag/8,"correlation":round(coeff,6)})
    return {"reference": master.name, "reference_sha256": sha256(master), "analysis_rate":8000,
            "decoded_audio_lengths_seconds": {"film":len(encoded)/8000,"master":len(reference)/8000},
            "positive_lag_means": "film audio follows the reference", "sample_windows": tests,
            "pass": abs(len(reference)/8000-DURATION)<1/8000 and abs(len(encoded)/8000-DURATION)<=.022 and
                    all(abs(t["lag_ms"])<=2 and t["correlation"]>=.97 for t in tests)}


def loudness(file):
    data = run("ffmpeg", ["-hide_banner","-nostats","-i",file,"-vn","-af",
                          "loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json","-f","null","-"])
    stats = json.loads(re.search(rb'\{\s*"input_i".*?\}',data.stderr,re.S)[0])
    value, peak = float(stats["input_i"]), float(stats["input_tp"])
    return {"integrated_lufs": value, "true_peak_dbtp": peak, "range_lu": float(stats["input_lra"]),
            "pass": -18 <= value <= -11 and peak <= -.5}


def cue_alignment(width):
    folder = HERE / "work" / ("gameplay4k" if width==3840 else "gameplay")
    events = []
    for name,start,_ in sections():
        if name not in GAME:
            continue
        capture = json.loads((folder / f"{name}.json").read_text(encoding="utf8"))
        previous = None
        for row in capture["input"]:
            if row["action"] != "click":
                continue
            selector = row["selector"]
            if "data-cell" in selector:
                kind = "place"
            elif selector == ".survival-collect":
                kind = "save"
            elif selector.startswith((".survival-difficulty", ".local-map-card")):
                kind = "select"
            elif "layer-button" in selector or selector in (".board-mode", ".local-map-edit"):
                kind = "page"
            elif "data-facility" in selector or "data-terrain" in selector:
                kind = "rotate" if selector==previous else "select"
            else:
                continue
            seconds = round(start + row["time"], 6)
            events.append((seconds,kind,name,selector))
            previous = selector
        # The game holds the completed board for 600 ms before the gold badge
        # animation. Require the stored victory result and the actual placement.
        if capture["result"]["win"]:
            placement = max(ts for ts,kind,shot,_ in events if shot==name and kind=="place")
            events.append((round(placement+.6,6),"win",name,"victory confirmed; board hold +0.6 s"))
    cues = json.loads((HERE / "audio/cues.json").read_text(encoding="utf8"))["actions"]
    verified = []
    for seconds, kind, label in cues:
        candidates = [event for event in events if event[1]==kind]
        if not candidates:
            verified.append({"seconds":seconds,"cue":kind,"event":label,"matched":False})
            continue
        best = min(candidates,key=lambda event:abs(event[0]-seconds))
        events.remove(best)
        verified.append({"seconds":seconds,"cue":kind,"event":label,"capture":best[2],"selector":best[3],
                         "offset_frames":round((seconds-best[0])*FPS,3),
                         "matched":abs(seconds-best[0])<=.5/FPS})
    return {"logs_from":folder.name,"events":verified,"unmatched_game_actions":events,
            "pass":not events and all(row["matched"] for row in verified)}


def main():
    film, cover = ROOT / "Wildgrid_Demo.mp4", ROOT / "Wildgrid_Cover.png"
    report = {}
    passed = False
    try:
        info = streams(film)
        v, a = [s for s in info["streams"] if s["codec_type"]=="video"], [s for s in info["streams"] if s["codec_type"]=="audio"]
        if len(v)!=1 or len(a)!=1:
            raise ValueError("Expected one video and one audio stream")
        video, audio = v[0], a[0]
        durations = [float(info["format"]["duration"]), float(video["duration"]), float(audio["duration"])]
        report["media"] = {
            "file":film.name,"bytes":film.stat().st_size,"sha256":sha256(film),
            "video":{key:video.get(key) for key in ("codec_name","width","height","pix_fmt","color_space","color_primaries","color_transfer","r_frame_rate","avg_frame_rate","start_time")},
            "audio":{key:audio.get(key) for key in ("codec_name","profile","channels","sample_rate","bit_rate","start_time")},
            "durations_seconds":{"container":durations[0],"video":durations[1],"audio":durations[2]},
            "pass":video["codec_name"] in ("h264","hevc","av1") and audio["codec_name"]=="aac" and
                   audio["channels"]==2 and audio["sample_rate"]=="48000" and
                   video["width"]>=1920 and video["width"]*9==video["height"]*16 and
                   all(abs(d-DURATION)<=1/FPS for d in durations) and
                   all(abs(float(s["start_time"]))<=.5/FPS for s in (video,audio))
        }
        report["cover"] = cover_stats(cover)
        report["cue_alignment"] = cue_alignment(video["width"])
        report["cut_alignment"] = cut_alignment(film,video["width"])
        report["decoded_picture"] = video_pass(film)
        report["audio_timing"] = correlation(film,HERE/"audio/wildgrid-mix.flac")
        report["audio_levels"] = loudness(film)
        passed = all(item["pass"] for item in report.values())
        holds = report["decoded_picture"]["freeze_intervals_seconds"]
        report["review"] = [f"Inspect {len(holds)} still-picture intervals in decoded_picture, including stationary UI."] if holds else []
    except (OSError, ValueError, RuntimeError, KeyError, IndexError, TypeError, ZeroDivisionError) as error:
        report["error"] = str(error)
    report["technical_checks_passed"] = passed
    QA.mkdir(parents=True,exist_ok=True)
    dest = QA / "verification.json"
    dest.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n", encoding="utf8")
    print(f"{'PASS' if passed else 'FAIL'} {dest}")
    if report.get("error"):
        print(report["error"])
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
