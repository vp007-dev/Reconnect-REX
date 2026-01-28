from fastapi import FastAPI, HTTPException, Depends
from fastapi import WebSocket, WebSocketDisconnect
from pydantic import BaseModel, EmailStr
from sqlalchemy import create_engine, func
from sqlalchemy.orm import sessionmaker, Session
from typing import List, Optional
from models import Alumni, University
import redis
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware
import json
import os
import requests

DATABASE_URL = "postgresql://postgres:2006@127.0.0.1:5432/alumni_db"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

app = FastAPI(title="Punjab Alumni Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Redis setup
try:
    redis_client = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)
    redis_client.ping()
    print("✅ Redis connected successfully")
except Exception:
    redis_client = None
    print("⚠️ Redis not available, using without caching")

# In-memory fallback stores
CHAT_STORE = {}
WS_CONNECTIONS = {}

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/health")
def health_check():
    return {"status": "OK", "timestamp": datetime.utcnow().isoformat()}

class AlumniCreate(BaseModel):
    university_id: int
    first_name: str
    last_name: str
    email: EmailStr
    graduation_year: int

class OCRAlumniCreate(BaseModel):
    full_name: Optional[str] = None
    graduation_year: Optional[int] = None
    degree: Optional[str] = None
    department: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    university: Optional[str] = None
    notes: Optional[str] = None

class OCRAlumniBulkCreate(BaseModel):
    alumni: List[OCRAlumniCreate]

class ChatMessage(BaseModel):
    conversation_id: str
    sender: str  # e.g., 'student:123' or 'alumni:456'
    message: str
    timestamp: Optional[str] = None

class AIReplyRequest(BaseModel):
    conversation_id: str
    mentor_name: str
    user_message: str
    student_name: Optional[str] = None
    degree: Optional[str] = None
    department: Optional[str] = None
    goals: Optional[str] = None
    history: Optional[List[dict]] = None

def get_or_create_university(db: Session, university_name: str) -> int:
    if not university_name:
        university_name = "Punjab University"

    university = db.query(University).filter(func.lower(University.name) == university_name.lower()).first()
    if university:
        return university.id

    # Generate code base
    base_code = ''.join([word[0].upper() for word in university_name.split()[:2]])
    if len(base_code) < 2:
        base_code = university_name[:3].upper()

    # Check for unique code by adding suffix if needed
    code = base_code
    suffix = 1
    while db.query(University).filter(University.code == code).first():
        code = f"{base_code}{suffix}"
        suffix += 1

    new_uni = University(name=university_name, code=code)
    db.add(new_uni)
    db.commit()
    db.refresh(new_uni)
    return new_uni.id

@app.post("/alumni/")
def create_alumni(alumni: AlumniCreate, db: Session = Depends(get_db)):
    try:
        db_alumni = Alumni(**alumni.dict())
        db.add(db_alumni)
        db.commit()
        db.refresh(db_alumni)
        return {"id": db_alumni.id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

# Stats endpoint - MUST be before /alumni/{alumni_id} to avoid route conflict
@app.get("/alumni/stats")
def get_alumni_stats(db: Session = Depends(get_db)):
    try:
        total_alumni = db.query(Alumni).count()
        ocr_alumni = db.query(Alumni).filter(Alumni.source == 'ocr').count()
        manual_alumni = db.query(Alumni).filter(Alumni.source == 'manual').count()

        by_year = db.query(
            Alumni.graduation_year,
            func.count(Alumni.id).label('count')
        ).group_by(Alumni.graduation_year).order_by(Alumni.graduation_year).all()

        by_university = db.query(
            Alumni.university_name,
            func.count(Alumni.id).label('count')
        ).filter(Alumni.university_name.isnot(None))\
         .group_by(Alumni.university_name).all()

        by_degree = db.query(
            Alumni.degree,
            func.count(Alumni.id).label('count')
        ).filter(Alumni.degree.isnot(None))\
         .group_by(Alumni.degree).all()

        return {
            "total_alumni": total_alumni,
            "ocr_alumni": ocr_alumni,
            "manual_alumni": manual_alumni,
            "by_year": {str(year): count for year, count in by_year if year},
            "by_university": {uni: count for uni, count in by_university if uni},
            "by_degree": {degree: count for degree, count in by_degree if degree},
            "last_updated": datetime.utcnow().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch stats: {str(e)}")

@app.get("/alumni/{alumni_id}")
def read_alumni(alumni_id: int, db: Session = Depends(get_db)):
    alumnus = db.query(Alumni).filter(Alumni.id == alumni_id).first()
    if not alumnus:
        raise HTTPException(status_code=404, detail="Alumni not found")
    return alumnus

@app.put("/alumni/{alumni_id}")
def update_alumni(alumni_id: int, alumni: AlumniCreate, db: Session = Depends(get_db)):
    alumnus = db.query(Alumni).filter(Alumni.id == alumni_id).first()
    if not alumnus:
        raise HTTPException(status_code=404, detail="Alumni not found")
    for key, val in alumni.dict().items():
        setattr(alumnus, key, val)
    db.commit()
    return {"status": "updated"}

@app.delete("/alumni/{alumni_id}")
def delete_alumni(alumni_id: int, db: Session = Depends(get_db)):
    alumnus = db.query(Alumni).filter(Alumni.id == alumni_id).first()
    if not alumnus:
        raise HTTPException(status_code=404, detail="Alumni not found")
    db.delete(alumnus)
    db.commit()
    return {"status": "deleted"}

@app.post("/alumni/bulk-create")
def bulk_create_alumni_from_ocr(data: OCRAlumniBulkCreate, db: Session = Depends(get_db)):
    created_alumni = []
    errors = []

    for idx, alumni_data in enumerate(data.alumni):
        try:
            print(f"Processing alumni {idx}: {alumni_data.dict()}")
            full_name = alumni_data.full_name or "Unknown"
            names = full_name.strip().split()
            first_name = names[0] if names else "Unknown"
            last_name = " ".join(names[1:]) if len(names) > 1 else ""

            university_id = get_or_create_university(db, alumni_data.university)
            email = alumni_data.email or f"{first_name.lower()}.{alumni_data.graduation_year or 2020}@alumni.edu"

            db_alumni = Alumni(
                university_id=university_id,
                first_name=first_name,
                last_name=last_name,
                email=email,
                graduation_year=alumni_data.graduation_year or 2020,
                degree=alumni_data.degree,
                department=alumni_data.department,
                phone=alumni_data.phone,
                notes=alumni_data.notes,
                university_name=alumni_data.university,
                source='ocr',
                is_verified=False,
                current_company=None,
            )
            db.add(db_alumni)
            created_alumni.append(db_alumni)
        except Exception as e:
            errors.append(f"Item {idx}: {str(e)}")
            print(f"Alumni item error: {errors[-1]}")
            continue

    if created_alumni:
        db.commit()

    return {
        "message": f"Created {len(created_alumni)} alumni",
        "inserted_count": len(created_alumni),
        "errors_count": len(errors),
        "errors": errors[:5],
        "alumni_ids": [a.id for a in created_alumni]
    }

@app.get("/alumni")
def get_all_alumni(
    limit: int = 10,
    offset: int = 0,
    source: Optional[str] = None,
    degree: Optional[str] = None,
    department: Optional[str] = None,
    db: Session = Depends(get_db)
):
    try:
        query = db.query(Alumni)
        if source:
            query = query.filter(Alumni.source == source)
        if degree:
            query = query.filter(func.lower(Alumni.degree) == degree.lower())
        if department:
            query = query.filter(func.lower(Alumni.department) == department.lower())

        alumni_list = query.offset(offset).limit(limit).all()
        total = query.count()

        return {
            "alumni": [
                {
                    "id": a.id,
                    "full_name": f"{a.first_name} {a.last_name}",
                    "first_name": a.first_name,
                    "last_name": a.last_name,
                    "email": a.email,
                    "graduation_year": a.graduation_year,
                    "university_id": a.university_id,
                    "current_company": a.current_company,
                    "is_verified": a.is_verified,
                    "created_at": a.created_at.isoformat() if a.created_at else None,

                    "degree": a.degree,
                    "department": a.department,
                    "phone": a.phone,
                    "notes": a.notes,
                    "university_name": a.university_name,
                    "source": a.source,
                }
                for a in alumni_list
            ],
            "total": total,
            "limit": limit,
            "offset": offset,
            "has_more": (offset + limit) < total,
            "filter": {"source": source},
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch alumni: {str(e)}")

# AI Mentor matching based on student's degree/department and seniority
@app.get("/match/mentors")
def match_mentors(student_id: int, limit: int = 5, db: Session = Depends(get_db)):
    student = db.query(Alumni).filter(Alumni.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    try:
        query = db.query(Alumni).filter(Alumni.id != student_id)
        # initial filters
        if student.degree:
            query = query.filter(func.lower(Alumni.degree) == func.lower(student.degree))
        if student.department:
            query = query.filter(func.lower(Alumni.department) == func.lower(student.department))
        if student.graduation_year:
            query = query.filter(Alumni.graduation_year <= student.graduation_year - 1)
        candidates = query.limit(100).all()

        def score(mentor: Alumni) -> float:
            s = 0.0
            # seniority
            if student.graduation_year and mentor.graduation_year:
                diff = max(0, student.graduation_year - mentor.graduation_year)
                s += min(diff, 15) * 2.0  # up to 30 points
            # degree/department exact match bonuses
            if student.degree and mentor.degree and student.degree.lower() == mentor.degree.lower():
                s += 20
            if student.department and mentor.department and student.department.lower() == mentor.department.lower():
                s += 20
            # verified/email present/current company
            if mentor.current_company:
                s += 10
            if mentor.is_verified:
                s += 5
            return s

        ranked = sorted(candidates, key=score, reverse=True)[:limit]
        return {
            "student_id": student_id,
            "suggestions": [
                {
                    "id": m.id,
                    "full_name": f"{m.first_name} {m.last_name}",
                    "email": m.email,
                    "degree": m.degree,
                    "department": m.department,
                    "graduation_year": m.graduation_year,
                    "current_company": m.current_company,
                    "score": score(m)
                }
                for m in ranked
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Matching failed: {str(e)}")

# Simple chat using Redis list or in-memory store
@app.post("/chat/send")
def chat_send(msg: ChatMessage):
    try:
        payload = {
            "sender": msg.sender,
            "message": msg.message,
            "timestamp": msg.timestamp or datetime.utcnow().isoformat(),
        }
        key = f"chat:{msg.conversation_id}"
        if redis_client:
            redis_client.rpush(key, json.dumps(payload))
        else:
            CHAT_STORE.setdefault(key, []).append(payload)
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat send failed: {str(e)}")

@app.get("/chat/history")
def chat_history(conversation_id: str, limit: int = 50):
    try:
        key = f"chat:{conversation_id}"
        messages = []
        if redis_client:
            # Get last N messages
            length = redis_client.llen(key)
            start = max(0, length - limit)
            items = redis_client.lrange(key, start, length)
            messages = [json.loads(i) for i in items]
        else:
            items = CHAT_STORE.get(key, [])
            messages = items[-limit:]
        return {"conversation_id": conversation_id, "messages": messages}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat history failed: {str(e)}")

# WebSocket chat channel
@app.websocket("/ws/chat")
async def chat_ws(websocket: WebSocket, conversation_id: str):
    await websocket.accept()
    key = f"chat:{conversation_id}"
    WS_CONNECTIONS.setdefault(key, set()).add(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            try:
                payload = json.loads(data)
            except Exception:
                payload = {"type": "message", "message": data}
            # broadcast
            clients = list(WS_CONNECTIONS.get(key, set()))
            for ws in clients:
                if ws is websocket:
                    continue
                try:
                    await ws.send_text(json.dumps(payload))
                except Exception:
                    pass
            # persist only real messages
            if payload.get("type") == "message":
                msg = {
                    "sender": payload.get("sender", "unknown"),
                    "message": payload.get("message", ""),
                    "timestamp": payload.get("timestamp") or datetime.utcnow().isoformat(),
                }
                if redis_client:
                    redis_client.rpush(key, json.dumps(msg))
                else:
                    CHAT_STORE.setdefault(key, []).append(msg)
    except WebSocketDisconnect:
        pass
    finally:
        WS_CONNECTIONS.get(key, set()).discard(websocket)

# Connections using Redis set
@app.post("/connections")
def add_connection(student_id: int, mentor_id: int):
    try:
        key = f"connections:{student_id}"
        if redis_client:
            redis_client.sadd(key, mentor_id)
        else:
            # simple in-memory set
            existing = set(map(int, CHAT_STORE.get(key, [])))
            existing.add(int(mentor_id))
            CHAT_STORE[key] = list(existing)
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Add connection failed: {str(e)}")

@app.get("/connections")
def list_connections(student_id: int, db: Session = Depends(get_db)):
    try:
        key = f"connections:{student_id}"
        ids = []
        if redis_client:
            ids = list(map(int, redis_client.smembers(key)))
        else:
            ids = list(map(int, CHAT_STORE.get(key, [])))
        mentors = db.query(Alumni).filter(Alumni.id.in_(ids) if ids else False).all()
        return {"student_id": student_id, "connections": [
            {"id": m.id, "full_name": f"{m.first_name} {m.last_name}", "email": m.email, "degree": m.degree, "department": m.department, "current_company": m.current_company}
        for m in mentors]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"List connections failed: {str(e)}")

@app.get("/connections/count")
def count_connections(student_id: int):
    try:
        key = f"connections:{student_id}"
        if redis_client:
            return {"student_id": student_id, "count": redis_client.scard(key)}
        return {"student_id": student_id, "count": len(CHAT_STORE.get(key, []))}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Count connections failed: {str(e)}")

# OpenRouter AI reply (Gemini Flash)
@app.post("/ai/reply")
def ai_reply(req: AIReplyRequest):
    api_key = os.environ.get("OPENROUTER_API_KEY")
    model = os.environ.get("OPENROUTER_MODEL", "google/gemini-flash-1.5")
    if not api_key:
        raise HTTPException(status_code=400, detail="OPENROUTER_API_KEY not configured")
    system_prompt = (
        f"You are {req.mentor_name}, a helpful senior alumni mentor. "
        "Write concise, actionable replies (3-5 sentences). Offer 1-3 concrete next steps. "
        "Keep a friendly tone. If needed, ask one follow-up question. No code fences unless the user asks for code."
    )
    context_bits = []
    if req.student_name: context_bits.append(f"Student: {req.student_name}")
    if req.degree: context_bits.append(f"Degree: {req.degree}")
    if req.department: context_bits.append(f"Department: {req.department}")
    if req.goals: context_bits.append(f"Goal: {req.goals}")
    ctx = " | ".join(context_bits) if context_bits else ""
    messages = [{"role": "system", "content": system_prompt}]
    if ctx:
        messages.append({"role": "system", "content": f"Context: {ctx}"})
    # include a small slice of history
    if req.history:
        for m in req.history[-6:]:
            role = 'assistant' if (m.get('sender','').startswith('mentor:')) else 'user'
            content = m.get('message','')
            if content:
                messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": req.user_message})

    try:
        r = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost",
                "X-Title": "Punjab Alumni Platform"
            },
            json={
                "model": model,
                "messages": messages,
                "temperature": 0.7,
                "max_tokens": 256
            },
            timeout=20
        )
        if r.status_code >= 300:
            raise HTTPException(status_code=r.status_code, detail=r.text)
        data = r.json()
        reply = (
            data.get("choices", [{}])[0]
                .get("message", {})
                .get("content", "Sorry, I couldn't generate a reply.")
        )
        return {"reply": reply}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OpenRouter error: {str(e)}")

# Stats endpoint moved above to avoid route conflict

@app.get("/universities")
def get_universities(db: Session = Depends(get_db)):
    try:
        universities = db.query(University).all()
        return {
            "universities": [
                {"id": u.id, "name": u.name, "code": u.code, "created_at": u.created_at.isoformat()}
                for u in universities
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch universities: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
