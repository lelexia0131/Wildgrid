"""Edit the recorded reels, typeset the film and mux the original score."""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess

from artwork import ROOT, cover, title_image


TRAILER = ROOT / "trailer"
WORK = TRAILER / "work"
CUTS = WORK / "edit"
PLAN = json.loads((TRAILER / "timeline.json").read_text(encoding="utf-8"))


def executable(name):
    candidates = [os.environ.get(name.upper()), shutil.which(name)]
    if name == "ffmpeg":
        candidates.append("D:/m4a转mp3/ffmpeg.exe")
    candidates.append(f"D:/视频下载助手CoApp/DownloadHelper CoApp/{name}.exe")
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return candidate
    raise SystemExit(f"Set {name.upper()} to the {name} executable.")


def run_ffmpeg(args):
    subprocess.run([executable("ffmpeg"), "-hide_banner", "-nostdin", "-loglevel", "error",
                    "-y", *map(str, args)], check=True)


def stream_info(path):
    result = subprocess.check_output([executable("ffprobe"), "-v", "error", "-show_streams",
                                      "-of", "json", str(path)])
    return json.loads(result)["streams"]


def reel(shot, width):
    name = shot["file"]
    if width == 3840:
        name = name.replace("gameplay/", "gameplay4k/")
    return WORK / name


def check_reel(shot, width, fps):
    source = reel(shot, width)
    video = stream_info(source)[0]
    if video["width"] < width or video["height"] < width * 9 // 16:
        raise ValueError(f"{source} is below the requested master resolution")
    if (int(video["nb_frames"]) != round(shot["seconds"]*fps)
            or video["r_frame_rate"] != f"{fps}/1"):
        raise ValueError(f"{source} has a different frame count or frame rate from the edit")
    return source


def encode_shot(shot, width, encoder):
    u, fps = width // 1920, PLAN["fps"]
    length = shot["seconds"]
    source = check_reel(shot, width, fps)
    destination = CUTS / f'{shot["name"]}-{width}.mp4'
    inputs = ["-i", source]
    video_size = f"{width}:{width*9//16}"
    filters = [f"[0:v]scale={video_size}:flags=lanczos,setsar=1,format=yuv420p,settb=1/{fps}[base]"]
    active = "base"
    for i, cue in enumerate(shot["titles"], 1):
        png = CUTS / f'{shot["name"]}-{i}-{width}.png'
        image, (x, y) = title_image(cue, u)
        image.save(png, compress_level=3)
        duration = cue["end"] - cue["start"]
        inputs.extend(["-loop", "1", "-framerate", fps, "-t", f"{duration:.6f}", "-i", png])
        branded = cue["kind"] == "ending"
        attack = .63 if branded else .20
        fade = f"fade=in:st=0:d={attack}:alpha=1"
        if not branded:
            fade += f",fade=out:st={duration-.16:.5f}:d=0.16:alpha=1"
        filters.append(f"[{i}:v]format=rgba,{fade},"
                       f"scale=out_color_matrix=bt709:out_range=tv,format=yuva420p,"
                       f"setpts=PTS-STARTPTS+{cue['start']}/TB[g{i}]")
        filters.append(f"[{active}][g{i}]overlay=x={x}:y={y}:eof_action=pass:"
                       f"enable='between(t,{cue['start']},{cue['end']})'[c{i}]")
        active = f"c{i}"

    filters.append(f"[{active}]format=yuv420p[master]")
    # Spend more bits on the moving foliage than the board's still, flat panels.
    rates = {"adventure": 20000, "sky": 15000, "sandbox": 16000}
    rate = rates.get(shot["name"], 42000) * u // 2
    budget = ["-b:v", f"{rate}k", "-maxrate", f"{rate*2}k", "-bufsize", f"{rate*2}k"]
    if encoder == "nvenc":
        video = ["-c:v", "h264_nvenc", "-preset", "p7", "-tune", "hq", "-rc", "vbr",
                 "-multipass", "fullres", *budget, "-spatial-aq", "1", "-aq-strength", "7",
                 "-rc-lookahead", "26", "-bf", "3", "-b_ref_mode", "middle"]
    else:
        video = ["-c:v", "libx264", "-preset", "medium", *budget, "-threads", "8"]
    tmp = destination.with_suffix(".partial.mp4")
    run_ffmpeg([*inputs, "-filter_complex_threads", "5", "-filter_complex", ";".join(filters),
                "-map", "[master]", "-an", "-frames:v", round(length*fps), "-r", fps,
                *video, "-profile:v", "high", "-g", fps*2, "-pix_fmt", "yuv420p",
                "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709",
                "-color_trc", "iec61966-2-1", "-video_track_timescale", 60000, tmp])
    if int(stream_info(tmp)[0]["nb_frames"]) != round(length*fps):
        raise RuntimeError(f"Short shot: {tmp}")
    tmp.replace(destination)
    print(f"Edited {shot['name']} at {width} px", flush=True)


def finish(width):
    concat = CUTS / f"segments-{width}.ffconcat"
    concat.write_text("ffconcat version 1.0\n" + "".join(
        f"file '{s['name']}-{width}.mp4'\nduration {s['seconds']}\n" for s in PLAN["shots"]),
        encoding="ascii")
    tmp = CUTS / "master.pending.mp4"
    run_ffmpeg(["-f", "concat", "-safe", "1", "-i", concat, "-i", TRAILER / "audio/wildgrid-mix.flac",
                "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k",
                "-ar", "48000", "-ac", "2", "-metadata", "title=野格 · Wildgrid",
                "-metadata", "comment=Gameplay trailer | 露营逻辑解谜", "-movflags", "+faststart", tmp])
    v, a = stream_info(tmp)
    expected = sum(round(s["seconds"] * PLAN["fps"]) for s in PLAN["shots"])
    if int(v["nb_frames"]) != expected or abs(float(a["duration"])-expected/PLAN["fps"]) > .025:
        raise RuntimeError("Film and score durations disagree")
    tmp.replace(ROOT / "Wildgrid_Demo.mp4")
    print(ROOT / "Wildgrid_Demo.mp4")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width", type=int, choices=(1920, 3840), default=PLAN["size"][0])
    parser.add_argument("--encoder", choices=("x264", "nvenc"), default="x264")
    parser.add_argument("--shots", nargs="+", choices=[s["name"] for s in PLAN["shots"]])
    parser.add_argument("--mux-only", action="store_true")
    parser.add_argument("--cover-only", action="store_true")
    args = parser.parse_args()
    CUTS.mkdir(parents=True, exist_ok=True)
    if args.cover_only or (not args.shots and not args.mux_only):
        cover(WORK / "world/cover-source.png", ROOT / "Wildgrid_Cover.png")
    if not args.cover_only:
        if not args.mux_only:
            for s in PLAN["shots"]:
                if not args.shots or s["name"] in args.shots:
                    encode_shot(s, args.width, args.encoder)
        if not args.shots:
            finish(args.width)
