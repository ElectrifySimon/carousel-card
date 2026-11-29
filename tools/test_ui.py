"""Check the three modes, the QR block and the LinkedIn PDF export."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _harness import OUT, free, grid, open_app, run, sheet_path  # noqa: E402


def check(pw, port: int) -> dict:
    browser, page = open_app(pw, port)
    free(page, 1)
    rep: dict = {"bigtext": grid(page), "shots": [sheet_path(page, "bigtext.png")]}

    page.click(".seg button:has-text('Number')")
    page.wait_for_timeout(6200)
    rep["number"] = page.eval_on_selector(".stat__value", "el => el.textContent.trim()")
    rep["shots"].append(sheet_path(page, "number.png"))

    page.click(".seg button:has-text('Chart')")
    page.wait_for_timeout(2400)
    rep["chart_width"] = page.evaluate(
        "() => { const c = document.querySelector('.card').getBoundingClientRect();"
        " const g = document.querySelector('.chart-wrap').getBoundingClientRect();"
        " return [Math.round(c.width), Math.round(g.width)] }"
    )
    rep["shots"].append(sheet_path(page, "chart.png"))

    page.click(".seg button:has-text('Big text')")
    page.wait_for_timeout(1200)
    page.evaluate(
        """() => {
          const key = 'carousel-cards:v1'
          const c = JSON.parse(localStorage.getItem(key))
          c.qrMode = 'link'; c.qrText = 'https://www.irena.org'
          localStorage.setItem(key, JSON.stringify(c))
        }"""
    )
    page.reload(wait_until="load")
    page.wait_for_selector(".card.car", timeout=20000)
    page.wait_for_timeout(2200)
    rep["qr"] = page.eval_on_selector_all(".card .qr img", "e => e.length")

    with page.expect_download(timeout=240000) as dl:
        page.click("button:has-text('PDF for LinkedIn')")
    pdf = OUT / "carousel.pdf"
    dl.value.save_as(str(pdf))
    rep["pdf_bytes"] = pdf.stat().st_size
    rep["toast"] = page.eval_on_selector(".toast", "el => el.textContent")
    browser.close()
    return rep


if __name__ == "__main__":
    run(check)
