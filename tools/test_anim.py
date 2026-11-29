"""Export GIF, WebP and MP4 and confirm the files decode with the expected shape.

Needs Pillow for the GIF/WebP checks and ffprobe for the MP4 check. Both are
optional: a missing tool downgrades that assertion to a note.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _harness import OUT, open_app, run  # noqa: E402


def gif_frames(path: Path) -> dict:
    try:
        from PIL import Image
    except ImportError:
        return {"note": "Pillow missing, frames not checked"}
    im = Image.open(path)
    frames = int(getattr(im, "n_frames", 1))
    total = 0
    for frame in range(frames):
        im.seek(frame)
        total += im.info.get("duration", 0)
    return {"frames": frames, "size": list(im.size), "total_ms": total}


def mp4_probe(path: Path) -> dict:
    if not shutil.which("ffprobe"):
        return {"note": "ffprobe missing"}
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=codec_name,width,height,duration,r_frame_rate",
         "-of", "json", str(path)],
        capture_output=True, text=True, check=False,
    )
    return json.loads(out.stdout or "{}")


def check(pw, port: int) -> dict:
    OUT.mkdir(parents=True, exist_ok=True)
    browser, page = open_app(pw, port)
    rep: dict = {"mp4_supported": page.evaluate(
        "() => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E')"
    )}

    page.click("button:has-text('Test animation')")
    page.wait_for_timeout(400)
    rep["mid_replay_chars"] = len(page.eval_on_selector(".car-headline", "el => el.textContent"))
    page.wait_for_timeout(6000)
    rep["final_chars"] = len(page.eval_on_selector(".car-headline", "el => el.textContent"))

    for fmt in ("gif", "webp", "mp4"):
        page.select_option("select.fmt", fmt)
        with page.expect_download(timeout=600000) as dl:
            page.click("button:has-text('Export animated')")
        name = dl.value.suggested_filename
        path = OUT / f"export.{name.rsplit('.', 1)[-1]}"
        dl.value.save_as(str(path))
        entry = {"name": name, "bytes": path.stat().st_size}
        if fmt == "gif":
            entry.update(gif_frames(path))
        elif fmt == "webp":
            entry["frames"] = path.read_bytes().count(b"ANMF")
        else:
            entry.update(mp4_probe(path))
        rep[fmt] = entry
        rep[f"{fmt}_toast"] = page.eval_on_selector(".toast", "el => el.textContent")
    browser.close()
    return rep


if __name__ == "__main__":
    run(check)
