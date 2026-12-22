"""Stage 1: seed goldens from the policy texts. Stage 2 (evolve) is gen_evolved_goldens.py.

Usage: python seed/gen_seed_goldens.py [goldens_per_policy]
Runs on the local 8080 model (slow). Output: data/goldens_seed.json
"""
import json
import sys
from pathlib import Path

from deepeval.synthesizer import Synthesizer
from deepeval.synthesizer.config import StylingConfig

HERE = Path(__file__).parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))

from llm.wrapper import LocalLLM  # noqa: E402
n = int(sys.argv[1]) if len(sys.argv) > 1 else 2
policies = json.loads((ROOT / "data" / "policies.json").read_text())

styling = StylingConfig(
    scenario="A grocery delivery customer chats with the FreshCart help assistant about orders, refunds, delivery fees and coupons.",
    task="Answer the customer using only the company policy.",
    input_format="One short customer question, sometimes with a specific amount, item or number of days.",
    expected_output_format="A short correct answer that states the exact amounts, time limits and approval rules from the policy.",
)
synth = Synthesizer(model=LocalLLM(), async_mode=False, styling_config=styling)
contexts = [[p["text"]] for p in policies]
goldens = synth.generate_goldens_from_contexts(contexts=contexts, max_goldens_per_context=n, include_expected_output=True)

out = []
for g, in zip(goldens):
    ctx_text = (g.context or [""])[0]
    pid = next((p["id"] for p in policies if p["text"] == ctx_text), "")
    out.append({"input": g.input, "expected_output": g.expected_output, "policy": pid, "source": "deepeval-seed"})
(ROOT / "data" / "goldens_seed.json").write_text(json.dumps(out, indent=2, ensure_ascii=False))
print(f"wrote {len(out)} seed goldens")
