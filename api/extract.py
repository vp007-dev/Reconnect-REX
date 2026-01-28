
import os
import json
from PIL import Image
import pytesseract
from openai import OpenAI


pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe"


ALUMNI_KEYS = [
    "full_name",
    "graduation_year",
    "degree",
    "department",
    "email",
    "phone",
    "university",
    "notes"
]

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))



def extract_text(image_path: str) -> str:
    """Extract text from an image using Tesseract OCR."""
    try:
        img = Image.open(image_path)
        text = pytesseract.image_to_string(img, lang='eng')
        return text.strip()
    except Exception as e:
        raise RuntimeError(f"Failed to extract text: {e}")

def build_prompt(raw_text: str) -> str:
    """Builds the prompt for GPT to structure alumni data."""
    example_format = {
        "full_name": "John Doe",
        "graduation_year": 2022,
        "degree": "B.Tech",
        "department": "Computer Science",
        "email": "john.doe@example.com",
        "phone": "+91-9876543210",
        "university": "Sharda University",
        "notes": "Class representative"
    }

    return f"""
Convert the following alumni text into a JSON array of objects
with these keys: {ALUMNI_KEYS}. Also Look for Typos, Invalid spaces in data or name or any anomalies in data and correct them.
Use null for missing values. Ensure valid JSON only. your response should only contain the corrected JSON format Text Example format:
[{json.dumps(example_format, ensure_ascii=False)}]

Text to process:
---
{raw_text}
---
"""

def structure_data(raw_text: str) -> str:
    try:
        prompt = build_prompt(raw_text)
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0  
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        raise RuntimeError(f"OpenAI API error: {e}")

def validate_output(data):
    if not isinstance(data, list):
        raise ValueError("Output is not a JSON array.")
    for entry in data:
        for key in ALUMNI_KEYS:
            if key not in entry:
                raise ValueError(f"Missing key '{key}' in entry: {entry}")
    return True

def process_file(image_path: str):
    print(f"Processing: {image_path}")
    raw_text = extract_text(image_path)
    print("Raw text extracted.")

    structured_output = structure_data(raw_text)
    print("Received response from OpenAI.")
    print(raw_text)

    try:
        alumni_data = json.loads(structured_output)
    except json.JSONDecodeError:
        print("❌ GPT output was not valid JSON. Output:")
        print(structured_output)
        return None

    try:
        validate_output(alumni_data)
        print("✅ Data validated successfully.")
        return alumni_data
    except ValueError as e:
        print(f"❌ Validation error: {e}")
        return None


if __name__ == "__main__":
    input_folder = "./alumni_files"
    for file_name in os.listdir(input_folder):
        if file_name.lower().endswith((".png", ".jpg", ".jpeg")):
            file_path = os.path.join(input_folder, file_name)
            data = process_file(file_path)
            if data:
                output_file = os.path.splitext(file_name)[0] + "_structured.json"
                with open(output_file, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=4, ensure_ascii=False)
                print(f"Saved structured data to {output_file}")
            print("-" * 50)
