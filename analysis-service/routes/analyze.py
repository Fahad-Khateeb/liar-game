# analysis-service/routes/analyze.py
from flask import request, jsonify
import traceback

def register_analyze_routes(app, pipeline):
    @app.route('/analyze', methods=['POST'])
    def analyze():
        try:
            data = request.json
            
            if not data or 'messages' not in data:
                return jsonify({
                    'status': 'error',
                    'message': 'Missing messages field'
                }), 400
            
            messages = data.get('messages', [])
            topic = data.get('topic', {}).get('title', 'Unknown Topic')
            
            # DEBUG: Print the type and structure
            print(f"📥 Received messages type: {type(messages)}")
            print(f"📥 Received messages length: {len(messages) if hasattr(messages, '__len__') else 'N/A'}")
            if messages and hasattr(messages, '__len__') and len(messages) > 0:
                print(f"📥 First message: {messages[0] if isinstance(messages, list) else 'not a list'}")
            
            if not messages:
                return jsonify({
                    'status': 'error',
                    'message': 'No messages to analyze'
                }), 400
            
            result = pipeline.analyze(messages, topic)
            
            return jsonify({
                'status': 'completed',
                'results': result
            })
            
        except Exception as e:
            print(f"❌ Error in analyze: {str(e)}")
            traceback.print_exc()
            return jsonify({
                'status': 'failed',
                'error': str(e)
            }), 500
    
    @app.route('/analyze/batch', methods=['POST'])
    def analyze_batch():
        try:
            data = request.json
            conversations = data.get('conversations', [])
            
            results = []
            for conversation in conversations:
                messages = conversation.get('messages', [])
                if messages:
                    result = pipeline.analyze(messages)
                    results.append({
                        'id': conversation.get('id', 'unknown'),
                        'status': 'completed',
                        'results': result
                    })
                else:
                    results.append({
                        'id': conversation.get('id', 'unknown'),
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