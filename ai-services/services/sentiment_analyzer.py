from textblob import TextBlob
from typing import Dict, Any, Optional

class SentimentAnalyzer:
    def __init__(self):
        pass
    
    def analyze(self, text: str, context: Optional[str] = None) -> Dict[str, Any]:
        """
        Analyze sentiment using TextBlob and custom logic.
        """
        
        # Basic sentiment analysis with TextBlob
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity  # -1 to 1
        subjectivity = blob.sentiment.subjectivity  # 0 to 1
        
        # Determine sentiment category
        if polarity > 0.1:
            sentiment = "positive"
        elif polarity < -0.1:
            sentiment = "negative"
        else:
            sentiment = "neutral"
        
        # Calculate confidence based on polarity strength
        confidence = abs(polarity)
        
        # Detect emotions (simplified approach)
        emotions = self._detect_emotions(text, polarity)
        
        return {
            "sentiment": sentiment,
            "score": round(polarity, 3),
            "confidence": round(confidence, 3),
            "emotions": emotions
        }
    
    def _detect_emotions(self, text: str, polarity: float) -> Dict[str, float]:
        """
        Detect basic emotions from text.
        """
        text_lower = text.lower()
        
        emotions = {
            "joy": 0.0,
            "anger": 0.0,
            "fear": 0.0,
            "sadness": 0.0,
            "trust": 0.0
        }
        
        # Keyword-based emotion detection (simplified)
        joy_keywords = ["happy", "excited", "great", "excellent", "wonderful", "pleased", "satisfied"]
        anger_keywords = ["angry", "frustrated", "annoyed", "irritated", "upset"]
        fear_keywords = ["worried", "concerned", "anxious", "afraid", "nervous"]
        sadness_keywords = ["sad", "disappointed", "unhappy", "depressed", "down"]
        trust_keywords = ["trust", "reliable", "confident", "dependable", "believe"]
        
        # Count keyword matches
        for keyword in joy_keywords:
            if keyword in text_lower:
                emotions["joy"] += 0.2
        
        for keyword in anger_keywords:
            if keyword in text_lower:
                emotions["anger"] += 0.2
        
        for keyword in fear_keywords:
            if keyword in text_lower:
                emotions["fear"] += 0.2
        
        for keyword in sadness_keywords:
            if keyword in text_lower:
                emotions["sadness"] += 0.2
        
        for keyword in trust_keywords:
            if keyword in text_lower:
                emotions["trust"] += 0.2
        
        # Normalize based on polarity
        if polarity > 0:
            emotions["joy"] = min(emotions["joy"] + polarity * 0.5, 1.0)
            emotions["trust"] = min(emotions["trust"] + polarity * 0.3, 1.0)
        elif polarity < 0:
            emotions["sadness"] = min(emotions["sadness"] + abs(polarity) * 0.4, 1.0)
            emotions["anger"] = min(emotions["anger"] + abs(polarity) * 0.3, 1.0)
        
        # Round values
        return {k: round(v, 3) for k, v in emotions.items()}

