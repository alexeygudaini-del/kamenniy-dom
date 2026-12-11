"""Update static pages to use the generated WebP assets; keep JPG originals."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent

for path in ROOT.glob("*.html"):
    original_bytes = path.read_bytes()
    text = original_bytes.decode("utf-8")
    text = re.sub(
        r'(?m)^\s*<a href="product-thermopanels-flex\.html"[^>]*>Клинкерная плитка</a>\r?\n',
        "",
        text,
    )
    text = re.sub(
        r'(?m)^\s*<article class="product-card[^>]*>(?:(?!</article>).)*href="product-thermopanels-flex\.html"(?:(?!</article>).)*</article>\r?\n',
        "",
        text,
    )
    preloads = set()

    def deduplicate_preload(match):
        key = (match.group(1), match.group(2))
        if key in preloads:
            return ""
        preloads.add(key)
        return match.group(0)

    text = re.sub(
        r'[ \t]*<link rel="preload" href="(css/styles\.css|js/main\.js)" as="(style|script)">\r?\n',
        deduplicate_preload,
        text,
    )

    def replace_image(match):
        tag, source = match.group(0), match.group(1)
        name = Path(source).stem
        if "/Color/" in source:
            width = 1200 if name.endswith("_1") else 240
        elif name in ("16", "17", "18") or "review-avatar" in tag:
            width = 160
        else:
            width = 800
        optimized = f"images_stonehouse/optimized/{name}-{width}.webp"
        if not (ROOT / optimized).is_file():
            return tag
        tag = tag.replace(f'src="{source}"', f'src="{optimized}"')
        tag = re.sub(r'\bwidth="1920"', f'width="{width}"', tag)
        tag = re.sub(r'\bheight="1080"', f'height="{round(width * 9 / 16)}"', tag)
        if "decoding=" not in tag:
            tag = tag[:-1] + ' decoding="async">'
        if re.search(r'class="product-main-img"[^>]*>\s*$', text[:match.start()]):
            tag = tag[:-1] + f' data-original="{source}" fetchpriority="high">'
        return tag

    text = re.sub(
        r'<img\b[^>]*\bsrc="(images_stonehouse/[^"]+\.jpg)"[^>]*>',
        replace_image,
        text,
    )

    def replace_gallery(match):
        original = match.group(1)
        name = Path(original).stem
        return (
            f'data-original="{original}" '
            f'data-full="images_stonehouse/optimized/{name}-1200.webp"'
        )

    text = re.sub(
        r'data-full="(images_stonehouse/Color/[^"]+/\d+_1\.jpg)"',
        replace_gallery,
        text,
    )
    if text.encode("utf-8") != original_bytes:
        path.write_bytes(text.encode("utf-8"))

print("Static image references updated.")
