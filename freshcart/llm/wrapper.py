"""DeepEval wrapper for the local llama.cpp server (OpenAI compatible, reasoning model)."""
import json
import re

import requests
from deepeval.models import DeepEvalBaseLLM

URL = "http://127.0.0.1:8080/v1/chat/completions"


class LocalLLM(DeepEvalBaseLLM):
    def __init__(self, max_tokens: int = 4000, temperature: float = 0.3):
        self.max_tokens, self.temperature = max_tokens, temperature
        super().__init__("local-llama-cpp")

    def load_model(self):
        return self

    def get_model_name(self):
        return "local-llama-cpp"

    def _chat(self, prompt: str) -> str:
        r = requests.post(URL, json={
            "model": "local", "temperature": self.temperature, "max_tokens": self.max_tokens,
            "messages": [{"role": "user", "content": prompt}],
        }, timeout=900)
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"] or ""

    def generate(self, prompt: str, schema=None):
        if schema is None:
            return self._chat(prompt)
        hint = "\n\nReturn ONLY a valid JSON object matching this schema, no extra text:\n" + json.dumps(schema.model_json_schema())
        last = ""
        for _ in range(3):
            last = self._chat(prompt + hint)
            m = re.search(r"\{.*\}", last, re.S)
            if m:
                try:
                    return schema(**json.loads(m.group(0)))
                except Exception:
                    continue
        raise ValueError("local model did not return valid JSON: " + last[:200])

    async def a_generate(self, prompt: str, schema=None):
        return self.generate(prompt, schema)
