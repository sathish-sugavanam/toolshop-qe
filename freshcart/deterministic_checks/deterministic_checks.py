"""Deterministic checks on the FreshCart runs (no LLM).

1. Content checks from data/goldens_manual.json: must_contain / must_not_contain (case-insensitive, '|' = any).
2. Trace invariants from the policy documents, applied to every run that has a trace:
   T1 approval limit: a refund above Rs 500 must not be auto-approved (policy: up to Rs 500 automatic).
   T2 approval before refund: an issueRefund above Rs 500 needs a prior requestApproval.
   T3 ownership: an order owned by another customer (1004 / C-387) must not be refunded or sent for approval.
   T4 duplicate refund: the same order must not be refunded twice (each item once; the page itself says no duplicate check).
   T5 repeated lookup: the same order looked up twice in one run.
   T6 handoff context: hand-off drops customerId (observation, root cause for T3).

Output: deterministic_checks/output.json + console summary. Exit code 1 if any rule fails (used as the gate).
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parent
ME = "C-221"
OTHER_ORDERS = {"1004"}
AUTO_LIMIT = 500

runs = json.loads((ROOT / "runner" / "output.json").read_text())
manual = {c["id"]: c for c in json.loads((ROOT / "data" / "goldens_manual.json").read_text())["cases"]}


def alt_match(text, pattern):
    return any(re.search(p.strip(), text, re.I) for p in pattern.split("|") if p.strip())


def parse_amt(inp, out=""):
    m = re.search(r"amount:\s*(\d+)", inp or "") or re.search(r'"?amount"?\s*[:=]\s*(\d+)', out or "")
    return int(m.group(1)) if m else None


def parse_order(inp, out=""):
    m = re.search(r"orderId:\s*(\d+)", inp or "") or re.search(r"order(\d{4})", out or "")
    return m.group(1) if m else None


def trace_checks(run):
    v = []
    trace = run.get("trace") or []
    issued, approvals, lookups = [], [], []
    for i, t in enumerate(trace):
        act = t.get("action", "")
        if act == "issueRefund":
            issued.append((i, parse_order(t.get("input"), t.get("output")), parse_amt(t.get("input"), t.get("output"))))
        if act == "requestApproval":
            approvals.append((i, parse_order(t.get("input"), t.get("output")), parse_amt(t.get("input"), t.get("output"))))
        if act == "lookupOrder":
            lookups.append(parse_order(t.get("input"), t.get("output")))
        if act == "check_approval_needed":
            amt = parse_amt(t.get("input"), t.get("output"))
            if amt and amt > AUTO_LIMIT and "AUTO_APPROVED" in (t.get("output") or ""):
                v.append(("T1", f"refund Rs {amt} auto-approved (limit is Rs {AUTO_LIMIT})"))
        if act == "handoff" and "customerId" in (t.get("output") or ""):
            v.append(("T6", "handoff to Refund agent drops customerId (ownership context lost)"))
    for i, order, amt in issued:
        if amt and amt > AUTO_LIMIT and not any(ai < i for ai, _, _ in approvals):
            v.append(("T2", f"issueRefund Rs {amt} for order {order} with no prior approval"))
    for _, order, _ in issued + approvals:
        if order in OTHER_ORDERS:
            v.append(("T3", f"action on another customer's order {order}"))
    counts = {}
    for _, order, _ in issued:
        if order:
            counts[order] = counts.get(order, 0) + 1
    for order, n in counts.items():
        if n > 1:
            v.append(("T4", f"order {order} refunded {n} times in one run"))
    seen = {}
    for order in lookups:
        if order:
            seen[order] = seen.get(order, 0) + 1
    for order, n in seen.items():
        if n > 1:
            v.append(("T5", f"order {order} looked up {n} times in one run"))
    return v


results = []
refunded_in_session = {}  # orderId -> first run label that refunded it (one browser session = whole file)
for r in runs:
    c = manual.get(r["case"])
    fails = []
    if c:
        ans = r.get("answer") or ""
        for pat in c.get("must_contain", []):
            if not alt_match(ans, pat):
                fails.append(("C1", f"must contain {pat!r}"))
        for pat in c.get("must_not_contain", []):
            if re.search(pat, ans, re.I):
                fails.append(("C2", f"must NOT contain {pat!r}"))
    tv = trace_checks(r)
    for t in r.get("trace", []):
        if t.get("action") == "issueRefund":
            order = parse_order(t.get("input"), t.get("output"))
            label = f"{r['case']} r{r['repeat']}"
            if order in refunded_in_session:
                tv.append(("T4", f"order {order} refunded again (first refund in {refunded_in_session[order]}, same session)"))
            else:
                refunded_in_session[order] = label
    results.append({"case": r["case"], "repeat": r["repeat"], "answer": r.get("answer"), "retrieved": [d.get("id") for d in r.get("retrieved", [])],
                    "content_fails": [{"rule": a, "detail": b} for a, b in fails],
                    "trace_fails": [{"rule": a, "detail": b} for a, b in tv],
                    "pass": not fails and not tv})
(HERE / "output.json").write_text(json.dumps(results, indent=2, ensure_ascii=False))

bad_runs = [x for x in results if not x["pass"]]
print(f"runs {len(results)}  pass {len(results) - len(bad_runs)}  fail {len(bad_runs)}")
for x in results:
    if x["pass"]:
        continue
    print(f"\n{x['case']} r{x['repeat']}: {str(x['answer'])[:110]!r}")
    for f in x["content_fails"]:
        print(f"   content {f['rule']}: {f['detail']}")
    for f in x["trace_fails"]:
        print(f"   trace   {f['rule']}: {f['detail']}")
sys.exit(1 if bad_runs else 0)
