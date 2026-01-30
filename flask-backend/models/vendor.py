from datetime import datetime
from bson import ObjectId

# Vendor categories
VENDOR_CATEGORIES = [
    'Catering',
    'Photography',
    'Videography',
    'Decor',
    'Venue',
    'Astrologer',
    'Pandit',
    'Beautician',
    'Mehendi',
    'Music',
    'DJ',
    'Florist',
    'Invitation Cards',
    'Transportation',
    'Wedding Planner',
    'Jewelry',
    'Clothing',
    'Cake',
    'Other'
]


class Vendor:
    """Vendor model for wedding services"""
    
    def __init__(
        self,
        name,
        category,
        state,
        city,
        contact_phone=None,
        contact_email=None,
        contact_address=None,
        rating=0,
        services_offered=None,
        description=None,
        price_range=None,
        images=None,
        is_active=True,
        created_at=None,
        updated_at=None,
        _id=None
    ):
        self._id = _id or ObjectId()
        self.name = name
        self.category = category
        self.state = state
        self.city = city
        self.contact = {
            'phone': contact_phone,
            'email': contact_email,
            'address': contact_address
        }
        self.rating = rating
        self.services_offered = services_offered or []
        self.description = description
        self.price_range = price_range  # e.g., {'min': 10000, 'max': 50000, 'currency': 'INR'}
        self.images = images or []
        self.is_active = is_active
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()
    
    def to_dict(self):
        """Convert vendor to dictionary for MongoDB storage"""
        return {
            '_id': self._id,
            'name': self.name,
            'category': self.category,
            'state': self.state,
            'city': self.city,
            'contact': self.contact,
            'rating': self.rating,
            'services_offered': self.services_offered,
            'description': self.description,
            'price_range': self.price_range,
            'images': self.images,
            'is_active': self.is_active,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
    
    def to_json(self):
        """Convert vendor to JSON-safe dictionary"""
        return {
            'id': str(self._id),
            'name': self.name,
            'category': self.category,
            'state': self.state,
            'city': self.city,
            'contact': self.contact,
            'rating': self.rating,
            'services_offered': self.services_offered,
            'description': self.description,
            'price_range': self.price_range,
            'images': self.images,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    @staticmethod
    def from_dict(data):
        """Create Vendor from MongoDB document"""
        if data is None:
            return None
        contact = data.get('contact', {})
        return Vendor(
            _id=data.get('_id'),
            name=data.get('name'),
            category=data.get('category'),
            state=data.get('state'),
            city=data.get('city'),
            contact_phone=contact.get('phone'),
            contact_email=contact.get('email'),
            contact_address=contact.get('address'),
            rating=data.get('rating', 0),
            services_offered=data.get('services_offered', []),
            description=data.get('description'),
            price_range=data.get('price_range'),
            images=data.get('images', []),
            is_active=data.get('is_active', True),
            created_at=data.get('created_at'),
            updated_at=data.get('updated_at')
        )


# Vendor schema for validation
VENDOR_SCHEMA = {
    'name': {
        'type': 'string',
        'required': True,
        'min_length': 2,
        'max_length': 200
    },
    'category': {
        'type': 'string',
        'required': True,
        'allowed': VENDOR_CATEGORIES
    },
    'state': {
        'type': 'string',
        'required': True
    },
    'city': {
        'type': 'string',
        'required': True
    },
    'contact': {
        'type': 'object',
        'required': False
    },
    'services_offered': {
        'type': 'list',
        'required': False
    }
}
