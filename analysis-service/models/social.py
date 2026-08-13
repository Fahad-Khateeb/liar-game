# analysis-service/models/social.py
import torch
from transformers import pipeline
import time

class SocialAnalyzer:
    """DistilRoBERTa: Emotion classification (7 emotions)"""
    
    def __init__(self):
        print("❤️ Loading Social model (DistilRoBERTa - emotion)...")
        
        self.classifier = pipeline(
            "text-classification",
            model="j-hartmann/emotion-english-distilroberta-base",
            top_k=None,
            device=0 if torch.cuda.is_available() else -1
        )
        
        self.emotion_labels = ['anger', 'disgust', 'fear', 'joy', 'neutral', 'sadness', 'surprise']
        print("✅ Social model loaded!")
        print(f"   Model: j-hartmann/emotion-english-distilroberta-base")
        print(f"   Device: {'GPU' if torch.cuda.is_available() else 'CPU'}")
        print(f"   Emotions: {', '.join(self.emotion_labels)}")
    
    def analyze(self, text: str) -> dict:
        if not text or not text.strip():
            return self._empty_result()
        
        start_time = time.time()
        
        raw_result = self.classifier(text[:512])
        
        # Debug output
        print(f"🔍 Raw result type: {type(raw_result)}")
        print(f"🔍 Raw result: {raw_result}")
        
        # Handle the result
        if isinstance(raw_result, list):
            result = raw_result[0] if raw_result else {}
        else:
            result = raw_result
        
        # If result is a list of dicts (all scores)
        if isinstance(result, list):
            emotion_scores = {item['label']: item['score'] for item in result}
        elif isinstance(result, dict) and 'label' in result and 'score' in result:
            # Single result format
            emotion_scores = {result['label']: result['score']}
        else:
            print(f"⚠️ Unexpected result format: {result}")
            emotion_scores = {label: 0.0 for label in self.emotion_labels}
        
        elapsed = time.time() - start_time
        
        return {
            'emotions': emotion_scores,
            'dominant_emotion': max(emotion_scores, key=emotion_scores.get) if emotion_scores else 'neutral',
            'dominant_score': max(emotion_scores.values()) if emotion_scores else 0.0,
            'analysis_time': round(elapsed, 2)
        }
    
    def _empty_result(self) -> dict:
        return {
            'emotions': {label: 0.0 for label in self.emotion_labels},
            'dominant_emotion': 'neutral',
            'dominant_score': 0.0,
            'analysis_time': 0.0
        }