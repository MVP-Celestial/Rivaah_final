from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime

from models.budget import BudgetItem, UserBudget

budgets_bp = Blueprint('budgets', __name__)


@budgets_bp.route('/settings', methods=['GET'])
@jwt_required()
def get_budget_settings():
    """
    Get user's total budget setting
    
    Returns:
    {
        "total_budget": 1000000
    }
    """
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        db = current_app.db
        
        # Find user's budget setting
        budget_data = db.user_budgets.find_one({'user_id': ObjectId(user_id)})
        
        if not budget_data:
            return jsonify({'total_budget': 1000000}), 200  # Default
        
        budget = UserBudget.from_dict(budget_data)
        
        return jsonify({'total_budget': budget.total_budget}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@budgets_bp.route('/settings', methods=['PUT'])
@jwt_required()
def update_budget_settings():
    """
    Update user's total budget setting
    
    Request body:
    {
        "total_budget": 1500000
    }
    """
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        data = request.get_json()
        
        if not data or 'total_budget' not in data:
            return jsonify({'error': 'total_budget is required'}), 400
        
        total_budget = data.get('total_budget')
        
        if not isinstance(total_budget, (int, float)) or total_budget < 0:
            return jsonify({'error': 'total_budget must be a positive number'}), 400
        
        db = current_app.db
        
        # Upsert (update or insert) user's budget setting
        db.user_budgets.update_one(
            {'user_id': ObjectId(user_id)},
            {
                '$set': {
                    'total_budget': total_budget,
                    'updated_at': datetime.utcnow()
                },
                '$setOnInsert': {
                    'user_id': ObjectId(user_id),
                    'created_at': datetime.utcnow()
                }
            },
            upsert=True
        )
        
        return jsonify({
            'message': 'Budget settings updated successfully',
            'total_budget': total_budget
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@budgets_bp.route('/items', methods=['GET'])
@jwt_required()
def get_budget_items():
    """
    Get all budget items for the authenticated user
    
    Returns:
    {
        "items": [
            {
                "id": "...",
                "category": "Catering",
                "estimated": 300000,
                "actual": 320000,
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
        
        # Find all budget items for this user
        items_data = db.budget_items.find({'user_id': ObjectId(user_id)}).sort('created_at', -1)
        
        items = [BudgetItem.from_dict(item).to_json() for item in items_data]
        
        return jsonify({'items': items}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@budgets_bp.route('/items', methods=['POST'])
@jwt_required()
def create_budget_item():
    """
    Create a new budget item for the authenticated user
    
    Request body:
    {
        "category": "Photography",
        "estimated": 100000,
        "actual": 95000
    }
    """
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        category = data.get('category', '').strip()
        estimated = data.get('estimated')
        actual = data.get('actual')
        
        # Validation
        if not category:
            return jsonify({'error': 'Category is required'}), 400
        
        if estimated is None or not isinstance(estimated, (int, float)) or estimated < 0:
            return jsonify({'error': 'Valid estimated amount is required'}), 400
        
        if actual is None or not isinstance(actual, (int, float)) or actual < 0:
            return jsonify({'error': 'Valid actual amount is required'}), 400
        
        # Create new budget item
        budget_item = BudgetItem(
            user_id=ObjectId(user_id),
            category=category,
            estimated=estimated,
            actual=actual
        )
        
        db = current_app.db
        db.budget_items.insert_one(budget_item.to_dict())
        
        return jsonify({
            'message': 'Budget item created successfully',
            'item': budget_item.to_json()
        }), 201
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@budgets_bp.route('/items/<item_id>', methods=['PUT'])
@jwt_required()
def update_budget_item(item_id):
    """
    Update a budget item
    
    Request body:
    {
        "category": "Updated Category",
        "estimated": 110000,
        "actual": 100000
    }
    """
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        db = current_app.db
        
        # Find item and verify ownership
        item_data = db.budget_items.find_one({
            '_id': ObjectId(item_id),
            'user_id': ObjectId(user_id)
        })
        
        if not item_data:
            return jsonify({'error': 'Budget item not found or unauthorized'}), 404
        
        # Prepare update
        update_fields = {'updated_at': datetime.utcnow()}
        
        if 'category' in data:
            category = data.get('category', '').strip()
            if not category:
                return jsonify({'error': 'Category cannot be empty'}), 400
            update_fields['category'] = category
        
        if 'estimated' in data:
            estimated = data.get('estimated')
            if not isinstance(estimated, (int, float)) or estimated < 0:
                return jsonify({'error': 'Valid estimated amount is required'}), 400
            update_fields['estimated'] = estimated
        
        if 'actual' in data:
            actual = data.get('actual')
            if not isinstance(actual, (int, float)) or actual < 0:
                return jsonify({'error': 'Valid actual amount is required'}), 400
            update_fields['actual'] = actual
        
        # Update item
        db.budget_items.update_one(
            {'_id': ObjectId(item_id)},
            {'$set': update_fields}
        )
        
        # Fetch updated item
        updated_item_data = db.budget_items.find_one({'_id': ObjectId(item_id)})
        updated_item = BudgetItem.from_dict(updated_item_data)
        
        return jsonify({
            'message': 'Budget item updated successfully',
            'item': updated_item.to_json()
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@budgets_bp.route('/items/<item_id>', methods=['DELETE'])
@jwt_required()
def delete_budget_item(item_id):
    """Delete a budget item"""
    try:
        identity = get_jwt_identity()
        user_id = identity['id']
        
        db = current_app.db
        
        # Delete item only if it belongs to the user
        result = db.budget_items.delete_one({
            '_id': ObjectId(item_id),
            'user_id': ObjectId(user_id)
        })
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Budget item not found or unauthorized'}), 404
        
        return jsonify({'message': 'Budget item deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500
