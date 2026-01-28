"""
Create Database Script
This script creates the alumni_db database if it doesn't exist
"""
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

def create_database():
    print("🔧 Creating database 'alumni_db'...")
    
    try:
        # Connect to PostgreSQL server (default 'postgres' database)
        conn = psycopg2.connect(
            host="127.0.0.1",
            port=5432,
            user="postgres",
            password="2006",
            database="postgres"  # Connect to default database first
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Check if database exists
        cursor.execute("SELECT 1 FROM pg_database WHERE datname = 'alumni_db'")
        exists = cursor.fetchone()
        
        if exists:
            print("✅ Database 'alumni_db' already exists!")
        else:
            # Create database
            cursor.execute("CREATE DATABASE alumni_db")
            print("✅ Database 'alumni_db' created successfully!")
        
        cursor.close()
        conn.close()
        
        print("\nNext step: Run 'python setup_db.py' to create tables")
        
    except Exception as e:
        print(f"❌ Error creating database: {e}")
        print("\nMake sure:")
        print("1. PostgreSQL is running")
        print("2. User 'postgres' with password '2006' exists and has permissions")

if __name__ == "__main__":
    create_database()
