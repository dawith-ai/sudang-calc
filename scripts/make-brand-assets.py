#!/usr/bin/env python3
"""DaWith CI 원본에서 사이트용 로고 자산을 만든다.

원본: src/assets/dawith-ci-source.jpg (사용자가 보낸 DaWith 브랜드 CI)
출력: src/assets/dawith-ci.png, favicon-32.png, favicon-192.png,
      apple-touch-icon.png, og.png

로고는 CI 원본의 꽃잎 엠블럼을 정사각으로 잘라 둥근 모서리를 구운 타일로 쓴다.
실행: python3 scripts/make-brand-assets.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "src" / "assets"
SOURCE = ASSETS / "dawith-ci-source.jpg"

# 엠블럼(꽃잎 + DW 필기체)이 정사각 안에 균형 있게 들어오는 자른 영역.
CROP = (521, 505, 1601, 1585)
CORNER = 0.22  # 타일 모서리 둥글기 (한 변 대비)

PAPER = (243, 239, 233)
INK = (23, 20, 16)
MUTED = (107, 101, 91)
ACCENT = (164, 80, 31)
MONEY = (31, 107, 79)

FONT_KR = "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf"


def emblem(saturation: float, contrast: float = 1.04) -> Image.Image:
    img = Image.open(SOURCE).convert("RGB").crop(CROP)
    img = ImageEnhance.Color(img).enhance(saturation)
    return ImageEnhance.Contrast(img).enhance(contrast)


def rounded(img: Image.Image, size: int, radius_ratio: float = CORNER) -> Image.Image:
    """정사각으로 리사이즈하고 모서리를 둥글게 깎는다 (바깥은 투명)."""
    big = img.resize((size * 4, size * 4), Image.LANCZOS)
    mask = Image.new("L", big.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, big.size[0] - 1, big.size[1] - 1],
        radius=int(big.size[0] * radius_ratio),
        fill=255,
    )
    big.putalpha(mask)
    return big.resize((size, size), Image.LANCZOS)


def save_png(img: Image.Image, name: str) -> None:
    path = ASSETS / name
    img.save(path, "PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size // 1024}KB, {img.size[0]}px)")


def font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_KR, size)


def text(draw, xy, value, size, fill, bold=0, anchor="la", spacing=0):
    kwargs = {"font": font(size), "fill": fill, "anchor": anchor}
    if bold:
        kwargs.update(stroke_width=bold, stroke_fill=fill)
    if spacing:
        kwargs["features"] = ["-kern"]
    draw.text(xy, value, **kwargs)


def og_image() -> Image.Image:
    W, H = 1200, 630
    canvas = Image.new("RGB", (W, H), PAPER)
    draw = ImageDraw.Draw(canvas)

    # 오른쪽에 CI 타일을 크게, 종이 위에 놓인 카드처럼 옅은 그림자와 함께 배치한다.
    tile_size = 320
    tile_x, tile_y = 800, 170
    tile = rounded(emblem(1.22), tile_size, 0.2)
    shadow = Image.new("RGBA", (tile_size + 100, tile_size + 100), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        [50, 56, 50 + tile_size, 56 + tile_size], radius=int(tile_size * 0.2), fill=(23, 20, 16, 46)
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    canvas.paste(shadow, (tile_x - 50, tile_y - 44), shadow)
    canvas.paste(tile, (tile_x, tile_y), tile)

    # 왼쪽 텍스트 블록 (타일 왼쪽 720px 안에서 줄바꿈 없이 끝나게 크기를 잡았다)
    x = 80
    text(draw, (x, 66), "DAWITH  ·  수당계산소", 24, MUTED, bold=1)
    draw.line([(x, 110), (x + 60, 110)], fill=ACCENT, width=3)

    text(draw, (x - 2, 138), "수당·원천징수 계산기", 58, INK, bold=2)
    text(draw, (x, 240), "2026년 기준 · 최저임금 10,320원 반영", 27, ACCENT, bold=1)

    draw.text((x, 306), "통상임금 · 연차수당 · 야간·연장·휴일수당 · 주휴수당", font=font(24), fill=MUTED)
    draw.text((x, 348), "프리랜서 3.3% · 사업소득 · 기타소득 원천징수", font=font(24), fill=MUTED)

    # 하단 브랜드 줄
    small = rounded(emblem(1.22), 44, 0.24)
    canvas.paste(small, (x, 480), small)
    text(draw, (x + 58, 486), "수당계산소", 28, INK, bold=1)
    name_w = draw.textlength("수당계산소", font=font(28)) + 1
    div_x = int(x + 58 + name_w + 22)
    draw.line([(div_x, 488), (div_x, 516)], fill=(207, 198, 184), width=2)
    text(draw, (div_x + 20, 490), "sudangcalc.com", 25, MUTED)

    # 아주 옅은 테두리 한 줄
    draw.rectangle([0, 0, W - 1, H - 1], outline=(227, 221, 210), width=2)
    return canvas


def main() -> None:
    save_png(rounded(emblem(1.10), 512), "dawith-ci.png")
    save_png(rounded(emblem(1.85, 1.10), 192), "favicon-192.png")
    save_png(rounded(emblem(1.85, 1.10), 32), "favicon-32.png")
    save_png(rounded(emblem(1.45), 180, 0.22), "apple-touch-icon.png")
    og = og_image()
    path = ASSETS / "og.png"
    og.save(path, "PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size // 1024}KB, {og.size[0]}x{og.size[1]})")


if __name__ == "__main__":
    main()
