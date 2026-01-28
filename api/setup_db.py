"""
Database Setup Script
This script creates all tables and initial data for the alumni_db
"""
from sqlalchemy import create_engine
from models import Base

DATABASE_URL = "postgresql://postgres:2006@127.0.0.1:5432/alumni_db"

def setup_database():
    print("🔧 Setting up database...")
    
    try:
        engine = create_engine(DATABASE_URL)
        
        # Create all tables
        print("📋 Creating tables...")
        Base.metadata.create_all(engine)
        print("✅ Tables created successfully!")
        
        print("\n✅ Database setup complete!")
        print("\nNext steps:")
        print("1. Run: python seed.py (to add sample data)")
        print("2. Start API: python -m uvicorn main:app --reload")
        
    except Exception as e:
        print(f"❌ Error setting up database: {e}")
        print("\nMake sure:")
        print("1. PostgreSQL is running")
        print("2. Database 'alumni_db' exists")
        print("3. User 'postgres' with password '2006' has access")

if __name__ == "__main__":
    setup_database()
