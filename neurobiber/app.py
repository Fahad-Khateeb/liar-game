from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
import json
import re
from collections import Counter
import math

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# ============================================
# PLACEHOLDER NEUROBIBER ANALYZER
# Will be replaced with actual NeuroBiber
# ============================================

class NeuroBiberAnalyzer:
    """Placeholder NeuroBiber analyzer"""
    
    def __init__(self):
        self.feature_names = [
            'first_person_pronoun', 'second_person_pronoun', 'third_person_pronoun',
            'past_tense', 'present_tense', 'future_tense',
            'modal_verb', 'infinitive', 'gerund',
            'passive_voice', 'agentless_passive',
            'that_clause', 'wh_clause',
            'coordination', 'subordination',
            'hedges', 'emphatics', 'certainty',
            'vocabulary_richness', 'lexical_density'
        ]
    
    def analyze(self, messages: list) -> dict:
        """Analyze messages and return features"""
        # Combine all messages into one text
        text = " ".join([msg.get('text', '') for msg in messages if msg.get('text')])
        
        if not text:
            return self._empty_features()
        
        # Simple placeholder analysis
        # In production, this would call the actual NeuroBiber model
        features = self._extract_features(text)
        
        # Generate summary
        summary = self._generate_summary(features, text)
        
        return {
            'features': features,
            'summary': summary,
            'message_count': len(messages)
        }
    
    def _extract_features(self, text: str) -> dict:
        """Extract simple features as placeholder"""
        words = re.findall(r'\b\w+\b', text.lower())
        word_count = len(words)
        
        if word_count == 0:
            return self._empty_features()
        
        # Simple feature extraction
        features = {
            'first_person_pronoun': len(re.findall(r'\b(i|me|my|mine|myself)\b', text.lower())),
            'second_person_pronoun': len(re.findall(r'\b(you|your|yours|yourself)\b', text.lower())),
            'third_person_pronoun': len(re.findall(r'\b(he|she|it|they|them|their)\b', text.lower())),
            'past_tense': len(re.findall(r'\b(\w+ed|\bwas\b|\bwere\b|\bhad\b)\b', text.lower())),
            'present_tense': len(re.findall(r'\b(is|am|are|have|has|do|does)\b', text.lower())),
            'modal_verb': len(re.findall(r'\b(can|could|will|would|shall|should|may|might|must)\b', text.lower())),
            'infinitive': len(re.findall(r'\bto\s+\w+\b', text.lower())),
            'passive_voice': len(re.findall(r'\b(was|were|been|being)\s+\w+ed\b', text.lower())),
            'that_clause': len(re.findall(r'\bthat\b', text.lower())),
            'wh_clause': len(re.findall(r'\b(what|when|where|why|how|who|whom)\b', text.lower())),
            'coordination': len(re.findall(r'\b(and|or|but)\b', text.lower())),
            'hedges': len(re.findall(r'\b(maybe|perhaps|possibly|probably|might|could)\b', text.lower())),
            'emphatics': len(re.findall(r'\b(very|really|absolutely|definitely|certainly)\b', text.lower())),
            'vocabulary_richness': len(set(words)) / max(len(words), 1),
            'lexical_density': len([w for w in words if len(w) > 4]) / max(len(words), 1)
        }
        
        # Normalize features (0-1 scale)
        for key in features:
            features[key] = min(features[key] / max(word_count, 1) * 10, 1.0)
        
        return features
    
    def _generate_summary(self, features: dict, text: str) -> dict:
        """Generate summary based on features"""
        # Determine style
        styles = {
            'persuasive': features.get('emphatics', 0) + features.get('first_person_pronoun', 0) * 0.5,
            'exploratory': features.get('wh_clause', 0) + features.get('hedges', 0) * 0.8,
            'collaborative': features.get('second_person_pronoun', 0) + features.get('coordination', 0) * 0.3,
            'defensive': features.get('third_person_pronoun', 0) + features.get('passive_voice', 0) * 0.5
        }
        
        dominant_style = max(styles, key=styles.get)
        confidence = styles[dominant_style] / sum(styles.values()) if sum(styles.values()) > 0 else 0.5
        
        # Generate insights
        strengths = []
        improvements = []
        
        if features.get('vocabulary_richness', 0) > 0.6:
            strengths.append("Rich vocabulary usage")
        else:
            improvements.append("Expand vocabulary range")
        
        if features.get('second_person_pronoun', 0) > 0.3:
            strengths.append("Good engagement with others")
        else:
            improvements.append("Engage more with your conversation partner")
        
        if features.get('exploratory', 0) > 0.3:
            strengths.append("Exploratory and curious approach")
        else:
            improvements.append("Try asking more exploratory questions")
        
        # Ensure we have at least one strength and one improvement
        if len(strengths) == 0:
            strengths.append("Good communication effort")
        if len(improvements) == 0:
            improvements.append("Continue practicing active listening")
        
        # Determine emotional tone
        if features.get('emphatics', 0) > 0.4:
            emotional_tone = "confident"
        elif features.get('hedges', 0) > 0.3:
            emotional_tone = "cautious"
        else:
            emotional_tone = "neutral"
        
        return {
            'style': dominant_style,
            'confidence': round(confidence, 2),
            'key_strengths': strengths[:3],
            'key_improvements': improvements[:3],
            'emotional_tone': emotional_tone
        }
    
    def _empty_features(self) -> dict:
        """Return empty features"""
        return {name: 0.0 for name in self.feature_names}

# Initialize analyzer
analyzer = NeuroBiberAnalyzer()

# ============================================
# API ROUTES
# ============================================

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'service': 'neurobiber',
        'version': '0.1.0'
    })

@app.route('/analyze', methods=['POST'])
def analyze():
    """Analyze debate messages"""
    try:
        data = request.json
        
        if not data or 'messages' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing messages field'
            }), 400
        
        messages = data.get('messages', [])
        topic = data.get('topic', {}).get('title', 'Unknown Topic')
        
        if not messages:
            return jsonify({
                'status': 'error',
                'message': 'No messages to analyze'
            }), 400
        
        # Run analysis
        result = analyzer.analyze(messages)
        
        return jsonify({
            'status': 'completed',
            'results': {
                'summary': result['summary'],
                'features': result['features'],
                'message_count': result['message_count']
            }
        })
        
    except Exception as e:
        return jsonify({
            'status': 'failed',
            'error': str(e)
        }), 500

@app.route('/analyze/batch', methods=['POST'])
def analyze_batch():
    """Analyze multiple debates in batch"""
    try:
        data = request.json
        debates = data.get('debates', [])
        
        results = []
        for debate in debates:
            messages = debate.get('messages', [])
            if messages:
                result = analyzer.analyze(messages)
                results.append({
                    'id': debate.get('id', 'unknown'),
                    'status': 'completed',
                    'results': result
                })
            else:
                results.append({
                    'id': debate.get('id', 'unknown'),
                    'status': 'failed',
                    'error': 'No messages'
                })
        
        return jsonify({
            'status': 'completed',
            'results': results
        })
        
    except Exception as e:
        return jsonify({
            'status': 'failed',
            'error': str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5001))
    host = os.getenv('HOST', '0.0.0.0')
    debug = os.getenv('DEBUG', 'True').lower() == 'true'
    
    print(f'🧠 NeuroBiber Service running on http://{host}:{port}')
    print(f'   Health: http://{host}:{port}/health')
    print(f'   Analyze: POST http://{host}:{port}/analyze')
    print(f'   Batch: POST http://{host}:{port}/analyze/batch')
    
    app.run(host=host, port=port, debug=debug)