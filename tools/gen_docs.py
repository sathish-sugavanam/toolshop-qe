"""Generate docs from the latest Playwright run (reports/results.json) and tools/bugs.py.

Usage: python tools/gen_docs.py            (Markdown + CSV)
       python tools/gen_docs.py --xlsx     (also the Excel workbook; needs openpyxl)
"""
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bugs import B, BY_ID  # noqa: E402

STORY = [
    (r"lockout", "US3370 Locked user"),
    (r"E2E|checkout|Checkout", "US3411 Login in checkout"),
    (r"attachments", "US6100 Contact upload"),
    (r"Contact", "US3424 Contact form"),
    (r"forgot and change password", "US3206 Password security"),
    (r"Registration", "Brief: registration rules"),
    (r"Auth: login|Login", "US3370 Login"),
    (r"Payment", "US3207 Payment (basic methods)"),
    (r"Invoices|Cart", "Brief: totals and invoices"),
    (r"Catalog|Search", "Brief: search, sort, filter"),
    (r"Users|Profile|profile", "Brief: customer privacy"),
    (r"Admin", "Brief: admin-only actions"),
    (r"Favorites|favorites", "Feature list: Favorites"),
    (r"Server hygiene", "Brief: security"),
    (r"Site-wide", "Feature list: navigation and text"),
]
NEG = re.compile(r"\b(cannot|rejected|reject|not |invalid|wrong|missing|anonymous|without|unknown|no error|only real|never)\b", re.I)
BOUND = re.compile(r"boundary|exactly|251|one day short|9 characters|turns 18|more than 10", re.I)

MANUAL = [
    ("Checkout", "Verify the whole checkout wizard can be completed with the keyboard only", "Brief: accessibility", "Not run"),
    ("Accessibility", "Verify login, checkout and quantity fields have labels a screen reader announces", "Brief: accessibility", "Not run"),
    ("Accessibility", "Verify product images have alt text", "Brief: accessibility", "Not run"),
    ("Catalog", "Verify the price range slider limits the list to the chosen minimum and maximum", "Brief: search, sort, filter", "Not run"),
    ("Invoices", "Verify an order confirmation email is received after checkout", "Brief: checkout", "Not run (mail not reachable on hosted app)"),
    ("Language", "Verify the Chinese UI language and Big5-HKSCS charset (US3203)", "US3203", "Not testable here (not deployed)"),
    ("Payment", "Verify China Pay is selectable for users in China and pays via XBO-China-Pay-SD0923 (US3207)", "US3207", "Not testable here (not deployed)"),
    ("Registration", "Verify registration and login with a Google or GitHub account (US3288, US6110)", "US3288 / US6110", "Not testable here (no social sign-in)"),
    ("Admin", "Verify an admin can disable and enable a user and the user sees 'Account disabled' (US6120)", "US6120", "Not testable here (no UI or API toggle found)"),
    ("Security", "Verify the vulnerable Auth library is replaced (US3490) and the ORM is upgraded (US5003)", "US3490 / US5003", "Not testable here (internal changes)"),
]


def feature_of(suite_titles):
    t = suite_titles[0] if suite_titles else "General"
    t = re.sub(r"\s*\(user-facing\)", "", t).split(":")[0].strip()
    return {"E2E": "Checkout (end to end)", "Server hygiene": "Security hygiene", "Admin functions": "Admin functions",
            "Invoices and checkout": "Invoices and checkout", "Profile and header": "Account",
            "Site-wide text and contact": "Navigation and text", "Contact form": "Contact"}.get(t, t)


def story_of(file, suites, title):
    blob = " ".join(suites) + " " + title
    for pat, s in STORY:
        if re.search(pat, blob):
            return s
    return "Brief: business rules"


def collect():
    data = json.load(open(ROOT / "reports" / "results.json"))
    rows = []

    def walk(suite, chain):
        here = chain + ([suite["title"]] if suite.get("title") and not suite["title"].endswith(".ts") else [])
        for sp in suite.get("specs", []):
            for t in sp["tests"]:
                res = t["results"][-1]
                rows.append(dict(
                    file=sp["file"], suites=here, title=sp["title"], project=t["projectName"],
                    status="Pass" if res["status"] == "passed" else "Fail",
                    bugs=re.findall(r"BUG-\d+", sp["title"]),
                ))
        for c in suite.get("suites", []):
            walk(c, here)

    for s in data["suites"]:
        walk(s, [])
    return rows


def bug_for(bug_id):
    for b in B:
        if bug_id in b["tests"]:
            return b
    return None


def build_cases(rows):
    cases = []
    for i, r in enumerate(sorted(rows, key=lambda x: (feature_of(x["suites"]), x["project"] != "api", x["title"])), 1):
        clean = re.sub(r"^\[BUG-\d+\]\s*", "", r["title"])
        b = bug_for(r["bugs"][0]) if r["bugs"] else None
        typ = "Boundary" if BOUND.search(clean) else ("Negative" if NEG.search(clean) else "Positive")
        pri = b["pri"] if b else ("P1" if re.search(r"E2E|log in|checkout|invoice", clean + " ".join(r["suites"]), re.I) else "P2")
        cases.append(dict(
            id=f"TC-{i:03d}", feature=feature_of(r["suites"]), story=story_of(r["file"], r["suites"], clean),
            desc=clean, type=typ, pri=pri, layer="API" if r["project"] == "api" else "UI", automated="Yes",
            status=r["status"], bug=(b["id"] if b else ""), spec=r["file"],
            actual=("As expected" if r["status"] == "Pass" else (b["actual"] if b else "See report")),
        ))
    n = len(cases)
    for j, (feat, desc, story, status) in enumerate(MANUAL, 1):
        cases.append(dict(id=f"TC-{n + j:03d}", feature=feat, story=story, desc=desc, type="Positive", pri="P2",
                          layer="Manual", automated="No", status=status, bug="", spec="", actual=status))
    return cases


def write_cases_md(cases):
    out = ["# Functional test cases", "",
           "Generated from the latest run. Feature on the left, one line per test. "
           "Layer: API (main), UI (lean), Manual. Status Fail means a known bug (see bug column).", ""]
    for feat in dict.fromkeys(c["feature"] for c in cases):
        out += [f"## {feat}", "", "| ID | Test description | Story or rule | Type | Layer | Status | Bug |", "|---|---|---|---|---|---|---|"]
        for c in cases:
            if c["feature"] == feat:
                out.append(f"| {c['id']} | {c['desc']} | {c['story']} | {c['type']} | {c['layer']} | {c['status']} | {c['bug']} |")
        out.append("")
    (ROOT / "docs" / "02_Functional_Test_Cases.md").write_text("\n".join(out))
    with open(ROOT / "docs" / "02_Functional_Test_Cases.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["ID", "Feature", "Test description", "Story or rule", "Type", "Priority", "Layer", "Automated", "Status", "Bug", "Spec"])
        for c in cases:
            w.writerow([c["id"], c["feature"], c["desc"], c["story"], c["type"], c["pri"], c["layer"], c["automated"], c["status"], c["bug"], c["spec"]])


def ranked():
    return sorted(B, key=lambda b: b["fix"])


def write_bugs_md():
    rk = ranked()
    stops = [b for b in rk if b["stop"]]
    out = ["# Bug report", "",
           f"{len(B)} bugs logged ({len(stops)} showstoppers). Severity follows the brief: Critical = money, security, data breach, or customers cannot buy. "
           "Showstopper = blocks release. Fix-first rank is the order I would fix them in.", "",
           "## Fix-first order", "",
           "1. **Money (BUG-014, 015, 016):** the client sets prices and totals. Direct revenue loss, trivial to exploit.",
           "2. **Authentication bypass (BUG-008):** SQL injection gives admin access, which makes every other control moot.",
           "3. **Access control (BUG-004 to 007, 009, 011, 012):** customer data and admin actions open to anyone.",
           "4. **Credentials (BUG-002, 026) and lockout (BUG-022):** plain text passwords, broken password change, customers locked out after one typo.",
           "5. **Checkout and conversion (BUG-049, 047, 048, 051, 059):** customers can still buy but trust and conversion suffer.",
           "6. **Everything else by severity, then cosmetics last.**", "",
           "## Bugs", "",
           "| Rank | ID | Title | Area | Severity | Priority | Showstopper | Automated test |", "|---|---|---|---|---|---|---|---|"]
    for i, b in enumerate(rk, 1):
        out.append(f"| {i} | {b['id']} | {b['title']} | {b['area']} | {b['sev']} | {b['pri']} | {'YES' if b['stop'] else 'no'} | {', '.join(b['tests'])} |")
    out += ["", "## Details", ""]
    for i, b in enumerate(rk, 1):
        out += [f"### {b['id']} {b['title']}", f"Severity {b['sev']}, priority {b['pri']}, showstopper: {'yes' if b['stop'] else 'no'}, fix-first rank {i}.", "",
                f"- Steps: {b['steps']}", f"- Expected: {b['expected']}", f"- Actual: {b['actual']}",
                f"- Automated: {', '.join(b['tests'])} (tag @known-bug, fails until fixed)", ""]
    (ROOT / "docs" / "03_Bug_Report.md").write_text("\n".join(out))


def write_xlsx(cases):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    wb = Workbook()
    ws = wb.active
    ws.title = "Functional Test Cases"
    head = ["ID", "Feature", "User story / rule", "Test description", "Type", "Priority", "Preconditions", "Steps", "Expected result",
            "Actual result", "Status", "Bug ID", "Automated", "Layer", "Spec file"]
    ws.append(head)
    for c in cases:
        pre = "Fresh customer registered by the test" if c["layer"] != "Manual" else "Test account from the brief"
        steps = "See automated test (spec file and title)" if c["layer"] != "Manual" else "Manual: follow the description"
        ws.append([c["id"], c["feature"], c["story"], c["desc"], c["type"], c["pri"], pre, steps, c["desc"].replace("Verify ", "").replace("if ", "", 1),
                   c["actual"], c["status"], c["bug"], c["automated"], c["layer"], c["spec"]])
    ws2 = wb.create_sheet("Bug Report")
    h2 = ["Fix-first rank", "Bug ID", "Title", "Area", "Severity", "Priority", "Showstopper", "Steps to reproduce", "Expected", "Actual", "Automated test IDs", "Why this rank"]
    ws2.append(h2)
    why = {1: "Money: client controls price", 2: "Money: total not checked", 3: "Money: negative quantity", 4: "Auth bypass"}
    for i, b in enumerate(ranked(), 1):
        reason = ("Showstopper: " + b["area"] + " " + b["sev"].lower()) if b["stop"] else (b["sev"] + " " + b["pri"] + ", not a blocker")
        ws2.append([i, b["id"], b["title"], b["area"], b["sev"], b["pri"], "YES" if b["stop"] else "no", b["steps"], b["expected"], b["actual"],
                    ", ".join(b["tests"]), why.get(i, reason)])
    fill = PatternFill("solid", fgColor="DDDDDD")
    red = PatternFill("solid", fgColor="F8CBAD")
    for w, widths in ((ws, [9, 16, 24, 60, 10, 9, 26, 30, 50, 40, 9, 10, 10, 8, 30]), (ws2, [8, 10, 50, 16, 10, 9, 11, 60, 36, 40, 22, 30])):
        for cell in w[1]:
            cell.font = Font(bold=True)
            cell.fill = fill
        for idx, wd in enumerate(widths, 1):
            w.column_dimensions[chr(64 + idx)].width = wd
        for row in w.iter_rows(min_row=2):
            for cell in row:
                cell.alignment = Alignment(wrap_text=True, vertical="top")
        w.freeze_panes = "A2"
        w.auto_filter.ref = w.dimensions
    for row in ws2.iter_rows(min_row=2):
        if row[6].value == "YES":
            row[6].fill = red
            row[4].fill = red
    out = ROOT / "docs" / "02_Test_Cases_and_Bugs.xlsx"
    wb.save(out)
    print("wrote", out)


if __name__ == "__main__":
    cases = build_cases(collect())
    write_cases_md(cases)
    write_bugs_md()
    if "--xlsx" in sys.argv:
        write_xlsx(cases)
    fails = [c for c in cases if c["status"] == "Fail"]
    print(f"cases {len(cases)} (auto {sum(c['automated'] == 'Yes' for c in cases)}), failing {len(fails)}, bugs {len(B)}, showstoppers {sum(b['stop'] for b in B)}")
    covered = {t for b in B for t in b["tests"]}
    in_tests = {x for r in collect() for x in r["bugs"]}
    print("bug ids in tests but not in register:", sorted(in_tests - covered))
    print("register ids with no test:", sorted(covered - in_tests))
