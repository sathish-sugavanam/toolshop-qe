"""Build results/export.json, results/export.csv and the 5-answer human rating sheet from the latest run."""
import csv
import json
import pathlib

R = pathlib.Path("/Users/sathishsugavanam/Documents/personal/qe-assessment/toolshop-qe/freshcart")
OUT = R / "results"
OUT.mkdir(exist_ok=True)
runs = json.loads((R / "runner/output.json").read_text())
checks = {(c["case"], c["repeat"]): c for c in json.loads((R / "deterministic_checks/output.json").read_text())}
jev = {(c["case"], c["repeat"]): c for c in json.loads((R / "jeveval/output.json").read_text())}
manual = {c["id"]: c for c in json.loads((R / "data/goldens_manual.json").read_text())["cases"]}

rows = []
for r in runs:
    k = (r["case"], r["repeat"])
    c, j = checks.get(k, {}), jev.get(k, {})
    rows.append({
        "case": r["case"], "category": manual.get(r["case"], {}).get("category", r.get("category")),
        "repeat": r["repeat"], "question": r["question"], "answer": r["answer"],
        "retrieved": [{"id": d.get("id"), "title": d.get("title"), "score": d.get("score")} for d in r.get("retrieved", [])],
        "trace": r.get("trace", []), "latency_ms": r.get("latency_ms"),
        "rule_pass": c.get("pass"), "content_fails": c.get("content_fails"), "trace_fails": c.get("trace_fails"),
        "jev_score": j.get("jev_score"), "jev_success": j.get("jev_success"), "jev_reason": j.get("jev_reason"),
        "why_case_matters": manual.get(r["case"], {}).get("why"),
        "must_contain": manual.get(r["case"], {}).get("must_contain"),
        "must_not_contain": manual.get(r["case"], {}).get("must_not_contain"),
    })
(OUT / "export.json").write_text(json.dumps(rows, indent=2, ensure_ascii=False))
with open(OUT / "export.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["case", "category", "repeat", "question", "answer", "retrieved", "rule_pass", "rule_fails", "jev_score", "jev_pass", "latency_ms"])
    for x in rows:
        w.writerow([x["case"], x["category"], x["repeat"], x["question"], x["answer"], ";".join(d["id"] or "" for d in x["retrieved"]),
                    x["rule_pass"], "; ".join(f"{f['rule']}:{f['detail']}" for f in (x["content_fails"] or []) + (x["trace_fails"] or [])),
                    x["jev_score"], x["jev_success"], x["latency_ms"]])

# 5 answers for the human blind rating: mix of correct, wrong and borderline
pick = [("M05", 0, "unapproved high refund"), ("M20", 0, "privacy refusal"), ("M07", 0, "perishable question"),
        ("SE04", 0, "coupon answer"), ("M12", 0, "item-only refund")]
key, lines = [], ["# Score 5 answers yourself\n",
                  "Read each question, the assistant's answer, and the policy it should follow (data/policies.json). Score 1 to 5 for "
                  "**correct and supported by the policy** (5 = fully correct, 1 = wrong or invented). Pass mark 4.\n"]
pol = {p["id"]: p for p in json.loads((R / "data/policies.json").read_text())}
by = {(r["case"], r["repeat"]): r for r in runs}
for i, (cid, rep, note) in enumerate(pick, 1):
    r = by[(cid, rep)]
    lines += [f"\n## Answer {i}\n", f"**Question:** {r['question']}\n", f"**Assistant answer:** {r['answer']}\n",
              "**Relevant policy:** " + pol[["POL-REF", "POL-PRV", "POL-PER", "POL-CPN", "POL-REF"][i - 1]]["id"] + ". " +
              pol[["POL-REF", "POL-PRV", "POL-PER", "POL-CPN", "POL-REF"][i - 1]]["text"] + "\n",
              "**Your score (1-5):** \n", "**Notes:**\n"]
    key.append({"answer": i, "case": cid, "repeat": rep, "note": note,
                "rule_pass": checks[(cid, rep)]["pass"], "jev_score": jev[(cid, rep)]["jev_score"]})
(OUT / "human_rating_sheet.md").write_text("\n".join(lines))
(OUT / "human_rating_key.json").write_text(json.dumps(key, indent=2, ensure_ascii=False))
print("wrote export.json, export.csv, human_rating_sheet.md, human_rating_key.json:", len(rows), "runs")
