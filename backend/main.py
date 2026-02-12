from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from scoring import analyze_resume
from roadmap import generate_roadmap
import os

app = FastAPI()

# Configure CORS
origins = [
    "http://localhost:5173",  # Vite default port
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalysisResponseModel(BaseModel):
    score: int
    justification: str
    suggestions: list[str]

@app.post("/analyze", response_model=AnalysisResponseModel)
async def analyze_endpoint(
    job_description: str = Form(...),
    resume: UploadFile = File(...)
):
    if not job_description:
        raise HTTPException(status_code=400, detail="Job description is required.")
    
    content = await resume.read()
    result = analyze_resume(content, resume.content_type, job_description)
    return result

@app.post("/roadmap")
async def roadmap_endpoint(
    interests: str = Form(...),
    resume: UploadFile = File(...)
):
    if not interests:
        raise HTTPException(status_code=400, detail="Interests are required.")
    
    content = await resume.read()
    
    from fastapi.concurrency import run_in_threadpool
    result = await run_in_threadpool(generate_roadmap, content, resume.content_type, interests)
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
