#!/usr/bin/env python3
"""Render public/og.png — the social card link previews show.

    npm run og

Needs Python with Pillow, and `node scripts/woff2-to-ttf.mjs` run first (the
npm script does both). Committed rather than done by hand once, because the
alternative is a 1200x630 PNG nobody can ever regenerate.

The lockup is "d" + the bag mark + "kafi": the mark stands in for the "u".
Proportions follow the identity sheet — mark at 0.52em, sitting on the
baseline, tracking at -0.03em — so this file and Logo.astro draw the same
thing by the same numbers.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / ".tmp-fonts"
MARK = ROOT / "public" / "web-app-manifest-512x512.png"
OUT = ROOT / "public" / "og.png"

W, H = 1200, 630
INK = (10, 10, 10)
PAPER = (255, 255, 255)
TERRACOTTA = (156, 61, 30)
MUTED = (163, 163, 163)
HAIRLINE = (38, 38, 38)

# The mark's own green value against white — the pair the coverage maths below
# maps back to an alpha ramp.
MARK_GREEN = 61


def grotesk(size: int, weight: int = 700) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(FONTS / "SpaceGrotesk.ttf"), size)
    font.set_variation_by_axes([weight])
    return font


def inter(size: int, weight: int = 400) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(FONTS / "Inter.ttf"), size)
    font.set_variation_by_axes([weight])
    return font


def tinted_mark(height: int, colour: tuple[int, int, int]) -> Image.Image:
    """The mark at `height` px, recoloured.

    The source is a white app tile with a terracotta mark on it, NOT alpha-only
    artwork — its alpha channel describes the tile's rounded corners and
    nothing else, so using it as a mask paints a solid block. Ink coverage
    comes from the green channel instead, the one that actually separates
    terracotta from white; antialiased edges land in between and survive.
    """
    src = Image.open(MARK).convert("RGBA")
    coverage = Image.eval(
        src.getchannel("G"),
        lambda g: max(0, min(255, round((255 - g) * 255 / (255 - MARK_GREEN)))),
    )
    # Outside the tile there is no ink, whatever the (undefined) colour says.
    outside = src.getchannel("A").point(lambda a: 255 if a > 0 else 0)
    coverage = Image.composite(coverage, Image.new("L", src.size, 0), outside)

    # Crop to the ink so `height` means the mark's height, not the tile's.
    coverage = coverage.crop(coverage.getbbox())
    scale = height / coverage.height
    coverage = coverage.resize((max(1, round(coverage.width * scale)), height), Image.LANCZOS)

    solid = Image.new("RGBA", coverage.size, colour + (255,))
    solid.putalpha(coverage)
    return solid


def draw_lockup(canvas: Image.Image, left: int, baseline: int, cap: int, colour) -> int:
    """Draw d·mark·kafi with its baseline at `baseline`. Returns the right edge."""
    font = grotesk(cap)
    draw = ImageDraw.Draw(canvas)
    tracking = round(-0.03 * cap)
    gap = max(2, round(cap * 0.045))

    # Pillow's "ls" anchor puts the given y on the text baseline, which is the
    # line the mark has to sit on for the lockup to read as one word.
    x = left
    draw.text((x, baseline), "d", font=font, fill=colour, anchor="ls")
    x += round(draw.textlength("d", font=font)) + tracking + gap

    mark = tinted_mark(round(cap * 0.52), colour)
    canvas.alpha_composite(mark, (x, baseline - mark.height))
    x += mark.width + gap

    draw.text((x, baseline), "kafi", font=font, fill=colour, anchor="ls")
    return x + round(draw.textlength("kafi", font=font))


def main() -> None:
    card = Image.new("RGBA", (W, H), INK + (255,))
    draw = ImageDraw.Draw(card)

    # A terracotta rule down the left edge: the one place the accent appears at
    # full strength, so the card is recognisable as Dukafi's at thumbnail size.
    draw.rectangle([0, 0, 11, H], fill=TERRACOTTA)

    pad = 88
    draw_lockup(card, pad, 168, 76, PAPER)

    headline = grotesk(64)
    draw.text((pad, 236), "Own your store.", font=headline, fill=PAPER)
    draw.text((pad, 310), "One click to live.", font=headline, fill=TERRACOTTA)

    draw.text(
        (pad, 412),
        "A self-hosted, commerce-only visual CMS. One server holds the editor,\n"
        "the catalog, the cart and the publisher — and ships plain static HTML.",
        font=inter(27),
        fill=MUTED,
        spacing=13,
    )

    draw.line([(pad, 520), (W - pad, 520)], fill=HAIRLINE, width=1)

    meta = inter(22, 500)
    draw.text((pad, 546), "dukafi.dev", font=meta, fill=PAPER)
    draw.text((W - pad, 546), "Ruby · SQLite · HTMX", font=meta, fill=MUTED, anchor="ra")

    card.convert("RGB").save(OUT, optimize=True)
    print(f"wrote {OUT.relative_to(ROOT)}  {W}x{H}")


if __name__ == "__main__":
    main()
