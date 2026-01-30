from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime
from functools import wraps

from models.vendor import Vendor, VENDOR_CATEGORIES

vendors_bp = Blueprint('vendors', __name__)


def admin_required(fn):
    """Decorator to require admin role"""
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        identity = get_jwt_identity()
        if identity.get('role') != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return fn(*args, **kwargs)
    return wrapper


@vendors_bp.route('', methods=['GET'])
def get_vendors():
    """
    Get all vendors with optional filters
    
    Query parameters:
    - state: Filter by state (case-insensitive)
    - city: Filter by city (case-insensitive)
    - category: Filter by category
    - search: Search in name
    - min_rating: Minimum rating filter
    - page: Page number (default: 1)
    - limit: Items per page (default: 20, max: 100)
    """
    try:
        db = current_app.db
        
        # Build query filter
        query = {'is_active': True}
        
        # State filter (case-insensitive)
        state = request.args.get('state', '').strip()
        if state:
            query['state'] = {'$regex': f'^{state}$', '$options': 'i'}
        
        # City filter (case-insensitive)
        city = request.args.get('city', '').strip()
        if city:
            query['city'] = {'$regex': f'^{city}$', '$options': 'i'}
        
        # Category filter
        category = request.args.get('category', '').strip()
        if category:
            if category in VENDOR_CATEGORIES:
                query['category'] = category
            else:
                return jsonify({
                    'error': f'Invalid category. Must be one of: {", ".join(VENDOR_CATEGORIES)}'
                }), 400
        
        # Search filter (search in name)
        search = request.args.get('search', '').strip()
        if search:
            query['name'] = {'$regex': search, '$options': 'i'}
        
        # Rating filter
        min_rating = request.args.get('min_rating', type=float)
        if min_rating is not None:
            query['rating'] = {'$gte': min_rating}
        
        # Pagination
        page = request.args.get('page', 1, type=int)
        limit = request.args.get('limit', 20, type=int)
        
        # Validate pagination
        page = max(1, page)
        limit = min(max(1, limit), 100)  # Max 100 items per page
        skip = (page - 1) * limit
        
        # Get total count
        total = db.vendors.count_documents(query)
        
        # Get vendors
        vendors_cursor = db.vendors.find(query).sort([
            ('rating', -1),
            ('name', 1)
        ]).skip(skip).limit(limit)
        
        vendors = [Vendor.from_dict(v).to_json() for v in vendors_cursor]
        
        return jsonify({
            'vendors': vendors,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total,
                'total_pages': (total + limit - 1) // limit,
                'has_next': skip + limit < total,
                'has_prev': page > 1
            },
            'filters': {
                'state': state or None,
                'city': city or None,
                'category': category or None,
                'search': search or None,
                'min_rating': min_rating
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@vendors_bp.route('/<vendor_id>', methods=['GET'])
def get_vendor(vendor_id):
    """Get a single vendor by ID"""
    try:
        db = current_app.db
        
        if not ObjectId.is_valid(vendor_id):
            return jsonify({'error': 'Invalid vendor ID'}), 400
        
        vendor_data = db.vendors.find_one({'_id': ObjectId(vendor_id)})
        
        if not vendor_data:
            return jsonify({'error': 'Vendor not found'}), 404
        
        vendor = Vendor.from_dict(vendor_data)
        return jsonify({'vendor': vendor.to_json()}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@vendors_bp.route('', methods=['POST'])
@admin_required
def create_vendor():
    """
    Create a new vendor (admin only)
    
    Request body:
    {
        "name": "ABC Photography",
        "category": "Photography",
        "state": "Maharashtra",
        "city": "Mumbai",
        "contact": {
            "phone": "+91-9876543210",
            "email": "abc@photography.com",
            "address": "123 Main Street, Mumbai"
        },
        "services_offered": ["Wedding Photography", "Pre-wedding Shoots"],
        "description": "Professional wedding photography services",
        "price_range": {"min": 50000, "max": 200000, "currency": "INR"},
        "rating": 4.5
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        # Validate required fields
        errors = []
        
        name = data.get('name', '').strip()
        if not name or len(name) < 2:
            errors.append('Name is required and must be at least 2 characters')
        
        category = data.get('category', '').strip()
        if not category or category not in VENDOR_CATEGORIES:
            errors.append(f'Category must be one of: {", ".join(VENDOR_CATEGORIES)}')
        
        state = data.get('state', '').strip()
        if not state:
            errors.append('State is required')
        
        city = data.get('city', '').strip()
        if not city:
            errors.append('City is required')
        
        if errors:
            return jsonify({'error': 'Validation failed', 'details': errors}), 400
        
        # Extract contact details
        contact = data.get('contact', {})
        
        # Create vendor
        db = current_app.db
        vendor = Vendor(
            name=name,
            category=category,
            state=state,
            city=city,
            contact_phone=contact.get('phone'),
            contact_email=contact.get('email'),
            contact_address=contact.get('address'),
            rating=data.get('rating', 0),
            services_offered=data.get('services_offered', []),
            description=data.get('description'),
            price_range=data.get('price_range'),
            images=data.get('images', []),
            is_active=True,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        # Insert into database
        db.vendors.insert_one(vendor.to_dict())
        
        return jsonify({
            'message': 'Vendor created successfully',
            'vendor': vendor.to_json()
        }), 201
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@vendors_bp.route('/<vendor_id>', methods=['PUT'])
@admin_required
def update_vendor(vendor_id):
    """Update a vendor (admin only)"""
    try:
        db = current_app.db
        
        if not ObjectId.is_valid(vendor_id):
            return jsonify({'error': 'Invalid vendor ID'}), 400
        
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body is required'}), 400
        
        # Check if vendor exists
        existing = db.vendors.find_one({'_id': ObjectId(vendor_id)})
        if not existing:
            return jsonify({'error': 'Vendor not found'}), 404
        
        # Build update document
        update = {'$set': {'updated_at': datetime.utcnow()}}
        
        # Updatable fields
        if 'name' in data:
            update['$set']['name'] = data['name'].strip()
        if 'category' in data:
            if data['category'] not in VENDOR_CATEGORIES:
                return jsonify({'error': f'Invalid category'}), 400
            update['$set']['category'] = data['category']
        if 'state' in data:
            update['$set']['state'] = data['state'].strip()
        if 'city' in data:
            update['$set']['city'] = data['city'].strip()
        if 'contact' in data:
            update['$set']['contact'] = data['contact']
        if 'rating' in data:
            update['$set']['rating'] = data['rating']
        if 'services_offered' in data:
            update['$set']['services_offered'] = data['services_offered']
        if 'description' in data:
            update['$set']['description'] = data['description']
        if 'price_range' in data:
            update['$set']['price_range'] = data['price_range']
        if 'images' in data:
            update['$set']['images'] = data['images']
        if 'is_active' in data:
            update['$set']['is_active'] = data['is_active']
        
        # Update vendor
        db.vendors.update_one({'_id': ObjectId(vendor_id)}, update)
        
        # Get updated vendor
        vendor_data = db.vendors.find_one({'_id': ObjectId(vendor_id)})
        vendor = Vendor.from_dict(vendor_data)
        
        return jsonify({
            'message': 'Vendor updated successfully',
            'vendor': vendor.to_json()
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@vendors_bp.route('/<vendor_id>', methods=['DELETE'])
@admin_required
def delete_vendor(vendor_id):
    """Delete a vendor (admin only)"""
    try:
        db = current_app.db
        
        if not ObjectId.is_valid(vendor_id):
            return jsonify({'error': 'Invalid vendor ID'}), 400
        
        result = db.vendors.delete_one({'_id': ObjectId(vendor_id)})
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Vendor not found'}), 404
        
        return jsonify({'message': 'Vendor deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500


@vendors_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all vendor categories"""
    return jsonify({'categories': VENDOR_CATEGORIES}), 200


@vendors_bp.route('/locations', methods=['GET'])
def get_locations():
    """Get all available states and cities"""
    try:
        db = current_app.db
        
        # Get distinct states
        states = db.vendors.distinct('state', {'is_active': True})
        
        # Get cities grouped by state
        pipeline = [
            {'$match': {'is_active': True}},
            {'$group': {
                '_id': '$state',
                'cities': {'$addToSet': '$city'}
            }},
            {'$sort': {'_id': 1}}
        ]
        
        cities_by_state = list(db.vendors.aggregate(pipeline))
        
        return jsonify({
            'states': sorted(states),
            'cities_by_state': {item['_id']: sorted(item['cities']) for item in cities_by_state}
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Internal server error', 'details': str(e)}), 500
