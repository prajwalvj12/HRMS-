import openai
from typing import List, Dict, Any
import re
import json

class ResumeScreener:
    def __init__(self, api_key: str):
        self.client = openai.OpenAI(api_key=api_key)
    
    async def analyze_resume(
        self, 
        resume_text: str, 
        job_requirements: str,
        required_skills: List[str]
    ) -> Dict[str, Any]:
        """
        Analyze resume using OpenAI GPT-4 for intelligent screening.
        """
        
        # Build prompt
        prompt = f"""
You are an expert HR recruiter and resume analyst. Analyze the following resume against the job requirements and provide a detailed assessment.

**Job Requirements:**
{job_requirements}

**Required Skills:**
{', '.join(required_skills)}

**Resume:**
{resume_text}

Please provide your analysis in the following JSON format:
{{
    "overall_score": <0-100>,
    "skills_match": <0-100>,
    "experience_match": <0-100>,
    "education_match": <0-100>,
    "extracted_skills": [<list of skills found in resume>],
    "recommendations": [<list of specific recommendations>],
    "summary": "<brief 2-3 sentence summary of the candidate>"
}}

Be objective and thorough in your assessment.
"""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert HR recruiter specializing in resume analysis and candidate screening."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=1000
            )
            
            # Parse response
            content = response.choices[0].message.content
            
            # Extract JSON from response
            json_match = re.search(r'\{[\s\S]*\}', content)
            if json_match:
                result = json.loads(json_match.group())
            else:
                # Fallback parsing
                result = self._fallback_analysis(resume_text, required_skills)
            
            return {
                "score": result.get("overall_score", 0),
                "skills_match": result.get("skills_match", 0),
                "experience_match": result.get("experience_match", 0),
                "education_match": result.get("education_match", 0),
                "recommendations": result.get("recommendations", []),
                "extracted_skills": result.get("extracted_skills", []),
                "summary": result.get("summary", "")
            }
            
        except Exception as e:
            print(f"OpenAI API error: {e}")
            # Fallback to basic analysis
            return self._fallback_analysis(resume_text, required_skills)
    
    def _fallback_analysis(self, resume_text: str, required_skills: List[str]) -> Dict[str, Any]:
        """
        Fallback analysis using simple keyword matching.
        """
        resume_lower = resume_text.lower()
        
        # Count skill matches
        matched_skills = [skill for skill in required_skills if skill.lower() in resume_lower]
        skills_match = (len(matched_skills) / max(len(required_skills), 1)) * 100
        
        # Simple heuristics
        experience_keywords = ["years", "experience", "worked", "developed", "managed"]
        experience_match = sum(1 for kw in experience_keywords if kw in resume_lower) * 10
        experience_match = min(experience_match, 100)
        
        education_keywords = ["degree", "bachelor", "master", "phd", "university", "college"]
        education_match = sum(1 for kw in education_keywords if kw in resume_lower) * 15
        education_match = min(education_match, 100)
        
        overall_score = (skills_match + experience_match + education_match) / 3
        
        return {
            "score": round(overall_score, 2),
            "skills_match": round(skills_match, 2),
            "experience_match": round(experience_match, 2),
            "education_match": round(education_match, 2),
            "recommendations": [
                "Review candidate's experience in detail",
                "Conduct technical interview to validate skills"
            ],
            "extracted_skills": matched_skills,
            "summary": f"Candidate matches {len(matched_skills)} of {len(required_skills)} required skills."
        }

