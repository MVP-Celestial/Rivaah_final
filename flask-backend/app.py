from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from pymongo import MongoClient
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "*"])  # Allow your Next.js frontend

# Configuration
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'your-super-secret-key-change-in-production')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 86400  # 24 hours

# Initialize JWT
jwt = JWTManager(app)

# JWT Error Handlers - Return 401 instead of 422
@jwt.unauthorized_loader
def unauthorized_callback(callback):
    return jsonify({
        'error': 'Missing authorization token',
        'message': 'Please log in to access this resource'
    }), 401

@jwt.invalid_token_loader
def invalid_token_callback(error_string):
    return jsonify({
        'error': 'Invalid token',
        'message': error_string
    }), 401

@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return jsonify({
        'error': 'Token has expired',
        'message': 'Please log in again'
    }), 401

# MongoDB connection
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/wedding_app')
client = MongoClient(MONGO_URI)
db = client["wedding_app"]

# Make db accessible to blueprints
app.db = db

# Import and register blueprints
from routes.auth import auth_bp
from routes.vendors import vendors_bp
from routes.tasks import tasks_bp
from routes.events import events_bp
from routes.budgets import budgets_bp
from routes.profile import profile_bp

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(vendors_bp, url_prefix='/api/vendors')
app.register_blueprint(tasks_bp, url_prefix='/api/tasks')
app.register_blueprint(events_bp, url_prefix='/api/events')
app.register_blueprint(budgets_bp, url_prefix='/api/budgets')
app.register_blueprint(profile_bp, url_prefix='/api/profile')

@app.route('/')
def index():
    return jsonify({
        'message': 'Wedding Planning API',
        'version': '1.0.0',
        'endpoints': {
            'auth': {
                'signup': 'POST /api/auth/signup',
                'login': 'POST /api/auth/login',
                'me': 'GET /api/auth/me'
            },
            'vendors': {
                'list': 'GET /api/vendors',
                'create': 'POST /api/vendors (admin only)',
                'filters': '?state=<state>&city=<city>&category=<category>'
            },
            'tasks': {
                'list': 'GET /api/tasks',
                'create': 'POST /api/tasks',
                'update': 'PUT /api/tasks/<id>',
                'delete': 'DELETE /api/tasks/<id>'
            },
            'events': {
                'list': 'GET /api/events',
                'create': 'POST /api/events',
                'update': 'PUT /api/events/<id>',
                'delete': 'DELETE /api/events/<id>'
            },
            'budgets': {
                'settings': 'GET/PUT /api/budgets/settings',
                'list': 'GET /api/budgets/items',
                'create': 'POST /api/budgets/items',
                'update': 'PUT /api/budgets/items/<id>',
                'delete': 'DELETE /api/budgets/items/<id>'
            }
        }
    })

@app.route('/health')
def health():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)