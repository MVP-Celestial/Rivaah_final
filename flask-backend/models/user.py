from datetime import datetime
from bson import ObjectId


# Schema for validation (used in some Flask apps)
USER_SCHEMA = {
    'name': {'type': 'string', 'required': True, 'minlength': 2},
    'email': {'type': 'string', 'required': True},
    'password_hash': {'type': 'string', 'required': True},
    'role': {'type': 'string', 'default': 'user'},
    'phone': {'type': 'string', 'nullable': True},
    'profile_picture': {'type': 'string', 'nullable': True},
    'location': {'type': 'string', 'nullable': True},
    'wedding_date': {'type': 'datetime', 'nullable': True},
    'partner_name': {'type': 'string', 'nullable': True},
    'bio': {'type': 'string', 'nullable': True, 'maxlength': 500},
    'created_at': {'type': 'datetime'},
    'updated_at': {'type': 'datetime'},
}


class User:
    """User model for wedding management app"""
    
    def __init__(
        self,
        name,
        email,
        password_hash,
        role='user',
        phone=None,
        profile_picture=None,
        location=None,
        wedding_date=None,
        partner_name=None,
        bio=None,
        created_at=None,
        updated_at=None,
        _id=None
    ):
        self._id = _id or ObjectId()
        self.name = name
        self.email = email
        self.password_hash = password_hash
        self.role = role
        self.phone = phone
        self.profile_picture = profile_picture
        self.location = location
        self.wedding_date = wedding_date
        self.partner_name = partner_name
        self.bio = bio
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()
    
    def to_dict(self):
        """Convert user to dictionary for MongoDB storage"""
        return {
            '_id': self._id,
            'name': self.name,
            'email': self.email,
            'password_hash': self.password_hash,
            'role': self.role,
            'phone': self.phone,
            'profile_picture': self.profile_picture,
            'location': self.location,
            'wedding_date': self.wedding_date,
            'partner_name': self.partner_name,
            'bio': self.bio,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
    
    def to_json(self):
        """Convert user to JSON-safe dictionary (excludes password)"""
        return {
            'id': str(self._id),
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'phone': self.phone,
            'profile_picture': self.profile_picture,
            'location': self.location,
            'wedding_date': self.wedding_date.isoformat() if self.wedding_date else None,
            'partner_name': self.partner_name,
            'bio': self.bio,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    @staticmethod
    def from_dict(data):
        """Create User from MongoDB document"""
        if data is None:
            return None
        return User(
            _id=data.get('_id'),
            name=data.get('name'),
            email=data.get('email'),
            password_hash=data.get('password_hash'),
            role=data.get('role', 'user'),
            phone=data.get('phone'),
            profile_picture=data.get('profile_picture'),
            location=data.get('location'),
            wedding_date=data.get('wedding_date'),
            partner_name=data.get('partner_name'),
            bio=data.get('bio'),
            created_at=data.get('created_at'),
            updated_at=data.get('updated_at')
        )