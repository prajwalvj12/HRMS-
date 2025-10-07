from typing import Dict, Any, List
import random

class AttritionPredictor:
    def __init__(self):
        # In a real implementation, this would load a trained ML model
        # For now, we'll use rule-based heuristics
        pass
    
    def predict(self, employee_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Predict attrition risk based on employee data.
        
        In production, this would use a trained model (Random Forest, XGBoost, etc.)
        trained on historical data with features like:
        - Tenure
        - Performance ratings
        - Salary satisfaction
        - Work-life balance scores
        - Recent performance trends
        - Manager relationship
        - Promotion history
        - etc.
        """
        
        # Extract features (with defaults)
        tenure_years = employee_data.get("tenure_years", 0)
        performance_rating = employee_data.get("performance_rating", 3.0)  # 1-5 scale
        last_promotion_years = employee_data.get("last_promotion_years", 0)
        work_life_balance = employee_data.get("work_life_balance", 3.0)  # 1-5 scale
        job_satisfaction = employee_data.get("job_satisfaction", 3.0)  # 1-5 scale
        salary_hike_percent = employee_data.get("salary_hike_percent", 0)
        
        # Calculate risk score (0-1)
        risk_score = 0.0
        risk_factors = []
        
        # Tenure risk (both very new and very long tenure can be risky)
        if tenure_years < 1:
            risk_score += 0.15
            risk_factors.append("New employee (< 1 year tenure)")
        elif tenure_years > 7:
            risk_score += 0.1
            risk_factors.append("Long tenure without recent promotion")
        
        # Performance risk
        if performance_rating < 2.5:
            risk_score += 0.25
            risk_factors.append("Low performance ratings")
        
        # Promotion risk
        if last_promotion_years > 3:
            risk_score += 0.2
            risk_factors.append("No promotion in over 3 years")
        
        # Work-life balance
        if work_life_balance < 2.5:
            risk_score += 0.2
            risk_factors.append("Poor work-life balance")
        
        # Job satisfaction
        if job_satisfaction < 2.5:
            risk_score += 0.25
            risk_factors.append("Low job satisfaction")
        
        # Salary hike
        if salary_hike_percent < 5:
            risk_score += 0.15
            risk_factors.append("Below-average salary increase")
        
        # Cap at 1.0
        risk_score = min(risk_score, 1.0)
        
        # Determine risk level
        if risk_score >= 0.7:
            risk_level = "high"
        elif risk_score >= 0.4:
            risk_level = "medium"
        else:
            risk_level = "low"
        
        # Generate recommendations
        recommendations = self._generate_recommendations(risk_factors, employee_data)
        
        return {
            "attrition_risk": risk_level,
            "probability": round(risk_score, 3),
            "risk_factors": risk_factors if risk_factors else ["No significant risk factors identified"],
            "recommendations": recommendations
        }
    
    def _generate_recommendations(self, risk_factors: List[str], employee_data: Dict[str, Any]) -> List[str]:
        """
        Generate personalized retention recommendations.
        """
        recommendations = []
        
        risk_factors_str = " ".join(risk_factors).lower()
        
        if "promotion" in risk_factors_str:
            recommendations.append("Consider discussing career advancement opportunities")
        
        if "satisfaction" in risk_factors_str:
            recommendations.append("Schedule 1-on-1 to understand job satisfaction concerns")
        
        if "work-life balance" in risk_factors_str:
            recommendations.append("Explore flexible work arrangements or workload adjustment")
        
        if "salary" in risk_factors_str:
            recommendations.append("Review compensation package and market benchmarks")
        
        if "performance" in risk_factors_str:
            recommendations.append("Provide additional training and mentorship support")
        
        if not recommendations:
            recommendations.append("Continue regular check-ins and maintain engagement")
            recommendations.append("Recognize and reward good performance")
        
        return recommendations

