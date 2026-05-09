from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parent
S = 3
W, H = 390, 844

FONT_REG = "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"
FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def c(hex_color):
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i:i + 2], 16) for i in (0, 2, 4))


def font(size, bold=False):
    path = FONT_BOLD if bold else FONT_REG
    try:
        return ImageFont.truetype(path, size * S)
    except OSError:
        return ImageFont.load_default()


def xy(v):
    return int(round(v * S))


def box(x0, y0, x1, y1):
    return tuple(xy(v) for v in (x0, y0, x1, y1))


def rgba(hex_color, alpha=255):
    return c(hex_color) + (alpha,)


def blend(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def vertical_gradient(size, top, bottom):
    img = Image.new("RGBA", size, top)
    px = img.load()
    for y in range(size[1]):
        t = y / max(1, size[1] - 1)
        col = blend(top[:3], bottom[:3], t) + (int(top[3] + (bottom[3] - top[3]) * t),)
        for x in range(size[0]):
            px[x, y] = col
    return img


def overlay_gradient(img, y0, y1, top_alpha, bottom_alpha):
    h = xy(y1 - y0)
    grad = vertical_gradient((img.width, h), (3, 7, 12, top_alpha), (3, 7, 12, bottom_alpha))
    img.alpha_composite(grad, (0, xy(y0)))


def make_phone_bg():
    return Image.new("RGBA", (W * S, H * S), rgba("#03070c"))


def draw_logo(d, x, y):
    heights = [6, 12, 17, 10, 6]
    for i, h in enumerate(heights):
        d.rounded_rectangle(box(x + i * 5, y + (17 - h) / 2, x + i * 5 + 3, y + (17 + h) / 2), radius=xy(3), fill=rgba("#5d74ff"))


def draw_spark(d, cx, cy):
    d.ellipse(box(cx - 11, cy - 11, cx + 11, cy + 11), fill=(255, 255, 255, 18), outline=(255, 255, 255, 34), width=xy(1))
    d.line([xy(cx), xy(cy - 6), xy(cx), xy(cy + 6)], fill=(255, 255, 255, 220), width=xy(2))
    d.line([xy(cx - 6), xy(cy), xy(cx + 6), xy(cy)], fill=(255, 255, 255, 220), width=xy(2))


def draw_brand(d):
    draw_logo(d, 21, 26)
    d.text((xy(52), xy(22)), "AI SPOTs", font=font(13, True), fill=rgba("#f6f8fb"))
    draw_spark(d, 366, 31)


def draw_mountain_cover(img, variant=0):
    d = ImageDraw.Draw(img, "RGBA")
    grad = vertical_gradient(img.size, rgba("#172536"), rgba("#050910"))
    img.alpha_composite(grad)
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    gd.ellipse(box(190, 80, 410, 300), fill=(255, 151, 87, 74 if variant != 2 else 40))
    gd.ellipse(box(-80, 0, 160, 220), fill=(93, 116, 255, 28))
    glow = glow.filter(ImageFilter.GaussianBlur(xy(34)))
    img.alpha_composite(glow)
    base_y = 375 if variant != 2 else 330
    palettes = [
        ["#1b2230", "#314052", "#d2874b", "#7d4828", "#f4a15c"],
        ["#101722", "#263849", "#526477", "#1d2631", "#9fb1bf"],
        ["#1f2638", "#5a6283", "#e1a16f", "#c57d52", "#f2b483"],
    ][variant % 3]
    polys = [
        [(0, base_y + 60), (64, base_y - 52), (130, base_y + 70)],
        [(78, base_y + 60), (167, base_y - 80), (260, base_y + 62)],
        [(170, base_y + 65), (252, base_y - 42), (360, base_y + 76)],
        [(265, base_y + 60), (338, base_y - 90), (430, base_y + 72)],
        [(-40, base_y + 92), (95, base_y + 8), (230, base_y + 105)],
    ]
    for i, p in enumerate(polys):
        d.polygon([(xy(x), xy(y)) for x, y in p], fill=rgba(palettes[i % len(palettes)], 230))
    snow = [
        [(146, base_y - 48), (167, base_y - 80), (186, base_y - 48), (170, base_y - 58)],
        [(319, base_y - 52), (338, base_y - 90), (358, base_y - 50), (341, base_y - 64)],
    ]
    for p in snow:
        d.polygon([(xy(x), xy(y)) for x, y in p], fill=(255, 214, 184, 180))
    overlay_gradient(img, 0, 190, 120, 0)
    overlay_gradient(img, 410, 844, 0, 252)


def draw_wave(d, x, y, w=150, color=(255, 255, 255, 145)):
    count = int(w / 5)
    for i in range(count):
        h = [5, 12, 7, 17, 9, 4, 14][i % 7]
        d.rounded_rectangle(box(x + i * 5, y - h / 2, x + i * 5 + 2, y + h / 2), radius=xy(2), fill=color)


def draw_tabbar(d, active):
    d.rectangle(box(0, 762, 390, 844), fill=(3, 7, 12, 226))
    d.line([xy(0), xy(762), xy(390), xy(762)], fill=(255, 255, 255, 16), width=xy(1))
    items = [("◆", "Today", 128), ("○", "Archive", 272)]
    for key, label, x in items:
        on = label.lower() == active
        color = rgba("#ffffff" if on else "#697483")
        d.ellipse(box(x - 11, 778, x + 11, 800), fill=(255, 255, 255, 26 if on else 0), outline=color, width=xy(1))
        d.text((xy(x - 4), xy(780)), key, font=font(8, True), fill=color)
        d.text((xy(x - 18), xy(806)), label, font=font(10, True), fill=color)


def draw_avatars(d, x, y, n=3):
    cols = ["#f2a37c", "#77d9ff", "#9d7bff"]
    for i in range(n):
        dx = x + i * 15
        d.ellipse(box(dx, y, dx + 20, y + 20), fill=rgba(cols[i % 3]), outline=(255, 255, 255, 150), width=xy(1))


def draw_today(path):
    img = make_phone_bg()
    draw_mountain_cover(img, 0)
    d = ImageDraw.Draw(img, "RGBA")
    draw_brand(d)
    d.text((xy(20), xy(464)), "AI Agents Are\nReshaping Work", font=font(30, True), fill=rgba("#f6f8fb"), spacing=xy(4))
    summary = "OpenAI launches new tools for building\nand deploying AI agents. Companies are\naccelerating adoption, and work is evolving."
    d.text((xy(20), xy(544)), summary, font=font(12), fill=rgba("#cbd2dc"), spacing=xy(4))
    d.ellipse(box(20, 640, 62, 682), fill=rgba("#ffffff"))
    d.polygon([(xy(37), xy(651)), (xy(37), xy(671)), (xy(52), xy(661))], fill=rgba("#050910"))
    draw_wave(d, 78, 661, 158)
    d.text((xy(338), xy(653)), "04:32", font=font(11, True), fill=rgba("#ffffff"))
    draw_avatars(d, 20, 704, 3)
    d.text((xy(78), xy(706)), "Echo · Nova", font=font(11), fill=rgba("#b8c0cc"))
    d.text((xy(356), xy(700)), "♡", font=font(22), fill=rgba("#f6f8fb"))
    d.rounded_rectangle(box(156, 742, 234, 744), radius=xy(2), fill=(255, 255, 255, 60))
    d.rounded_rectangle(box(156, 742, 192, 744), radius=xy(2), fill=(255, 255, 255, 230))
    draw_tabbar(d, "today")
    img.save(path)


def topic_row(d, y, title, sub, dur, color="normal"):
    thumb_cols = {
        "normal": ("#51647b", "#d47b45"),
        "alt": ("#7b62ff", "#f0c7a2"),
        "cyan": ("#71daf7", "#0d2438"),
    }[color]
    d.rounded_rectangle(box(20, y, 72, y + 52), radius=xy(12), fill=rgba(thumb_cols[0]))
    d.rounded_rectangle(box(20, y, 72, y + 52), radius=xy(12), outline=(255, 255, 255, 22), width=xy(1))
    d.polygon([(xy(20), xy(y + 52)), (xy(72), xy(y + 14)), (xy(72), xy(y + 52))], fill=rgba(thumb_cols[1], 170))
    d.text((xy(84), xy(y + 3)), title, font=font(12, True), fill=rgba("#f6f8fb"), spacing=xy(2))
    d.text((xy(84), xy(y + 36)), sub, font=font(10), fill=rgba("#697483"))
    d.text((xy(312), xy(y + 18)), dur, font=font(10, True), fill=rgba("#b8c0cc"))
    d.ellipse(box(356, y + 15, 379, y + 38), outline=(255, 255, 255, 65), width=xy(1))
    d.polygon([(xy(365), xy(y + 21)), (xy(365), xy(y + 32)), (xy(373), xy(y + 26.5))], fill=rgba("#ffffff"))
    d.line([xy(20), xy(y + 64), xy(370), xy(y + 64)], fill=(255, 255, 255, 13), width=xy(1))


def draw_archive(path):
    img = make_phone_bg()
    d = ImageDraw.Draw(img, "RGBA")
    img.alpha_composite(vertical_gradient(img.size, rgba("#060b13"), rgba("#03070c")))
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    gd.ellipse(box(90, -110, 320, 120), fill=(93, 116, 255, 38))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(xy(34))))
    draw_brand(d)
    d.text((xy(20), xy(86)), "Archive", font=font(29, True), fill=rgba("#f6f8fb"))
    d.rounded_rectangle(box(20, 138, 370, 180), radius=xy(15), fill=(255, 255, 255, 14))
    d.text((xy(36), xy(150)), "⌕ 搜索标题、来源或关键词", font=font(12), fill=rgba("#697483"))
    d.text((xy(20), xy(214)), "May 9, 2026 (3)", font=font(13, True), fill=rgba("#b8c0cc"))
    d.text((xy(354), xy(210)), "⌃", font=font(17), fill=rgba("#b8c0cc"))
    topic_row(d, 244, "AI Agents Are\nReshaping Work", "Echo · News", "04:32", "normal")
    topic_row(d, 326, "Open Source Models\nGo Mainstream", "Chino · Brief", "01:11", "alt")
    topic_row(d, 408, "AI in Healthcare\nBreaks New Ground", "Nova · Analysis", "00:58", "cyan")
    d.text((xy(20), xy(524)), "May 8, 2026 (2)", font=font(13, True), fill=rgba("#b8c0cc"))
    d.text((xy(354), xy(520)), "⌄", font=font(17), fill=rgba("#b8c0cc"))
    topic_row(d, 554, "GPT-5 Rumors\nHeat Up", "Mira · Watch", "02:22", "alt")
    topic_row(d, 636, "Nvidia's Next Move\nAfter Blackwell", "Echo · Market", "03:30", "normal")
    draw_tabbar(d, "archive")
    img.save(path)


def draw_detail(path):
    img = make_phone_bg()
    hero = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw_mountain_cover(hero, 2)
    img.alpha_composite(hero.crop((0, 0, W * S, xy(382))), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse(box(14, 20, 50, 56), fill=(6, 10, 16, 118), outline=(255, 255, 255, 36), width=xy(1))
    d.text((xy(27), xy(20)), "‹", font=font(25), fill=rgba("#ffffff"))
    for x, glyph in [(302, "↗"), (344, "⋯")]:
        d.ellipse(box(x, 20, x + 36, 56), fill=(6, 10, 16, 118), outline=(255, 255, 255, 36), width=xy(1))
        d.text((xy(x + 10), xy(25)), glyph, font=font(15, True), fill=rgba("#ffffff"))
    d.text((xy(20), xy(264)), "AI Agents Are\nReshaping Work", font=font(27, True), fill=rgba("#f6f8fb"), spacing=xy(4))
    draw_avatars(d, 20, 334, 2)
    d.text((xy(62), xy(337)), "Echo · Today · May 9, 2026 · 04:32", font=font(11), fill=rgba("#b8c0cc"))
    d.rounded_rectangle(box(20, 404, 370, 486), radius=xy(18), fill=(255, 255, 255, 14), outline=(255, 255, 255, 22), width=xy(1))
    d.text((xy(36), xy(420)), "播放音频", font=font(11), fill=rgba("#b8c0cc"))
    d.text((xy(302), xy(420)), "01:17 / 04:32", font=font(11), fill=rgba("#b8c0cc"))
    d.ellipse(box(36, 446, 64, 474), fill=rgba("#ffffff"))
    d.rectangle(box(47, 454, 50, 466), fill=rgba("#050910"))
    d.rectangle(box(54, 454, 57, 466), fill=rgba("#050910"))
    draw_wave(d, 78, 460, 188, (255, 255, 255, 138))
    d.text((xy(322), xy(454)), "1.0x", font=font(11), fill=rgba("#b8c0cc"))
    y = 514
    d.text((xy(20), xy(y)), "内容精要", font=font(15, True), fill=rgba("#f6f8fb"))
    d.text((xy(20), xy(y + 30)), "OpenAI launched new tools for building\nand deploying AI agents. Enterprises are\naccelerating adoption, while developers\nnow have a clearer path to production.", font=font(14), fill=rgba("#cbd2dc"), spacing=xy(5))
    y = 642
    d.text((xy(20), xy(y)), "外部链接", font=font(15, True), fill=rgba("#f6f8fb"))
    for i, (ic, title, sub) in enumerate([("▶", "YouTube", "在 YouTube 中打开"), ("X", "X / Twitter", "在 X 应用中打开")]):
        yy = y + 30 + i * 68
        d.rounded_rectangle(box(20, yy, 370, yy + 58), radius=xy(15), fill=(255, 255, 255, 14), outline=(255, 255, 255, 18), width=xy(1))
        d.rounded_rectangle(box(32, yy + 12, 66, yy + 46), radius=xy(11), fill=(93, 116, 255, 36))
        d.text((xy(45 if ic == "▶" else 44), xy(yy + 18)), ic, font=font(12, True), fill=rgba("#ffffff"))
        d.text((xy(78), xy(yy + 13)), title, font=font(13, True), fill=rgba("#f6f8fb"))
        d.text((xy(78), xy(yy + 34)), sub, font=font(11), fill=rgba("#697483"))
        d.text((xy(346), xy(yy + 17)), "›", font=font(20), fill=rgba("#b8c0cc"))
    d.rounded_rectangle(box(14, 706, 376, 832), radius=xy(22), fill=(13, 19, 28, 234), outline=(255, 255, 255, 26), width=xy(1))
    d.text((xy(31), xy(726)), "播放音频", font=font(14, True), fill=rgba("#f6f8fb"))
    d.text((xy(350), xy(724)), "×", font=font(18), fill=rgba("#697483"))
    d.ellipse(box(31, 764, 59, 792), fill=rgba("#ffffff"))
    d.rectangle(box(42, 772, 45, 784), fill=rgba("#050910"))
    d.rectangle(box(49, 772, 52, 784), fill=rgba("#050910"))
    draw_wave(d, 74, 778, 206, (255, 255, 255, 145))
    d.text((xy(324), xy(772)), "04:32", font=font(11), fill=rgba("#b8c0cc"))
    img.save(path)


def shadow_phone(page):
    frame = Image.new("RGBA", (xy(430), xy(884)), (0, 0, 0, 0))
    sh = Image.new("RGBA", frame.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh, "RGBA")
    sd.rounded_rectangle((xy(20), xy(20), xy(410), xy(864)), radius=xy(28), fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(xy(18)))
    frame.alpha_composite(sh)
    frame.alpha_composite(page, (xy(20), xy(20)))
    fd = ImageDraw.Draw(frame, "RGBA")
    fd.rounded_rectangle((xy(20), xy(20), xy(410), xy(864)), radius=xy(28), outline=(255, 255, 255, 28), width=xy(1))
    return frame


def draw_board(path, today_path, archive_path, detail_path):
    bw, bh = 1720 * 2, 1280 * 2
    img = Image.new("RGBA", (bw, bh), rgba("#03070c"))
    d = ImageDraw.Draw(img, "RGBA")
    for x in range(0, bw, 112):
        d.line((x, 0, x, bh), fill=(255, 255, 255, 6), width=1)
    for y in range(0, bh, 112):
        d.line((0, y, bw, y), fill=(255, 255, 255, 4), width=1)
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    gd.ellipse((900, -260, 2500, 760), fill=(93, 116, 255, 32))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    d.text((128, 110), "AI SPOTs · Core Page Mockups", font=ImageFont.truetype(FONT_BOLD, 72), fill=rgba("#f6f8fb"))
    d.text((128, 204), "高清页面确认稿：Today 沉浸卡片、Archive 历史浏览、Detail 深度阅读与音频浮层。", font=ImageFont.truetype(FONT_REG, 32), fill=rgba("#b8c0cc"))
    pages = [Image.open(today_path).convert("RGBA"), Image.open(archive_path).convert("RGBA"), Image.open(detail_path).convert("RGBA")]
    labels = ["01 Today", "02 Archive", "03 Detail"]
    xs = [150, 1030, 1910]
    for x, p, label in zip(xs, pages, labels):
        d.text((x, 320), label, font=ImageFont.truetype(FONT_BOLD, 38), fill=rgba("#f6f8fb"))
        img.alpha_composite(shadow_phone(p), (x - 40, 370))
    cards = [
        ("视觉", "黑色极简、低噪科技感，封面图承载情绪，控件保持轻量。"),
        ("交互", "Today 上下滑切换，Archive 滚动浏览，Detail 深度阅读。"),
        ("音频", "播放状态贯穿卡片、列表、详情和锁屏。"),
        ("MVP", "先确认三大页面，再扩展加载、空、错误、TTS 等细节状态。"),
    ]
    for i, (title, copy) in enumerate(cards):
        x = 128 + i * 790
        d.rounded_rectangle((x, 2258, x + 720, 2438), radius=32, fill=(255, 255, 255, 12), outline=(255, 255, 255, 20), width=2)
        d.text((x + 34, 2290), title, font=ImageFont.truetype(FONT_BOLD, 30), fill=rgba("#f6f8fb"))
        d.text((x + 34, 2340), copy, font=ImageFont.truetype(FONT_REG, 24), fill=rgba("#b8c0cc"))
    img.save(path)


def main():
    today = OUT / "today-page.png"
    archive = OUT / "archive-page.png"
    detail = OUT / "detail-page.png"
    board = OUT / "core-pages-board.png"
    draw_today(today)
    draw_archive(archive)
    draw_detail(detail)
    draw_board(board, today, archive, detail)
    print(today)
    print(archive)
    print(detail)
    print(board)


if __name__ == "__main__":
    main()
