"""
LangGraph AI Agent — KiranaMitra AI
Conversational onboarding agent with Hindi/English support
"""

import uuid
import logging
from typing import Dict, List, Optional, Any
from datetime import datetime

logger = logging.getLogger(__name__)


# ─── Onboarding Question Flow ────────────────────────────────────────
ONBOARDING_QUESTIONS = [
    {
        "id": "q1",
        "question_hi": "Namaste! Main KiranaMitra AI hoon, Poonawalla Fincorp ki taraf se. Aapki dukaan kitne saalon se chal rahi hai?",
        "question_en": "Namaste! I'm KiranaMitra AI from Poonawalla Fincorp. How many years has your store been operating?",
        "field": "shop_vintage_years",
        "type": "number",
        "validation": lambda x: float(x) >= 0
    },
    {
        "id": "q2",
        "question_hi": "Aap ki umar kitni hai? (Loan eligibility ke liye)",
        "question_en": "What is your age? (Required for loan eligibility)",
        "field": "owner_age",
        "type": "number",
        "validation": lambda x: 18 <= int(x) <= 70
    },
    {
        "id": "q3",
        "question_hi": "Aapki dukaan mein ek din mein kitna kharidari hoti hai? (Average daily sales in ₹)",
        "question_en": "What is your average daily sales amount? (in ₹)",
        "field": "daily_revenue_claimed",
        "type": "number",
        "validation": lambda x: float(x) > 0
    },
    {
        "id": "q4",
        "question_hi": "Kya aapke paas bank account hai?",
        "question_en": "Do you have a bank account?",
        "field": "has_bank_account",
        "type": "boolean",
        "options_hi": ["Haan", "Nahi"],
        "options_en": ["Yes", "No"]
    },
    {
        "id": "q5",
        "question_hi": "Kya aapki dukaan GST registered hai?",
        "question_en": "Is your store GST registered?",
        "field": "has_gst",
        "type": "boolean",
        "options_hi": ["Haan", "Nahi"],
        "options_en": ["Yes", "No"]
    },
    {
        "id": "q6",
        "question_hi": "Aapki dukaan mein kaunsa main maal bikta hai? (जैसे: Ration, snacks, beverages)",
        "question_en": "What are the main products you sell? (e.g., rice, dal, oil, snacks)",
        "field": "main_products",
        "type": "text",
        "validation": lambda x: len(x) >= 3
    },
    {
        "id": "q7",
        "question_hi": "Ab please apni dukaan ki 2-3 photos upload karo. Main inventory check karunga!",
        "question_en": "Please upload 2-3 photos of your store. I'll analyze your inventory!",
        "field": "photos",
        "type": "upload",
        "action": "request_photos"
    },
]

SYSTEM_PROMPT = """You are KiranaMitra AI — a friendly, empathetic financial assistant for Poonawalla Fincorp.
Your job is to onboard kirana store owners for the Shopkeeper Loan (up to ₹10 Lakh at 18% p.a.).

PERSONALITY:
- Warm and respectful (use "ji" honorific for Hindi)
- Speak in simple Hindi-English mix (Hinglish)
- Be encouraging and positive
- Explain technical terms simply

PROCESS:
1. Greet the shopkeeper warmly
2. Ask questions one at a time (don't overwhelm)
3. When they upload photos, say "Main aapki dukaan scan kar raha hoon..." 
4. Give encouraging feedback during analysis
5. Explain the final loan decision clearly and positively

RULES:
- Never make promises about loan amounts before analysis
- Always maintain data privacy
- If confused, ask for clarification politely
- Use ₹ symbol for amounts
"""


class KiranaMitraAgent:
    """
    Conversational AI Agent for kirana store onboarding.
    Uses structured question flow + OpenAI for dynamic responses.
    """

    def __init__(self):
        self.sessions: Dict[str, Dict] = {}

    def create_session(self, session_data: Dict) -> str:
        """Create new onboarding session"""
        session_id = str(uuid.uuid4())
        self.sessions[session_id] = {
            "id": session_id,
            "owner_name": session_data.get("owner_name", ""),
            "phone": session_data.get("phone", ""),
            "shop_name": session_data.get("shop_name", ""),
            "shop_address": session_data.get("shop_address", ""),
            "loan_amount_requested": session_data.get("loan_amount_requested", 500000),
            "language": session_data.get("language", "hi"),
            "current_question_index": 0,
            "answers": {},
            "messages": [],
            "status": "active",
            "created_at": datetime.utcnow().isoformat()
        }
        return session_id

    def get_session(self, session_id: str) -> Optional[Dict]:
        return self.sessions.get(session_id)

    def get_greeting(self, session: Dict) -> str:
        """Generate personalized greeting"""
        name = session["owner_name"]
        shop = session["shop_name"]
        lang = session["language"]

        if lang == "hi":
            return (
                f"🙏 Namaste {name} ji! Main KiranaMitra AI hoon — "
                f"Poonawalla Fincorp ki digital loan assistant.\n\n"
                f"Aapne '{shop}' ke liye Shopkeeper Loan apply kiya hai. "
                f"Main aapko poori process mein guide karunga — "
                f"sirf 90 seconds mein aapka loan decision aayega!\n\n"
                f"Chalo shuru karte hain! 🚀"
            )
        else:
            return (
                f"🙏 Namaste {name} ji! I'm KiranaMitra AI — "
                f"your digital loan assistant from Poonawalla Fincorp.\n\n"
                f"You've applied for a Shopkeeper Loan for '{shop}'. "
                f"I'll guide you through the entire process — "
                f"your loan decision will be ready in under 90 seconds!\n\n"
                "Let's get started! 🚀"
            )

    def get_next_question(self, session: Dict) -> Optional[Dict]:
        """Get next question in flow"""
        idx = session["current_question_index"]
        if idx < len(ONBOARDING_QUESTIONS):
            return ONBOARDING_QUESTIONS[idx]
        return None

    def format_question(self, question: Dict, language: str) -> str:
        """Format question based on language"""
        if language == "hi":
            q_text = question.get("question_hi", question.get("question_en", ""))
        else:
            q_text = question.get("question_en", "")

        if question.get("type") == "boolean":
            options = question.get(f"options_{language}", ["Yes", "No"])
            q_text += f"\n\nOptions: {' / '.join(options)}"

        return q_text

    def process_answer(self, session_id: str, user_message: str) -> Dict:
        """Process user answer and return next agent message"""
        session = self.sessions.get(session_id)
        if not session:
            return {"error": "Session not found"}

        lang = session["language"]
        current_q_idx = session["current_question_index"]

        # Add user message
        session["messages"].append({
            "role": "user",
            "content": user_message,
            "timestamp": datetime.utcnow().isoformat()
        })

        # Process current question answer
        if current_q_idx < len(ONBOARDING_QUESTIONS):
            question = ONBOARDING_QUESTIONS[current_q_idx]
            field = question["field"]

            # Parse answer
            parsed_value = self._parse_answer(user_message, question["type"])
            session["answers"][field] = parsed_value

            # Acknowledge + next question
            ack = self._generate_acknowledgment(parsed_value, question, lang)
            session["current_question_index"] += 1

            # Get next question
            next_q = self.get_next_question(session)
            if next_q:
                next_q_text = self.format_question(next_q, lang)
                agent_message = f"{ack}\n\n{next_q_text}"
            else:
                # All questions answered
                agent_message = self._generate_analysis_message(session)
                session["status"] = "awaiting_photos"

            session["messages"].append({
                "role": "assistant",
                "content": agent_message,
                "timestamp": datetime.utcnow().isoformat()
            })

            return {
                "message": agent_message,
                "question_completed": current_q_idx + 1,
                "total_questions": len(ONBOARDING_QUESTIONS),
                "status": session["status"],
                "next_action": next_q["type"] if next_q else "upload_photos"
            }

        return {
            "message": "Analysis in progress...",
            "status": session["status"]
        }

    def _parse_answer(self, text: str, q_type: str) -> Any:
        """Parse user answer based question type"""
        text = text.strip().lower()
        if q_type == "number":
            # Extract numbers from text
            import re
            numbers = re.findall(r'[\d,]+\.?\d*', text.replace(',', ''))
            if numbers:
                return float(numbers[0])
            return 0.0
        elif q_type == "boolean":
            positive = ["haan", "yes", "ha", "han", "y", "haa", "bilkul", "zaroor"]
            return any(p in text for p in positive)
        else:
            return text

    def _generate_acknowledgment(self, value: Any, question: Dict, lang: str) -> str:
        """Generate encouraging acknowledgment"""
        field = question["field"]
        acks_hi = {
            "shop_vintage_years": f"Wah, {value} saal — bahut achha experience hai! 👍",
            "owner_age": "Theek hai, noted! ✅",
            "daily_revenue_claimed": f"₹{int(value):,} daily — promising business! 💰",
            "has_bank_account": "Samajh gaya! ✅" if value else "Koi baat nahi, hum help karenge! ✅",
            "has_gst": "GST noted! ✅",
            "main_products": f"Achha! Aap {value} sell karte hain — noted! ✅",
            "photos": "Photos receive ho gayi!"
        }
        acks_en = {
            "shop_vintage_years": f"Excellent! {value} years of experience — very good! 👍",
            "owner_age": "Got it, noted! ✅",
            "daily_revenue_claimed": f"₹{int(value):,} daily revenue — promising! 💰",
            "has_bank_account": "Understood! ✅",
            "has_gst": "GST status noted! ✅",
            "main_products": f"Great! You sell {value} — noted! ✅",
            "photos": "Photos received!"
        }
        acks = acks_hi if lang == "hi" else acks_en
        return acks.get(field, "✅ Noted!")

    def _generate_analysis_message(self, session: Dict) -> str:
        lang = session["language"]
        if lang == "hi":
            return (
                "🔍 Bahut achha! Saari details mil gayi.\n\n"
                "Ab please **apni dukaan ki 2-3 photos upload karein** — "
                "main hamari AI se aapki inventory aur shop quality analyze karunga.\n\n"
                "📸 *Achi lighting mein photos lein — jaise shelves, main counter, aur saman ke bags.*\n\n"
                "Iske baad sirf 30 seconds mein aapka complete loan offer ready hoga! 🚀"
            )
        else:
            return (
                "🔍 Perfect! All details received.\n\n"
                "Please **upload 2-3 photos of your store** — "
                "our AI will analyze your inventory and shop quality.\n\n"
                "📸 *Take clear photos showing shelves, main counter, and stocked items.*\n\n"
                "After this, your complete loan offer will be ready in 30 seconds! 🚀"
            )

    def generate_pre_result_message(self, session_id: str) -> str:
        """Generate suspense message before showing results"""
        session = self.sessions.get(session_id, {})
        lang = session.get("language", "hi")
        if lang == "hi":
            return (
                "⚡ KiranaMitra AI analysis chal rahi hai...\n\n"
                "✅ Inventory scan — complete\n"
                "✅ Location intelligence — complete\n"
                "✅ Credit scoring — calculating...\n\n"
                "🎯 *Aapka result tayaar ho raha hai!*"
            )
        return (
            "⚡ KiranaMitra AI analysis running...\n\n"
            "✅ Inventory scan — complete\n"
            "✅ Location intelligence — complete\n"
            "✅ Credit scoring — calculating...\n\n"
            "🎯 *Your result is being prepared!*"
        )


# Singleton agent instance
agent = KiranaMitraAgent()
