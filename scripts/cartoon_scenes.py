"""Adegan kartun untuk empat topik PLSV."""

from __future__ import annotations

import math
from typing import Any, Callable

from PIL import Image, ImageDraw

from cartoon_art import (
    AMBER,
    AMBER_SOFT,
    BAD,
    BAD_SOFT,
    BLUE,
    BLUE_SOFT,
    GOOD,
    GOOD_SOFT,
    HAIR,
    HEIGHT,
    INK,
    LINE,
    MUTED,
    ROSE,
    ROSE_SOFT,
    SKIN,
    TEAL,
    TEAL_DARK,
    TEAL_SOFT,
    TOPIC_ACCENTS,
    WHITE,
    WIDTH,
    arrow,
    card,
    check_badge,
    chip,
    clamp,
    cross_badge,
    draw_background,
    draw_book,
    draw_coin_stack,
    draw_footer,
    draw_header,
    draw_kid,
    draw_note,
    draw_pencil,
    ease,
    font,
    math_segments,
    mix,
    pulse,
    rgba,
    sparkle,
    speech,
    text_width,
    wrap,
)


def _appear(progress: float, start: float, duration: float = 0.28) -> float:
    return ease((progress - start) / duration)


def _lift(progress: float, start: float, duration: float = 0.28) -> int:
    return int((1 - _appear(progress, start, duration)) * 20)


def _mini_character(draw: ImageDraw.ImageDraw, x: int, accent: dict[str, Any]) -> None:
    draw_kid(draw, x, 418, 0.82, accent["accent"], girl=False, wave=True, phase=0.3)


# ---------------------------------------------------------------------------
# Topik 1
# ---------------------------------------------------------------------------


def scene_shop(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 112, 410, 1.02, accent["accent"], girl=True, wave=True, phase=t)
    speech(
        draw,
        (178, 116, 500, 210),
        "Harga satu buku belum diketahui. Kita misalkan x rupiah.",
        tail=(152, 205),
        size=15,
    )

    # Rak toko
    card(draw, (574, 148, 810, 382), radius=14, fill=(250, 240, 221), outline=(214, 188, 151), width=2, shadow=False)
    draw.rectangle((590, 168, 794, 358), fill=(255, 248, 235))
    for shelf_y in (228, 288, 348):
        draw.rectangle((590, shelf_y, 794, shelf_y + 4), fill=(196, 160, 112))
    shelf_colors = [TEAL, AMBER, ROSE, BLUE, GOOD, (124, 58, 237)]
    for row, shelf_y in enumerate((184, 244, 304)):
        x = 601
        for index in range(5):
            width = 22 + (index + row) % 3 * 4
            height = 34 + (index * 3 + row) % 8
            color = shelf_colors[(row * 5 + index) % len(shelf_colors)]
            draw.rounded_rectangle((x, shelf_y + 44 - height, x + width, shelf_y + 44), radius=3, fill=color)
            draw.line((x + 4, shelf_y + 50 - height, x + 4, shelf_y + 40), fill=rgba(WHITE, 150), width=2)
            x += width + 8
    draw.text((692, 132), "TOKO BUKU", font=font(12, True), fill=(133, 96, 58), anchor="ma")

    # Meja dan tiga buku
    draw.rounded_rectangle((548, 364, 810, 376), radius=4, fill=(166, 116, 72))
    draw.rectangle((558, 376, 800, 388), fill=(205, 160, 114))
    for index in range(3):
        p = _appear(t, 0.25 + index * 0.1)
        if p <= 0:
            continue
        x = 570 + index * 62
        y = int(298 - p * 4 + (1 - p) * 36)
        draw_book(draw, x, y, 50, 68, [TEAL, AMBER, ROSE][index], "x", 17)
        draw.line((x + 25, y, x + 25, y - 14), fill=MUTED, width=2)
        draw.rounded_rectangle((x + 10, y - 31, x + 41, y - 14), radius=6, fill=WHITE, outline=mix(accent["accent"], WHITE, 0.5), width=1)
        draw.text((x + 25, y - 22), "x", font=font(12, True, True), fill=accent["accent"], anchor="mm")

    total = _appear(t, 0.68)
    if total > 0:
        y = int(272 + (1 - total) * 20)
        card(draw, (214, y, 420, y + 88), radius=15, fill=WHITE, outline=rgba(accent["accent"], 80), width=2, shadow=False)
        draw.text((230, y + 13), "Total 3 buku", font=font(11, True), fill=MUTED)
        math_segments(draw, [("3", accent["second"]), ("x", accent["accent"])], 335, y + 48, size=40)
        draw.text((335, y + 75), "3 buku × harga x", font=font(9, True), fill=MUTED, anchor="ma")

    if t > 0.72:
        for index in range(3):
            cx = 690 + math.cos(t * math.tau + index) * 4
            sparkle(draw, int(cx), 250 - index * 8, 5 + index, accent["second"], 180)


def scene_parts(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 118, 415, 1.0, accent["accent"], girl=False, wave=True, phase=t)
    card(draw, (248, 118, 810, 250), radius=18, fill=WHITE, outline=rgba(accent["accent"], 75), width=2)
    draw.text((268, 132), "BENTUK ALJABAR", font=font(10, True), fill=MUTED)
    boxes = math_segments(
        draw,
        [("2", AMBER), ("x", accent["accent"]), (" + ", INK), ("7", BLUE)],
        535,
        192,
        size=68,
    )

    labels = [
        ("variabel", "huruf x", (478, 277), accent["accent"], boxes[1]),
        ("koefisien", "pengali x", (252, 337), AMBER, boxes[0]),
        ("konstanta", "angka tetap", (626, 337), BLUE, boxes[3]),
    ]
    for index, (label, note, pos, color, target) in enumerate(labels):
        appear = _appear(t, 0.34 + index * 0.13)
        if appear <= 0:
            continue
        x, y = pos[0], pos[1] + int((1 - appear) * 16)
        width = max(text_width(draw, label, font(14, True)) + 26, 92)
        draw.rounded_rectangle((x, y, x + width, y + 39), radius=12, fill=color)
        draw.text((x + width // 2, y + 14), label, font=font(13, True), fill=WHITE, anchor="mm")
        draw.text((x + width // 2, y + 29), note, font=font(9), fill=rgba(WHITE, 220), anchor="mm")
        arrow(
            draw,
            (x + width // 2, y),
            (int((target[0] + target[2]) / 2), target[3] + 5),
            color,
            width=2,
            head=7,
        )

    draw.text((280, 405), "Huruf dulu, lalu angka pengali, lalu angka yang berdiri sendiri.", font=font(13), fill=MUTED)
    if t > 0.8:
        sparkle(draw, 716, 290, 8, accent["second"], 200)


def scene_coins(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 108, 412, 1.0, (37, 99, 235), girl=False, wave=True, phase=t)
    speech(draw, (172, 114, 430, 188), "Ali punya x rupiah, lalu membeli pensil.", tail=(150, 180), size=14)

    draw_note(draw, 226, 213, 120, 58, "x", GOOD, 20)
    draw.text((286, 281), "uang Ali", font=font(11, True), fill=MUTED, anchor="ma")
    arrow(draw, (355, 240), (408, 258), MUTED, width=2, head=7)

    pencil_p = _appear(t, 0.28)
    if pencil_p > 0:
        draw_pencil(draw, 412, int(288 + (1 - pencil_p) * 28), 84, -0.3)
    chip(draw, 392, 322, "pensil Rp4.000", AMBER, WHITE, size=10, pad_x=9, pad_y=4)
    arrow(draw, (475, 225), (545, 239), MUTED, width=2, head=7)

    draw_note(draw, 550, 213, 130, 58, "10.000", TEAL, 18)
    draw.text((615, 281), "sisa uang", font=font(11, True), fill=MUTED, anchor="ma")
    draw_coins(draw, 572, 310, 0.9)

    formula = _appear(t, 0.48)
    if formula > 0:
        y = int(354 + (1 - formula) * 14)
        card(draw, (220, y, 810, y + 78), radius=16, fill=WHITE, outline=rgba(accent["accent"], 65), width=2, shadow=False)
        math_segments(
            draw,
            [("x", accent["accent"]), (" − ", INK), ("4000", BLUE), (" = ", INK), ("10000", BLUE)],
            515,
            y + 38,
            size=39,
        )
        chip(draw, 236, y - 12, "x = variabel", accent["accent"], WHITE, size=9, pad_x=8, pad_y=3, radius=8)
        chip(draw, 686, y - 12, "konstanta", BLUE, WHITE, size=9, pad_x=8, pad_y=3, radius=8)

    if t > 0.8:
        sparkle(draw, 742, 190, 7, accent["second"], 190)


def draw_coins(draw: ImageDraw.ImageDraw, x: int, y: int, scale: float = 1.0) -> None:
    draw_coin_stack(draw, x, y, 3)


def scene_model(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 108, 410, 0.96, ROSE, girl=True, wave=True, phase=t)
    card(draw, (188, 116, 810, 205), radius=16, fill=WHITE, outline=rgba(accent["accent"], 65), width=2)
    math_segments(
        draw,
        [("3", AMBER), ("x", accent["accent"]), (" + ", INK), ("4000", BLUE), (" = ", INK), ("19000", BLUE)],
        510,
        160,
        size=37,
    )

    draw.text((232, 230), "3 buku yang harganya sama", font=font(11, True), fill=MUTED)
    for index in range(3):
        appear = _appear(t, 0.16 + index * 0.1)
        if appear <= 0:
            continue
        x = 238 + index * 66
        y = int(252 + (1 - appear) * 30)
        draw_book(draw, x, y, 52, 68, [ROSE, AMBER, BLUE][index], "x", 16)
        draw.text((x + 26, y + 73), "x", font=font(11, True, True), fill=MUTED, anchor="ma")

    plus = _appear(t, 0.5)
    if plus > 0:
        draw.text((430, 284), "+", font=font(32, True), fill=INK, anchor="mm")
    pencil_p = _appear(t, 0.52)
    if pencil_p > 0:
        draw_pencil(draw, 462, int(306 + (1 - pencil_p) * 20), 75, -0.12)
        draw.text((506, 329), "Rp4.000", font=font(11, True), fill=AMBER, anchor="ma")

    tag_p = _appear(t, 0.66)
    if tag_p > 0:
        y = int(250 + (1 - tag_p) * 18)
        draw.rounded_rectangle((622, y, 798, y + 67), radius=14, fill=accent["soft"], outline=rgba(accent["accent"], 80), width=2)
        draw.text((710, y + 17), "TOTAL", font=font(10, True), fill=mix(accent["accent"], INK, 0.2), anchor="ma")
        draw.text((710, y + 43), "Rp19.000", font=font(22, True), fill=accent["accent"], anchor="mm")

    labels = _appear(t, 0.78)
    if labels > 0:
        chip(draw, 238, 365, "3 = koefisien", AMBER, WHITE, size=11, pad_x=10, pad_y=5)
        chip(draw, 374, 365, "4000 = konstanta", BLUE, WHITE, size=11, pad_x=10, pad_y=5)
        chip(draw, 542, 365, "x = variabel", accent["accent"], WHITE, size=11, pad_x=10, pad_y=5)
    draw.text((238, 410), "Belum perlu mencari x; kenali dulu bagian-bagiannya.", font=font(12), fill=MUTED)
    if t > 0.82:
        sparkle(draw, 778, 230, 8, accent["second"], 190)


def scene_recap_t1(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 112, 416, 1.0, accent["accent"], girl=False, wave=True, phase=t)
    card(draw, (226, 118, 810, 238), radius=18, fill=WHITE, outline=rgba(accent["accent"], 65), width=2)
    draw.text((248, 132), "Kalau koefisien tidak ditulis", font=font(11, True), fill=MUTED)
    math_segments(draw, [("x", accent["accent"]), (" = ", INK), ("1", AMBER), ("x", accent["accent"])], 540, 191, size=52)
    draw.text((540, 223), "nilainya tetap sama", font=font(10), fill=MUTED, anchor="ma")

    cards = [
        (226, 264, 505, 408, "3x", [("3", AMBER), ("x", accent["accent"])], "3 koefisien · x variabel", accent["soft"]),
        (522, 264, 810, 408, "4000", [("4000", BLUE)], "angka tetap = konstanta", (240, 249, 255)),
    ]
    for index, (left, top, right, bottom, title, segments, note, fill) in enumerate(cards):
        p = _appear(t, 0.25 + index * 0.18)
        if p <= 0:
            continue
        y = int(top + (1 - p) * 18)
        card(draw, (left, y, right, bottom), radius=16, fill=fill, outline=rgba(accent["accent"], 45), width=2, shadow=False)
        math_segments(draw, segments, (left + right) // 2, y + 49, size=46)
        draw.text(((left + right) // 2, y + 93), note, font=font(12, True), fill=MUTED, anchor="ma")
        check_badge(draw, right - 25, y + 25, 12, GOOD)
    if t > 0.7:
        sparkle(draw, 748, 274, 8, accent["second"], 200)
    draw.text((226, 430), "Angka 3 pada 3x bukan konstanta, karena mengalikan x.", font=font(12), fill=MUTED)


# ---------------------------------------------------------------------------
# Topik 2
# ---------------------------------------------------------------------------


def _token(draw: ImageDraw.ImageDraw, x: int, y: int, color: tuple[int, int, int], crossed: bool = False) -> None:
    draw.rounded_rectangle((x, y, x + 29, y + 29), radius=8, fill=color)
    draw.text((x + 14, y + 14), "x", font=font(17, True, True), fill=WHITE, anchor="mm")
    if crossed:
        cross_badge(draw, x + 24, y + 5, 8, BAD)


def scene_combine(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    expression = spec.get("expression", "2x + 3x = 5x")
    left_count = int(spec.get("left", 2))
    right_count = int(spec.get("right", 3))
    result_count = int(spec.get("result", 5))
    operator = str(spec.get("operator", "+"))
    left_color = spec.get("leftColor", accent["accent"])
    right_color = spec.get("rightColor", AMBER)
    result_color = spec.get("resultColor", (124, 58, 237))

    _mini_character(draw, 92, accent)
    card(draw, (160, 114, 810, 195), radius=16, fill=WHITE, outline=rgba(accent["accent"], 65), width=2)
    segments = spec.get("segments")
    if segments:
        math_segments(draw, [(text, tuple(color)) for text, color in segments], 487, 155, size=39)
    else:
        math_segments(draw, [(expression, INK)], 487, 155, size=38)

    panels = [(168, 220, 382, 348), (410, 220, 630, 348), (656, 220, 810, 348)]
    for box, color in zip(panels, [left_color, right_color, result_color]):
        draw.rounded_rectangle(box, radius=14, fill=rgba(WHITE, 205), outline=rgba(color, 38), width=1)

    # Token kiri
    for index in range(left_count):
        p = _appear(t, 0.18 + index * 0.035)
        if p <= 0:
            continue
        col = index // 5
        row = index % 5
        _token(draw, 184 + row * 38, 238 + col * 33, left_color, crossed=operator == "−" and index >= result_count and t > 0.5)

    # Token kanan
    for index in range(right_count):
        p = _appear(t, 0.3 + index * 0.035)
        if p <= 0:
            continue
        col = index // 4
        row = index % 4
        _token(draw, 428 + row * 38, 248 + col * 33, right_color)

    draw.text((275, 318), spec.get("leftLabel", f"{left_count}x"), font=font(16, True), fill=left_color, anchor="ma")
    draw.text((520, 318), spec.get("rightLabel", f"{right_count}x"), font=font(16, True), fill=right_color, anchor="ma")
    draw.text((396, 279), operator, font=font(34, True), fill=INK, anchor="mm")
    draw.text((642, 279), "=", font=font(32, True), fill=INK, anchor="mm")

    result_p = _appear(t, 0.66)
    if result_p > 0:
        for index in range(result_count):
            appear = _appear(t, 0.66 + index * 0.025)
            if appear <= 0:
                continue
            col = index // 5
            row = index % 5
            _token(draw, 676 + row * 25, 242 + col * 31, result_color)
        if t > 0.78:
            check_badge(draw, 790, 234, 12, GOOD)
    draw.text((733, 318), spec.get("resultLabel", f"{result_count}x"), font=font(16, True), fill=result_color, anchor="ma")

    note = str(spec.get("note", "Koefisien dijumlahkan, variabel tetap."))
    draw.text((184, 381), note, font=font(13), fill=MUTED)
    draw.text((184, 407), "Variabel x tidak ikut dijumlahkan sebagai angka.", font=font(11), fill=mix(MUTED, WHITE, 0.15))
    if t > 0.8:
        sparkle(draw, 667, 232, 7, accent["second"], 190)


def scene_terms(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 108, 414, 0.98, (37, 99, 235), girl=True, wave=True, phase=t)
    card(draw, (224, 116, 810, 194), radius=16, fill=WHITE, outline=rgba(accent["accent"], 60), width=2)
    math_segments(
        draw,
        [("3", AMBER), ("x", accent["accent"]), (" + ", INK), ("2", AMBER), ("x", accent["accent"]), (" − ", INK), ("4", BLUE)],
        520,
        155,
        size=38,
    )

    terms = [
        ("3x", (270, 248, 412, 342), accent["accent"], "punya x"),
        ("2x", (438, 248, 580, 342), accent["accent"], "punya x"),
        ("−4", (606, 248, 748, 342), BLUE, "tanpa x"),
    ]
    for index, (label, box, color, note) in enumerate(terms):
        p = _appear(t, 0.22 + index * 0.1)
        if p <= 0:
            continue
        y = int(box[1] + (1 - p) * 18)
        draw.rounded_rectangle((box[0], y, box[2], box[3]), radius=14, fill=WHITE, outline=mix(color, WHITE, 0.55), width=2)
        draw.text(((box[0] + box[2]) // 2, y + 44), label, font=font(32, True, True), fill=color, anchor="mm")
        draw.text(((box[0] + box[2]) // 2, y + 73), note, font=font(10), fill=MUTED, anchor="ma")

    around = _appear(t, 0.58)
    if around > 0:
        draw.rounded_rectangle((249, 229, 599, 359), radius=20, outline=rgba(accent["accent"], int(220 * around)), width=3)
        chip(draw, 342, 201, "SEJENIS", accent["accent"], WHITE, size=10, pad_x=10, pad_y=4)
        chip(draw, 600, 360, "tidak sejenis", BLUE, WHITE, size=9, pad_x=8, pad_y=3, radius=8)
    draw.text((262, 383), "Suku sejenis punya variabel yang sama. Koefisien boleh berbeda.", font=font(12), fill=MUTED)
    draw.text((262, 407), "Tanda minus di depan suku ikut dihitung.", font=font(11), fill=mix(MUTED, WHITE, 0.12))
    if t > 0.8:
        sparkle(draw, 762, 214, 7, accent["second"], 190)


def scene_groups(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 104, 416, 0.94, AMBER, girl=False, wave=False, phase=t)
    card(draw, (200, 116, 810, 194), radius=16, fill=WHITE, outline=rgba(accent["accent"], 60), width=2)
    math_segments(
        draw,
        [("4", AMBER), ("x", accent["accent"]), (" + ", INK), ("2", BLUE), (" − ", INK), ("x", accent["accent"])],
        505,
        155,
        size=39,
    )

    boxes = [
        (210, 232, 440, 318, "4x − x", WHITE, INK),
        (592, 232, 810, 318, "3x", accent["soft"], accent["accent"]),
        (210, 340, 440, 420, "2", WHITE, INK),
        (592, 340, 810, 420, "3x + 2", accent["soft"], accent["accent"]),
    ]
    for index, (left, top, right, bottom, label, fill, color) in enumerate(boxes):
        p = _appear(t, 0.22 + index * 0.12)
        if p <= 0:
            continue
        y = int(top + (1 - p) * 16)
        card(draw, (left, y, right, bottom), radius=14, fill=fill, outline=rgba(accent["accent"], 55), width=2, shadow=False)
        draw.text(((left + right) // 2, (y + bottom) // 2), label, font=font(30, True, True), fill=color, anchor="mm")

    if t > 0.46:
        arrow(draw, (452, 275), (576, 275), accent["accent"], width=3, head=9)
        draw.text((514, 258), "4 − 1 = 3", font=font(9, True), fill=accent["accent"], anchor="ma")
    if t > 0.7:
        arrow(draw, (452, 380), (576, 380), MUTED, width=2, head=8)
        draw.text((514, 363), "tetap", font=font(9, True), fill=MUTED, anchor="ma")

    draw.text((210, 430), "−x sama dengan −1x. Angka 2 tidak bisa digabung karena tidak sejenis.", font=font(10), fill=MUTED)
    if t > 0.8:
        check_badge(draw, 780, 242, 12, GOOD)
        sparkle(draw, 768, 350, 7, accent["second"], 190)


def scene_recap_t2(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 106, 414, 0.98, (67, 56, 202), girl=True, wave=True, phase=t)
    rows = [
        ("2x + 3x = 5x", "benar: suku sejenis digabung", True, 0.18),
        ("2x + 5", "benar: sudah sederhana", True, 0.38),
        ("2x + 3x = 5x²", "salah: pangkat tidak berubah", False, 0.58),
    ]
    for index, (label, note, correct, start) in enumerate(rows):
        p = _appear(t, start)
        if p <= 0:
            continue
        top = 120 + index * 100
        y = int(top + (1 - p) * 16)
        fill = GOOD_SOFT if correct else BAD_SOFT
        color = GOOD if correct else BAD
        card(draw, (205, y, 810, y + 84), radius=15, fill=fill, outline=mix(color, WHITE, 0.65), width=2, shadow=False)
        draw.text((229, y + 25), label, font=font(24, True, True), fill=mix(color, INK, 0.25), anchor="lm")
        draw.text((229, y + 58), note, font=font(10, True), fill=color)
        if correct:
            check_badge(draw, 776, y + 30, 14, GOOD)
        else:
            cross_badge(draw, 776, y + 30, 14, BAD)
    draw.text((205, 430), "Periksa lagi: sudah tidak ada suku sejenis yang terpisah?", font=font(11), fill=MUTED)
    if t > 0.8:
        sparkle(draw, 786, 326, 8, accent["second"], 190)


# ---------------------------------------------------------------------------
# Topik 3
# ---------------------------------------------------------------------------


def scene_plsv(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 100, 414, 0.92, BLUE, girl=True, wave=True, phase=t)
    card(draw, (178, 116, 474, 430), radius=17, fill=WHITE, outline=rgba(BLUE, 60), width=2)
    draw.text((198, 130), "CIRI PLSV", font=font(10, True), fill=MUTED)
    checks = [
        ("Satu variabel", "hanya x yang berubah"),
        ("Pangkat variabel 1", "x, bukan x²"),
        ("Ada tanda sama dengan", "ruas kiri = ruas kanan"),
    ]
    for index, (title, note) in enumerate(checks):
        p = _appear(t, 0.2 + index * 0.12)
        if p <= 0:
            continue
        y = 170 + index * 78
        check_badge(draw, 201, y + 5, 12, GOOD)
        draw.text((224, y - 8), title, font=font(14, True), fill=INK)
        draw.text((224, y + 15), note, font=font(10), fill=MUTED)

    card(draw, (492, 116, 810, 430), radius=17, fill=(245, 250, 255), outline=rgba(BLUE, 45), width=2)
    draw.text((512, 130), "CONTOH", font=font(10, True), fill=MUTED)
    examples = [
        (["x", " + ", "7", " = ", "15"], True, "PLSV"),
        (["2", "x", " + ", "7", " = ", "15"], True, "PLSV"),
        (["2", "x", " + ", "y", " = ", "15"], False, "bukan PLSV"),
    ]
    for index, (segments, correct, note) in enumerate(examples):
        p = _appear(t, 0.3 + index * 0.15)
        if p <= 0:
            continue
        y = 178 + index * 78
        fill = GOOD_SOFT if correct else BAD_SOFT
        draw.rounded_rectangle((510, y - 20, 792, y + 38), radius=12, fill=fill)
        x = 526
        for part in segments:
            part_font = font(24, True, True)
            color = BLUE if part == "x" else (AMBER if part.isdigit() else INK)
            draw.text((x, y + 8), part, font=part_font, fill=color, anchor="lm")
            x += text_width(draw, part, part_font)
        draw.text((526, y + 28), note, font=font(9, True), fill=GOOD if correct else BAD)
        if correct:
            check_badge(draw, 773, y, 11, GOOD)
        else:
            cross_badge(draw, 773, y, 11, BAD)
    draw.text((492, 410), "PLSV hanya punya satu variabel.", font=font(11, True), fill=BLUE)


def _scale(draw: ImageDraw.ImageDraw, cx: int, beam_y: int, angle: float, t: float) -> None:
    base_y = 402
    draw.rounded_rectangle((cx - 72, base_y - 14, cx + 72, base_y), radius=7, fill=(100, 116, 139))
    draw.polygon([(cx - 19, beam_y + 16), (cx + 19, beam_y + 16), (cx + 28, base_y - 14), (cx - 28, base_y - 14)], fill=(148, 163, 184))
    draw.polygon([(cx - 34, base_y - 14), (cx + 34, base_y - 14), (cx, beam_y + 28)], fill=(203, 213, 225))

    length = 176
    left = (cx - int(math.cos(angle) * length), beam_y - int(math.sin(angle) * length))
    right = (cx + int(math.cos(angle) * length), beam_y + int(math.sin(angle) * length))
    draw.line((left, right), fill=(71, 85, 105), width=8)
    draw.ellipse((cx - 13, beam_y - 13, cx + 13, beam_y + 13), fill=AMBER)
    for point in (left, right):
        draw.ellipse((point[0] - 6, point[1] - 6, point[0] + 6, point[1] + 6), fill=(100, 116, 139))

    for side, point in ((-1, left), (1, right)):
        px = point[0]
        py = point[1] + 82
        draw.line((point[0], point[1], px, py - 8), fill=(148, 163, 184), width=2)
        draw.arc((px - 66, py - 39, px + 66, py + 12), 0, 180, fill=(100, 116, 139), width=5)
        draw.line((px - 66, py - 13, px - 66, py + 8), fill=(100, 116, 139), width=2)
        draw.line((px + 66, py - 13, px + 66, py + 8), fill=(100, 116, 139), width=2)

    # Beban kiri: x dan 7 koin. Beban kanan: 15 koin.
    vanish = ease((t - 0.58) / 0.22)
    lx = left[0]
    ly = left[1] + 48
    if vanish < 0.6:
        draw.rounded_rectangle((lx - 43, ly - 18, lx - 8, ly + 16), radius=6, fill=BLUE)
        draw.text((lx - 25, ly - 1), "x", font=font(17, True, True), fill=WHITE, anchor="mm")
        for index in range(7):
            ox = lx + 4 + (index % 4) * 13
            oy = ly - 12 + (index // 4) * 14
            draw.ellipse((ox, oy, ox + 10, oy + 10), fill=AMBER)
    else:
        draw.rounded_rectangle((lx - 26, ly - 18, lx + 26, ly + 16), radius=6, fill=BLUE)
        draw.text((lx, ly - 1), "x", font=font(18, True, True), fill=WHITE, anchor="mm")

    rx = right[0]
    ry = right[1] + 48
    remaining = 15 if vanish < 0.6 else 8
    for index in range(remaining):
        ox = rx - 35 + (index % 5) * 15
        oy = ry - 20 + (index // 5) * 14
        draw.ellipse((ox, oy, ox + 11, oy + 11), fill=(245, 184, 46), outline=(180, 118, 10), width=1)
    draw.text((rx, ry + 30), "15" if vanish < 0.6 else "8", font=font(14, True), fill=MUTED, anchor="ma")


def scene_balance(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    card(draw, (54, 112, 306, 202), radius=15, fill=WHITE, outline=rgba(BLUE, 60), width=2)
    draw.text((70, 125), "Timbangan seimbang", font=font(10, True), fill=MUTED)
    math_segments(draw, [("x", BLUE), (" + ", INK), ("7", AMBER), (" = ", INK), ("15", AMBER)], 180, 171, size=28)

    op = _appear(t, 0.48)
    if op > 0:
        chip(draw, 620, 122, "− 7 kedua ruas", BLUE, WHITE, size=10, pad_x=10, pad_y=5)
    wobble = math.sin(t * math.tau * 2.6) * 0.035 * (1 - clamp(t / 0.8))
    _scale(draw, 540, 210, wobble, t)

    result = _appear(t, 0.78)
    if result > 0:
        draw.rounded_rectangle((382, 342, 690, 404), radius=15, fill=BLUE_SOFT, outline=rgba(BLUE, 65), width=2)
        draw.text((412, 362), "Setelah −7:", font=font(10, True), fill=mix(BLUE, INK, 0.2))
        draw.text((412, 382), "x = 8", font=font(22, True, True), fill=BLUE)
        check_badge(draw, 656, 372, 13, GOOD)
    draw.text((324, 430), "Operasi yang sama pada kedua ruas menjaga kesetaraan.", font=font(11), fill=MUTED)
    if t > 0.8:
        sparkle(draw, 736, 288, 7, accent["second"], 180)


def scene_solve(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 105, 416, 0.98, BLUE, girl=False, wave=True, phase=t)
    card(draw, (218, 116, 810, 190), radius=16, fill=WHITE, outline=rgba(BLUE, 60), width=2)
    math_segments(draw, [("x", BLUE), (" + ", INK), ("7", AMBER), (" = ", INK), ("15", AMBER)], 514, 154, size=40)

    op = _appear(t, 0.3)
    if op > 0:
        chip(draw, 342, 207, "kurangi 7 pada kedua ruas", BLUE, WHITE, size=11, pad_x=12, pad_y=5)
        draw.line((280, 196, 280, 230), fill=BLUE, width=2)
        draw.line((748, 196, 748, 230), fill=BLUE, width=2)
        draw.text((280, 238), "−7", font=font(12, True), fill=BLUE, anchor="ma")
        draw.text((748, 238), "−7", font=font(12, True), fill=BLUE, anchor="ma")

    result = _appear(t, 0.56)
    if result > 0:
        y = int(267 + (1 - result) * 16)
        draw.rounded_rectangle((292, y, 736, y + 73), radius=16, fill=BLUE_SOFT, outline=rgba(BLUE, 70), width=2)
        math_segments(draw, [("x", BLUE), (" = ", INK), ("8", GOOD)], 514, y + 38, size=44)
        check_badge(draw, 756, y + 38, 14, GOOD)

    check = _appear(t, 0.8)
    if check > 0:
        draw.rounded_rectangle((292, 366, 736, 426), radius=14, fill=GOOD_SOFT, outline=rgba(GOOD, 55), width=2)
        draw.text((315, 385), "Periksa", font=font(10, True), fill=GOOD)
        draw.text((315, 403), "8 + 7 = 15", font=font(18, True, True), fill=GOOD)
    if t > 0.84:
        sparkle(draw, 756, 290, 8, accent["second"], 190)


def scene_solve_two(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 95, 418, 0.9, BLUE, girl=True, wave=True, phase=t)
    cards = [
        (190, 116, 810, 184, "2x + 7 = 15", WHITE, INK, None, None),
        (190, 198, 810, 266, "2x = 8", BLUE_SOFT, BLUE, "−7", "kurangi 7"),
        (190, 280, 810, 348, "x = 4", GOOD_SOFT, GOOD, "÷2", "bagi 2"),
    ]
    for index, (left, top, right, bottom, value, fill, color, op_code, op_note) in enumerate(cards):
        p = _appear(t, 0.12 + index * 0.18)
        if p <= 0:
            continue
        y = int(top + (1 - p) * 18)
        draw.rounded_rectangle((left, y, right, bottom), radius=15, fill=fill, outline=mix(color, WHITE, 0.65), width=2)
        draw.ellipse((left + 14, y + 18, left + 44, y + 48), fill=color)
        draw.text((left + 29, y + 33), str(index + 1), font=font(13, True), fill=WHITE, anchor="mm")
        draw.text((left + 60, (y + bottom) // 2), value, font=font(31, True, True), fill=color, anchor="lm")
        if op_code:
            chip(draw, right - 150, y + 19, f"{op_code} {op_note}", color, WHITE, size=9, pad_x=9, pad_y=4)

    check = _appear(t, 0.78)
    if check > 0:
        draw.rounded_rectangle((378, 366, 810, 430), radius=14, fill=GOOD_SOFT, outline=rgba(GOOD, 50), width=2)
        draw.text((398, 383), "Periksa", font=font(9, True), fill=GOOD)
        draw.text((398, 403), "2(4) + 7 = 15", font=font(16, True, True), fill=GOOD)
        check_badge(draw, 778, 398, 13, GOOD)
    if t > 0.84:
        sparkle(draw, 760, 304, 7, accent["second"], 190)


def scene_recap_t3(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 100, 416, 0.94, BLUE, girl=False, wave=True, phase=t)
    card(draw, (200, 116, 810, 228), radius=17, fill=WHITE, outline=rgba(BLUE, 55), width=2)
    draw.text((222, 130), "URUTAN YANG RAPI", font=font(10, True), fill=MUTED)
    math_segments(
        draw,
        [("2", AMBER), ("x", BLUE), (" + ", INK), ("7", AMBER), (" = ", INK), ("15", AMBER), ("  →  ", MUTED), ("x", BLUE), (" = ", INK), ("4", GOOD)],
        505,
        182,
        size=28,
    )

    rows = [
        ("Hilangkan konstanta", "kurangi 7 pada kedua ruas", BLUE, 0.28),
        ("Bagi dengan koefisien", "bagi kedua ruas dengan 2", AMBER, 0.45),
        ("Masukkan kembali nilai x", "periksa ke persamaan awal", GOOD, 0.62),
    ]
    for index, (title, note, color, start) in enumerate(rows):
        p = _appear(t, start)
        if p <= 0:
            continue
        top = 252 + index * 58
        draw.rounded_rectangle((216, top, 794, top + 46), radius=12, fill=rgba(WHITE, 220), outline=rgba(color, 45), width=1)
        draw.ellipse((228, top + 10, 254, top + 36), fill=color)
        draw.text((241, top + 23), str(index + 1), font=font(11, True), fill=WHITE, anchor="mm")
        draw.text((268, top + 13), title, font=font(13, True), fill=INK)
        draw.text((268, top + 30), note, font=font(9), fill=MUTED)
    draw.text((216, 430), "Penyelesaian selesai kalau hasil pemeriksaannya benar.", font=font(11), fill=MUTED)
    if t > 0.8:
        sparkle(draw, 764, 250, 7, accent["second"], 180)


# ---------------------------------------------------------------------------
# Topik 4
# ---------------------------------------------------------------------------


def scene_steps4(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 100, 418, 0.9, ROSE, girl=True, wave=True, phase=t)
    cards = [
        (196, 116, 492, 242, "Tentukan variabel", "Apa yang ditanyakan?", BLUE),
        (510, 116, 810, 242, "Susun model", "Ubah cerita ke persamaan", ROSE),
        (196, 256, 492, 382, "Selesaikan", "Gunakan operasi invers", AMBER),
        (510, 256, 810, 382, "Periksa & tafsirkan", "Cocokkan dengan cerita", GOOD),
    ]
    for index, (left, top, right, bottom, title, note, color) in enumerate(cards):
        p = _appear(t, 0.16 + index * 0.13)
        if p <= 0:
            continue
        y = int(top + (1 - p) * 18)
        draw.rounded_rectangle((left, y, right, bottom), radius=15, fill=WHITE, outline=mix(color, WHITE, 0.58), width=2)
        draw.ellipse((left + 16, y + 18, left + 50, y + 52), fill=color)
        draw.text((left + 33, y + 35), str(index + 1), font=font(16, True), fill=WHITE, anchor="mm")
        draw.text((left + 63, y + 28), title, font=font(14, True), fill=INK)
        draw.text((left + 63, y + 51), note, font=font(10), fill=MUTED)
        if index == 3 and t > 0.8:
            check_badge(draw, right - 25, y + 25, 11, GOOD)
    draw.text((196, 405), "Urutan ini membantu kita tidak langsung menebak jawaban.", font=font(12), fill=MUTED)
    if t > 0.8:
        sparkle(draw, 750, 388, 7, accent["second"], 180)


def scene_story(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw.rounded_rectangle((330, 108, 524, 141), radius=14, fill=accent["soft"], outline=rgba(accent["accent"], 45), width=1)
    draw.text((427, 124), "Total uang Rp30.000", font=font(11, True), fill=accent["accent"], anchor="mm")

    draw_kid(draw, 322, 352, 0.92, (37, 99, 235), girl=False, wave=True, phase=t)
    draw_kid(draw, 570, 352, 0.82, ROSE, girl=True, wave=False, phase=t + 0.3)
    draw.text((322, 366), "Dani", font=font(10, True), fill=MUTED, anchor="ma")
    draw.text((570, 366), "Adik", font=font(10, True), fill=MUTED, anchor="ma")

    notes = [
        (188, 148, 164, 54, "x + 12.000", (37, 99, 235)),
        (590, 148, 132, 54, "x", ROSE),
    ]
    for index, (x, y, width, height, value, color) in enumerate(notes):
        p = _appear(t, 0.22 + index * 0.12)
        if p <= 0:
            continue
        draw_note(draw, x, int(y + (1 - p) * 16), width, height, value, color, 16)
    chip(draw, 360, 160, "Dani Rp12.000 lebih banyak", AMBER, WHITE, size=9, pad_x=9, pad_y=4)

    formula = _appear(t, 0.58)
    if formula > 0:
        y = int(384 + (1 - formula) * 14)
        draw.rounded_rectangle((168, y, 810, y + 62), radius=15, fill=WHITE, outline=rgba(accent["accent"], 55), width=2)
        math_segments(
            draw,
            [("x", ROSE), (" + (", INK), ("x", ROSE), (" + ", INK), ("12000", BLUE), (") = ", INK), ("30000", BLUE)],
            489,
            y + 31,
            size=25,
        )
        draw.text((190, y - 16), "MODEL", font=font(9, True), fill=accent["accent"])
    if t > 0.8:
        sparkle(draw, 742, 188, 7, accent["second"], 190)


def scene_solve_money(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 94, 414, 0.88, ROSE, girl=False, wave=True, phase=t)
    rows = [
        (168, 116, 810, 180, "2x + 12000 = 30000", WHITE, INK, None),
        (168, 194, 810, 258, "2x = 18000", accent["soft"], accent["accent"], "−12000 kedua ruas"),
        (168, 272, 810, 336, "x = 9000", GOOD_SOFT, GOOD, "÷2 kedua ruas"),
    ]
    for index, (left, top, right, bottom, value, fill, color, op) in enumerate(rows):
        p = _appear(t, 0.14 + index * 0.18)
        if p <= 0:
            continue
        y = int(top + (1 - p) * 18)
        draw.rounded_rectangle((left, y, right, bottom), radius=14, fill=fill, outline=mix(color, WHITE, 0.65), width=2)
        draw.text((left + 22, (y + bottom) // 2), value, font=font(24, True, True), fill=color, anchor="lm")
        if op:
            chip(draw, 512, y + 18, op, color, WHITE, size=9, pad_x=9, pad_y=4)

    result = _appear(t, 0.7)
    if result > 0:
        draw.rounded_rectangle((168, 352, 478, 420), radius=14, fill=accent["soft"], outline=rgba(accent["accent"], 50), width=2)
        draw.text((188, 369), "Uang adik", font=font(9, True), fill=mix(accent["accent"], INK, 0.2))
        draw.text((188, 390), "Rp9.000", font=font(21, True), fill=accent["accent"])
        draw.rounded_rectangle((494, 352, 810, 420), radius=14, fill=GOOD_SOFT, outline=rgba(GOOD, 45), width=2)
        draw.text((514, 369), "Periksa total", font=font(9, True), fill=GOOD)
        draw.text((514, 390), "9.000 + 21.000 = 30.000", font=font(12, True), fill=GOOD)
        check_badge(draw, 780, 386, 12, GOOD)
    if t > 0.84:
        sparkle(draw, 766, 286, 7, accent["second"], 190)


def scene_model_t4(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 98, 416, 0.92, ROSE, girl=True, wave=True, phase=t)
    draw.rounded_rectangle((176, 114, 810, 184), radius=15, fill=WHITE, outline=rgba(accent["accent"], 55), width=2)
    math_segments(
        draw,
        [("3", AMBER), ("x", accent["accent"]), (" + ", INK), ("4000", BLUE), (" = ", INK), ("19000", BLUE)],
        493,
        149,
        size=29,
    )

    for index in range(3):
        p = _appear(t, 0.2 + index * 0.08)
        if p <= 0:
            continue
        x = 214 + index * 63
        draw_book(draw, x, int(230 + (1 - p) * 24), 50, 70, [ROSE, AMBER, BLUE][index], "x", 16)
    draw.text((211, 312), "3 buku", font=font(10, True), fill=MUTED)
    draw_pencil(draw, 402, 275, 72, -0.14)
    draw.text((417, 321), "pensil Rp4.000", font=font(9, True), fill=AMBER)

    step1 = _appear(t, 0.42)
    if step1 > 0:
        draw.rounded_rectangle((516, 206, 810, 270), radius=13, fill=accent["soft"], outline=rgba(accent["accent"], 45), width=1)
        draw.text((536, 221), "3x = 15000", font=font(21, True, True), fill=accent["accent"])
        chip(draw, 654, 246, "kurangi 4000", accent["accent"], WHITE, size=8, pad_x=7, pad_y=3, radius=7)
    step2 = _appear(t, 0.58)
    if step2 > 0:
        draw.rounded_rectangle((516, 282, 810, 346), radius=13, fill=GOOD_SOFT, outline=rgba(GOOD, 40), width=1)
        draw.text((536, 297), "x = 5000", font=font(21, True, True), fill=GOOD)
        chip(draw, 676, 322, "bagi 3", GOOD, WHITE, size=8, pad_x=7, pad_y=3, radius=7)

    result = _appear(t, 0.72)
    if result > 0:
        draw.rounded_rectangle((176, 360, 810, 428), radius=14, fill=GOOD_SOFT, outline=rgba(GOOD, 45), width=2)
        draw.text((196, 377), "Harga satu buku", font=font(9, True), fill=GOOD)
        draw.text((196, 397), "Rp5.000", font=font(20, True), fill=GOOD)
        draw.text((388, 397), "Periksa: 3(5000) + 4000 = 19000", font=font(11, True), fill=GOOD)
        check_badge(draw, 780, 394, 12, GOOD)
    if t > 0.84:
        sparkle(draw, 768, 226, 7, accent["second"], 180)


def scene_verify_t4(draw: ImageDraw.ImageDraw, spec: dict[str, Any], t: float, accent: dict[str, Any]) -> None:
    draw_kid(draw, 100, 416, 0.94, ROSE, girl=True, wave=True, phase=t)
    card(draw, (190, 116, 590, 430), radius=17, fill=WHITE, outline=rgba(accent["accent"], 55), width=2)
    draw.text((212, 130), "SEBELUM MENJAWAB", font=font(10, True), fill=MUTED)
    checks = [
        ("Kembalikan ke cerita", "x = harga buku"),
        ("Periksa total", "3(5000) + 4000 = 19000"),
        ("Tulis satuan", "Rp5.000, bukan 5.000 saja"),
        ("Apakah masuk akal?", "harga buku wajar"),
    ]
    for index, (title, note) in enumerate(checks):
        p = _appear(t, 0.18 + index * 0.12)
        if p <= 0:
            continue
        y = 172 + index * 56
        check_badge(draw, 213, y + 2, 11, GOOD)
        draw.text((236, y - 10), title, font=font(12, True), fill=INK)
        draw.text((236, y + 12), note, font=font(9), fill=MUTED)
    draw.text((212, 401), "Jawaban aljabar tetap harus cocok dengan cerita.", font=font(10), fill=MUTED)

    card(draw, (614, 132, 810, 320), radius=17, fill=accent["soft"], outline=rgba(accent["accent"], 45), width=2)
    draw.text((712, 152), "HARGA BUKU", font=font(9, True), fill=mix(accent["accent"], INK, 0.2), anchor="ma")
    draw.text((712, 207), "x = 5000", font=font(29, True, True), fill=accent["accent"], anchor="mm")
    draw.text((712, 253), "Rp5.000", font=font(27, True), fill=GOOD, anchor="mm")
    check_badge(draw, 712, 288, 14, GOOD)
    if t > 0.8:
        sparkle(draw, 788, 148, 6, accent["second"], 190)
        sparkle(draw, 645, 300, 4, accent["second"], 160)


# ---------------------------------------------------------------------------
# Data adegan dan checkpoint
# ---------------------------------------------------------------------------

VISUALS: dict[str, Callable[[ImageDraw.ImageDraw, dict[str, Any], float, dict[str, Any]], None]] = {
    "shop": scene_shop,
    "parts": scene_parts,
    "coins": scene_coins,
    "model": scene_model,
    "recap1": scene_recap_t1,
    "combine": scene_combine,
    "terms": scene_terms,
    "groups": scene_groups,
    "recap2": scene_recap_t2,
    "plsv": scene_plsv,
    "balance": scene_balance,
    "solve": scene_solve,
    "solve-two": scene_solve_two,
    "recap3": scene_recap_t3,
    "steps4": scene_steps4,
    "story": scene_story,
    "solve-money": scene_solve_money,
    "model4": scene_model_t4,
    "verify4": scene_verify_t4,
}

TOPIC_SCENES: dict[str, list[dict[str, Any]]] = {
    "topik-1": [
        {
            "id": "t1-s1",
            "judul": "Harga buku yang belum diketahui",
            "visual": "shop",
            "narasi": "Halo, teman-teman. Di toko buku, harga satu buku belum diketahui. Kita misalkan x rupiah. Tiga buku yang harganya sama totalnya 3x rupiah.",
        },
        {
            "id": "t1-s2",
            "judul": "Variabel, koefisien, konstanta",
            "visual": "parts",
            "narasi": "Huruf x disebut variabel. Pada 2x tambah 7, angka 2 adalah koefisien, dan 7 adalah konstanta karena tidak menempel pada variabel.",
        },
        {
            "id": "t1-s3",
            "judul": "Cerita Ali",
            "visual": "coins",
            "narasi": "Ali punya x rupiah, lalu membeli pensil empat ribu. Sisanya sepuluh ribu. Modelnya x dikurangi 4000 sama dengan 10000. Empat ribu dan sepuluh ribu adalah konstanta.",
        },
        {
            "id": "t1-s4",
            "judul": "Model dari cerita Dina",
            "visual": "model",
            "narasi": "Dina membeli tiga buku dan satu pensil empat ribu. Totalnya sembilan belas ribu. Modelnya 3x tambah 4000 sama dengan 19000. Angka 3 adalah koefisien.",
        },
        {
            "id": "t1-s5",
            "judul": "Ingat, jangan tertukar",
            "visual": "recap1",
            "narasi": "Kalau ditulis x saja, koefisiennya satu. Angka 3 pada 3x bukan konstanta. Sekarang coba temukan variabel, koefisien, dan konstanta.",
        },
    ],
    "topik-2": [
        {
            "id": "t2-s1",
            "judul": "Dua buku tambah tiga buku",
            "visual": "combine",
            "expression": "2x + 3x = 5x",
            "segments": [["2", TEAL], ["x", TEAL], [" + ", INK], ["3", AMBER], ["x", AMBER], [" = ", INK], ["5", (124, 58, 237)], ["x", (124, 58, 237)]],
            "left": 2,
            "right": 3,
            "result": 5,
            "leftLabel": "2x",
            "rightLabel": "3x",
            "resultLabel": "5x",
            "note": "2 buku + 3 buku = 5 buku. Koefisien 2 + 3 = 5.",
            "narasi": "Dua buku ditambah tiga buku sama dengan lima buku. Begitu juga 2x tambah 3x sama dengan 5x. Koefisien dijumlahkan, variabelnya tetap x.",
        },
        {
            "id": "t2-s2",
            "judul": "Apa itu suku sejenis?",
            "visual": "terms",
            "narasi": "Suku dipisahkan oleh tanda tambah atau kurang. Pada 3x tambah 2x dikurangi 4, suku 3x dan 2x sejenis. Angka negatif 4 tidak sejenis.",
        },
        {
            "id": "t2-s3",
            "judul": "Menjumlahkan dan mengurangkan",
            "visual": "combine",
            "expression": "7x − 4x = 3x",
            "segments": [["7", TEAL], ["x", TEAL], [" − ", INK], ["4", AMBER], ["x", AMBER], [" = ", INK], ["3", (124, 58, 237)], ["x", (124, 58, 237)]],
            "left": 7,
            "right": 4,
            "result": 3,
            "operator": "−",
            "leftLabel": "7x",
            "rightLabel": "4x",
            "resultLabel": "3x",
            "note": "7x − 4x: koefisien 7 − 4 = 3, variabel tetap x.",
            "narasi": "7x dikurangi 4x sama dengan 3x. Kurangkan koefisiennya, 7 dikurangi 4, lalu tulis variabel x satu kali.",
        },
        {
            "id": "t2-s4",
            "judul": "Kalau ada suku campuran",
            "visual": "groups",
            "narasi": "Pada 4x tambah 2 dikurangi x, ingat bahwa negatif x sama dengan negatif 1x. Jadi 4x dikurangi x sama dengan 3x, dan angka 2 tetap.",
        },
        {
            "id": "t2-s5",
            "judul": "Kesalahan yang sering terjadi",
            "visual": "recap2",
            "narasi": "2x tambah 5 sudah sederhana. Dan 2x tambah 3x hasilnya 5x, bukan 5x kuadrat. Coba cek pemahamanmu.",
        },
    ],
    "topik-3": [
        {
            "id": "t3-s1",
            "judul": "Apa ciri PLSV?",
            "visual": "plsv",
            "narasi": "PLSV punya satu variabel, pangkat variabelnya satu, dan ada tanda sama dengan. x tambah 7 sama dengan 15 adalah PLSV. Kalau 2x tambah y sama dengan 15, bukan PLSV.",
        },
        {
            "id": "t3-s2",
            "judul": "Timbangan dan ekuivalen",
            "visual": "balance",
            "narasi": "Persamaan itu seperti timbangan. Kalau ruas kiri diubah, ruas kanan juga harus diubah dengan operasi yang sama agar tetap seimbang.",
        },
        {
            "id": "t3-s3",
            "judul": "Selesaikan x + 7 = 15",
            "visual": "solve",
            "narasi": "Selesaikan x tambah 7 sama dengan 15. Kurangi 7 pada kedua ruas, jadi x sama dengan 8. Periksa: 8 tambah 7 sama dengan 15.",
        },
        {
            "id": "t3-s4",
            "judul": "Selesaikan 2x + 7 = 15",
            "visual": "solve-two",
            "narasi": "Untuk 2x tambah 7 sama dengan 15, kurangi 7 menjadi 2x sama dengan 8. Bagi kedua ruas dengan 2, x sama dengan 4.",
        },
        {
            "id": "t3-s5",
            "judul": "Langkah yang rapi",
            "visual": "recap3",
            "narasi": "Hilangkan konstanta dulu, lalu bagi dengan koefisien. Terakhir, masukkan nilai x ke persamaan awal untuk memeriksa.",
        },
    ],
    "topik-4": [
        {
            "id": "t4-s1",
            "judul": "Empat langkah menyelesaikan cerita",
            "visual": "steps4",
            "narasi": "Ada empat langkah: tentukan variabel, susun model, selesaikan, lalu periksa dan tafsirkan jawabannya.",
        },
        {
            "id": "t4-s2",
            "judul": "Uang Dani dan adiknya",
            "visual": "story",
            "narasi": "Total uang Dani dan adiknya tiga puluh ribu. Dani punya dua belas ribu lebih banyak. Kalau uang adik x, modelnya 2x tambah 12000 sama dengan 30000.",
        },
        {
            "id": "t4-s3",
            "judul": "Selesaikan model uang",
            "visual": "solve-money",
            "narasi": "Kurangi 12000, menjadi 2x sama dengan 18000. Bagi 2, x sama dengan 9000. Uang adik sembilan ribu, uang Dani dua puluh satu ribu.",
        },
        {
            "id": "t4-s4",
            "judul": "Harga buku Dina",
            "visual": "model4",
            "narasi": "Dina membeli tiga buku dan pensil empat ribu, totalnya sembilan belas ribu. Modelnya 3x tambah 4000 sama dengan 19000. Maka x sama dengan 5000.",
        },
        {
            "id": "t4-s5",
            "judul": "Periksa dan tafsirkan",
            "visual": "verify4",
            "narasi": "Kembalikan x ke cerita, periksa totalnya, dan tulis satuan. Harga buku lima ribu rupiah masuk akal.",
        },
    ],
}

CHECKPOINTS: dict[str, dict[str, Any]] = {
    "topik-1": {
        "afterScene": 4,
        "pertanyaan": "Pada $3x + 4000 = 19000$, angka $3$ disebut ...",
        "petunjuk": "Angka 3 menempel pada x dan mengalikannya. Bukan angka yang berdiri sendiri.",
        "opsi": [
            {"id": "a", "teks": "koefisien"},
            {"id": "b", "teks": "variabel"},
            {"id": "c", "teks": "konstanta"},
            {"id": "d", "teks": "hasil akhir"},
        ],
        "jawaban": "a",
        "pembahasan": "Angka 3 mengalikan variabel x, jadi 3 adalah koefisien. Variabelnya x, sedangkan 4000 dan 19000 adalah konstanta.",
    },
    "topik-2": {
        "afterScene": 3,
        "pertanyaan": "Hasil paling sederhana dari $7x - 4x$ adalah ...",
        "petunjuk": "Kurangkan koefisiennya saja: 7 − 4. Variabel x tetap.",
        "opsi": [
            {"id": "a", "teks": "$3x$"},
            {"id": "b", "teks": "$11x$"},
            {"id": "c", "teks": "$3$"},
            {"id": "d", "teks": "$7x - 4$"},
        ],
        "jawaban": "a",
        "pembahasan": "$7x$ dan $4x$ sejenis. Koefisiennya dikurangkan: $7 - 4 = 3$, sehingga hasilnya $3x$.",
    },
    "topik-3": {
        "afterScene": 3,
        "pertanyaan": "Setelah mengurangi $7$ pada kedua ruas $x + 7 = 15$, kita peroleh ...",
        "petunjuk": "Kurangi 7 dari ruas kiri dan ruas kanan. Jangan hanya satu ruas.",
        "opsi": [
            {"id": "a", "teks": "$x = 8$"},
            {"id": "b", "teks": "$x = 22$"},
            {"id": "c", "teks": "$x = 7$"},
            {"id": "d", "teks": "$x = 15$"},
        ],
        "jawaban": "a",
        "pembahasan": "$x + 7 - 7 = 15 - 7$, sehingga $x = 8$. Operasi dilakukan pada kedua ruas agar tetap setara.",
    },
    "topik-4": {
        "afterScene": 3,
        "pertanyaan": "Dari model $2x + 12000 = 30000$, nilai $x$ atau uang adik adalah ...",
        "petunjuk": "Kurangi 12.000 pada kedua ruas lebih dulu, lalu bagi dengan 2.",
        "opsi": [
            {"id": "a", "teks": "Rp9.000"},
            {"id": "b", "teks": "Rp6.000"},
            {"id": "c", "teks": "Rp15.000"},
            {"id": "d", "teks": "Rp21.000"},
        ],
        "jawaban": "a",
        "pembahasan": "$2x = 18000$, lalu $x = 9000$. Jadi uang adik Rp9.000, sedangkan uang Dani Rp21.000.",
    },
}


def scene_count(topic_id: str) -> int:
    return len(TOPIC_SCENES[topic_id])


def scene_at(topic_id: str, index: int) -> dict[str, Any]:
    return TOPIC_SCENES[topic_id][index - 1]


def draw_scene(
    image: Image.Image,
    topic_id: str,
    index: int,
    progress: float,
    global_progress: float,
) -> None:
    scenes = TOPIC_SCENES[topic_id]
    scene = scenes[index - 1]
    accent = TOPIC_ACCENTS[topic_id]
    draw = ImageDraw.Draw(image, "RGBA")
    draw_background(image, accent, global_progress)
    draw = ImageDraw.Draw(image, "RGBA")
    # Reveal lebih cepat daripada durasi narasi supaya tidak terasa seperti
    # slide yang baru berubah di akhir kalimat. Sisa waktu dipakai untuk
    # gerak idle karakter dan objek.
    anim = clamp(progress) * 1.45
    VISUALS[str(scene["visual"])](draw, scene, anim, accent)
    draw_header(draw, int(topic_id.split("-")[1]), index, len(scenes), str(scene["judul"]), accent)
    draw_footer(draw, global_progress, accent)


def render_frame(
    topic_id: str,
    index: int,
    progress: float,
    global_progress: float,
) -> Image.Image:
    image = Image.new("RGBA", (WIDTH, HEIGHT), (255, 255, 255, 255))
    draw_scene(image, topic_id, index, progress, global_progress)
    return image.convert("RGB")


def render_poster(topic_id: str) -> Image.Image:
    return render_frame(topic_id, 2, 0.72, 0.3)

