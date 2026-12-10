import re
import time
import torch
from transformers import pipeline
from config import config

def _normalize_speaker(text: str, name: str) -> str:
    """Convert first-person pronouns into third-person `name` across any sentence position."""
    text = re.sub(r"\bI['’]m\b", f"{name} is", text, flags=re.IGNORECASE)
    text = re.sub(r"\bI['’]ve\b", f"{name} has", text, flags=re.IGNORECASE)
    text = re.sub(r"\bI['’]ll\b", f"{name} will", text, flags=re.IGNORECASE)
    text = re.sub(r"\bI['’]d\b", f"{name} would", text, flags=re.IGNORECASE)
    text = re.sub(r"\bI\b", name, text, flags=re.IGNORECASE)
    text = re.sub(r"\bmy\b", f"{name}'s", text, flags=re.IGNORECASE)
    text = re.sub(r"\bmine\b", f"{name}'s", text, flags=re.IGNORECASE)
    text = re.sub(r"\bme\b", name, text, flags=re.IGNORECASE)
    return text.strip()

def _is_substantive(text: str) -> bool:
    """Skip tiny filler ('ok', 'lol', 'gg') that creates noisy NLI contradiction spikes."""
    words = re.findall(r"[a-zA-Z0-9']+", text)
    return len(words) >= 3

class CriticalAnalyzer:
    """MNLI: per-user entailment (engagement) + contradiction (bluffing / inconsistency)."""

    def __init__(self):
        print("🔍 Loading Critical model...")
        self.clf = pipeline(
            "text-classification",
            model=config.CRITICAL_MODEL,
            device=0 if torch.cuda.is_available() else -1,
            top_k=None,
            truncation=True,
            max_length=config.MAX_TEXT_LENGTH,
        )
        print("✅ Critical model loaded")

    def analyze(self, messages, sender, sender_name, topic, premise_facts) -> dict:
        start = time.time()
        idxs = [i for i, m in enumerate(messages) if m.get("sender") == sender]
        if not idxs:
            return {"entailment": 0.0, "contradiction": 0.0, "message_count": 0, "analysis_time": 0.0}

        W = 6
        all_pairs = []
        # Track slice ranges in `all_pairs` for each message: (ent_start, ent_end, fact_end, own_end)
        spans = []
        n = 0

        for i in idxs:
            raw = messages[i].get("text", "").strip()
            if not raw:
                continue
            n += 1

            # Skip NLI scoring on 1-2 word filler ("gg", "wait", "yes") so they don't pollute averages
            if not _is_substantive(raw):
                spans.append(None)
                continue

            hyp = _normalize_speaker(raw, sender_name)
            prior = messages[max(0, i - W) : i]

            # 1. Entailment premises: prior messages in window + topic
            ent_cands = [
                _normalize_speaker(m["text"], sender_name)
                if m.get("sender") == sender
                else m["text"].strip()
                for m in prior
                if m.get("text") and _is_substantive(m["text"])
            ]
            if topic:
                ent_cands.append(f"The conversation topic is {topic}.")

            # 2. Contradiction premises: split into hard game facts vs. user's own prior messages
            fact_cands = [f.strip() for f in premise_facts if f and f.strip()]
            own_cands = [
                _normalize_speaker(m["text"], sender_name)
                for m in prior
                if m.get("sender") == sender and m.get("text") and _is_substantive(m["text"])
            ]

            ent_start = len(all_pairs)
            for c in ent_cands:
                all_pairs.append({"text": c, "text_pair": hyp})
            ent_end = len(all_pairs)

            for c in fact_cands:
                all_pairs.append({"text": c, "text_pair": hyp})
            fact_end = len(all_pairs)

            for c in own_cands:
                all_pairs.append({"text": c, "text_pair": hyp})
            own_end = len(all_pairs)

            spans.append((ent_start, ent_end, fact_end, own_end))

        if not all_pairs:
            return {"entailment": 0.0, "contradiction": 0.0, "message_count": n, "analysis_time": round(time.time() - start, 2)}

        # Single batched forward pass across all pairs
        results = self.clf(all_pairs, batch_size=32)

        ents, conts = [], []
        for span in spans:
            if span is None:
                continue
            ent_start, ent_end, fact_end, own_end = span

            # Max entailment over context + topic
            best_ent = 0.0
            for res in results[ent_start:ent_end]:
                for item in res:
                    if item["label"].lower() == "entailment":
                        best_ent = max(best_ent, item["score"])
                        break
            ents.append(best_ent)

            # Max contradiction against hard game facts (full weight)
            best_fact_cont = 0.0
            for res in results[ent_end:fact_end]:
                for item in res:
                    if item["label"].lower() == "contradiction":
                        best_fact_cont = max(best_fact_cont, item["score"])
                        break

            # Max contradiction against user's own prior chat (damped by 0.75 to reduce banter noise)
            best_own_cont = 0.0
            for res in results[fact_end:own_end]:
                for item in res:
                    if item["label"].lower() == "contradiction":
                        best_own_cont = max(best_own_cont, item["score"])
                        break

            conts.append(max(best_fact_cont, best_own_cont * 0.75))

        e = round(sum(ents) / len(ents), 2) if ents else 0.0
        c = round(sum(conts) / len(conts), 2) if conts else 0.0
        return {
            "entailment": e,
            "contradiction": c,
            "message_count": n,
            "analysis_time": round(time.time() - start, 2),
        }