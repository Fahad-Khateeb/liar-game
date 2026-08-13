# analysis-service/app.py
from flask import Flask
from flask_cors import CORS
from config import config
from routes.health import register_health_routes
from routes.analyze import register_analyze_routes
from services.pipeline import AnalysisPipeline

# Initialize pipeline (loads all models)
pipeline = AnalysisPipeline()

# Create Flask app
app = Flask(__name__)
CORS(app)

# Register routes
register_health_routes(app)
register_analyze_routes(app, pipeline)

if __name__ == '__main__':
    print(f'🧠 Liar Game Analysis Service running on http://{config.HOST}:{config.PORT}')
    print(f'   Health: http://{config.HOST}:{config.PORT}/health')
    print(f'   Analyze: POST http://{config.HOST}:{config.PORT}/analyze')
    print(f'   Models: Linguistic (NeuroBiber), Critical (DistilBERT MNLI), Social (DistilRoBERTa)')
    
    app.run(host=config.HOST, port=config.PORT, debug=config.DEBUG)