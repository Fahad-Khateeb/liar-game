# analysis/models/social.py
import torch
from transformers import pipeline
from config import config

class SocialAnalyzer:
    """DistilRoBERTa: 7 emotions → number[8] for DB."""

    # id2label order from model config.json (native, no remap):
    #   0 anger, 1 disgust, 2 fear, 3 joy, 4 neutral, 5 sadness, 6 surprise
    # DB social slot = [anger, disgust, fear, joy, neutral, sadness, surprise, dominantCode]

    def __init__(self):
        print("❤️ Loading Social model (DistilRoBERTa - emotion)...")
        self.classifier = pipeline(
            "text-classification",
            model=config.SOCIAL_MODEL,
            top_k=None,
            device=0 if torch.cuda.is_available() else -1
        )
        print("✅ Social model loaded!")

    def analyze(self, text: str) -> dict:
        if not text or not text.strip():
            return {'social': [0.0]*7, 'message_count': 0}

        raw = self.classifier(text[:512])[0]
        return {
            'social': [round(r['score'], 2) for r in raw],
            'message_count': 1,
        }