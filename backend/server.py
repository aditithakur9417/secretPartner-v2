from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import random
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== PRE-DEFINED DATA ====================

FAIRY_NAMES = [
    "Moonwhisper", "Starlight", "Shadowdancer", "Dreamweaver", "Nightbloom",
    "Sunfire", "Mistwalker", "Crystalheart", "Silverwind", "Goldendawn",
    "Twilightrose", "Emberwing", "Frostpetal", "Stormsinger", "Willowmist",
    "Ravenfeather", "Phoenixflame", "Oceanwhisper", "Forestsoul", "Stardust",
    "Lunarecho", "Solarbeam", "Thunderheart", "Rainbowveil", "Celestialwing",
    "Velvetnight", "Crimsontide", "Ivyspirit", "Pearlglow", "Sapphirebreeze",
    "Amberlight", "Jadedream", "Onyxshadow", "Diamondshine", "Rubyflame",
    "Emeraldwhisper", "Topazwind", "Opalsky", "Quartzstone", "Obsidianwing",
    "Azurewave", "Indigomist", "Violetdusk", "Magentaflare", "Scarletmoon",
    "Tealbreeze", "Corallight", "Amethystglow", "Turquoisedream", "Limewhisper"
]

ARCHETYPES = {
    "Listener": {
        "description": "Empathetic and patient, you create safe spaces for hearts to open.",
        "traits": ["empathetic", "patient", "understanding", "supportive"]
    },
    "Explorer": {
        "description": "Curious and adventurous, you seek new experiences and deep connections.",
        "traits": ["curious", "adventurous", "open-minded", "spontaneous"]
    },
    "Protector": {
        "description": "Caring and loyal, you stand by those who matter most.",
        "traits": ["caring", "loyal", "dependable", "nurturing"]
    },
    "Dreamer": {
        "description": "Imaginative and romantic, you see magic in everyday moments.",
        "traits": ["imaginative", "romantic", "creative", "idealistic"]
    },
    "Companion": {
        "description": "Warm and supportive, you bring comfort and joy to those around you.",
        "traits": ["warm", "supportive", "friendly", "reliable"]
    },
    "Adventurer": {
        "description": "Spontaneous and energetic, you live life to the fullest.",
        "traits": ["spontaneous", "energetic", "bold", "fun-loving"]
    }
}

QUESTIONNAIRE = [
    {
        "id": "q1",
        "question": "Your perfect evening involves...",
        "options": [
            {"text": "Deep conversations under the stars", "archetype": "Dreamer", "intent": "emotional connection"},
            {"text": "Exploring a new place together", "archetype": "Explorer", "intent": "romantic discovery"},
            {"text": "Cozy time at home with good company", "archetype": "Companion", "intent": "companionship"},
            {"text": "Spontaneous adventure", "archetype": "Adventurer", "intent": "romantic discovery"}
        ]
    },
    {
        "id": "q2",
        "question": "When connecting with someone, you value...",
        "options": [
            {"text": "Being truly heard and understood", "archetype": "Listener", "intent": "emotional connection"},
            {"text": "Loyalty and trust", "archetype": "Protector", "intent": "companionship"},
            {"text": "Shared dreams and aspirations", "archetype": "Dreamer", "intent": "romantic discovery"},
            {"text": "Excitement and fun", "archetype": "Adventurer", "intent": "romantic discovery"}
        ]
    },
    {
        "id": "q3",
        "question": "Adventure or comfort?",
        "options": [
            {"text": "Adventure - let's try something new!", "archetype": "Explorer", "intent": "romantic discovery"},
            {"text": "Comfort - I love familiar spaces", "archetype": "Companion", "intent": "companionship"},
            {"text": "Both - depends on the mood", "archetype": "Adventurer", "intent": "romantic discovery"},
            {"text": "Comfort with a touch of magic", "archetype": "Dreamer", "intent": "emotional connection"}
        ]
    },
    {
        "id": "q4",
        "question": "How do you show you care?",
        "options": [
            {"text": "Listening without judgment", "archetype": "Listener", "intent": "emotional connection"},
            {"text": "Being there through thick and thin", "archetype": "Protector", "intent": "companionship"},
            {"text": "Creating special moments", "archetype": "Dreamer", "intent": "romantic discovery"},
            {"text": "Making them laugh", "archetype": "Adventurer", "intent": "romantic discovery"}
        ]
    },
    {
        "id": "q5",
        "question": "What draws you to someone?",
        "options": [
            {"text": "Their depth and authenticity", "archetype": "Listener", "intent": "emotional connection"},
            {"text": "Their sense of wonder", "archetype": "Explorer", "intent": "romantic discovery"},
            {"text": "Their kindness and warmth", "archetype": "Companion", "intent": "companionship"},
            {"text": "Their strength and reliability", "archetype": "Protector", "intent": "companionship"}
        ]
    },
    {
        "id": "q6",
        "question": "In a relationship, you're the one who...",
        "options": [
            {"text": "Plans thoughtful surprises", "archetype": "Dreamer", "intent": "romantic discovery"},
            {"text": "Keeps things exciting", "archetype": "Adventurer", "intent": "romantic discovery"},
            {"text": "Provides steady support", "archetype": "Protector", "intent": "companionship"},
            {"text": "Creates a warm atmosphere", "archetype": "Companion", "intent": "companionship"}
        ]
    },
    {
        "id": "q7",
        "question": "Your ideal first conversation is about...",
        "options": [
            {"text": "Dreams and passions", "archetype": "Dreamer", "intent": "emotional connection"},
            {"text": "Life experiences and stories", "archetype": "Explorer", "intent": "romantic discovery"},
            {"text": "Values and what matters most", "archetype": "Listener", "intent": "emotional connection"},
            {"text": "Fun memories and adventures", "archetype": "Adventurer", "intent": "romantic discovery"}
        ]
    },
    {
        "id": "q8",
        "question": "What makes you feel connected?",
        "options": [
            {"text": "Meaningful silence", "archetype": "Listener", "intent": "emotional connection"},
            {"text": "Shared laughter", "archetype": "Adventurer", "intent": "romantic discovery"},
            {"text": "Feeling protected and safe", "archetype": "Protector", "intent": "companionship"},
            {"text": "Understanding without words", "archetype": "Dreamer", "intent": "emotional connection"}
        ]
    }
]

ARCHETYPE_COMPATIBILITY = {
    "Listener": {"Explorer": 0.9, "Dreamer": 0.85, "Protector": 0.75, "Companion": 0.8, "Adventurer": 0.7, "Listener": 0.95},
    "Explorer": {"Listener": 0.9, "Adventurer": 0.95, "Dreamer": 0.8, "Companion": 0.7, "Protector": 0.75, "Explorer": 0.85},
    "Protector": {"Dreamer": 0.9, "Companion": 0.85, "Listener": 0.75, "Explorer": 0.75, "Adventurer": 0.65, "Protector": 0.8},
    "Dreamer": {"Protector": 0.9, "Listener": 0.85, "Explorer": 0.8, "Companion": 0.75, "Adventurer": 0.7, "Dreamer": 0.95},
    "Companion": {"Protector": 0.85, "Listener": 0.8, "Explorer": 0.7, "Dreamer": 0.75, "Adventurer": 0.75, "Companion": 0.9},
    "Adventurer": {"Explorer": 0.95, "Listener": 0.7, "Dreamer": 0.7, "Companion": 0.75, "Protector": 0.65, "Adventurer": 0.8}
}

# ==================== MODELS ====================

class SignupRequest(BaseModel):
    email: str
    password: str
    
class LoginRequest(BaseModel):
    email: str
    password: str

class BasicInfo(BaseModel):
    age: int
    gender: str
    preference: str
    intent: str

class QuestionnaireAnswer(BaseModel):
    question_id: str
    selected_option: int

class DestinyIdentity(BaseModel):
    fairy_name: str
    archetype: str
    description: str

class PhotoInfo(BaseModel):
    url: Optional[str] = None
    status: str = "none"  # none, active, draft
    draft_url: Optional[str] = None

class Photo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    url: str
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Subscription(BaseModel):
    is_active: bool = False
    tier: str = "free"  # free, premium

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: Optional[str] = None
    password_hash: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    basic_info: Optional[BasicInfo] = None
    questionnaire_answers: List[QuestionnaireAnswer] = []
    destiny_identity: Optional[DestinyIdentity] = None
    photos: List[Photo] = []  # Up to 3 photos
    tokens: int = 10  # Starting tokens
    reserved_tokens: int = 0  # Tokens locked for pending reveals
    subscription: Subscription = Field(default_factory=Subscription)
    is_onboarding_complete: bool = False
    last_active: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Match(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user1_id: str
    user2_id: str
    compatibility_score: int
    shared_interests: List[str] = []
    status: str = "suggested"  # suggested, connected, revealed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    conversation_started: bool = False

class Message(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    match_id: str
    sender_id: str
    type: str  # text, voice, reaction
    content: str
    voice_url: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_read: bool = False

class Reveal(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    match_id: str
    requester_id: str
    status: str = "pending"  # pending, accepted, declined
    tokens_used: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    revealed_at: Optional[datetime] = None

class BlockReport(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    reporter_id: str
    reported_id: str
    type: str  # block, report
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== HELPER FUNCTIONS ====================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash password"""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create JWT token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def calculate_archetype_from_answers(answers: List[QuestionnaireAnswer]) -> str:
    """Calculate archetype based on questionnaire answers"""
    archetype_scores = {archetype: 0 for archetype in ARCHETYPES.keys()}
    
    for answer in answers:
        question = next((q for q in QUESTIONNAIRE if q["id"] == answer.question_id), None)
        if question and 0 <= answer.selected_option < len(question["options"]):
            selected = question["options"][answer.selected_option]
            archetype_scores[selected["archetype"]] += 1
    
    # Get archetype with highest score
    max_score = max(archetype_scores.values())
    top_archetypes = [arch for arch, score in archetype_scores.items() if score == max_score]
    
    # If tie, randomly select from top archetypes
    return random.choice(top_archetypes)

def generate_unique_fairy_name(existing_names: List[str]) -> str:
    """Generate a unique fairy name not in existing names"""
    available_names = [name for name in FAIRY_NAMES if name not in existing_names]
    if not available_names:
        # If all names taken, add a number suffix
        return f"{random.choice(FAIRY_NAMES)}{random.randint(1, 999)}"
    return random.choice(available_names)

async def get_existing_fairy_names() -> List[str]:
    """Get all existing fairy names from database"""
    users = await db.users.find(
        {"destiny_identity.fairy_name": {"$exists": True}},
        {"destiny_identity.fairy_name": 1, "_id": 0}
    ).to_list(None)
    return [user["destiny_identity"]["fairy_name"] for user in users if "destiny_identity" in user]

# ==================== API ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Destiny Dating API"}

# ==================== AUTHENTICATION ====================

@api_router.post("/auth/signup")
async def signup(signup_data: SignupRequest):
    """Create a new user account"""
    try:
        # Check if email already exists
        existing_user = await db.users.find_one({"email": signup_data.email}, {"_id": 0})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Create new user
        user = User(
            email=signup_data.email,
            password_hash=get_password_hash(signup_data.password)
        )
        
        user_dict = user.model_dump()
        user_dict["created_at"] = user_dict["created_at"].isoformat()
        user_dict["last_active"] = user_dict["last_active"].isoformat()
        
        await db.users.insert_one(user_dict)
        
        # Create access token
        access_token = create_access_token(data={"sub": user.id, "email": user.email})
        
        return {
            "success": True,
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": user.id,
            "email": user.email
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/auth/login")
async def login(login_data: LoginRequest):
    """Login user"""
    try:
        # Find user by email
        user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Verify password
        if not verify_password(login_data.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Create access token
        access_token = create_access_token(data={"sub": user["id"], "email": user["email"]})
        
        # Update last active
        await db.users.update_one(
            {"id": user["id"]},
            {"$set": {"last_active": datetime.now(timezone.utc).isoformat()}}
        )
        
        return {
            "success": True,
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": user["id"],
            "email": user["email"],
            "is_onboarding_complete": user.get("is_onboarding_complete", False)
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Get questionnaire
@api_router.get("/onboarding/questionnaire")
async def get_questionnaire():
    return {"questions": QUESTIONNAIRE}

# Save basic info
@api_router.post("/onboarding/basic")
async def save_basic_info(user_id: str, basic_info: BasicInfo):
    try:
        # Check if user exists
        existing_user = await db.users.find_one({"id": user_id}, {"_id": 0})
        
        if existing_user:
            # Update existing user
            await db.users.update_one(
                {"id": user_id},
                {"$set": {
                    "basic_info": basic_info.model_dump(),
                    "last_active": datetime.now(timezone.utc).isoformat()
                }}
            )
        else:
            # Create new user
            user = User(id=user_id, basic_info=basic_info)
            user_dict = user.model_dump()
            user_dict["created_at"] = user_dict["created_at"].isoformat()
            user_dict["last_active"] = user_dict["last_active"].isoformat()
            await db.users.insert_one(user_dict)
        
        return {"success": True, "message": "Basic info saved"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Save questionnaire answers
@api_router.post("/onboarding/questionnaire")
async def save_questionnaire(user_id: str, answers: List[QuestionnaireAnswer]):
    try:
        await db.users.update_one(
            {"id": user_id},
            {"$set": {
                "questionnaire_answers": [answer.model_dump() for answer in answers],
                "last_active": datetime.now(timezone.utc).isoformat()
            }}
        )
        return {"success": True, "message": "Questionnaire saved"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Generate destiny identity
@api_router.post("/onboarding/generate-destiny")
async def generate_destiny(user_id: str):
    try:
        # Get user
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Calculate archetype
        answers = [QuestionnaireAnswer(**ans) for ans in user.get("questionnaire_answers", [])]
        archetype = calculate_archetype_from_answers(answers)
        
        # Generate unique fairy name
        existing_names = await get_existing_fairy_names()
        fairy_name = generate_unique_fairy_name(existing_names)
        
        # Create destiny identity
        destiny_identity = DestinyIdentity(
            fairy_name=fairy_name,
            archetype=archetype,
            description=ARCHETYPES[archetype]["description"]
        )
        
        # Update user
        await db.users.update_one(
            {"id": user_id},
            {"$set": {
                "destiny_identity": destiny_identity.model_dump(),
                "is_onboarding_complete": True,
                "last_active": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        return {
            "success": True,
            "destiny_identity": destiny_identity.model_dump()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Get user profile
@api_router.get("/user/profile")
async def get_user_profile(user_id: str):
    try:
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Convert ISO strings back to datetime for response
        if isinstance(user.get("created_at"), str):
            user["created_at"] = datetime.fromisoformat(user["created_at"])
        if isinstance(user.get("last_active"), str):
            user["last_active"] = datetime.fromisoformat(user["last_active"])
        
        return user
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== DISCOVERY & MATCHING ====================

async def calculate_compatibility_score(user1_data: dict, user2_data: dict) -> int:
    """Calculate compatibility score between two users (0-100)"""
    score = 0
    
    # 1. Intent alignment (40 points)
    if user1_data.get("basic_info", {}).get("intent") == user2_data.get("basic_info", {}).get("intent"):
        score += 40
    else:
        score += 20  # Partial credit for different but compatible intents
    
    # 2. Interest overlap from questionnaire (30 points)
    user1_answers = [ans.get("selected_option") for ans in user1_data.get("questionnaire_answers", [])]
    user2_answers = [ans.get("selected_option") for ans in user2_data.get("questionnaire_answers", [])]
    
    if user1_answers and user2_answers:
        matches = sum(1 for a1, a2 in zip(user1_answers, user2_answers) if a1 == a2)
        overlap_percentage = matches / max(len(user1_answers), len(user2_answers))
        score += int(overlap_percentage * 30)
    
    # 3. Archetype compatibility (20 points)
    user1_archetype = user1_data.get("destiny_identity", {}).get("archetype")
    user2_archetype = user2_data.get("destiny_identity", {}).get("archetype")
    
    if user1_archetype and user2_archetype:
        compatibility = ARCHETYPE_COMPATIBILITY.get(user1_archetype, {}).get(user2_archetype, 0.5)
        score += int(compatibility * 20)
    
    # 4. Activity freshness (10 points) - both users active
    score += 10
    
    return min(score, 100)

def get_shared_interests(user1_data: dict, user2_data: dict) -> list:
    """Extract shared interests/vibes based on questionnaire answers"""
    shared = []
    
    user1_answers = user1_data.get("questionnaire_answers", [])
    user2_answers = user2_data.get("questionnaire_answers", [])
    
    for u1_ans, u2_ans in zip(user1_answers, user2_answers):
        if u1_ans.get("selected_option") == u2_ans.get("selected_option"):
            q_id = u1_ans.get("question_id")
            question = next((q for q in QUESTIONNAIRE if q["id"] == q_id), None)
            if question:
                option_text = question["options"][u1_ans.get("selected_option")]["text"]
                # Extract key phrases
                if "conversations" in option_text.lower():
                    shared.append("Deep conversations")
                elif "adventure" in option_text.lower():
                    shared.append("Adventure seeking")
                elif "comfort" in option_text.lower():
                    shared.append("Comfort & coziness")
                elif "loyalty" in option_text.lower():
                    shared.append("Loyalty & trust")
    
    # Add archetype-based shared vibes
    user1_archetype = user1_data.get("destiny_identity", {}).get("archetype")
    user2_archetype = user2_data.get("destiny_identity", {}).get("archetype")
    
    if user1_archetype == user2_archetype:
        shared.append(f"Both {user1_archetype}s")
    
    return list(set(shared))[:3]  # Return max 3 unique shared interests

@api_router.get("/discovery/cards")
async def get_discovery_cards(user_id: str, limit: int = 5):
    """Get curated destiny cards for discovery"""
    try:
        # Get current user
        current_user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not current_user or not current_user.get("is_onboarding_complete"):
            raise HTTPException(status_code=400, detail="Complete onboarding first")
        
        # Get user's preference
        preference = current_user.get("basic_info", {}).get("preference", "Everyone")
        
        # Build query for potential matches
        match_query = {
            "id": {"$ne": user_id},  # Not self
            "is_onboarding_complete": True
        }
        
        # Filter by preference
        if preference != "Everyone":
            match_query["basic_info.gender"] = preference.rstrip('s')  # "Men" -> "Man"
        
        # Get existing matches/connections to exclude
        existing_matches = await db.matches.find(
            {"$or": [{"user1_id": user_id}, {"user2_id": user_id}]},
            {"_id": 0}
        ).to_list(None)
        
        existing_user_ids = set()
        for match in existing_matches:
            existing_user_ids.add(match.get("user1_id"))
            existing_user_ids.add(match.get("user2_id"))
        existing_user_ids.discard(user_id)
        
        if existing_user_ids:
            match_query["id"] = {"$nin": list(existing_user_ids)}
        
        # Get potential matches
        potential_matches = await db.users.find(match_query, {"_id": 0}).to_list(50)
        
        # Calculate compatibility scores
        scored_matches = []
        for match_user in potential_matches:
            score = await calculate_compatibility_score(current_user, match_user)
            shared_interests = get_shared_interests(current_user, match_user)
            
            scored_matches.append({
                "user_id": match_user["id"],
                "fairy_name": match_user.get("destiny_identity", {}).get("fairy_name"),
                "archetype": match_user.get("destiny_identity", {}).get("archetype"),
                "description": match_user.get("destiny_identity", {}).get("description"),
                "compatibility_score": score,
                "shared_interests": shared_interests,
                "age": match_user.get("basic_info", {}).get("age")
            })
        
        # Sort by compatibility score
        scored_matches.sort(key=lambda x: x["compatibility_score"], reverse=True)
        
        # Return top matches
        return {
            "cards": scored_matches[:limit],
            "total_available": len(scored_matches)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/discovery/start-conversation")
async def start_conversation(user_id: str, match_user_id: str):
    """Start a conversation with a matched user"""
    try:
        # Verify both users exist
        current_user = await db.users.find_one({"id": user_id}, {"_id": 0})
        match_user = await db.users.find_one({"id": match_user_id}, {"_id": 0})
        
        if not current_user or not match_user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if match already exists
        existing_match = await db.matches.find_one({
            "$or": [
                {"user1_id": user_id, "user2_id": match_user_id},
                {"user1_id": match_user_id, "user2_id": user_id}
            ]
        }, {"_id": 0})
        
        if existing_match:
            return {
                "success": True,
                "match_id": existing_match["id"],
                "message": "Match already exists"
            }
        
        # Calculate compatibility
        score = await calculate_compatibility_score(current_user, match_user)
        shared_interests = get_shared_interests(current_user, match_user)
        
        # Create match
        match = Match(
            user1_id=user_id,
            user2_id=match_user_id,
            compatibility_score=score,
            shared_interests=shared_interests,
            status="connected",
            conversation_started=True
        )
        
        match_dict = match.model_dump()
        match_dict["created_at"] = match_dict["created_at"].isoformat()
        
        await db.matches.insert_one(match_dict)
        
        return {
            "success": True,
            "match_id": match.id,
            "message": "Conversation started"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/matches/list")
async def get_matches_list(user_id: str):
    """Get list of user's matches/conversations"""
    try:
        # Get all matches for user
        matches = await db.matches.find(
            {
                "$or": [{"user1_id": user_id}, {"user2_id": user_id}],
                "conversation_started": True
            },
            {"_id": 0}
        ).to_list(None)
        
        # Enrich with match user data
        enriched_matches = []
        for match in matches:
            other_user_id = match["user2_id"] if match["user1_id"] == user_id else match["user1_id"]
            other_user = await db.users.find_one({"id": other_user_id}, {"_id": 0})
            
            if other_user:
                # Get last message
                last_message = await db.messages.find_one(
                    {"match_id": match["id"]},
                    {"_id": 0},
                    sort=[("timestamp", -1)]
                )
                
                enriched_matches.append({
                    "match_id": match["id"],
                    "other_user_id": other_user_id,
                    "fairy_name": other_user.get("destiny_identity", {}).get("fairy_name"),
                    "archetype": other_user.get("destiny_identity", {}).get("archetype"),
                    "compatibility_score": match["compatibility_score"],
                    "status": match["status"],
                    "created_at": match["created_at"],
                    "last_message": last_message.get("content", "Start a conversation") if last_message else "Start a conversation"
                })
        
        return {"matches": enriched_matches}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== MESSAGING & COMMUNICATION ====================

import re

def contains_blocked_content(text: str) -> bool:
    """Check if message contains phone numbers, emails, or social handles"""
    # Phone number patterns
    phone_patterns = [
        r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b',  # 123-456-7890
        r'\b\d{10,}\b',  # 1234567890
        r'\+\d{1,3}[-.]?\d{1,14}\b'  # +1-234-567-8900
    ]
    
    # Email pattern
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    
    # Social media handles
    social_patterns = [
        r'@[\w]+',  # @username
        r'instagram\.com',
        r'facebook\.com',
        r'twitter\.com',
        r'snapchat',
        r'whatsapp',
        r'telegram'
    ]
    
    # Check all patterns
    for pattern in phone_patterns + social_patterns:
        if re.search(pattern, text, re.IGNORECASE):
            return True
    
    if re.search(email_pattern, text):
        return True
    
    return False

class MessageSend(BaseModel):
    match_id: str
    sender_id: str
    content: str

class VoiceMessageSend(BaseModel):
    match_id: str
    sender_id: str
    voice_data: str  # base64 encoded audio
    duration: int  # in seconds

class ReactionSend(BaseModel):
    match_id: str
    sender_id: str
    reaction: str  # emoji or reaction type

@api_router.get("/messages/{match_id}")
async def get_messages(match_id: str, user_id: str):
    """Get all messages for a match"""
    try:
        # Verify user is part of this match
        match = await db.matches.find_one({"id": match_id}, {"_id": 0})
        if not match:
            raise HTTPException(status_code=404, detail="Match not found")
        
        if user_id not in [match["user1_id"], match["user2_id"]]:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Get messages
        messages = await db.messages.find(
            {"match_id": match_id},
            {"_id": 0}
        ).sort("timestamp", 1).to_list(None)
        
        # Convert timestamps
        for msg in messages:
            if isinstance(msg.get("timestamp"), str):
                msg["timestamp"] = datetime.fromisoformat(msg["timestamp"])
        
        # Get other user info
        other_user_id = match["user2_id"] if match["user1_id"] == user_id else match["user1_id"]
        other_user = await db.users.find_one({"id": other_user_id}, {"_id": 0})
        
        return {
            "messages": messages,
            "other_user": {
                "fairy_name": other_user.get("destiny_identity", {}).get("fairy_name"),
                "archetype": other_user.get("destiny_identity", {}).get("archetype")
            },
            "match_status": match["status"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/messages/send")
async def send_message(message_data: MessageSend):
    """Send a text message"""
    try:
        # Verify match exists and user is part of it
        match = await db.matches.find_one({"id": message_data.match_id}, {"_id": 0})
        if not match:
            raise HTTPException(status_code=404, detail="Match not found")
        
        if message_data.sender_id not in [match["user1_id"], match["user2_id"]]:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Check for blocked content
        if contains_blocked_content(message_data.content):
            raise HTTPException(
                status_code=400, 
                detail="Your message contains restricted content (phone numbers, emails, or social media handles). Please keep the conversation here for your safety."
            )
        
        # Create message
        message = Message(
            match_id=message_data.match_id,
            sender_id=message_data.sender_id,
            type="text",
            content=message_data.content
        )
        
        message_dict = message.model_dump()
        message_dict["timestamp"] = message_dict["timestamp"].isoformat()
        
        await db.messages.insert_one(message_dict)
        
        return {
            "success": True,
            "message_id": message.id,
            "timestamp": message.timestamp
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/messages/voice")
async def send_voice_message(voice_data: VoiceMessageSend):
    """Send a voice message"""
    try:
        # Verify match exists and user is part of it
        match = await db.matches.find_one({"id": voice_data.match_id}, {"_id": 0})
        if not match:
            raise HTTPException(status_code=404, detail="Match not found")
        
        if voice_data.sender_id not in [match["user1_id"], match["user2_id"]]:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Limit voice message duration (30 seconds for free users)
        if voice_data.duration > 30:
            raise HTTPException(status_code=400, detail="Voice message too long (max 30 seconds)")
        
        # Create voice message
        message = Message(
            match_id=voice_data.match_id,
            sender_id=voice_data.sender_id,
            type="voice",
            content=f"Voice message ({voice_data.duration}s)",
            voice_url=voice_data.voice_data  # Store base64 data
        )
        
        message_dict = message.model_dump()
        message_dict["timestamp"] = message_dict["timestamp"].isoformat()
        
        await db.messages.insert_one(message_dict)
        
        return {
            "success": True,
            "message_id": message.id
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/messages/reaction")
async def send_reaction(reaction_data: ReactionSend):
    """Send a reaction/emoji"""
    try:
        # Verify match exists
        match = await db.matches.find_one({"id": reaction_data.match_id}, {"_id": 0})
        if not match:
            raise HTTPException(status_code=404, detail="Match not found")
        
        if reaction_data.sender_id not in [match["user1_id"], match["user2_id"]]:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        # Create reaction message
        message = Message(
            match_id=reaction_data.match_id,
            sender_id=reaction_data.sender_id,
            type="reaction",
            content=reaction_data.reaction
        )
        
        message_dict = message.model_dump()
        message_dict["timestamp"] = message_dict["timestamp"].isoformat()
        
        await db.messages.insert_one(message_dict)
        
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== REVEAL SYSTEM ====================

class RevealRequest(BaseModel):
    match_id: str
    requester_id: str
    pay_both_tokens: bool = False

class RevealResponse(BaseModel):
    reveal_id: str
    responder_id: str
    accept: bool

@api_router.post("/reveal/request")
async def request_reveal(reveal_req: RevealRequest):
    """Request a reveal - tokens will be RESERVED (not spent yet)"""
    try:
        # Verify match exists
        match = await db.matches.find_one({"id": reveal_req.match_id}, {"_id": 0})
        if not match:
            raise HTTPException(status_code=404, detail="Match not found")
        
        # Check if reveal already exists
        existing_reveal = await db.reveals.find_one({"match_id": reveal_req.match_id}, {"_id": 0})
        if existing_reveal and existing_reveal.get("status") == "pending":
            raise HTTPException(status_code=400, detail="Reveal request already pending")
        
        if existing_reveal and existing_reveal.get("status") == "accepted":
            raise HTTPException(status_code=400, detail="Already revealed")
        
        # Check user has available tokens (not reserved)
        user = await db.users.find_one({"id": reveal_req.requester_id}, {"_id": 0})
        available_tokens = user.get("tokens", 0) - user.get("reserved_tokens", 0)
        
        tokens_to_reserve = 2 if reveal_req.pay_both_tokens else 1
        
        if available_tokens < tokens_to_reserve:
            raise HTTPException(
                status_code=400, 
                detail=f"Insufficient available tokens. Need {tokens_to_reserve}, have {available_tokens} available"
            )
        
        # RESERVE tokens (don't deduct yet)
        await db.users.update_one(
            {"id": reveal_req.requester_id},
            {"$inc": {"reserved_tokens": tokens_to_reserve}}
        )
        
        # Create reveal request
        reveal = Reveal(
            match_id=reveal_req.match_id,
            requester_id=reveal_req.requester_id,
            status="pending",
            tokens_used=tokens_to_reserve
        )
        
        reveal_dict = reveal.model_dump()
        reveal_dict["created_at"] = reveal_dict["created_at"].isoformat()
        
        await db.reveals.insert_one(reveal_dict)
        
        return {
            "success": True,
            "reveal_id": reveal.id,
            "message": f"✨ {tokens_to_reserve} destiny token(s) reserved. They will be used only if both agree.",
            "tokens_reserved": tokens_to_reserve
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/reveal/respond")
async def respond_reveal(reveal_resp: RevealResponse):
    """Respond to a reveal request - tokens are SPENT if accepted, UNRESERVED if declined"""
    try:
        # Get reveal
        reveal = await db.reveals.find_one({"id": reveal_resp.reveal_id}, {"_id": 0})
        if not reveal:
            raise HTTPException(status_code=404, detail="Reveal request not found")
        
        if reveal.get("status") != "pending":
            raise HTTPException(status_code=400, detail="Reveal request already processed")
        
        requester_id = reveal.get("requester_id")
        tokens_reserved = reveal.get("tokens_used", 1)
        
        if reveal_resp.accept:
            # Check responder has available tokens if needed
            user = await db.users.find_one({"id": reveal_resp.responder_id}, {"_id": 0})
            available_tokens = user.get("tokens", 0) - user.get("reserved_tokens", 0)
            
            responder_tokens_needed = 0 if tokens_reserved == 2 else 1
            
            if available_tokens < responder_tokens_needed:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Insufficient available tokens. Need {responder_tokens_needed}, have {available_tokens} available"
                )
            
            # SPEND requester's reserved tokens (move from reserved to spent)
            await db.users.update_one(
                {"id": requester_id},
                {
                    "$inc": {
                        "reserved_tokens": -tokens_reserved,  # Unreserve
                        "tokens": -tokens_reserved  # Deduct from total
                    }
                }
            )
            
            # SPEND responder's tokens if needed
            if responder_tokens_needed > 0:
                await db.users.update_one(
                    {"id": reveal_resp.responder_id},
                    {"$inc": {"tokens": -responder_tokens_needed}}
                )
            
            # Update reveal status
            await db.reveals.update_one(
                {"id": reveal_resp.reveal_id},
                {"$set": {
                    "status": "accepted",
                    "revealed_at": datetime.now(timezone.utc).isoformat()
                }}
            )
            
            # Update match status
            await db.matches.update_one(
                {"id": reveal.get("match_id")},
                {"$set": {"status": "revealed"}}
            )
            
            return {
                "success": True, 
                "message": "✨ Reveal accepted! Tokens spent. You can now see each other's photos."
            }
        else:
            # UNRESERVE requester's tokens (return to available)
            await db.users.update_one(
                {"id": requester_id},
                {"$inc": {"reserved_tokens": -tokens_reserved}}
            )
            
            # Decline reveal
            await db.reveals.update_one(
                {"id": reveal_resp.reveal_id},
                {"$set": {"status": "declined"}}
            )
            
            return {
                "success": True, 
                "message": "Reveal declined. Reserved tokens have been returned."
            }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/reveal/status/{match_id}")
async def get_reveal_status(match_id: str, user_id: str):
    """Get reveal status for a match"""
    try:
        reveal = await db.reveals.find_one({"match_id": match_id}, {"_id": 0})
        match = await db.matches.find_one({"id": match_id}, {"_id": 0})
        
        if not match:
            raise HTTPException(status_code=404, detail="Match not found")
        
        other_user_id = match["user2_id"] if match["user1_id"] == user_id else match["user1_id"]
        other_user = await db.users.find_one({"id": other_user_id}, {"_id": 0})
        
        result = {
            "has_reveal": reveal is not None,
            "reveal_id": reveal.get("id") if reveal else None,  # ✅ ADD THIS
            "status": reveal.get("status") if reveal else None,
            "is_requester": reveal.get("requester_id") == user_id if reveal else False,
            "match_status": match.get("status"),
            "tokens_reserved": reveal.get("tokens_used", 0)
                if reveal and reveal.get("status") == "pending"
                else 0
        }
        
        # If revealed, include photos
        if match.get("status") == "revealed":
            result["other_user_photos"] = [
                {"id": photo.get("id"), "url": photo.get("url")} 
                for photo in other_user.get("photos", [])
            ]
            result["other_user_photo_count"] = len(other_user.get("photos", []))
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== PHOTO MANAGEMENT ====================

class PhotoUpload(BaseModel):
    user_id: str
    photo_url: str  # base64 or URL

class PhotoRemove(BaseModel):
    user_id: str
    photo_id: str

@api_router.post("/photo/add")
async def add_photo(photo: PhotoUpload):
    """Add a photo (max 3 photos)"""
    try:
        user = await db.users.find_one({"id": photo.user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        current_photos = user.get("photos", [])
        if len(current_photos) >= 3:
            raise HTTPException(status_code=400, detail="Maximum 3 photos allowed")
        
        # Create new photo
        new_photo = Photo(url=photo.photo_url)
        photo_dict = new_photo.model_dump()
        photo_dict["uploaded_at"] = photo_dict["uploaded_at"].isoformat()
        
        # Add to user's photos
        await db.users.update_one(
            {"id": photo.user_id},
            {"$push": {"photos": photo_dict}}
        )
        
        return {
            "success": True,
            "message": "Photo added successfully",
            "photo_id": new_photo.id,
            "total_photos": len(current_photos) + 1
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/photo/remove")
async def remove_photo(photo_remove: PhotoRemove):
    """Remove a photo"""
    try:
        result = await db.users.update_one(
            {"id": photo_remove.user_id},
            {"$pull": {"photos": {"id": photo_remove.photo_id}}}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Photo not found")
        
        return {"success": True, "message": "Photo removed successfully"}
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/photo/list")
async def list_photos(user_id: str):
    """Get user's photos"""
    try:
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        photos = user.get("photos", [])
        return {
            "photos": photos,
            "count": len(photos),
            "max_allowed": 3
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/photo/upload")
async def upload_photo(photo: PhotoUpload):
    """Legacy endpoint - redirects to add_photo"""
    return await add_photo(photo)

@api_router.post("/photo/confirm")
async def confirm_photo(user_id: str):
    """Legacy endpoint - no longer needed with new system"""
    return {"success": True, "message": "Photos are immediately active"}

# ==================== TOKEN ECONOMY ====================

class TokenEarn(BaseModel):
    user_id: str
    reason: str  # daily, engagement, reveal_success

class TokenPurchase(BaseModel):
    user_id: str
    amount: int
    pack_type: str  # small, medium, large

@api_router.get("/tokens/balance")
async def get_token_balance(user_id: str):
    """Get user's token balance (total, available, reserved)"""
    try:
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        total_tokens = user.get("tokens", 0)
        reserved_tokens = user.get("reserved_tokens", 0)
        available_tokens = total_tokens - reserved_tokens
        
        return {
            "total_tokens": total_tokens,
            "available_tokens": available_tokens,
            "reserved_tokens": reserved_tokens
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/tokens/earn")
async def earn_tokens(earn_data: TokenEarn):
    """Earn tokens"""
    try:
        token_rewards = {
            "daily": 5,
            "engagement": 2,
            "reveal_success": 10
        }
        
        amount = token_rewards.get(earn_data.reason, 1)
        
        await db.users.update_one(
            {"id": earn_data.user_id},
            {"$inc": {"tokens": amount}}
        )
        
        return {
            "success": True,
            "tokens_earned": amount,
            "reason": earn_data.reason
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/tokens/purchase")
async def purchase_tokens(purchase: TokenPurchase):
    """Mock token purchase"""
    try:
        # Mock purchase (no real payment)
        await db.users.update_one(
            {"id": purchase.user_id},
            {"$inc": {"tokens": purchase.amount}}
        )
        
        return {
            "success": True,
            "tokens_purchased": purchase.amount,
            "message": "MOCKED: Tokens purchased successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/subscription/upgrade")
async def upgrade_subscription(user_id: str, tier: str):
    """Mock subscription upgrade"""
    try:
        # Mock subscription
        await db.users.update_one(
            {"id": user_id},
            {"$set": {
                "subscription.is_active": True,
                "subscription.tier": tier
            }}
        )
        
        # Give monthly tokens
        monthly_tokens = {"premium": 50}
        await db.users.update_one(
            {"id": user_id},
            {"$inc": {"tokens": monthly_tokens.get(tier, 0)}}
        )
        
        return {
            "success": True,
            "message": f"MOCKED: Upgraded to {tier} with {monthly_tokens.get(tier, 0)} tokens"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== SAFETY ====================

class BlockReport(BaseModel):
    reporter_id: str
    reported_id: str
    reason: Optional[str] = None

@api_router.post("/safety/block")
async def block_user(block_data: BlockReport):
    """Block a user"""
    try:
        block_report = BlockReport(
            reporter_id=block_data.reporter_id,
            reported_id=block_data.reported_id,
            type="block",
            reason=block_data.reason
        )
        
        block_dict = {
            "id": str(uuid.uuid4()),
            "reporter_id": block_data.reporter_id,
            "reported_id": block_data.reported_id,
            "type": "block",
            "reason": block_data.reason,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.blocks_reports.insert_one(block_dict)
        
        return {"success": True, "message": "User blocked"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/safety/report")
async def report_user(report_data: BlockReport):
    """Report a user"""
    try:
        report_dict = {
            "id": str(uuid.uuid4()),
            "reporter_id": report_data.reporter_id,
            "reported_id": report_data.reported_id,
            "type": "report",
            "reason": report_data.reason,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.blocks_reports.insert_one(report_dict)
        
        return {"success": True, "message": "User reported. We'll review this."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
