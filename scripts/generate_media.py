"""Produksi media animasi lokal untuk media pembelajaran PLSV.

Prasyarat (hanya untuk regenerasi aset, bukan untuk menjalankan situs):
  python -m pip install --user edge-tts imageio-ffmpeg pillow

Jalankan dari akar proyek:
  python scripts/generate_media.py
  python scripts/generate_media.py --topic topik-1

Untuk setiap topik skrip membuat:
  - public/media/topik-N/audio.mp3     (gabungan narasi per adegan)
  - public/media/topik-N/captions.vtt  (caption yang sudah digeser)
  - public/media/topik-N/poster.png    (gambar adegan kedua)
  - public/media/topik-N/video.mp4     (animasi kartun 24 fps)
lalu memperbarui ukuran, durasi, chapter, checkpoint, dan transkrip di
src/content/topics.json.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

from PIL import Image

from cartoon_art import FPS, HEIGHT, WIDTH
from cartoon_scenes import (
    CHECKPOINTS,
    TOPIC_SCENES,
    render_frame,
    render_poster,
    scene_count,
)

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
TOPICS_JSON = ROOT / "src" / "content" / "topics.json"
VOICE = "id-ID-GadisNeural"
RATE = "+4%"
GAP_SECONDS = 0.42
TAIL_SECONDS = 1.0
SCENE_JSON = TOPICS_JSON

SRT_TIME = re.compile(
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*"
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
)

FFMPEG = ""


def find_ffmpeg() -> str:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception as error:  # pragma: no cover - hanya saat produksi aset
        raise RuntimeError(
            "ffmpeg tidak ditemukan. Jalankan: python -m pip install --user imageio-ffmpeg"
        ) from error


def media_duration(path: Path) -> float:
    result = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", str(path)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    match = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", result.stderr)
    if not match:
        raise RuntimeError(f"Durasi {path.name} tidak terbaca.")
    hours, minutes, seconds = match.groups()
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def run_tts(text: str, audio_path: Path, srt_path: Path) -> None:
    audio_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="plsv-tts-") as temp_dir:
        text_path = Path(temp_dir) / "narasi.txt"
        text_path.write_text(text, encoding="utf-8")
        command = [
            sys.executable,
            "-m",
            "edge_tts",
            "-f",
            str(text_path),
            "-v",
            VOICE,
            f"--rate={RATE}",
            "--write-media",
            str(audio_path),
            "--write-subtitles",
            str(srt_path),
            "--no-progress",
        ]
        last_error = ""
        for attempt in range(3):
            result = subprocess.run(
                command,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
            )
            if result.returncode == 0 and audio_path.exists() and audio_path.stat().st_size > 1000:
                return
            last_error = (result.stderr or result.stdout or "").strip()
            if audio_path.exists():
                audio_path.unlink()
            if attempt < 2:
                print(f"    tts gagal, coba lagi ({attempt + 2}/3)...")
                time.sleep(2)
        raise RuntimeError(f"edge-tts gagal untuk narasi: {last_error[-800:]}")


def parse_srt(path: Path) -> list[dict[str, Any]]:
    if not path.exists():
        return []
    raw = path.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n")
    cues: list[dict[str, Any]] = []
    for block in re.split(r"\n\s*\n", raw):
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if not lines:
            continue
        time_index = next((index for index, line in enumerate(lines) if "-->" in line), None)
        if time_index is None:
            continue
        match = SRT_TIME.search(lines[time_index])
        if not match:
            continue
        start = (
            int(match.group(1)) * 3600
            + int(match.group(2)) * 60
            + int(match.group(3))
            + int(match.group(4)) / 1000
        )
        end = (
            int(match.group(5)) * 3600
            + int(match.group(6)) * 60
            + int(match.group(7))
            + int(match.group(8)) / 1000
        )
        text = " ".join(lines[time_index + 1 :]).strip()
        if text:
            cues.append({"start": start, "end": max(end, start + 0.2), "text": text})
    return cues


def vtt_time(seconds: float) -> str:
    total_ms = max(0, int(round(seconds * 1000)))
    hours, remainder = divmod(total_ms, 3_600_000)
    minutes, remainder = divmod(remainder, 60_000)
    secs, millis = divmod(remainder, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{millis:03d}"


def build_captions(cue_sets: list[list[dict[str, Any]]], offsets: list[float], total: float) -> str:
    lines = ["WEBVTT", ""]
    counter = 0
    last_end = 0.0
    for cues, offset in zip(cue_sets, offsets):
        for cue in cues:
            start = max(cue["start"] + offset, last_end + 0.01)
            end = min(cue["end"] + offset, total - 0.05)
            if end <= start + 0.08:
                continue
            last_end = end
            counter += 1
            lines.append(str(counter))
            lines.append(f"{vtt_time(start)} --> {vtt_time(end)}")
            lines.append(str(cue["text"]).replace("-->", "→"))
            lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def build_audio(
    scene_audio: list[Path],
    scene_durations: list[float],
    output: Path,
    gap: float = GAP_SECONDS,
    tail: float = TAIL_SECONDS,
) -> None:
    """Gabungkan narasi per adegan dan sisipkan jeda, lalu ukur hasil akhirnya."""
    command = [FFMPEG, "-y", "-hide_banner", "-loglevel", "error"]
    for path in scene_audio:
        command += ["-i", str(path)]

    filters: list[str] = []
    pieces: list[str] = []
    for index in range(len(scene_audio)):
        filters.append(
            f"[{index}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono[a{index}]"
        )
        pieces.append(f"[a{index}]")
        filters.append(f"anullsrc=r=44100:cl=mono:d={gap:.3f}[s{index}]")
        pieces.append(f"[s{index}]")
    filters.append(f"anullsrc=r=44100:cl=mono:d={tail:.3f}[stail]")
    pieces.append("[stail]")
    filters.append("".join(pieces) + f"concat=n={len(pieces)}:v=0:a=1[out]")
    command += [
        "-filter_complex",
        ";".join(filters),
        "-map",
        "[out]",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "64k",
        "-ar",
        "44100",
        "-ac",
        "1",
        str(output),
    ]
    subprocess.run(command, check=True)
    if not output.exists() or output.stat().st_size < 1000:
        raise RuntimeError("Audio gabungan tidak terbentuk.")


def locate_scene(time_seconds: float, starts: list[float], durations: list[float]) -> tuple[int, float]:
    index = len(starts) - 1
    for candidate in range(len(starts) - 1, -1, -1):
        if time_seconds >= starts[candidate]:
            index = candidate
            break
    progress = (time_seconds - starts[index]) / max(0.1, durations[index])
    return index + 1, max(0.0, min(1.08, progress))


def make_video(
    topic_id: str,
    audio_path: Path,
    video_path: Path,
    starts: list[float],
    durations: list[float],
    total: float,
) -> None:
    command = [
        FFMPEG,
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{WIDTH}x{HEIGHT}",
        "-r",
        str(FPS),
        "-i",
        "pipe:0",
        "-i",
        str(audio_path),
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-tune",
        "animation",
        "-crf",
        "25",
        "-maxrate",
        "1100k",
        "-bufsize",
        "2200k",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "64k",
        "-ar",
        "44100",
        "-ac",
        "1",
        "-movflags",
        "+faststart",
        "-shortest",
        "-t",
        f"{total:.3f}",
        str(video_path),
    ]
    process = subprocess.Popen(command, stdin=subprocess.PIPE)
    if process.stdin is None:
        raise RuntimeError("Tidak bisa membuka pipe FFmpeg.")

    frame_count = max(1, int(math.ceil(total * FPS)))
    started = time.perf_counter()
    try:
        for frame_index in range(frame_count):
            seconds = frame_index / FPS
            scene_index, progress = locate_scene(seconds, starts, durations)
            frame = render_frame(topic_id, scene_index, progress, seconds / max(0.1, total))
            process.stdin.write(frame.tobytes())
            if frame_index and frame_index % (FPS * 10) == 0:
                elapsed = time.perf_counter() - started
                done = seconds / max(0.1, total)
                print(f"    {done * 100:5.1f}% · {elapsed:5.1f}s", end="\r", flush=True)
        process.stdin.close()
    except Exception:
        process.kill()
        raise

    return_code = process.wait()
    if return_code != 0:
        raise RuntimeError(f"FFmpeg gagal menyusun {video_path.name} (kode {return_code}).")
    print(f"    100.0% · {time.perf_counter() - started:5.1f}s", flush=True)


def checkpoints_for(topic_id: str, starts: list[float]) -> list[dict[str, Any]]:
    data = CHECKPOINTS.get(topic_id)
    if not data:
        return []
    after_scene = int(data["afterScene"])
    time_seconds = starts[after_scene] if after_scene < len(starts) else starts[-1] + 1
    return [
        {
            "id": f"{topic_id}-cek-1",
            "waktuDetik": round(time_seconds + 0.08, 1),
            "pertanyaan": data["pertanyaan"],
            "petunjuk": data.get("petunjuk"),
            "opsi": data["opsi"],
            "jawaban": data["jawaban"],
            "pembahasan": data["pembahasan"],
        }
    ]


def produce_topic(topic: dict[str, Any]) -> None:
    topic_id = str(topic["id"])
    scenes = TOPIC_SCENES[topic_id]
    media_dir = PUBLIC / "media" / topic_id
    media_dir.mkdir(parents=True, exist_ok=True)
    audio_path = media_dir / "audio.mp3"
    captions_path = media_dir / "captions.vtt"
    poster_path = media_dir / "poster.png"
    video_path = media_dir / "video.mp4"

    with tempfile.TemporaryDirectory(prefix=f"plsv-{topic_id}-") as work:
        work_dir = Path(work)
        scene_audio: list[Path] = []
        cue_sets: list[list[dict[str, Any]]] = []
        voice_durations: list[float] = []

        for index, scene in enumerate(scenes, start=1):
            print(f"  [{index}/{len(scenes)}] narasi: {scene['judul']}")
            audio = work_dir / f"scene-{index:02d}.mp3"
            srt = work_dir / f"scene-{index:02d}.srt"
            run_tts(str(scene["narasi"]), audio, srt)
            duration = media_duration(audio)
            if duration < 1:
                raise RuntimeError(f"Narasi scene {index} terlalu pendek.")
            scene_audio.append(audio)
            voice_durations.append(duration)
            cue_sets.append(parse_srt(srt))

        starts: list[float] = []
        cursor = 0.0
        spans: list[float] = []
        for duration in voice_durations:
            starts.append(round(cursor, 3))
            span = duration + GAP_SECONDS
            spans.append(span)
            cursor += span

        print(f"  menggabungkan {len(scene_audio)} narasi...")
        build_audio(scene_audio, voice_durations, audio_path)
        total = media_duration(audio_path)
        # Rentang visual mengikuti timeline audio. Jika ada selisih beberapa
        # milidetik akibat encoder MP3, rentang terakhir menyesuaikan.
        real_starts = starts[:]
        for index in range(len(real_starts)):
            if index == len(real_starts) - 1:
                spans[index] = max(0.5, total - real_starts[index])
        print(f"  durasi audio {total:.1f} detik")

        captions_path.write_text(build_captions(cue_sets, real_starts, total), encoding="utf-8")

        print("  menggambar poster...")
        render_poster(topic_id).save(poster_path, "PNG", optimize=True)

        print(f"  animasi {WIDTH}×{HEIGHT} @ {FPS} fps...")
        make_video(topic_id, audio_path, video_path, real_starts, spans, total)

        chapters = [
            {"judul": str(scene["judul"]), "mulaiDetik": round(real_starts[index], 1)}
            for index, scene in enumerate(scenes)
        ]
        checkpoints = checkpoints_for(topic_id, real_starts)
        if checkpoints:
            # Jangan biarkan checkpoint berada di luar durasi video.
            for checkpoint in checkpoints:
                checkpoint["waktuDetik"] = round(min(float(checkpoint["waktuDetik"]), total - 1.2), 1)

        transcript = " ".join(str(scene["narasi"]) for scene in scenes)
        video_duration = media_duration(video_path)
        topic["materi"]["audio"]["src"] = f"media/{topic_id}/audio.mp3"
        topic["materi"]["audio"]["ukuranByte"] = audio_path.stat().st_size
        topic["materi"]["audio"]["durasiDetik"] = round(total, 1)
        video = topic["materi"]["video"]
        video["src"] = f"media/{topic_id}/video.mp4"
        video["poster"] = f"media/{topic_id}/poster.png"
        video["captions"] = f"media/{topic_id}/captions.vtt"
        video["ukuranByte"] = video_path.stat().st_size
        video["durasiDetik"] = round(video_duration, 1)
        video["chapters"] = chapters
        video["checkpoints"] = checkpoints
        topic["materi"]["transkripAudio"] = transcript

        size_mb = video_path.stat().st_size / (1024 * 1024)
        print(
            f"  selesai: audio {total:.1f}s · video {video_duration:.1f}s / {size_mb:.2f} MB\n"
        )


def main() -> None:
    global FFMPEG
    parser = argparse.ArgumentParser(description="Buat video animasi PLSV lokal.")
    parser.add_argument(
        "--topic",
        action="append",
        choices=sorted(TOPIC_SCENES),
        help="Batasi ke topik tertentu. Bisa diulang.",
    )
    args = parser.parse_args()
    FFMPEG = find_ffmpeg()

    data = json.loads(TOPICS_JSON.read_text(encoding="utf-8"))
    selected = set(args.topic or TOPIC_SCENES.keys())
    for topic in data["topik"]:
        topic_id = str(topic["id"])
        if topic_id not in selected:
            continue
        print(f"[{topic_id}] {topic['judul']}")
        produce_topic(topic)

    data["meta"]["status"] = "final"
    TOPICS_JSON.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    favicon = PUBLIC / "favicon.svg"
    if not favicon.exists():
        favicon.write_text(
            """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="PLSV">
  <rect width="64" height="64" rx="15" fill="#0f766e"/>
  <path d="M16 21h32M32 21v27M24 48h16" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M16 21l-6 11h12zM48 21l-6 11h12z" fill="#ccfbf1"/>
  <text x="32" y="40" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#115e59">x</text>
</svg>
""",
            encoding="utf-8",
        )
    print("Selesai. Metadata media dan konten diperbarui.")


if __name__ == "__main__":
    main()
