"""Ilustrasi kartun dan animasi adegan untuk video PLSV.

Modul ini hanya dipakai saat aset media diregenerasi. Setiap adegan digambar
dengan Pillow, lalu `generate_media.py` mengirim frame ke FFmpeg. Tidak ada
gambar dari internet; semua bentuk digambar dari nol.
"""

from __future__ import annotations

import math
import os
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 854, 480
FPS = 24

INK = (15, 23, 42)
MUTED = (71, 85, 105)
LINE = (226, 232, 240)
WHITE = (255, 255, 255)
CREAM = (255, 251, 240)
TEAL = (15, 118, 110)
TEAL_DARK = (17, 94, 89)
TEAL_SOFT = (204, 251, 241)
AMBER = (217, 119, 6)
AMBER_SOFT = (254, 243, 199)
BLUE = (3, 105, 161)
BLUE_SOFT = (224, 242, 254)
ROSE = (190, 24, 93)
ROSE_SOFT = (252, 231, 243)
GOOD = (21, 128, 61)
GOOD_SOFT = (220, 252, 231)
BAD = (185, 28, 28)
BAD_SOFT = (254, 226, 226)
SKIN = (244, 201, 164)
SKIN_DARK = (222, 168, 128)
HAIR = (43, 51, 72)
SHOE = (30, 41, 59)

TOPIC_ACCENTS = {
    "topik-1": {"accent": TEAL, "soft": TEAL_SOFT, "second": AMBER, "second_soft": AMBER_SOFT},
    "topik-2": {"accent": (67, 56, 202), "soft": (224, 231, 255), "second": AMBER, "second_soft": AMBER_SOFT},
    "topik-3": {"accent": BLUE, "soft": BLUE_SOFT, "second": TEAL, "second_soft": TEAL_SOFT},
    "topik-4": {"accent": ROSE, "soft": ROSE_SOFT, "second": TEAL, "second_soft": TEAL_SOFT},
}


def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return max(low, min(high, value))


def ease(value: float) -> float:
    value = clamp(value)
    return 1 - (1 - value) ** 3


def pulse(value: float) -> float:
    return 0.5 + 0.5 * math.sin(value * math.tau)


def mix(first: tuple[int, int, int], second: tuple[int, int, int], amount: float) -> tuple[int, int, int]:
    amount = clamp(amount)
    return tuple(round(a + (b - a) * amount) for a, b in zip(first, second))


def rgba(color: tuple[int, int, int], alpha: int = 255) -> tuple[int, int, int, int]:
    return (*color, alpha)


@lru_cache(maxsize=128)
def font(size: int, bold: bool = False, serif: bool = False) -> ImageFont.FreeTypeFont:
    windows = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
    if serif:
        names = ["cambriab.ttf", "georgiab.ttf", "timesbd.ttf"] if bold else ["cambria.ttc", "georgia.ttf", "times.ttf"]
    else:
        names = ["segoeuib.ttf", "arialbd.ttf"] if bold else ["segoeui.ttf", "arial.ttf"]
    for name in names:
        candidate = windows / name
        if candidate.exists():
            try:
                return ImageFont.truetype(str(candidate), size)
            except OSError:
                pass
    fallback = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(fallback, size)


def text_width(draw: ImageDraw.ImageDraw, value: str, text_font: ImageFont.FreeTypeFont) -> int:
    box = draw.textbbox((0, 0), value, font=text_font)
    return box[2] - box[0]


def wrap(draw: ImageDraw.ImageDraw, value: str, text_font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words = value.split()
    lines: list[str] = []
    current = ""
    for word in words:
        attempt = f"{current} {word}".strip()
        if text_width(draw, attempt, text_font) <= max_width or not current:
            current = attempt
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_wrapped(
    draw: ImageDraw.ImageDraw,
    value: str,
    box: tuple[int, int, int, int],
    text_font: ImageFont.FreeTypeFont,
    color: tuple[int, int, int] = INK,
    line_gap: int = 4,
    align: str = "left",
) -> int:
    lines = wrap(draw, value, text_font, box[2] - box[0])
    line_height = text_font.size + line_gap
    y = box[1]
    for line in lines:
        if align == "center":
            draw.text(((box[0] + box[2]) // 2, y), line, font=text_font, fill=color, anchor="ma")
        else:
            draw.text((box[0], y), line, font=text_font, fill=color)
        y += line_height
    return y


def card(
    draw: ImageDraw.ImageDraw,
    box: tuple[int, int, int, int],
    radius: int = 18,
    fill: tuple[int, int, int] = WHITE,
    outline: tuple[int, int, int] = LINE,
    width: int = 2,
    shadow: bool = True,
) -> None:
    if shadow:
        draw.rounded_rectangle(
            (box[0] + 4, box[1] + 6, box[2] + 4, box[3] + 6),
            radius=radius,
            fill=rgba((15, 23, 42), 24),
        )
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def chip(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    label: str,
    fill: tuple[int, int, int],
    color: tuple[int, int, int] = WHITE,
    size: int = 13,
    pad_x: int = 12,
    pad_y: int = 6,
    radius: int = 12,
) -> tuple[int, int, int, int]:
    text_font = font(size, bold=True)
    width = text_width(draw, label, text_font) + pad_x * 2
    height = text_font.size + pad_y * 2
    draw.rounded_rectangle((x, y, x + width, y + height), radius=radius, fill=rgba(fill, 242))
    draw.text((x + width // 2, y + height // 2), label, font=text_font, fill=color, anchor="mm")
    return (x, y, x + width, y + height)


def arrow(
    draw: ImageDraw.ImageDraw,
    start: tuple[int, int],
    end: tuple[int, int],
    color: tuple[int, int, int] = MUTED,
    width: int = 3,
    head: int = 9,
) -> None:
    draw.line((start, end), fill=color, width=width)
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    left = (end[0] - head * math.cos(angle - 0.55), end[1] - head * math.sin(angle - 0.55))
    right = (end[0] - head * math.cos(angle + 0.55), end[1] - head * math.sin(angle + 0.55))
    draw.polygon([end, left, right], fill=color)


def check_badge(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int = 18, color: tuple[int, int, int] = GOOD) -> None:
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
    draw.line((cx - r * 0.45, cy, cx - r * 0.08, cy + r * 0.38, cx + r * 0.5, cy - r * 0.38), fill=WHITE, width=max(3, r // 5), joint="curve")


def cross_badge(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int = 18, color: tuple[int, int, int] = BAD) -> None:
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color)
    draw.line((cx - r * 0.4, cy - r * 0.4, cx + r * 0.4, cy + r * 0.4), fill=WHITE, width=max(3, r // 5))
    draw.line((cx - r * 0.4, cy + r * 0.4, cx + r * 0.4, cy - r * 0.4), fill=WHITE, width=max(3, r // 5))


def sparkle(draw: ImageDraw.ImageDraw, cx: int, cy: int, size: int, color: tuple[int, int, int], alpha: int = 220) -> None:
    draw.polygon(
        [
            (cx, cy - size),
            (cx + size // 3, cy - size // 3),
            (cx + size, cy),
            (cx + size // 3, cy + size // 3),
            (cx, cy + size),
            (cx - size // 3, cy + size // 3),
            (cx - size, cy),
            (cx - size // 3, cy - size // 3),
        ],
        fill=rgba(color, alpha),
    )


@lru_cache(maxsize=16)
def gradient(top: tuple[int, int, int], bottom: tuple[int, int, int]) -> Image.Image:
    image = Image.new("RGB", (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(image)
    for y in range(HEIGHT):
        draw.line((0, y, WIDTH, y), fill=mix(top, bottom, y / (HEIGHT - 1)))
    return image


def draw_background(image: Image.Image, accent: dict[str, object], phase: float) -> None:
    soft = accent["soft"]  # type: ignore[assignment]
    color = accent["accent"]  # type: ignore[assignment]
    image.paste(gradient(mix(soft, WHITE, 0.55), mix(soft, CREAM, 0.35)), (0, 0))
    draw = ImageDraw.Draw(image, "RGBA")

    for index, (cx, cy, radius) in enumerate(
        [(80, 120, 110), (780, 90, 130), (750, 380, 90), (40, 410, 80)]
    ):
        offset = math.sin(phase * math.tau + index) * 7
        draw.ellipse(
            (cx - radius + offset, cy - radius, cx + radius + offset, cy + radius),
            fill=rgba(color, 14),
        )

    for x in range(30, WIDTH, 46):
        for y in range(118, 440, 46):
            draw.ellipse((x, y, x + 3, y + 3), fill=rgba(color, 22))

    draw.rectangle((0, 366, WIDTH, HEIGHT), fill=rgba(mix(soft, CREAM, 0.4), 130))
    draw.line((0, 366, WIDTH, 366), fill=rgba(color, 28), width=1)


def draw_header(
    draw: ImageDraw.ImageDraw,
    topic_no: int,
    scene_index: int,
    scene_count: int,
    title: str,
    accent: dict[str, object],
) -> None:
    color = accent["accent"]  # type: ignore[assignment]
    soft = accent["soft"]  # type: ignore[assignment]
    pill = chip(draw, 24, 14, f"TOPIK {topic_no}", color, WHITE, size=11, pad_x=11, pad_y=5)
    draw.text((pill[2] + 9, 16), f"Bagian {scene_index} dari {scene_count}", font=font(11, True), fill=MUTED)

    dots_x = WIDTH - 32
    for index in range(scene_count - 1, -1, -1):
        active = index + 1 == scene_index
        radius = 5 if active else 3
        draw.ellipse(
            (dots_x - radius * 2, 24 - radius, dots_x, 24 + radius),
            fill=rgba(color if active else mix(color, WHITE, 0.62), 255),
        )
        dots_x -= 17

    card(draw, (24, 42, WIDTH - 24, 94), radius=14, fill=rgba(WHITE, 235), outline=rgba(color, 45), width=1)
    draw.rounded_rectangle((24, 42, 31, 94), radius=4, fill=rgba(color, 255))
    title_font = font(21, True)
    title_text = title
    while text_width(draw, title_text, title_font) > 690 and title_font.size > 16:
        title_font = font(title_font.size - 1, True)
    draw.text((46, 68), title_text, font=title_font, fill=INK, anchor="lm")
    chip(draw, WIDTH - 153, 54, "Animasi", soft, mix(color, INK, 0.2), size=10, pad_x=10, pad_y=4)


def draw_footer(draw: ImageDraw.ImageDraw, global_t: float, accent: dict[str, object]) -> None:
    color = accent["accent"]  # type: ignore[assignment]
    draw.text((26, 463), "PLSV · Matematika Kelas VII", font=font(10, True), fill=rgba(mix(MUTED, WHITE, 0.25), 255))
    draw.text((WIDTH - 26, 463), "Media pembelajaran", font=font(10), fill=rgba(mix(MUTED, WHITE, 0.25), 255), anchor="ra")
    draw.rounded_rectangle((0, HEIGHT - 3, WIDTH, HEIGHT), radius=0, fill=rgba(mix(color, WHITE, 0.65), 140))
    draw.rectangle((0, HEIGHT - 3, int(WIDTH * clamp(global_t)), HEIGHT), fill=rgba(color, 255))


def draw_kid(
    draw: ImageDraw.ImageDraw,
    cx: int,
    feet_y: int,
    scale: float = 1.0,
    shirt: tuple[int, int, int] = TEAL,
    girl: bool = False,
    wave: bool = True,
    phase: float = 0.0,
) -> None:
    s = scale
    bob = math.sin(phase * math.tau * 2) * 1.6 * s
    feet_y = int(feet_y + bob)
    head_r = int(25 * s)
    head_y = feet_y - int(140 * s)
    skin = SKIN
    pants = (51, 65, 85)
    hair = HAIR

    # Kaki dan sepatu
    draw.line((cx - 12 * s, feet_y - 50 * s, cx - 13 * s, feet_y - 8 * s), fill=pants, width=max(7, int(11 * s)))
    draw.line((cx + 12 * s, feet_y - 50 * s, cx + 13 * s, feet_y - 8 * s), fill=pants, width=max(7, int(11 * s)))
    for shift in (-13, 13):
        draw.rounded_rectangle(
            (cx + shift * s - 12 * s, feet_y - 8 * s, cx + shift * s + 9 * s, feet_y),
            radius=int(5 * s),
            fill=SHOE,
        )

    # Badan
    if girl:
        draw.polygon(
            [
                (cx - 23 * s, feet_y - 115 * s),
                (cx + 23 * s, feet_y - 115 * s),
                (cx + 30 * s, feet_y - 47 * s),
                (cx - 30 * s, feet_y - 47 * s),
            ],
            fill=shirt,
        )
    else:
        draw.rounded_rectangle(
            (cx - 24 * s, feet_y - 118 * s, cx + 24 * s, feet_y - 47 * s),
            radius=int(15 * s),
            fill=shirt,
        )
        draw.rectangle((cx - 8 * s, feet_y - 58 * s, cx + 8 * s, feet_y - 48 * s), fill=mix(shirt, INK, 0.18))

    # Leher
    draw.rectangle((cx - 6 * s, head_y + 18 * s, cx + 6 * s, feet_y - 111 * s), fill=SKIN_DARK)

    # Lengan
    if wave:
        draw.line((cx - 18 * s, feet_y - 105 * s, cx - 38 * s, feet_y - 137 * s), fill=shirt, width=max(6, int(10 * s)))
        draw.line((cx - 38 * s, feet_y - 137 * s, cx - 47 * s, feet_y - 156 * s), fill=skin, width=max(5, int(8 * s)))
        draw.ellipse((cx - 51 * s, feet_y - 164 * s, cx - 41 * s, feet_y - 154 * s), fill=skin)
    else:
        draw.line((cx - 18 * s, feet_y - 104 * s, cx - 36 * s, feet_y - 72 * s), fill=shirt, width=max(6, int(10 * s)))
        draw.line((cx - 36 * s, feet_y - 72 * s, cx - 39 * s, feet_y - 58 * s), fill=skin, width=max(5, int(8 * s)))
    draw.line((cx + 18 * s, feet_y - 104 * s, cx + 35 * s, feet_y - 74 * s), fill=shirt, width=max(6, int(10 * s)))
    draw.line((cx + 35 * s, feet_y - 74 * s, cx + 38 * s, feet_y - 60 * s), fill=skin, width=max(5, int(8 * s)))
    draw.ellipse((cx + 34 * s, feet_y - 63 * s, cx + 42 * s, feet_y - 55 * s), fill=skin)

    # Rambut dan kepala
    draw.ellipse((cx - head_r - 2, head_y - head_r - 2, cx + head_r + 2, head_y + head_r + 2), fill=hair)
    if girl:
        draw.ellipse((cx - head_r - 13 * s, head_y - 2 * s, cx - head_r + 3 * s, head_y + 26 * s), fill=hair)
        draw.ellipse((cx + head_r - 3 * s, head_y - 2 * s, cx + head_r + 13 * s, head_y + 26 * s), fill=hair)
        draw.ellipse((cx - 24 * s, head_y - 4 * s, cx + 24 * s, head_y + 37 * s), fill=hair)
    draw.ellipse((cx - head_r + 2, head_y - head_r + 4, cx + head_r - 2, head_y + head_r - 2), fill=skin)
    draw.pieslice(
        (cx - head_r + 1, head_y - head_r + 1, cx + head_r - 1, head_y + head_r // 3),
        180,
        360,
        fill=hair,
    )
    draw.arc(
        (cx - head_r + 2, head_y - 2, cx + head_r - 2, head_y + head_r - 4),
        15,
        165,
        fill=SKIN_DARK,
        width=max(2, int(2 * s)),
    )
    draw.ellipse((cx - 12 * s, head_y - 2 * s, cx - 7 * s, head_y + 5 * s), fill=INK)
    draw.ellipse((cx + 7 * s, head_y - 2 * s, cx + 12 * s, head_y + 5 * s), fill=INK)
    draw.arc(
        (cx - 9 * s, head_y + 7 * s, cx + 9 * s, head_y + 21 * s),
        20,
        160,
        fill=mix(skin, INK, 0.45),
        width=max(2, int(2 * s)),
    )


def speech(
    draw: ImageDraw.ImageDraw,
    box: tuple[int, int, int, int],
    value: str,
    tail: tuple[int, int] | None = None,
    fill: tuple[int, int, int] = WHITE,
    outline: tuple[int, int, int] = LINE,
    color: tuple[int, int, int] = INK,
    size: int = 15,
    bold: bool = False,
) -> None:
    tail = tail or (box[0] + 28, box[3] + 18)
    draw.polygon(
        [
            (tail[0] - 10, box[3] - 1),
            (tail[0] + 12, box[3] - 1),
            tail,
        ],
        fill=fill,
    )
    card(draw, box, radius=16, fill=fill, outline=outline, width=2)
    draw_wrapped(draw, value, (box[0] + 14, box[1] + 10, box[2] - 14, box[3] - 8), font(size, bold), color, 3)


def draw_book(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    width: int,
    height: int,
    cover: tuple[int, int, int],
    label: str | None = None,
    scale_text: int = 18,
) -> None:
    draw.rounded_rectangle((x + 5, y + 4, x + width + 4, y + height + 4), radius=7, fill=rgba(INK, 24))
    draw.rounded_rectangle((x, y, x + width, y + height), radius=7, fill=cover)
    draw.rectangle((x + 8, y + 7, x + width - 7, y + height - 7), fill=mix(cover, WHITE, 0.18))
    draw.rectangle((x + 8, y + 7, x + 16, y + height - 7), fill=mix(cover, INK, 0.22))
    draw.line((x + width - 13, y + 10, x + width - 13, y + height - 10), fill=WHITE, width=2)
    if label:
        draw.text((x + width * 0.58, y + height * 0.48), label, font=font(scale_text, True, True), fill=WHITE, anchor="mm")


def draw_pencil(draw: ImageDraw.ImageDraw, x: int, y: int, length: int = 78, angle: float = 0.0) -> None:
    # Pencil digambar lurus ke kanan, lalu diputar secara sederhana di sekitar ujungnya.
    end = (x + length * math.cos(angle), y + length * math.sin(angle))
    body_end = (x + (length - 22) * math.cos(angle), y + (length - 22) * math.sin(angle))
    draw.line((x, y, body_end[0], body_end[1]), fill=AMBER, width=18)
    draw.line((x + 9 * math.sin(angle), y - 9 * math.cos(angle), body_end[0] + 9 * math.sin(angle), body_end[1] - 9 * math.cos(angle)), fill=mix(AMBER, WHITE, 0.22), width=4)
    draw.polygon(
        [
            (end[0], end[1]),
            (body_end[0] + 9 * math.sin(angle), body_end[1] - 9 * math.cos(angle)),
            (body_end[0] - 9 * math.sin(angle), body_end[1] + 9 * math.cos(angle)),
        ],
        fill=(226, 190, 142),
    )
    tip = (end[0] + 12 * math.cos(angle), end[1] + 12 * math.sin(angle))
    draw.polygon(
        [
            tip,
            (end[0] + 7 * math.sin(angle), end[1] - 7 * math.cos(angle)),
            (end[0] - 7 * math.sin(angle), end[1] + 7 * math.cos(angle)),
        ],
        fill=INK,
    )
    draw.ellipse((x - 7, y - 7, x + 7, y + 7), fill=ROSE)


def draw_note(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    width: int = 112,
    height: int = 54,
    value: str = "Rp",
    color: tuple[int, int, int] = GOOD,
    scale_text: int = 18,
) -> None:
    draw.rounded_rectangle((x + 4, y + 5, x + width + 4, y + height + 5), radius=8, fill=rgba(INK, 20))
    draw.rounded_rectangle((x, y, x + width, y + height), radius=8, fill=mix(color, WHITE, 0.12), outline=mix(color, INK, 0.22), width=2)
    draw.rectangle((x + 8, y + 8, x + width - 8, y + height - 8), outline=rgba(WHITE, 150), width=1)
    draw.ellipse((x + 13, y + height // 2 - 11, x + 35, y + height // 2 + 11), outline=rgba(WHITE, 180), width=2)
    draw.text((x + width - 15, y + height // 2), value, font=font(scale_text, True), fill=WHITE, anchor="rm")


def draw_coin_stack(draw: ImageDraw.ImageDraw, x: int, y: int, count: int = 5) -> None:
    for index in range(count):
        offset_y = y - index * 7
        draw.ellipse((x, offset_y, x + 48, offset_y + 18), fill=(245, 184, 46), outline=(180, 118, 10), width=2)
        draw.ellipse((x + 7, offset_y + 4, x + 41, offset_y + 14), outline=(255, 232, 160), width=2)
    draw.text((x + 24, y - (count - 1) * 7 + 8), "Rp", font=font(12, True), fill=(120, 72, 0), anchor="mm")


def math_segments(
    draw: ImageDraw.ImageDraw,
    segments: list[tuple[str, tuple[int, int, int]]],
    cx: int,
    cy: int,
    size: int = 46,
    bold: bool = True,
) -> list[tuple[int, int, int, int]]:
    math_font = font(size, bold, serif=True)
    widths = [text_width(draw, value, math_font) for value, _ in segments]
    total = sum(widths)
    x = cx - total / 2
    boxes: list[tuple[int, int, int, int]] = []
    for (value, color), width in zip(segments, widths):
        draw.text((x, cy), value, font=math_font, fill=color, anchor="lm")
        boxes.append((int(x), int(cy - size * 0.55), int(x + width), int(cy + size * 0.55)))
        x += width
    return boxes


def draw_steps(
    draw: ImageDraw.ImageDraw,
    steps: list[dict[str, object]],
    box: tuple[int, int, int, int],
    accent: dict[str, object],
    progress: float,
    number_color: tuple[int, int, int] | None = None,
) -> None:
    color = accent["accent"]  # type: ignore[assignment]
    soft = accent["soft"]  # type: ignore[assignment]
    left, top, right, bottom = box
    gap = 10
    height = (bottom - top - gap * (len(steps) - 1)) / len(steps)
    for index, step in enumerate(steps):
        appear = ease((progress - index * 0.16) / 0.35)
        if appear <= 0:
            continue
        y = int(top + index * (height + gap) + (1 - appear) * 18)
        fill = step.get("fill", WHITE)
        card(draw, (left, y, right, int(y + height)), radius=14, fill=fill, outline=mix(color, WHITE, 0.55), width=2, shadow=False)
        badge_color = step.get("color", number_color or color)
        draw.ellipse((left + 14, y + int(height / 2) - 15, left + 44, y + int(height / 2) + 15), fill=badge_color)
        draw.text((left + 29, y + int(height / 2)), str(index + 1), font=font(14, True), fill=WHITE, anchor="mm")
        draw_wrapped(
            draw,
            str(step["text"]),
            (left + 56, y + 12, right - 14, int(y + height) - 8),
            font(15, bool(step.get("bold", False))),
            step.get("textColor", INK),
            2,
        )
        if step.get("note"):
            draw.text(
                (right - 14, int(y + height) - 9),
                str(step["note"]),
                font=font(10, True),
                fill=color,
                anchor="rs",
            )


def draw_icon_bullet(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    number: int,
    text: str,
    color: tuple[int, int, int],
    done: bool = True,
) -> None:
    if done:
        draw.ellipse((x, y - 13, x + 26, y + 13), fill=color)
        draw.text((x + 13, y), str(number), font=font(12, True), fill=WHITE, anchor="mm")
    else:
        draw.ellipse((x, y - 13, x + 26, y + 13), outline=color, width=2)
        draw.text((x + 13, y), str(number), font=font(12, True), fill=color, anchor="mm")
    draw.text((x + 36, y), text, font=font(15, True), fill=INK, anchor="lm")
