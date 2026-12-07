# AI Resume Analyzer

Live demo: [ai-resume-analyzer-three-eosin.vercel.app](https://ai-resume-analyzer-three-eosin.vercel.app/)

A full-stack resume screening tool that compares a resume against a job description, flags missing skills, scores fit across six dimensions, and suggests concrete bullet rewrites using a stateful LangGraph agent and FAISS RAG Q&A.

![AI Resume Analyzer screenshot](docs/screenshot.png)

## What It Does

- **One-click sample mode:** Load a built-in example resume and job description to test the full flow right away.
- **Semantic matching and skill gaps:** Uses `all-MiniLM-L6-v2` embeddings and `bert-base-NER` with a skill taxonomy to split skills into matched, missing, and transferable.
- **Section scoring:** Scores technical skills, soft skills, experience, education, keywords, and overall fit.
- **Stateful LangGraph agent (`POST /api/agent/analyze`):** Runs a four-step graph (`parse_jd -> extract_resume_skills -> analyze_gaps -> suggest_rewrites`) capped at 2 LLM calls per request.
- **RAG document Q&A (`POST /rag/ask`):** Indexes uploaded `.pdf`, `.docx`, `.txt`, or `.md` files into FAISS and answers questions with citations.
- **History and stats:** Saves past runs in SQLite and renders aggregate trends in the dashboard.

## Architecture

```mermaid
flowchart TD
    UI["React + Vite Frontend"] --> API["FastAPI Backend"]
    API --> ParseJD["1. parse_jd (Gemini)"]
    ParseJD --> Extract["2. extract_resume_skills (BERT NER + Taxonomy)"]
    Extract --> Gaps["3. analyze_gaps (Sentence Transformers + Scoring)"]
    Gaps --> Rewrites["4. suggest_rewrites (Gemini)"]
    API --> RAG["FAISS RAG Index (/rag/ask)"]
    API --> DB["SQLite (SQLAlchemy)"]
```

## Tech Stack

- **Frontend:** React, Vite, Recharts, Axios, Lucide React
- **Backend:** FastAPI, LangGraph, LangChain, SQLAlchemy, SQLite, PyTorch, `pdfminer.six`
- **Models:** Sentence Transformers (`all-MiniLM-L6-v2`), Hugging Face (`bert-base-NER`, `flan-t5-base`), Google Gemini

## Running Locally

### Backend

```bash
cd backend
pip install -r requirements.txt
cp ../.env.example .env
uvicorn main:app --reload --port 8000
```

Set `GOOGLE_API_KEY` in `.env` for the LangGraph agent and RAG Q&A endpoints.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
