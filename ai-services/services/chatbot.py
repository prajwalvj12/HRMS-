import openai
from typing import Dict, Any, Optional, List
import json

class HRChatbot:
    def __init__(self, api_key: str):
        self.client = openai.OpenAI(api_key=api_key)
        self.conversation_history = []
    
    async def process_message(
        self, 
        message: str, 
        context: Optional[Dict[str, Any]],
        user_role: str
    ) -> Dict[str, Any]:
        """
        Process user message and generate intelligent response.
        """
        
        # Build system prompt based on user role
        system_prompt = self._build_system_prompt(user_role)
        
        # Build messages array
        messages = [{"role": "system", "content": system_prompt}]
        
        # Add context if provided
        if context:
            context_msg = f"Context: {json.dumps(context)}"
            messages.append({"role": "system", "content": context_msg})
        
        # Add user message
        messages.append({"role": "user", "content": message})
        
        try:
            response = self.client.chat.completions.create(
                model="gpt-4",
                messages=messages,
                temperature=0.7,
                max_tokens=500
            )
            
            assistant_response = response.choices[0].message.content
            
            # Generate suggestions based on the query
            suggestions = self._generate_suggestions(message, user_role)
            
            return {
                "response": assistant_response,
                "suggestions": suggestions
            }
            
        except Exception as e:
            print(f"OpenAI API error: {e}")
            # Fallback response
            return {
                "response": self._fallback_response(message, user_role),
                "suggestions": self._generate_suggestions(message, user_role)
            }
    
    def _build_system_prompt(self, user_role: str) -> str:
        """
        Build role-specific system prompt.
        """
        base_prompt = """You are CoreShift AI Assistant, an intelligent HR chatbot that helps with:
- Leave management queries
- Payroll information
- Performance reviews
- Company policies
- Learning and development
- General HR questions

Provide helpful, accurate, and professional responses."""

        role_specific = {
            "employee": "\n\nYou are assisting an employee. Focus on self-service queries like leave balance, payroll, training, and general HR policies.",
            "hr": "\n\nYou are assisting an HR professional. Provide insights on recruitment, employee management, compliance, and analytics.",
            "manager": "\n\nYou are assisting a manager. Focus on team management, approvals, performance tracking, and team analytics."
        }
        
        return base_prompt + role_specific.get(user_role, "")
    
    def _generate_suggestions(self, message: str, user_role: str) -> List[str]:
        """
        Generate suggested follow-up queries.
        """
        message_lower = message.lower()
        
        suggestions = []
        
        # Leave-related
        if any(word in message_lower for word in ["leave", "vacation", "time off", "absence"]):
            suggestions = [
                "Check my leave balance",
                "View leave policy",
                "See leave approval status"
            ]
        
        # Payroll-related
        elif any(word in message_lower for word in ["salary", "payroll", "payslip", "compensation"]):
            suggestions = [
                "Download latest payslip",
                "View salary breakdown",
                "Check tax deductions"
            ]
        
        # Performance-related
        elif any(word in message_lower for word in ["performance", "review", "feedback", "goals"]):
            suggestions = [
                "View my performance reviews",
                "Check goal progress",
                "Request feedback"
            ]
        
        # Training-related
        elif any(word in message_lower for word in ["training", "course", "learning", "development"]):
            suggestions = [
                "Browse available courses",
                "View my learning progress",
                "Request training budget"
            ]
        
        else:
            # Generic suggestions based on role
            if user_role == "employee":
                suggestions = [
                    "Check leave balance",
                    "View payslip",
                    "Browse training courses"
                ]
            elif user_role == "hr":
                suggestions = [
                    "View pending approvals",
                    "Check recruitment pipeline",
                    "Generate HR analytics"
                ]
            elif user_role == "manager":
                suggestions = [
                    "View team attendance",
                    "Check pending leave requests",
                    "Review team performance"
                ]
        
        return suggestions
    
    def _fallback_response(self, message: str, user_role: str) -> str:
        """
        Generate fallback response when OpenAI is unavailable.
        """
        message_lower = message.lower()
        
        if "leave" in message_lower:
            return "I can help you with leave-related queries. You can check your leave balance, apply for leave, or view your leave history from the Leave Management section."
        
        elif "payroll" in message_lower or "salary" in message_lower:
            return "For payroll information, you can view your payslips, salary breakdown, and tax details in the Payroll section."
        
        elif "performance" in message_lower:
            return "You can view your performance reviews, goals, and feedback in the Performance section of your dashboard."
        
        else:
            return "I'm here to help! You can ask me about leaves, payroll, performance reviews, training, policies, and more. How can I assist you today?"

