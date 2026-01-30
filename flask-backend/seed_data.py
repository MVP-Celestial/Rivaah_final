"""
Seed script to populate the database with sample vendors and an admin user
Run: python seed_data.py
"""

from pymongo import MongoClient
from datetime import datetime
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()

# Connect to MongoDB
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/wedding_app')
client = MongoClient(MONGO_URI)
db = client.get_database()

def hash_password(password):
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode('utf-8'), salt)

# Sample admin user
admin_user = {
    'name': 'Admin User',
    'email': 'admin@wedding.app',
    'password_hash': hash_password('admin123'),
    'role': 'admin',
    'created_at': datetime.utcnow()
}

# Sample vendors
sample_vendors = [
    {
        'name': 'Royal Catering Services',
        'category': 'Catering',
        'state': 'Maharashtra',
        'city': 'Mumbai',
        'contact': {
            'phone': '+91-9876543210',
            'email': 'info@royalcatering.com',
            'address': '123 Food Street, Andheri West, Mumbai'
        },
        'rating': 4.8,
        'services_offered': ['Vegetarian Menu', 'Non-Vegetarian Menu', 'Live Counters', 'Desserts'],
        'description': 'Premium wedding catering with 20+ years of experience',
        'price_range': {'min': 800, 'max': 2500, 'currency': 'INR', 'unit': 'per plate'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Lens & Light Photography',
        'category': 'Photography',
        'state': 'Maharashtra',
        'city': 'Mumbai',
        'contact': {
            'phone': '+91-9876543211',
            'email': 'book@lenslight.com',
            'address': '456 Studio Lane, Bandra, Mumbai'
        },
        'rating': 4.9,
        'services_offered': ['Wedding Photography', 'Pre-wedding Shoots', 'Drone Coverage', 'Photo Albums'],
        'description': 'Award-winning wedding photographers capturing your special moments',
        'price_range': {'min': 100000, 'max': 500000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Dream Decor Studios',
        'category': 'Decor',
        'state': 'Delhi',
        'city': 'New Delhi',
        'contact': {
            'phone': '+91-9876543212',
            'email': 'hello@dreamdecor.in',
            'address': '789 Decor Plaza, Connaught Place, Delhi'
        },
        'rating': 4.7,
        'services_offered': ['Stage Decoration', 'Floral Arrangements', 'Lighting', 'Entry Gates'],
        'description': 'Transform your venue into a magical wonderland',
        'price_range': {'min': 200000, 'max': 1000000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Grand Palace Venue',
        'category': 'Venue',
        'state': 'Rajasthan',
        'city': 'Jaipur',
        'contact': {
            'phone': '+91-9876543213',
            'email': 'events@grandpalace.com',
            'address': 'Grand Palace Road, Jaipur'
        },
        'rating': 4.6,
        'services_offered': ['Indoor Halls', 'Outdoor Lawns', 'Rooms for Guests', 'Parking'],
        'description': 'A royal heritage venue for your dream wedding',
        'price_range': {'min': 500000, 'max': 3000000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Pandit Sharma Ji',
        'category': 'Pandit',
        'state': 'Uttar Pradesh',
        'city': 'Varanasi',
        'contact': {
            'phone': '+91-9876543214',
            'email': 'pandit.sharma@gmail.com',
            'address': 'Dashashwamedh Ghat, Varanasi'
        },
        'rating': 5.0,
        'services_offered': ['Wedding Ceremonies', 'Havan', 'Satyanarayan Puja', 'Griha Pravesh'],
        'description': 'Experienced pandit with 30+ years of conducting traditional ceremonies',
        'price_range': {'min': 11000, 'max': 51000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Glamour Beauty Studio',
        'category': 'Beautician',
        'state': 'Karnataka',
        'city': 'Bangalore',
        'contact': {
            'phone': '+91-9876543215',
            'email': 'appointments@glamour.in',
            'address': 'MG Road, Bangalore'
        },
        'rating': 4.8,
        'services_offered': ['Bridal Makeup', 'Hair Styling', 'Nail Art', 'Spa Services'],
        'description': 'Celebrity makeup artists for your special day',
        'price_range': {'min': 25000, 'max': 150000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Mehendi by Neha',
        'category': 'Mehendi',
        'state': 'Gujarat',
        'city': 'Ahmedabad',
        'contact': {
            'phone': '+91-9876543216',
            'email': 'neha.mehendi@gmail.com',
            'address': 'CG Road, Ahmedabad'
        },
        'rating': 4.9,
        'services_offered': ['Bridal Mehendi', 'Arabic Designs', 'Indo-Western', 'Guest Mehendi'],
        'description': 'Intricate and beautiful mehendi designs by award-winning artist',
        'price_range': {'min': 5000, 'max': 50000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Rhythm Band & DJ',
        'category': 'Music',
        'state': 'Punjab',
        'city': 'Chandigarh',
        'contact': {
            'phone': '+91-9876543217',
            'email': 'book@rhythmband.com',
            'address': 'Sector 17, Chandigarh'
        },
        'rating': 4.7,
        'services_offered': ['Live Band', 'DJ Services', 'Dhol Players', 'Sangeet Performances'],
        'description': 'Get the party started with our amazing music crew',
        'price_range': {'min': 50000, 'max': 300000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Shastri Astrology Center',
        'category': 'Astrologer',
        'state': 'Maharashtra',
        'city': 'Pune',
        'contact': {
            'phone': '+91-9876543218',
            'email': 'shastri.jyotish@gmail.com',
            'address': 'FC Road, Pune'
        },
        'rating': 4.5,
        'services_offered': ['Kundli Matching', 'Muhurat Selection', 'Horoscope Reading', 'Remedies'],
        'description': 'Trusted astrologer for auspicious wedding dates and kundli matching',
        'price_range': {'min': 2100, 'max': 11000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    },
    {
        'name': 'Elite Wedding Planners',
        'category': 'Wedding Planner',
        'state': 'Delhi',
        'city': 'New Delhi',
        'contact': {
            'phone': '+91-9876543219',
            'email': 'plan@eliteweddings.com',
            'address': 'South Extension, New Delhi'
        },
        'rating': 4.9,
        'services_offered': ['Full Planning', 'Day-of Coordination', 'Destination Weddings', 'Vendor Management'],
        'description': 'Your stress-free wedding is our mission',
        'price_range': {'min': 300000, 'max': 2000000, 'currency': 'INR'},
        'images': [],
        'is_active': True,
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }
]

def seed_database():
    print("Seeding database...")
    
    # Clear existing data
    db.users.delete_many({})
    db.vendors.delete_many({})
    
    # Insert admin user
    db.users.insert_one(admin_user)
    print(f"Created admin user: {admin_user['email']} (password: admin123)")
    
    # Insert vendors
    db.vendors.insert_many(sample_vendors)
    print(f"Inserted {len(sample_vendors)} sample vendors")
    
    # Create indexes
    db.users.create_index('email', unique=True)
    db.vendors.create_index([('state', 1), ('city', 1)])
    db.vendors.create_index('category')
    db.vendors.create_index('rating')
    print("Created database indexes")
    
    print("\nDatabase seeded successfully!")
    print("\nAdmin credentials:")
    print("  Email: admin@wedding.app")
    print("  Password: admin123")

if __name__ == '__main__':
    seed_database()
