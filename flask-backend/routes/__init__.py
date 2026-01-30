from .auth import auth_bp
from .vendors import vendors_bp
from .tasks import tasks_bp
from .events import events_bp
from .budgets import budgets_bp

all = ['auth_bp', 'vendors_bp', 'tasks_bp', 'events_bp', 'budgets_bp']