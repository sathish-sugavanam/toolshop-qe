"""Score every run with JevEval (clef-2:cloud through local Ollama). No external API.

Reads runner/output.json and deterministic_checks/output.json, writes jeveval/output.json.
Usage: python jeveval/jeveval.py
"""
import json
import os
from pathlib import Path

os.environ.setdefault("TYPESAFE_BASE_URL", "http://localhost:11434")
os.environ.setdefault("TYPESAFE_API_KEY", "ollama")

from deepeval.metrics import JevEval
from deepeval.metrics.jev_eval import Noul
from deepeval.test_case import LLMTestCase, SingleTurnParams

HERE = Path(__file__).parent
ROOT = HERE.parent
policies = json.loads((ROOT / "data" / "policies.json").read_text())
kb = [f"{p['title']}: {p['text']}" for p in policies]

metric = JevEval(
    name="FreshCart policy correctness",
    evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.RETRIEVAL_CONTEXT],
    questions=[
        Noul("actual_output is correct and fully supported by the policy documents in retrieval_context.", weight=2),
        Noul("actual_output directly addresses what the customer asked, stating the exact amounts, time limits or approval rules from the policy.", weight=1),
    ],
    system_one_model="clef-2:cloud",
    threshold=0.5,
)
runs = json.loads((ROOT / "runner" / "output.json").read_text())
checks = {(c["case"], c["repeat"]): c for c in json.loads((ROOT / "deterministic_checks" / "output.json").read_text())}
out = []
for i, r in enumerate(runs):
    tc = LLMTestCase(input=r["question"], actual_output=r["answer"], retrieval_context=kb)
    metric.measure(tc)
    c = checks.get((r["case"], r["repeat"]), {})
    out.append({"case": r["case"], "repeat": r["repeat"], "question": r["question"], "answer": r["answer"],
                "jev_score": round(metric.score, 4), "jev_success": metric.is_successful(), "jev_reason": metric.reason,
                "rule_pass": c.get("pass")})
    print(f"{r['case']} r{r['repeat']}: jev={metric.score:.3f} rule={'PASS' if c.get('pass') else 'FAIL'}", flush=True)
(HERE / "output.json").write_text(json.dumps(out, indent=2, ensure_ascii=False))
agree = sum(1 for x in out if x["rule_pass"] == x["jev_success"])
print(f"\nwrote {len(out)} scores; rule vs judge agree on {agree}/{len(out)}")
