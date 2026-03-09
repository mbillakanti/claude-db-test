"""
Flask application entry point.
Initializes the API server with CORS and database seeding.
"""
from flask import Flask
from flask_cors import CORS
from database import init_database, seed_database
from routes import api

# Create Flask application
app = Flask(__name__)

# Enable CORS for all routes (allows frontend to call API from file://)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Register API blueprint
app.register_blueprint(api, url_prefix='/api')


@app.route('/')
def index():
    """Root endpoint."""
    return {
        'message': 'Claude DB Test API',
        'version': '1.0.0',
        'endpoints': {
            'products': '/api/products',
            'orders': '/api/orders',
            'stats': '/api/stats',
            'health': '/api/health'
        }
    }


def initialize_app():
    """Initialize database and seed test data."""
    print("\n" + "="*50)
    print("Initializing Claude DB Test API")
    print("="*50 + "\n")

    init_database()
    seed_database()

    print("\n" + "="*50)
    print("API Server Ready!")
    print("Server running at: http://localhost:5001")
    print("API Endpoints: http://localhost:5001/api/")
    print("="*50 + "\n")


if __name__ == '__main__':
    initialize_app()
    app.run(debug=True, host='0.0.0.0', port=5001)
