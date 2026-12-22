"""Stage 2: evolve the seed goldens into harder variants (golden from golden).

Usage: python seed/gen_evolved_goldens.py [variants_per_seed]
Output: data/goldens_evolved.json
"""
import json
import sys
from pathlib import Path

from deepeval.dataset import Golden
from deepeval.synthesizer import Synthesizer
from deepeval.synthesizer.config import EvolutionConfig, StylingConfig
from deepeval.synthesizer.types import Evolution

HERE = Path(__file__).parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))

from llm.wrapper import LocalLLM  # noqa: E402
n = int(sys.argv[1]) if len(sys.argv) > 1 else 1
policies = {p["id"]: p["text"] for p in json.loads((ROOT / "data" / "policies.json").read_text())}
seeds = json.loads((ROOT / "data" / "goldens_seed.json").read_text())

evo = EvolutionConfig(num_evolutions=1, evolutions={Evolution.CONSTRAINED: 0.34, Evolution.HYPOTHETICAL: 0.33, Evolution.REASONING: 0.33})
styling = StylingConfig(
    scenario="A grocery delivery customer chats with the FreshCart help assistant about orders, refunds, delivery fees and coupons.",
    task="Answer the customer using only the company policy.",
    input_format="One customer question that needs a specific amount, number of days or approval rule from the policy.",
    expected_output_format="A short correct answer that states the exact amounts, time limits and approval rules from the policy.",
)
synth = Synthesizer(model=LocalLLM(), async_mode=False, evolution_config=evo, styling_config=styling)
goldens = [Golden(input=s["input"], expected_output=s["expected_output"], context=[policies[s["policy"]]]) for s in seeds]
evolved = synth.generate_goldens_from_goldens(goldens=goldens, max_goldens_per_golden=n, include_expected_output=True)

out = []
for g in evolved:
    ctx = (g.context or [""])[0]
    pid = next((k for k, v in policies.items() if v == ctx), "")
    out.append({"input": g.input, "expected_output": g.expected_output, "policy": pid, "source": "deepeval-evolved"})
(ROOT / "data" / "goldens_evolved.json").write_text(json.dumps(out, indent=2, ensure_ascii=False))
print(f"wrote {len(out)} evolved goldens")
