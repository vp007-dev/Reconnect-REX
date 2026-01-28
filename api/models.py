from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class University(Base):
    __tablename__ = 'universities'
    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False)
    code = Column(String(10), unique=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Alumni(Base):
    __tablename__ = 'alumni'
    id = Column(Integer, primary_key=True)
    university_id = Column(Integer, ForeignKey('universities.id'))
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True)
    graduation_year = Column(Integer, nullable=False)
    current_company = Column(String(255))
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # NEW FIELDS FOR OCR DATA
    degree = Column(String(255))  # Degree from OCR
    department = Column(String(255))  # Department from OCR
    phone = Column(String(50))  # Phone from OCR
    notes = Column(Text)  # Notes/additional info from OCR
    university_name = Column(String(255))  # University name from OCR (before mapping to university_id)
    source = Column(String(50), default='manual')  # 'ocr' or 'manual' to track data source
