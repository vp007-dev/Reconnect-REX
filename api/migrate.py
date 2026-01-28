from sqlalchemy import create_engine, text

DATABASE_URL = "postgresql://postgres:2006@127.0.0.1:5432/alumni_db"
engine = create_engine(DATABASE_URL)

def add_ocr_fields():
    with engine.connect() as connection:
        try:
            # Add new columns to existing alumni table
            connection.execute(text("ALTER TABLE alumni ADD COLUMN IF NOT EXISTS degree VARCHAR(255)"))
            connection.execute(text("ALTER TABLE alumni ADD COLUMN IF NOT EXISTS department VARCHAR(255)"))
            connection.execute(text("ALTER TABLE alumni ADD COLUMN IF NOT EXISTS phone VARCHAR(50)"))
            connection.execute(text("ALTER TABLE alumni ADD COLUMN IF NOT EXISTS notes TEXT"))
            connection.execute(text("ALTER TABLE alumni ADD COLUMN IF NOT EXISTS university_name VARCHAR(255)"))
            connection.execute(text("ALTER TABLE alumni ADD COLUMN IF NOT EXISTS source VARCHAR(50) DEFAULT 'manual'"))

            connection.commit()
            print("✅ Successfully added OCR fields to alumni table")

        except Exception as e:
            print(f"❌ Error adding fields: {e}")
            connection.rollback()

if __name__ == "__main__":
    add_ocr_fields()
