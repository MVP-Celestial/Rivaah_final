from datetime import datetime
from bson import ObjectId

class User:
    """User model for authentication"""
    
    def __init__(self, name, email, password_hash, role='user', created_at=None, _id=None):
        self._id = _id or ObjectId()
        self.name = name
        self.email = email
        self.password_hash = password_hash
        self.role = role  # 'user' or 'admin'
        self.created_at = created_at or datetime.utcnow()
    
    def to_dict(self):
        """Convert user to dictionary for MongoDB storage"""
        return {
            '_id': self._id,
            'name': self.name,
            'email': self.email,
            'password_hash': self.password_hash,
            'role': self.role,
            'created_at': self.created_at
        }
    
    def to_json(self):
        """Convert user to JSON-safe dictionary (excludes password)"""
        return {
            'id': str(self._id),
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat()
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
            created_at=data.get('created_at')
        )


# User schema for validation
USER_SCHEMA = {
    'name': {
        'type': 'string',
        'required': True,
        'min_length': 2,
        'max_length': 100
    },
    'email': {
        'type': 'string',
        'required': True,
        'pattern': r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    },
    'password': {
        'type': 'string',
        'required': True,
        'min_length': 6
    }
}
