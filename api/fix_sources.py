"""
Fix NULL source values in alumni table
Sets source='manual' for all alumni with NULL source
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Alumni

DATABASE_URL = "postgresql://postgres:2006@127.0.0.1:5432/alumni_db"
engine = create_engine(DATABASE_URL)
Session = sessionmaker(bind=engine)
session = Session()

try:
    # Find all alumni with NULL source
    alumni_with_null_source = session.query(Alumni).filter(Alumni.source == None).all()
    
    print(f"Found {len(alumni_with_null_source)} alumni with NULL source")
    
    # Update them to 'manual'
    for alumnus in alumni_with_null_source:
        alumnus.source = 'manual'
    
    session.commit()
    print(f"✅ Successfully updated {len(alumni_with_null_source)} alumni to source='manual'")
    
    # Show current distribution
    total = session.query(Alumni).count()
    ocr_count = session.query(Alumni).filter(Alumni.source == 'ocr').count()
    manual_count = session.query(Alumni).filter(Alumni.source == 'manual').count()
    
    print(f"\nCurrent distribution:")
    print(f"  Total: {total}")
    print(f"  OCR: {ocr_count}")
    print(f"  Manual: {manual_count}")
    
except Exception as e:
    print(f"❌ Error: {e}")
    session.rollback()
finally:
    session.close()
