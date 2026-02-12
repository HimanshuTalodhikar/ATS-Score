import os
import google.generativeai as genai
from dotenv import load_dotenv
import json
import typing_extensions as typing

load_dotenv()

# Configure Gemini API
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel('gemini-2.0-flash')

class AnalysisResponse(typing.TypedDict):
    score: int
    justification: str
    suggestions: list[str]

def analyze_resume(resume_file: bytes, mime_type: str, job_description: str) -> AnalysisResponse:
    prompt = f"""
    You are an expert Applicant Tracking System (ATS) tailored for technical roles. Your task is to evaluate a resume against a job description.

    **Job Description:**
    {job_description}

    **Resume:**
    The resume is provided as an attachment (PDF or Image).

    **Scoring Criteria:**
    1.  **Skills Match (30%)**: Are the required technical skills present?
    2.  **Experience Relevance (25%)**: Does the experience align with the role?
    3.  **Quantified Achievements (20%)**: Are there measurable impacts?
    4.  **Technical Depth (15%)**: Is there evidence of deep technical understanding?
    5.  **Formatting & Clarity (10%)**: Is the resume well-structured and easy to read?

    **Output Format:**
    Return a valid JSON object with the following structure:
    {{
      "score": <integer between 0 and 100>,
      "justification": "<detailed explanation of the score based on the criteria>",
      "suggestions": ["<specific suggestion 1>", "<specific suggestion 2>", ...]
    }}

    IMPORTANT: You must include the "justification" field.
    Be strict but fair. Provide **actionable** suggestions for improvement.
    """

    try:
        response = model.generate_content(
            [
                prompt,
                {
                    "mime_type": mime_type,
                    "data": resume_file
                }
            ],
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                response_schema=AnalysisResponse
            )
        )
        print("RAW RESPONSE:", response.text) # Debugging line
        result = json.loads(response.text)
        
        # Ensure strict adherence to schema to prevent validation errors
        if "score" not in result:
            result["score"] = 0
        if "justification" not in result:
            result["justification"] = "Detailed justification was not provided by the AI."
        if "suggestions" not in result:
            result["suggestions"] = ["Could not generate suggestions."]
            
        return result
    except Exception as e:
        print(f"Error during analysis: {e}")
        return {
            "score": 0,
            "justification": f"Error processing the request: {str(e)}",
            "suggestions": ["Please try again later."]
        }
