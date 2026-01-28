from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base, University, Alumni
import random

engine = create_engine("postgresql://postgres:2006@127.0.0.1:5432/alumni_db")
Session = sessionmaker(bind=engine)
session = Session()

# Seed universities
universities = [
    {"name": "Panjab University", "code": "PU"},
    {"name": "Guru Nanak Dev University", "code": "GNDU"},
    {"name": "Punjab Agricultural University", "code": "PAU"},
    {"name": "Punjabi University", "code": "PUPU"},
    {"name": "Central University of Punjab", "code": "CUP"},
    # Add more if needed
]
for uni in universities:
    session.add(University(**uni))
session.commit()

uni_ids = [u.id for u in session.query(University).all()]

# Seed sample alumni with manual source
first_names = ["Priya", "Rahul", "Aman", "Simran", "Deepak"]
last_names = ["Sharma", "Singh", "Kaur", "Patel", "Gupta"]
degrees = ["B.Tech", "M.Tech", "MBA", "B.Sc", "M.Sc", "BBA"]
departments = ["Computer Science", "Mechanical", "Electrical", "Civil", "Electronics"]

# Add 80 manual entries
for i in range(80):
    session.add(Alumni(
        university_id=random.choice(uni_ids),
        first_name=random.choice(first_names),
        last_name=random.choice(last_names),
        email=f"user{i}@example.com",
        graduation_year=random.randint(2000, 2025),
        current_company=f"Company{random.randint(1, 20)}",
        is_verified=bool(random.getrandbits(1)),
        source='manual',  # Manual entry
        degree=random.choice(degrees),
        department=random.choice(departments)
    ))

# Add 20 OCR entries
university_names = ["Panjab University", "Guru Nanak Dev University", "Punjab Agricultural University"]
for i in range(20):
    first = random.choice(first_names)
    last = random.choice(last_names)
    session.add(Alumni(
        university_id=random.choice(uni_ids),
        first_name=first,
        last_name=last,
        email=f"ocr{i}@example.com",
        graduation_year=random.randint(2015, 2024),
        current_company=f"Company{random.randint(1, 30)}",
        is_verified=False,
        source='ocr',  # OCR imported
        degree=random.choice(degrees),
        department=random.choice(departments),
        university_name=random.choice(university_names),
        phone=f"+91-98765{random.randint(10000, 99999)}",
        notes="Imported via OCR"
    ))

session.commit()
print("✅ Successfully seeded:")
print("   - 5 Universities")
print("   - 80 Manual alumni entries")
print("   - 20 OCR alumni entries")
print("   Total: 100 alumni records")
session.close()
