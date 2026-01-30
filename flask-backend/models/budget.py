from datetime import datetime
from bson import ObjectId

class BudgetItem:
    """Budget item model for wedding budget tracking"""
    
    def __init__(self, user_id, category, estimated, actual, 
                 created_at=None, updated_at=None, _id=None):
        self._id = _id or ObjectId()
        self.user_id = user_id  # References User._id
        self.category = category
        self.estimated = estimated
        self.actual = actual
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()
    
    def to_dict(self):
        """Convert budget item to dictionary for MongoDB storage"""
        return {
            '_id': self._id,
            'user_id': self.user_id,
            'category': self.category,
            'estimated': self.estimated,
            'actual': self.actual,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
    
    def to_json(self):
        """Convert budget item to JSON-safe dictionary"""
        return {
            'id': str(self._id),
            'user_id': str(self.user_id),
            'category': self.category,
            'estimated': self.estimated,
            'actual': self.actual,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    @staticmethod
    def from_dict(data):
        """Create BudgetItem from MongoDB document"""
        if data is None:
            return None
        return BudgetItem(
            _id=data.get('_id'),
            user_id=data.get('user_id'),
            category=data.get('category'),
            estimated=data.get('estimated'),
            actual=data.get('actual'),
            created_at=data.get('created_at'),
            updated_at=data.get('updated_at')
        )


class UserBudget:
    """User's total budget setting"""
    
    def __init__(self, user_id, total_budget, created_at=None, updated_at=None, _id=None):
        self._id = _id or ObjectId()
        self.user_id = user_id
        self.total_budget = total_budget
        self.created_at = created_at or datetime.utcnow()
        self.updated_at = updated_at or datetime.utcnow()
    
    def to_dict(self):
        """Convert user budget to dictionary for MongoDB storage"""
        return {
            '_id': self._id,
            'user_id': self.user_id,
            'total_budget': self.total_budget,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
    
    def to_json(self):
        """Convert user budget to JSON-safe dictionary"""
        return {
            'id': str(self._id),
            'user_id': str(self.user_id),
            'total_budget': self.total_budget,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
    
    @staticmethod
    def from_dict(data):
        """Create UserBudget from MongoDB document"""
        if data is None:
            return None
        return UserBudget(
            _id=data.get('_id'),
            user_id=data.get('user_id'),
            total_budget=data.get('total_budget'),
            created_at=data.get('created_at'),
            updated_at=data.get('updated_at')
        )
