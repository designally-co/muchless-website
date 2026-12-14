"""Embed llms.txt in lib/facts.mjs so the chat endpoint answers from the same facts the site publishes.
Run after editing llms.txt:  python3 tools/build_facts.py"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
text = (root / "llms.txt").read_text(encoding="utf-8").strip()
(root / "lib" / "facts.mjs").write_text(
    "// Generated from llms.txt by tools/build_facts.py. Do not edit by hand.\n"
    f"export const FACTS = {json.dumps(text, ensure_ascii=False)};\n", encoding="utf-8")
print("lib/facts.mjs:", len(text), "chars")
