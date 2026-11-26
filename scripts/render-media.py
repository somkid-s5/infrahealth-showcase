"""Render the showcase movie and social card from captured mock UI using FFmpeg."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

MEDIA = Path(__file__).resolve().parents[1] / "media"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FONT_DIR = Path.home().anchor + "Windows/Fonts/"
SCENES = [
    (5, "InfraHealth", "A Windows console for your morning infrastructure checks.", None),
    (13, "Morning Run", "See the latest results and where to focus first.", "dashboard"),
    (14, "Systems", "Review individual targets and drill into findings.", "systems"),
    (13, "History", "Revisit a previous run and review its results.", "history"),
    (7, "Run it on your own systems", "Install on Windows and configure your first target.", None),
]


def font(size, bold=False):
    try:
        return ImageFont.truetype(FONT_DIR + ("segoeuib.ttf" if bold else "segoeui.ttf"), size)
    except OSError:
        return ImageFont.truetype("DejaVuSans.ttf", size)


def canvas(width, height):
    image = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(image)
    for line in range(height):
        ratio = line / height
        draw.line((0, line, width, line), fill=(int(27 - 11 * ratio), int(49 - 29 * ratio), int(39 - 18 * ratio)))
    return image


def place_ui(image, name, box):
    with Image.open(MEDIA / f"{name}.webp") as source:
        source.thumbnail((box[2], box[3]), Image.Resampling.LANCZOS)
        x, y = box[:2]
        draw = ImageDraw.Draw(image)
        draw.rounded_rectangle((x-5, y-5, x+source.width+5, y+source.height+5), radius=14, fill="#34443e", outline="#628170")
        image.paste(source, (x, y))


def draw_slide(title, description, screenshot, destination):
    image = canvas(1920, 1080)
    draw = ImageDraw.Draw(image)
    draw.text((80, 70), "INFRAHEALTH   /   PUBLIC EDITION", font=font(23, True), fill="#b0d5c1")
    draw.line((80, 120, 1840, 120), fill="#628170", width=1)
    if screenshot:
        place_ui(image, screenshot, (618, 148, 1230, 824))
        draw.text((80, 370), title, font=font(53, True), fill="#cbf86e")
        words = description.split()
        line = ""
        y = 455
        for word in words:
            candidate = f"{line} {word}".strip()
            if draw.textlength(candidate, font=font(33)) > 455:
                draw.text((80, y), line, font=font(33), fill="#eef5ed")
                y += 44
                line = word
            else:
                line = candidate
        draw.text((80, y), line, font=font(33), fill="#eef5ed")
        draw.text((80, 985), "SIMULATED DATA", font=font(20, True), fill="#b0d5c1")
    else:
        draw.text((960, 445), title, font=font(100, True), fill="#cbf86e", anchor="mm")
        draw.text((960, 590), description, font=font(38), fill="#eef5ed", anchor="mm")
    image.save(destination)


def timestamp(seconds):
    minutes, seconds = divmod(seconds, 60)
    return f"00:{minutes:02d}:{seconds:02d}.000"


def encode_slide(still, seconds, destination):
    frames = seconds * 30
    zoom = "1.0+0.022*on/" + str(frames)
    subprocess.run([
        FFMPEG, "-v", "error", "-y", "-i", str(still), "-vf",
        f"zoompan=z='{zoom}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={frames}:s=1920x1080:fps=30,"
        f"fade=t=in:d=0.28,fade=t=out:st={seconds - 0.28}:d=0.28",
        "-frames:v", str(frames), "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-preset", "veryfast", "-crf", "22", "-movflags", "+faststart", str(destination),
    ], check=True)


def main():
    for seconds, title, description, screenshot in SCENES:
        if screenshot:
            png = MEDIA / f"{screenshot}.png"
            if png.exists():
                with Image.open(png) as image:
                    image.save(MEDIA / f"{screenshot}.webp", quality=92)

    social = canvas(1280, 640)
    place_ui(social, "dashboard", (480, 55, 740, 530))
    draw = ImageDraw.Draw(social)
    draw.text((54, 154), "INFRAHEALTH", font=font(25, True), fill="#a7e0cb")
    draw.text((52, 221), "Start with a\nclear picture.", font=font(55, True), fill="#cbf86e", spacing=-3)
    draw.text((54, 454), "Public Edition for Windows", font=font(24), fill="#eef5ed")
    social.save(MEDIA / "social-preview.png", optimize=True)

    with TemporaryDirectory() as temporary:
        folder = Path(temporary)
        captions = ["WEBVTT", ""]
        parts = []
        elapsed = 0
        for index, (seconds, title, description, screenshot) in enumerate(SCENES):
            still = folder / f"{index}.png"
            part = folder / f"{index}.mp4"
            draw_slide(title, description, screenshot, still)
            encode_slide(still, seconds, part)
            if screenshot:
                encode_slide(still, 8, MEDIA / f"{screenshot}-clip.mp4")
            parts.append(f"file '{part.as_posix()}'")
            captions.extend((f"{timestamp(elapsed)} --> {timestamp(elapsed + seconds)}", f"{title}. {description}", ""))
            elapsed += seconds
        manifest = folder / "concat.txt"
        manifest.write_text("\n".join(parts), encoding="utf-8")
        subprocess.run([FFMPEG, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(manifest),
                        "-c", "copy", "-movflags", "+faststart", str(MEDIA / "walkthrough.mp4")], check=True)
        (MEDIA / "walkthrough.vtt").write_text("\n".join(captions), encoding="utf-8")


if __name__ == "__main__":
    main()
