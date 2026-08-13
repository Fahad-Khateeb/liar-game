# neurobiber/routes/health.py
from flask import jsonify

def register_health_routes(app):
    @app.route('/health', methods=['GET'])
    def health():
        return jsonify({
            'status': 'ok',
            'service': 'liar-game-analysis',
            'version': '0.2.0'
        })