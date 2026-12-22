
import re
import base64
from pathlib import Path

html_file = Path("integra-impact.html")
output_folder = Path("integra-impact-extracted")
images_folder = output_folder / "images"

output_folder.mkdir(exist_ok=True)
images_folder.mkdir(exist_ok=True)

html = html_file.read_text(encoding="utf-8")

pattern = re.compile(
    r'data:image/([\w.+-]+);base64,([A-Za-z0-9+/=\s]+)'
)

image_map = {}

def extract(match):
    extension = match.group(1).lower()
    data = re.sub(r'\s+', '', match.group(2))

    if data not in image_map:
        image_number = len(image_map) + 1

        extension = "jpg" if extension in ("jpeg", "pjpeg") else extension
        filename = f"image-{image_number:03d}.{extension}"

        image_bytes = base64.b64decode(data)

        (images_folder / filename).write_bytes(image_bytes)

        image_map[data] = f"images/{filename}"

    return image_map[data]

updated_html = pattern.sub(extract, html)

(output_folder / "index.html").write_text(
    updated_html, encoding="utf-8"
)

print(f"Extracted {len(image_map)} unique images.")
print(f"Your new website is in: {output_folder}")
