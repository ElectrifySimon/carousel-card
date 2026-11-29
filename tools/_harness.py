"""Shared harness: serve dist over http and open the app in headless chromium.

The temp directory gets a symlink named after the repo slug because
vite.config.ts sets base '/carousel-card/'. If the name is wrong the page
returns 404 and every selector wait times out.
"""
from __future__ import annotations

import functools
import http.server
import json
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[1]
DIST = REPO / "dist"
SLUG = "carousel-card"
OUT = REPO / "tools" / "out"


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):  # noqa: A002 - matches the base signature
        pass


def serve(directory: Path, port: int = 0) -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(_Quiet, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", port), handler)
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, httpd.server_address[1]


def stage() -> tuple[Path, socketserver.TCPServer, int]:
    if not DIST.exists():
        sys.exit("dist is missing, run: npm run build")
    root = Path(tempfile.mkdtemp(prefix="carousel-"))
    (root / SLUG).symlink_to(DIST.resolve(), target_is_directory=True)
    httpd, port = serve(root)
    return root, httpd, port


def open_app(pw, port: int, width: int = 1500, height: int = 950):
    browser = pw.chromium.launch(args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": width, "height": height})
    page.goto(f"http://127.0.0.1:{port}/{SLUG}/", wait_until="load")
    page.evaluate("localStorage.clear()")
    page.reload(wait_until="load")
    page.wait_for_selector(".card.car", timeout=20000)
    page.wait_for_timeout(800)
    return browser, page


def free(page, t: float = 1.0):
    page.evaluate(f"window.__setTimeline({t})")
    page.wait_for_timeout(200)


def sheet_path(page, name: str) -> str:
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / name
    page.query_selector(".sheet").screenshot(path=str(path))
    return str(path)


def grid(page) -> dict:
    return page.evaluate(
        """() => {
          const card = document.querySelector('.card, .card.car').getBoundingClientRect()
          const k = document.querySelector('.car-kicker, .kicker')
          const s = document.querySelector('.car-sub, .take')
          const out = {card: [Math.round(card.width), Math.round(card.height)]}
          if (k) out.kicker_top = Math.round(k.getBoundingClientRect().top - card.top)
          if (s) out.text_bottom_gap = Math.round(card.bottom - s.getBoundingClientRect().bottom)
          const h = document.querySelector('.car-headline')
          if (h) {
            const r = document.createRange(); r.selectNodeContents(h)
            out.headline_left = Math.round(r.getBoundingClientRect().left - card.left)
            out.headline_chars = h.textContent.length
          }
          return out
        }"""
    )


def run(main, port_free: bool = True):
    """Run a check function with a staged server and report JSON."""
    root, httpd, port = stage()
    result = {}
    with sync_playwright() as pw:
        result = main(pw, port)
    httpd.shutdown()
    print(json.dumps(result, indent=1))
    return result


if __name__ == "__main__":
    print(REPO, DIST.exists())
