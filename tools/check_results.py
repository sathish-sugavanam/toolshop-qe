"""CI gate: read reports/results.json and fail only on problems that are not known bugs.

Pass:  every failing test is tagged @known-bug (the bug is documented, the test stays red on purpose)
Fail:  an untagged test failed, a @known-bug test PASSED (bug fixed: remove the tag), or no results exist.
Usage: python3 tools/check_results.py [path/to/results.json]
"""
import json
import sys
from pathlib import Path

path = Path(sys.argv[1] if len(sys.argv) > 1 else "reports/results.json")
if not path.exists():
    sys.exit(f"GATE FAIL: {path} not found (tests did not run)")

counts = {"passed": 0, "known_bug_failed": 0}
untagged, fixed = [], []


def walk(suite):
    for spec in suite.get("specs", []):
        tagged = "known-bug" in spec.get("tags", [])
        for test in spec["tests"]:
            status = test["results"][-1]["status"] if test.get("results") else "skipped"
            if status == "passed":
                counts["passed"] += 1
                if tagged:
                    fixed.append(spec["title"])
            elif status == "skipped":
                continue
            elif tagged:
                counts["known_bug_failed"] += 1
            else:
                untagged.append(spec["title"])
    for child in suite.get("suites", []):
        walk(child)


for s in json.loads(path.read_text())["suites"]:
    walk(s)

print(f"passed (expected behaviour): {counts['passed'] - len(fixed)}")
print(f"known bugs still failing:    {counts['known_bug_failed']}")
print(f"known-bug tests now passing: {len(fixed)}")
print(f"unexpected failures:         {len(untagged)}")
for t in fixed:
    print("  FIXED? remove @known-bug:", t)
for t in untagged:
    print("  UNEXPECTED:", t)
sys.exit(1 if untagged or fixed else 0)
