"""Check that typing is uneven and that the subline waits for the last character."""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _harness import open_app, run  # noqa: E402


def check(pw, port: int) -> dict:
    browser, page = open_app(pw, port)
    rep: dict = {}

    counts = []
    for step in range(19):
        t = 0.02 + step * 0.04
        page.evaluate(f"window.__setTimeline({t})")
        page.wait_for_timeout(60)
        counts.append(len(page.eval_on_selector(".car-headline", "el => el.textContent")))
    steps = [counts[i + 1] - counts[i] for i in range(len(counts) - 1)]
    rep["per_step_chars"] = steps
    rep["distinct_steps"] = len(set(steps))
    rep["uneven"] = rep["distinct_steps"] >= 2

    overlap = []
    for t in (0.66, 0.70, 0.72, 0.74, 0.80, 0.88):
        page.evaluate(f"window.__setTimeline({t})")
        page.wait_for_timeout(90)
        overlap.append({
            "t": t,
            "chars": len(page.eval_on_selector(".car-headline", "el => el.textContent")),
            "sub_opacity": round(float(page.eval_on_selector(".car-sub", "el => getComputedStyle(el).opacity")), 2),
            "caret": page.eval_on_selector_all(".car-caret", "e => e.length"),
        })
    rep["timeline"] = overlap
    # the subline must be invisible until the headline is complete
    total = max(row["chars"] for row in overlap)
    rep["subline_waits"] = all(row["sub_opacity"] == 0 for row in overlap if row["chars"] < total)
    browser.close()
    return rep


if __name__ == "__main__":
    run(check)
