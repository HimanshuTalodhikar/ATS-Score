import os
import google.generativeai as genai
from dotenv import load_dotenv
import json
import typing_extensions as typing

load_dotenv()

# Configure Gemini API
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel('gemini-2.0-flash')

class RoadmapNode(typing.TypedDict):
    id: str
    label: str
    children: list['RoadmapNode']

class RoadmapResponse(typing.TypedDict):
    career_goal: str
    mind_map_tree: RoadmapNode

def generate_roadmap(resume_content: bytes, mime_type: str, interests: str) -> RoadmapResponse:
    prompt = f"""
    You are an expert career coach and technical mentor. 
    Your task is to generate a detailed "Mind Map" for a candidate based on their resume and their expressed interests.
    
    **Candidate's Interest:**
    {interests}

    **Resume:**
    The resume is provided as an attachment.

    **Task:**
    1.  Analyze the candidate's current skills and experience.
    2.  Identify the gap between their current profile and a successful career in `{interests}`.
    3.  Create a HIERARCHICAL MIND MAP structure.
        - Start with a generic root node (e.g., "AI Engineer").
        - Branch out into major areas (e.g., "Foundations", "Machine Learning", "Deep Learning", "Projects").
        - Further branch out into specific topics (e.g., under "Foundations" -> "Python", "Math").
        - Add leaf nodes for specific resources or tasks.

    **Output Format:**
    Return a valid JSON object with the following structure:
    {{
      "career_goal": "{interests}",
      "mind_map_tree": {{
        "id": "root",
        "label": "{interests}",
        "children": [
          {{
            "id": "branch_1",
            "label": "Fundamentals",
            "children": [
              {{ "id": "node_1_1", "label": "Python", "children": [] }},
              {{ "id": "node_1_2", "label": "Linear Algebra", "children": [] }}
            ]
          }},
          ...
        ]
      }}
    }}
    
    IMPORTANT:
    - `id` must be unique string.
    - `label` must be concise (1-4 words).
    - `children` is a list of child nodes.
    - Create a rich, deep tree structure (at least 3 levels deep).
    - Strictly follow the JSON schema.
    """

    try:
        response = model.generate_content(
            [
                prompt,
                {
                    "mime_type": mime_type,
                    "data": resume_content
                }
            ],
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        print("ROADMAP RAW RESPONSE:", response.text)
        result = json.loads(response.text)
        return result
    except Exception as e:
        print(f"Error generating roadmap: {e}")
        return {
            "career_goal": "Error",
            "mind_map_tree": {
                "id": "error",
                "label": "Error generating roadmap",
                "children": []
            }
        }
