from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime

from models.event import Event

events_bp = Blueprint('events', __name__)


@events_bp.route('', methods=['GET'])
@jwt_required()
def get_events():
    """
    Get all events for the authenticated user
    
    Returns:
    {
        "events": [
            {
                "id": "...",
                "name": "Haldi Ceremony",
                "dateTime": "15 Feb • 4:00 PM",
                "vendors": "Caterer, Decorator",
                "budget": "₹50,000",
                "guests": "100",
                "created_at": "...",
                "updated_at": "..."
            }
        ]
    }
    """
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        db = current_app.db
        
        # Find all events for this user
        events_data = db.events.find({'user_id': ObjectId(user_id)}).sort('created_at', -1)
        
        events = [Event.from_dict(event).to_json() for event in events_data]
        
        return jsonify({'events': events}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@events_bp.route('', methods=['POST'])
@jwt_required()
def create_event():
    """
    Create a new event for the authenticated user
    
    Request body:
    {
        "name": "Haldi Ceremony",
        "dateTime": "15 Feb • 4:00 PM",
        "vendors": "Caterer, Decorator",
        "budget": "₹50,000",
        "guests": "100"
    }
    """
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        name = data.get('name', '').strip()
        date_time = data.get('dateTime', '').strip()
        vendors = data.get('vendors', '').strip()
        budget = data.get('budget', '').strip()
        guests = data.get('guests', '').strip()
        
        if not name:
            return jsonify({'error': 'Event name is required'}), 400
        
        # Create new event
        event = Event(
            user_id=ObjectId(user_id),
            name=name,
            date_time=date_time,
            vendors=vendors,
            budget=budget,
            guests=guests
        )
        
        db = current_app.db
        db.events.insert_one(event.to_dict())
        
        return jsonify({
            'message': 'Event created successfully',
            'event': event.to_json()
        }), 201
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@events_bp.route('/<event_id>', methods=['PUT'])
@jwt_required()
def update_event(event_id):
    """
    Update an event
    
    Request body:
    {
        "name": "Updated Event Name",
        "dateTime": "...",
        "vendors": "...",
        "budget": "...",
        "guests": "..."
    }
    """
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        db = current_app.db
        
        # Find event and verify ownership
        event_data = db.events.find_one({
            '_id': ObjectId(event_id),
            'user_id': ObjectId(user_id)
        })
        
        if not event_data:
            return jsonify({'error': 'Event not found or unauthorized'}), 404
        
        # Prepare update
        update_fields = {'updated_at': datetime.utcnow()}
        
        if 'name' in data:
            name = data.get('name', '').strip()
            if not name:
                return jsonify({'error': 'Event name cannot be empty'}), 400
            update_fields['name'] = name
        
        if 'dateTime' in data:
            update_fields['date_time'] = data.get('dateTime', '').strip()
        
        if 'vendors' in data:
            update_fields['vendors'] = data.get('vendors', '').strip()
        
        if 'budget' in data:
            update_fields['budget'] = data.get('budget', '').strip()
        
        if 'guests' in data:
            update_fields['guests'] = data.get('guests', '').strip()
        
        # Update event
        db.events.update_one(
            {'_id': ObjectId(event_id)},
            {'$set': update_fields}
        )
        
        # Fetch updated event
        updated_event_data = db.events.find_one({'_id': ObjectId(event_id)})
        updated_event = Event.from_dict(updated_event_data)
        
        return jsonify({
            'message': 'Event updated successfully',
            'event': updated_event.to_json()
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@events_bp.route('/<event_id>', methods=['DELETE'])
@jwt_required()
def delete_event(event_id):
    """Delete an event"""
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        db = current_app.db
        
        # Delete event only if it belongs to the user
        result = db.events.delete_one({
            '_id': ObjectId(event_id),
            'user_id': ObjectId(user_id)
        })
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Event not found or unauthorized'}), 404
        
        return jsonify({'message': 'Event deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500
