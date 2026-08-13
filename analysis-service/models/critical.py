# analysis-service/models/critical.py
import torch
from transformers import pipeline
import time

class CriticalAnalyzer:
    """DistilBERT MNLI: Entailment/contradiction detection"""
    
    def __init__(self):
        print("🔍 Loading Critical model (DistilBERT MNLI - 440MB)...")
        
        self.classifier = pipeline(
            "text-classification",
            model="typeform/distilbert-base-uncased-mnli",
            device=0 if torch.cuda.is_available() else -1
        )
        
        self.labels = ["entailment", "contradiction", "neutral"]
        print("✅ Critical model loaded successfully!")
        print(f"   Model: typeform/distilbert-base-uncased-mnli")
        print(f"   Device: {'GPU' if torch.cuda.is_available() else 'CPU'}")
    
    def analyze(self, text: str) -> dict:
        """Analyze text for entailment/contradiction scores"""
        if not text or not text.strip():
            return self._empty_result()
        
        start_time = time.time()
        
        # Truncate to 512 tokens
        truncated = text[:512]
        
        # Use the text itself for coherence scoring
        result = self.classifier(truncated)
        
        # Parse results
        entailment_score = 0.0
        contradiction_score = 0.0
        neutral_score = 0.0
        
        for item in result:
            label = item['label'].lower()
            if label == 'entailment':
                entailment_score = item['score']
            elif label == 'contradiction':
                contradiction_score = item['score']
            elif label == 'neutral':
                neutral_score = item['score']
        
        elapsed = time.time() - start_time
        
        return {
            'entailment_score': entailment_score,
            'contradiction_score': contradiction_score,
            'neutral_score': neutral_score,
            'analysis_time': round(elapsed, 2)
        }
    
    def _empty_result(self) -> dict:
        return {
            'entailment_score': 0.0,
            'contradiction_score': 0.0,
            'neutral_score': 0.0,
            'analysis_time': 0.0
        }