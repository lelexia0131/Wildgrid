"""Composite the project's brand and field-guide typography over live footage."""
from functools import lru_cache
from math import cos, pi
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "src/assets/fonts"
BRAND = ROOT / "src/assets/branding/logo-zh.png"
CREAM = (255, 246, 216, 255)
HONEY = (246, 197, 110, 255)


@lru_cache
def font(size, latin=False):
    file = "LilitaOne-Regular.ttf" if latin else "ZCOOLKuaiLe-Regular.ttf"
    return ImageFont.truetype(str(FONTS / file), size)


def tracked(draw, x, y, label, face, gap, fill):
    width = sum(draw.textlength(ch, font=face) for ch in label) + gap * (len(label) - 1)
    left = x - width / 2
    for ch in label:
        draw.text((left, y), ch, font=face, fill=fill, anchor="lm")
        left += draw.textlength(ch, font=face) + gap
    return width


def logo_at(image, center, width):
    logo = Image.open(BRAND).convert("RGBA")
    logo = logo.crop(logo.getchannel("A").getbbox())
    logo = logo.resize((width, round(logo.height * width / logo.width)), Image.Resampling.LANCZOS)
    x, y = center[0] - logo.width // 2, center[1] - logo.height // 2
    mask = Image.new("L", image.size)
    mask.paste(logo.getchannel("A"), (x, y + max(3, width // 100)))
    shadow = Image.new("RGBA", image.size, (22, 32, 25))
    shadow.putalpha(mask.filter(ImageFilter.GaussianBlur(max(2, width // 75))).point(lambda a: a * .56))
    image.alpha_composite(shadow)
    image.alpha_composite(logo, (x, y))
    return y + logo.height


def wordmark(draw, center, y, size):
    span = tracked(draw, center, y, "WILDGRID", font(size, True), size * .21, CREAM)
    for direction in [-1, 1]:
        start = center + direction * (span / 2 + size * .55)
        draw.line((start, y, start + direction * size * 1.36, y),
                  fill=HONEY, width=max(2, int(size * .07)))


def soft_wash(width, height, peak=.75, side="left"):
    # Feather the photographic shadow across both axes to keep landscape detail.
    mask = Image.new("L", (192, 108))
    values = []
    for y in range(108):
        for x in range(192):
            u = x / 191 if side == "left" else 1 - x / 191
            horizontal = (1 + cos(pi * min(1, u / .85))) / 2
            vertical = .73 + .27 * (1 - abs(y / 107 - .56))
            values.append(round(255 * peak * horizontal * vertical))
    mask.putdata(values)
    shade = Image.new("RGBA", (width, height), (16, 41, 34))
    shade.putalpha(mask.resize((width, height), Image.Resampling.BICUBIC))
    return shade


def title_image(cue, u=1):
    """Keep the callout in the blank margin, with one pointer and one board."""
    kind = cue["kind"]
    if kind == "note":
        note = Image.new("RGBA", (438*u, 230*u))
        draw = ImageDraw.Draw(note)
        ink = (34, 72, 58)
        face = ImageFont.truetype(str(FONTS / "MaShanZheng-Regular.woff2"), 62*u)
        for i, line in enumerate(cue["text"].splitlines()):
            draw.text((210*u, (70+i*73)*u), line, font=face, anchor="mm", fill=ink)
        # An ink stroke under the two lines curves towards the row clue.
        path = [(x*u, y*u) for x, y in [(94,194),(177,189),(266,190),(340,178),
                                        (378,157),(407,127),(428,89)]]
        draw.line(path, fill=(177, 106, 33), width=5*u, joint="curve")
        draw.line([(399*u,101*u), path[-1], (431*u,120*u)], fill=(177,106,33), width=5*u)
        return note, (0, (298 if u==2 else 336)*u)

    if kind == "caption":
        card = Image.new("RGBA", (1920*u, 248*u), (12, 32, 36))
        shade = Image.new("L", (1, 248))
        shade.putdata([round(208*(1-cos(pi*y/248))/2) for y in range(248)])
        card.putalpha(shade.resize(card.size, Image.Resampling.BILINEAR))
        draw = ImageDraw.Draw(card)
        face = font(51*u)
        draw.text((960*u, 145*u), cue["text"], font=face, anchor="mm", fill=CREAM,
                  stroke_width=2*u, stroke_fill=(24,47,41,235))
        gap = face.getlength(cue["text"])/2 + 38*u
        for sign in [-1, 1]:
            x, y = 960*u+sign*gap, 145*u
            draw.polygon([(x-9*u,y),(x,y-9*u),(x+9*u,y),(x,y+9*u)], fill=HONEY)
            draw.line((x+16*u*sign,y,x+76*u*sign,y), fill=HONEY, width=3*u)
        return card, (0, 832*u)

    card = soft_wash(1920*u, 1080*u, .72)
    x = 470*u
    bottom = logo_at(card, (x, 449*u), 735*u)
    draw = ImageDraw.Draw(card)
    wordmark(draw, x, bottom + 48*u, 43*u)
    face = ImageFont.truetype(str(FONTS / "MaShanZheng-Regular.woff2"), 58*u)
    draw.text((x, bottom + 143*u), "每一格，都有归处。", anchor="mm", font=face,
              fill=CREAM, stroke_width=u, stroke_fill=(36,49,35,235))
    return card, (0, 0)


def cover(still, output):
    image = Image.open(still).convert("RGBA")
    w, h = image.size
    if w * 9 != h * 16:
        raise ValueError("Cover plate must be 16:9")
    scale = w / 1920
    center = round(438 * scale)
    image.alpha_composite(soft_wash(w, h, .71))
    bottom = logo_at(image, (center, round(h * .48)), round(w * .348))
    d = ImageDraw.Draw(image)
    wordmark(d, center, bottom + round(53 * scale), round(47 * scale))
    d.text((center, bottom + round(140 * scale)), "露营逻辑解谜",
           font=font(round(45 * scale)), anchor="mm", fill=CREAM,
           stroke_width=max(1, round(scale)), stroke_fill=(33, 48, 35))
    image.convert("RGB").save(output, optimize=True)
