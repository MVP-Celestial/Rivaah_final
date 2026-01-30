from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import bcrypt
import re
from datetime import datetime
from bson import ObjectId

from models.user import User

auth_bp = Blueprint('auth', __name__)


def validate_email(email):
    pattern = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    return re.match(pattern, email) is not None


def hash_password(password):
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')


def verify_password(password, password_hash):
    if isinstance(password_hash, str):
        password_hash = password_hash.encode('utf-8')
    return bcrypt.checkpw(password.encode('utf-8'), password_hash)


# -------------------------
# SIGNUP
# -------------------------
@auth_bp.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Request body is required'}), 400

        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        errors = []

        if not name or len(name) < 2:
            errors.append('Name must be at least 2 characters long')

        if not email or not validate_email(email):
            errors.append('Valid email is required')

        if not password or len(password) < 6:
            errors.append('Password must be at least 6 characters long')

        if errors:
            return jsonify({'error': 'Validation failed', 'details': errors}), 400

        db = current_app.db
        if db.users.find_one({'email': email}):
            return jsonify({'error': 'User with this email already exists'}), 409

        password_hash = hash_password(password)

        user = User(
            name=name,
            email=email,
            password_hash=password_hash,
            role='user',
            created_at=datetime.utcnow()
        )

        result = db.users.insert_one(user.to_dict())
        user._id = result.inserted_id

        # ✅ JWT identity MUST be a string
        access_token = create_access_token(identity=str(user._id))

        return jsonify({
            'message': 'User created successfully',
            'user': user.to_json(),
            'access_token': access_token
        }), 201

    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


# -------------------------
# LOGIN
# -------------------------
@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'error': 'Request body is required'}), 400

        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400

        db = current_app.db
        user_data = db.users.find_one({'email': email})

        if not user_data:
            return jsonify({'error': 'Invalid email or password'}), 401

        user = User.from_dict(user_data)

        if not verify_password(password, user.password_hash):
            return jsonify({'error': 'Invalid email or password'}), 401

        # ✅ FIX: identity is string, NOT dict
        access_token = create_access_token(identity=str(user._id))

        return jsonify({
            'message': 'Login successful',
            'user': user.to_json(),
            'access_token': access_token
        }), 200

    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


# -------------------------
# ME
# -------------------------
@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    try:
        user_id = get_jwt_identity()  # ✅ string
        db = current_app.db

        user_data = db.users.find_one({'_id': ObjectId(user_id)})

        if not user_data:
            return jsonify({'error': 'User not found'}), 404

        user = User.from_dict(user_data)
        return jsonify({'user': user.to_json()}), 200

    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500
