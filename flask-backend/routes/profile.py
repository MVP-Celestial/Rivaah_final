from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime

from models.user import User

profile_bp = Blueprint('profile', __name__)


@profile_bp.route('', methods=['GET'])
@jwt_required()
def get_profile():
    """
    Get current user's profile
    
    Returns:
    {
        "user": {
            "id": "...",
            "name": "Siddhi",
            "email": "siddhi@example.com",
            "phone": "+91 9876543210",
            "profile_picture": "https://...",
            "location": "Mumbai, Maharashtra",
            "wedding_date": "2025-12-15",
            "partner_name": "Rahul",
            "bio": "Planning our dream wedding!",
            "created_at": "..."
        }
    }
    """
    try:
        user_id = get_jwt_identity()
        
        db = current_app.db
        user_data = db.users.find_one({'_id': ObjectId(user_id)})
        
        if not user_data:
            return jsonify({'error': 'User not found'}), 404
        
        user = User.from_dict(user_data)
        
        return jsonify({'user': user.to_json()}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@profile_bp.route('', methods=['PUT'])
@jwt_required()
def update_profile():
    """
    Update current user's profile
    
    Request body:
    {
        "name": "Siddhi Sharma",
        "phone": "+91 9876543210",
        "profile_picture": "https://...",
        "location": "Mumbai, Maharashtra",
        "wedding_date": "2025-12-15",
        "partner_name": "Rahul",
        "bio": "Planning our dream wedding!"
    }
    """
    try:
        user_id = get_jwt_identity()
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        db = current_app.db
        
        # Verify user exists
        user_data = db.users.find_one({'_id': ObjectId(user_id)})
        
        if not user_data:
            return jsonify({'error': 'User not found'}), 404
        
        # Prepare update fields
        update_fields = {'updated_at': datetime.utcnow()}
        
        # Name validation
        if 'name' in data:
            name = data.get('name', '').strip()
            if name and len(name) >= 2:
                update_fields['name'] = name
            elif name:
                return jsonify({'error': 'Name must be at least 2 characters'}), 400
        
        # Phone (optional)
        if 'phone' in data:
            update_fields['phone'] = data.get('phone', '').strip() or None
        
        # Profile picture URL
        if 'profile_picture' in data:
            update_fields['profile_picture'] = data.get('profile_picture', '').strip() or None
        
        # Location
        if 'location' in data:
            update_fields['location'] = data.get('location', '').strip() or None
        
        # Wedding date
        if 'wedding_date' in data:
            wedding_date_str = data.get('wedding_date')
            if wedding_date_str:
                try:
                    update_fields['wedding_date'] = datetime.fromisoformat(wedding_date_str.replace('Z', '+00:00'))
                except ValueError:
                    return jsonify({'error': 'Invalid wedding date format. Use ISO format (YYYY-MM-DD)'}), 400
            else:
                update_fields['wedding_date'] = None
        
        # Partner name
        if 'partner_name' in data:
            update_fields['partner_name'] = data.get('partner_name', '').strip() or None
        
        # Bio
        if 'bio' in data:
            bio = data.get('bio', '').strip()
            if len(bio) <= 500:
                update_fields['bio'] = bio or None
            else:
                return jsonify({'error': 'Bio must be 500 characters or less'}), 400
        
        # Update user
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_fields}
        )
        
        # Fetch updated user
        updated_user_data = db.users.find_one({'_id': ObjectId(user_id)})
        updated_user = User.from_dict(updated_user_data)
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': updated_user.to_json()
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@profile_bp.route('/picture', methods=['PUT'])
@jwt_required()
def update_profile_picture():
    """
    Update profile picture URL
    
    Request body:
    {
        "profile_picture": "https://..."
    }
    """
    try:
        user_id = get_jwt_identity()
        
        data = request.get_json()
        
        if not data or 'profile_picture' not in data:
            return jsonify({'error': 'profile_picture is required'}), 400
        
        db = current_app.db
        
        profile_picture = data.get('profile_picture', '').strip() or None
        
        db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {
                'profile_picture': profile_picture,
                'updated_at': datetime.utcnow()
            }}
        )
        
        return jsonify({
            'message': 'Profile picture updated successfully',
            'profile_picture': profile_picture
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500