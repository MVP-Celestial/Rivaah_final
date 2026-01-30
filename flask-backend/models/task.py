from datetime import datetime
from bson import ObjectId

class Task:
    """Task model for user to-do items"""
    
    def __init__(self, user_id, text, completed=False, created_at=None, updated_at=None, _id=None):
        self._id = _id or ObjectId()
        self.user_id = user_id  # References User._id
        self.text = text
        self.completed = completed
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()
    
    def to_dict(self):
        """Convert task to dictionary for MongoDB storage"""
        return {
            '_id': self._id,
            'user_id': self.user_id,
            'text': self.text,
            'completed': self.completed,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
    
    def to_json(self):
        """Convert task to JSON-safe dictionary"""
        return {
            'id': str(self._id),
            'user_id': str(self.user_id),
            'text': self.text,
            'completed': self.completed,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    @staticmethod
    def from_dict(data):
        """Create Task from MongoDB document"""
        if data is None:
            return None
        return Task(
            _id=data.get('_id'),
            user_id=data.get('user_id'),
            text=data.get('text'),
            completed=data.get('completed', False),
            created_at=data.get('created_at'),
            updated_at=data.get('updated_at')
        )
