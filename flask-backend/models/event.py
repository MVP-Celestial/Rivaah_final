from datetime import datetime
from bson import ObjectId

class Event:
    """Event model for wedding events/ceremonies"""
    
    def __init__(self, user_id, name, date_time, vendors, budget, guests, 
                 created_at=None, updated_at=None, _id=None):
        self._id = _id or ObjectId()
        self.user_id = user_id  # References User._id
        self.name = name
        self.date_time = date_time
        self.vendors = vendors
        self.budget = budget
        self.guests = guests
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()
    
    def to_dict(self):
        """Convert event to dictionary for MongoDB storage"""
        return {
            '_id': self._id,
            'user_id': self.user_id,
            'name': self.name,
            'date_time': self.date_time,
            'vendors': self.vendors,
            'budget': self.budget,
            'guests': self.guests,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
    
    def to_json(self):
        """Convert event to JSON-safe dictionary"""
        return {
            'id': str(self._id),
            'user_id': str(self.user_id),
            'name': self.name,
            'dateTime': self.date_time,  # Match frontend naming
            'vendors': self.vendors,
            'budget': self.budget,
            'guests': self.guests,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    @staticmethod
    def from_dict(data):
        """Create Event from MongoDB document"""
        if data is None:
            return None
        return Event(
            _id=data.get('_id'),
            user_id=data.get('user_id'),
            name=data.get('name'),
            date_time=data.get('date_time'),
            vendors=data.get('vendors'),
            budget=data.get('budget'),
            guests=data.get('guests'),
            created_at=data.get('created_at'),
            updated_at=data.get('updated_at')
        )
