from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="CoreShift AI Services",
    description="AI-powered microservices for HRMS including resume screening, sentiment analysis, and attrition prediction",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class ResumeScreeningRequest(BaseModel):
    resume_text: str = Field(..., description="The resume text to analyze")
    job_requirements: str = Field(..., description="Job requirements and description")
    required_skills: List[str] = Field(default=[], description="List of required skills")

class ResumeScreeningResponse(BaseModel):
    score: float = Field(..., description="Overall match score (0-100)")
    skills_match: float = Field(..., description="Skills match percentage")
    experience_match: float = Field(..., description="Experience match percentage")
    education_match: float = Field(..., description="Education match percentage")
    recommendations: List[str] = Field(..., description="AI recommendations")
    extracted_skills: List[str] = Field(..., description="Skills extracted from resume")
    summary: str = Field(..., description="Brief summary of the candidate")

class SentimentAnalysisRequest(BaseModel):
    text: str = Field(..., description="Text to analyze for sentiment")
    context: Optional[str] = Field(None, description="Context for better analysis")

class SentimentAnalysisResponse(BaseModel):
    sentiment: str = Field(..., description="Overall sentiment: positive, negative, neutral")
    score: float = Field(..., description="Sentiment score (-1 to 1)")
    confidence: float = Field(..., description="Confidence level (0-1)")
    emotions: Dict[str, float] = Field(..., description="Detected emotions with scores")

class AttritionPredictionRequest(BaseModel):
    employee_data: Dict[str, Any] = Field(..., description="Employee data for prediction")

class AttritionPredictionResponse(BaseModel):
    attrition_risk: str = Field(..., description="Risk level: low, medium, high")
    probability: float = Field(..., description="Attrition probability (0-1)")
    risk_factors: List[str] = Field(..., description="Identified risk factors")
    recommendations: List[str] = Field(..., description="Retention recommendations")

class ChatRequest(BaseModel):
    message: str = Field(..., description="User message")
    context: Optional[Dict[str, Any]] = Field(None, description="Conversation context")
    user_role: str = Field(..., description="User role: employee, hr, manager")

class ChatResponse(BaseModel):
    response: str = Field(..., description="AI assistant response")
    suggestions: List[str] = Field(default=[], description="Suggested actions or queries")

# Health Check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "CoreShift AI Services",
        "version": "1.0.0"
    }

# Resume Screening
@app.post("/api/ai/resume-screening", response_model=ResumeScreeningResponse)
async def screen_resume(request: ResumeScreeningRequest):
    """
    Analyze and score a resume against job requirements using AI.
    """
    try:
        # Import OpenAI here to avoid loading if not needed
        import openai
        from services.resume_screener import ResumeScreener
        
        screener = ResumeScreener(api_key=os.getenv("OPENAI_API_KEY"))
        result = await screener.analyze_resume(
            resume_text=request.resume_text,
            job_requirements=request.job_requirements,
            required_skills=request.required_skills
        )
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Resume screening failed: {str(e)}")

# Sentiment Analysis
@app.post("/api/ai/sentiment-analysis", response_model=SentimentAnalysisResponse)
async def analyze_sentiment(request: SentimentAnalysisRequest):
    """
    Analyze sentiment and emotions from text (e.g., performance reviews, feedback).
    """
    try:
        from services.sentiment_analyzer import SentimentAnalyzer
        
        analyzer = SentimentAnalyzer()
        result = analyzer.analyze(text=request.text, context=request.context)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Sentiment analysis failed: {str(e)}")

# Attrition Prediction
@app.post("/api/ai/attrition-prediction", response_model=AttritionPredictionResponse)
async def predict_attrition(request: AttritionPredictionRequest):
    """
    Predict employee attrition risk using machine learning.
    """
    try:
        from services.attrition_predictor import AttritionPredictor
        
        predictor = AttritionPredictor()
        result = predictor.predict(employee_data=request.employee_data)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Attrition prediction failed: {str(e)}")

# AI Chatbot
@app.post("/api/ai/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Conversational AI assistant for HR queries and support.
    """
    try:
        from services.chatbot import HRChatbot
        
        chatbot = HRChatbot(api_key=os.getenv("OPENAI_API_KEY"))
        result = await chatbot.process_message(
            message=request.message,
            context=request.context,
            user_role=request.user_role
        )
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat processing failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=os.getenv("API_HOST", "0.0.0.0"),
        port=int(os.getenv("API_PORT", 8000)),
        reload=os.getenv("API_ENV", "development") == "development"
    )

