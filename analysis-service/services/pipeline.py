# analysis-service/services/pipeline.py
from models import LinguisticAnalyzer, CriticalAnalyzer, SocialAnalyzer

class AnalysisPipeline:
    """Orchestrates all three analysis models"""
    
    def __init__(self):
        print("🚀 Initializing Analysis Pipeline...")
        self.linguistic = LinguisticAnalyzer()
        self.critical = CriticalAnalyzer()
        self.social = SocialAnalyzer()
        print("✅ Analysis Pipeline ready!")
    
    def analyze(self, messages: list, topic: str = None) -> dict:
        if not messages:
            return self._empty_result()
        
        # Separate messages by sender
        user_msgs = [m for m in messages if m.get('sender') == 'user']
        opponent_msgs = [m for m in messages if m.get('sender') == 'opponent']
        
        user_text = " ".join([m.get('text', '') for m in user_msgs if m.get('text')])
        opponent_text = " ".join([m.get('text', '') for m in opponent_msgs if m.get('text')])
        
        # Linguistic - analyze each side independently (NeuroBiber)
        user_linguistic = self.linguistic.analyze(user_msgs) if user_text.strip() else {}
        opponent_linguistic = self.linguistic.analyze(opponent_msgs) if opponent_text.strip() else {}
        
        # Critical - each side independently (MNLI entailment)
        user_critical = self.critical.analyze(user_text) if user_text.strip() else {}
        opponent_critical = self.critical.analyze(opponent_text) if opponent_text.strip() else {}
        
        # Social - per-message emotion (DistilRoBERTa)
        user_social = self._analyze_messages_emotion(user_msgs) if user_msgs else self._empty_social()
        opponent_social = self._analyze_messages_emotion(opponent_msgs) if opponent_msgs else self._empty_social()
        
        return {
            'linguistic': {
                'user': user_linguistic,
                'opponent': opponent_linguistic
            },
            'critical': {
                'user': user_critical,
                'opponent': opponent_critical
            },
            'social': {
                'user': user_social,
                'opponent': opponent_social
            },
            'combined_summary': self._generate_summary(user_critical, opponent_critical, user_social, opponent_social)
        }
    
    def _analyze_messages_emotion(self, messages: list) -> dict:
        """Analyze each message for emotion, return per-message + aggregates"""
        if not messages:
            return self._empty_social()
        
        per_message = []
        emotion_sums = {label: 0.0 for label in self.social.emotion_labels}
        emotion_weighted_sums = {label: 0.0 for label in self.social.emotion_labels}
        total_chars = 0
        
        for msg in messages:
            text = msg.get('text', '').strip()
            if not text:
                continue
            
            result = self.social.analyze(text)
            char_count = len(text)
            total_chars += char_count
            
            per_message.append({
                'text': text,
                'char_count': char_count,
                'emotions': result['emotions'],
                'dominant_emotion': result['dominant_emotion'],
                'dominant_score': result['dominant_score']
            })
            
            for label in self.social.emotion_labels:
                emotion_sums[label] += result['emotions'][label]
                emotion_weighted_sums[label] += result['emotions'][label] * char_count
        
        count = len(per_message)
        if count == 0:
            return self._empty_social()
        
        # Averages
        avg_emotions = {label: emotion_sums[label] / count for label in self.social.emotion_labels}
        dominant_avg = max(avg_emotions, key=avg_emotions.get)
        
        # Length-weighted averages
        weighted_avg = {label: emotion_weighted_sums[label] / total_chars for label in self.social.emotion_labels} if total_chars > 0 else avg_emotions.copy()
        dominant_weighted = max(weighted_avg, key=weighted_avg.get)
        
        return {
            'per_message': per_message,
            'count': count,
            'average': {
                'emotions': avg_emotions,
                'dominant_emotion': dominant_avg,
                'dominant_score': avg_emotions[dominant_avg]
            },
            'weighted_average': {
                'emotions': weighted_avg,
                'dominant_emotion': dominant_weighted,
                'dominant_score': weighted_avg[dominant_weighted]
            }
        }
    
    def _empty_social(self) -> dict:
        empty_emotions = {label: 0.0 for label in self.social.emotion_labels}
        return {
            'per_message': [],
            'count': 0,
            'average': {
                'emotions': empty_emotions,
                'dominant_emotion': 'neutral',
                'dominant_score': 0.0
            },
            'weighted_average': {
                'emotions': empty_emotions,
                'dominant_emotion': 'neutral',
                'dominant_score': 0.0
            }
        }
    
    def _generate_summary(self, user_critical: dict, opponent_critical: dict, user_social: dict, opponent_social: dict) -> str:
        parts = []
        
        # MNLI entailment scores (real model output)
        user_entailment = user_critical.get('entailment_score', 0)
        opp_entailment = opponent_critical.get('entailment_score', 0)
        parts.append(f"📊 Coherence: User={round(user_entailment * 100)}%, Opp={round(opp_entailment * 100)}%")
        
        # Emotion (real model output)
        user_emotion = user_social.get('average', {}).get('dominant_emotion', 'neutral')
        opp_emotion = opponent_social.get('average', {}).get('dominant_emotion', 'neutral')
        parts.append(f"❤️ Mood: User={user_emotion}, Opp={opp_emotion}")
        
        return " | ".join(parts)
    
    def _empty_result(self) -> dict:
        empty_emotions = {label: 0.0 for label in self.social.emotion_labels}
        return {
            'linguistic': {'user': {}, 'opponent': {}},
            'critical': {'user': {}, 'opponent': {}},
            'social': {
                'user': self._empty_social(),
                'opponent': self._empty_social()
            },
            'combined_summary': "No text to analyze."
        }