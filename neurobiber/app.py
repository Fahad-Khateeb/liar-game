from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import numpy as np
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import os
import re
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# ============================================
# REAL NEUROBIBER MODEL
# ============================================

# Load the real Neurobiber model from Hugging Face
MODEL_NAME = "Blablablab/neurobiber"
print(f"🧠 Loading NeuroBiber model from {MODEL_NAME}...")
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME)
print("✅ NeuroBiber model loaded successfully!")

# 96 Feature names from Biber's MDA framework
FEATURE_NAMES = [
    'BIN_QUAN', 'BIN_QUPR', 'BIN_AMP', 'BIN_PASS', 'BIN_XX0', 'BIN_JJ', 'BIN_BEMA', 'BIN_CAUS',
    'BIN_CONC', 'BIN_COND', 'BIN_CONJ', 'BIN_CONT', 'BIN_DPAR', 'BIN_DWNT', 'BIN_EX', 'BIN_FPP1',
    'BIN_GER', 'BIN_RB', 'BIN_PIN', 'BIN_INPR', 'BIN_TO', 'BIN_NEMD', 'BIN_OSUB', 'BIN_PASTP',
    'BIN_VBD', 'BIN_PHC', 'BIN_PIRE', 'BIN_PLACE', 'BIN_POMD', 'BIN_PRMD', 'BIN_WZPRES', 'BIN_VPRT',
    'BIN_PRIV', 'BIN_PIT', 'BIN_PUBV', 'BIN_SPP2', 'BIN_SMP', 'BIN_SERE', 'BIN_STPR', 'BIN_SUAV',
    'BIN_SYNE', 'BIN_TPP3', 'BIN_TIME', 'BIN_NOMZ', 'BIN_BYPA', 'BIN_PRED', 'BIN_TOBJ', 'BIN_TSUB',
    'BIN_THVC', 'BIN_NN', 'BIN_DEMP', 'BIN_DEMO', 'BIN_WHQU', 'BIN_EMPH', 'BIN_HDG', 'BIN_WZPAST',
    'BIN_THAC', 'BIN_PEAS', 'BIN_ANDC', 'BIN_PRESP', 'BIN_PROD', 'BIN_SPAU', 'BIN_SPIN', 'BIN_THATD',
    'BIN_WHOBJ', 'BIN_WHSUB', 'BIN_WHCL', 'BIN_ART', 'BIN_AUXB', 'BIN_CAP', 'BIN_SCONJ', 'BIN_CCONJ',
    'BIN_DET', 'BIN_EMOJ', 'BIN_EMOT', 'BIN_EXCL', 'BIN_HASH', 'BIN_INF', 'BIN_UH', 'BIN_NUM',
    'BIN_LAUGH', 'BIN_PRP', 'BIN_PREP', 'BIN_NNP', 'BIN_QUES', 'BIN_QUOT', 'BIN_AT', 'BIN_SBJP',
    'BIN_URL', 'BIN_WH', 'BIN_INDA', 'BIN_ACCU', 'BIN_PGAS', 'BIN_CMADJ', 'BIN_SPADJ', 'BIN_X'
]

class NeuroBiberAnalyzer:
    """Real NeuroBiber analyzer using Hugging Face model"""
    
    def __init__(self):
        self.tokenizer = tokenizer
        self.model = model
        self.feature_names = FEATURE_NAMES
    
    def analyze(self, messages: list) -> dict:
        """Analyze messages using the real NeuroBiber model"""
        # Combine all messages into one text
        text = " ".join([msg.get('text', '') for msg in messages if msg.get('text')])
        
        if not text:
            return self._empty_features()
        
        # Use the real NeuroBiber model
        features = self._extract_features(text)
        
        # Generate summary
        summary = self._generate_summary(features, text)
        
        return {
            'features': features,
            'summary': summary,
            'message_count': len(messages)
        }
    
    def _extract_features(self, text: str) -> dict:
        """Extract 96 features using the real NeuroBiber model"""
        # Tokenize and predict
        inputs = self.tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
        
        with torch.no_grad():
            outputs = self.model(**inputs)
        
        # Get feature predictions (96 features)
        feature_values = outputs.logits.detach().numpy()[0]
        
        # Map to feature names
        features = {name: float(feature_values[i]) for i, name in enumerate(self.feature_names)}
        
        return features
    
    def _generate_summary(self, features: dict, text: str) -> dict:
        """Generate summary based on features"""
        # Map NeuroBiber features to style categories
        # These mappings are based on Biber's MDA framework interpretation
        
        # Persuasive: Emphatics, first person, certainty
        persuasive_score = (
            features.get('BIN_EMPH', 0) * 0.4 +
            features.get('BIN_FPP1', 0) * 0.3 +
            features.get('BIN_QUPR', 0) * 0.3
        )
        
        # Exploratory: WH-questions, hedges, conditional
        exploratory_score = (
            features.get('BIN_WHQU', 0) * 0.4 +
            features.get('BIN_DWNT', 0) * 0.3 +
            features.get('BIN_COND', 0) * 0.3
        )
        
        # Collaborative: Second person, coordination, inclusive
        collaborative_score = (
            features.get('BIN_SPP2', 0) * 0.4 +
            features.get('BIN_ANDC', 0) * 0.3 +
            features.get('BIN_CONJ', 0) * 0.3
        )
        
        # Defensive: Passive voice, third person, nominalizations
        defensive_score = (
            features.get('BIN_PASS', 0) * 0.4 +
            features.get('BIN_TPP3', 0) * 0.3 +
            features.get('BIN_NOMZ', 0) * 0.3
        )
        
        styles = {
            'persuasive': persuasive_score,
            'exploratory': exploratory_score,
            'collaborative': collaborative_score,
            'defensive': defensive_score
        }
        
        dominant_style = max(styles, key=styles.get)
        confidence = styles[dominant_style] / (sum(styles.values()) + 0.001)
        confidence = min(confidence, 0.99)  # Cap at 0.99
        
        # Generate insights based on key features
        strengths = []
        improvements = []
        
        # Vocabulary richness (from lexicon features)
        vocab_score = features.get('BIN_NN', 0) + features.get('BIN_JJ', 0) * 0.5
        if vocab_score > 0.5:
            strengths.append("Rich vocabulary usage")
        else:
            improvements.append("Expand vocabulary range")
        
        # Engagement with others
        engagement = features.get('BIN_SPP2', 0) + features.get('BIN_QUES', 0) * 0.5
        if engagement > 0.4:
            strengths.append("Good engagement with others")
        else:
            improvements.append("Engage more with your conversation partner")
        
        # Exploratory approach
        exploratory = features.get('BIN_WHQU', 0) + features.get('BIN_WH', 0) * 0.5
        if exploratory > 0.3:
            strengths.append("Exploratory and curious approach")
        else:
            improvements.append("Try asking more exploratory questions")
        
        # Emotional tone
        if features.get('BIN_EMOT', 0) > 0.5:
            emotional_tone = "emotional"
        elif features.get('BIN_EMPH', 0) > 0.4:
            emotional_tone = "confident"
        elif features.get('BIN_DWNT', 0) > 0.3:
            emotional_tone = "cautious"
        else:
            emotional_tone = "neutral"
        
        # Ensure we have at least one strength and one improvement
        if len(strengths) == 0:
            strengths.append("Good communication effort")
        if len(improvements) == 0:
            improvements.append("Continue practicing active listening")
        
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
        
        # Run analysis using the real NeuroBiber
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
        print(f"❌ Error in analyze: {str(e)}")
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