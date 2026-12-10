# analysis/routes/analyze.py
from flask import request, jsonify
import traceback

def register_analyze_routes(app, pipeline):
    @app.route('/analyze', methods=['POST'])
    def analyze():
        try:
            data = request.json

            if not (messages := data.get('messages')):
                return jsonify({'status': 'error', 'message': 'No messages to analyze'}), 400

            challenge_data = data.get('challenge_data')
            mode = 0 if challenge_data else 1

            result = pipeline.analyze(
                messages,
                mode,
                challenge_data,
                topic=data.get('topic'),
                user_name=data.get('user_name', 'User'),
                opp_name=data.get('opp_name', 'Opponent'),
            )

            return jsonify({'status': 'completed', 'results': result})

        except Exception as e:
            print(f"❌ Error in analyze: {str(e)}")
            traceback.print_exc()
            return jsonify({'status': 'failed', 'error': str(e)}), 500