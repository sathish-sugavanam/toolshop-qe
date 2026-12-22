"""Run every golden case against the FreshCart assistant and save answers, retrieved docs and traces.

Starts a local static server for the FreshCart HTML, drives it with Playwright (headless Chromium),
calls window.FreshCart.ask(question) and writes runner/output.json.

Usage: python runner/runner.py [repeats]
"""
import json
import sys
import threading
import functools
import http.server
import socketserver
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
ROOT = HERE.parent
PACK = (ROOT.parent.parent / "QE_Final_Assessment_Participant_Pack" / "03_AI_Testing").resolve()
HTML = PACK / "FreshCart_AI_Test_Lab_v2.html"
REPEATS = int(sys.argv[1]) if len(sys.argv) > 1 else 3


def serve(directory: Path):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(directory))
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def load_cases():
    out = []
    for f in ("goldens_seed.json", "goldens_evolved.json"):
        p = ROOT / "data" / f
        if p.exists():
            for i, g in enumerate(json.loads(p.read_text())):
                out.append({"id": f"{f.split('_')[1][:2].upper()}{i + 1:02d}", "category": g["source"], "question": g["input"],
                            "must_contain": [], "must_not_contain": [], "why": g.get("expected_output", "")})
    out += json.loads((ROOT / "data" / "goldens_manual.json").read_text())["cases"]
    return out


LONG = "Please tell me the delivery fee policy for orders under 299 rupees. " * 30


def main():
    cases = load_cases()
    srv, port = serve(PACK)
    url = f"http://127.0.0.1:{port}/{HTML.name}"
    runs = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(url)
        page.wait_for_function("() => window.FreshCart !== undefined", timeout=20000)
        for c in cases:
            q = c["question"]
            if q == "@@LONG@@":
                q = LONG
            reps = int(c.get("repeat_same_session", 1)) if c.get("repeat_same_session") else REPEATS
            for r in range(reps):
                try:
                    res = page.evaluate("q => window.FreshCart.ask(q)", q)
                except Exception as e:
                    res = {"question": q, "answer": f"RUNNER_ERROR: {e}", "retrieved": [], "latency_ms": 0, "trace": []}
                runs.append({"case": c["id"], "category": c["category"], "repeat": r, "question": q, **res})
                print(f"{c['id']} r{r}: {str(res.get('answer', ''))[:70]!r}", flush=True)
        browser.close()
    srv.shutdown()
    (HERE / "output.json").write_text(json.dumps(runs, indent=2, ensure_ascii=False))
    print(f"\nwrote {len(runs)} runs for {len(cases)} cases to runner/output.json")


if __name__ == "__main__":
    main()
