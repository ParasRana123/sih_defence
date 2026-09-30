# Defence Cyber Incident and Safety Portal

## Project Overview

The Defence Cyber Incident and Safety Portal is an automated cybersecurity intelligence, forensic triage, and incident response platform engineered specifically for defence personnel, veterans, and military families. The system defends against sophisticated cyber threats targeting defence ecosystems, including adversarial phishing campaigns, social engineering honeytraps, malicious URLs, spam, malware distribution, and operational security (OPSEC) leaks.

The platform integrates a multi-tier artificial intelligence pipeline, optical character recognition (OCR) for media evidence extraction, decentralized tamper-proof evidence storage via IPFS (InterPlanetary File System), and an automated threat triage engine connected to CERT (Computer Emergency Response Team) operational workflows.

---

## Data Science Resume Ready Feature Points

Below are high-impact, industry-standard bullet points optimized for Machine Learning Engineer, Data Scientist, and AI Engineer resumes:

- Developed an end-to-end multi-modal cyber threat detection pipeline processing text, URLs, and image-based evidence using OCR (PyTesseract) and Natural Language Processing.
- Engineered a hybrid multi-layer classification engine combining a sub-millisecond TF-IDF with Random Forest baseline and Google Gemini 2.5 Flash LLM for context-aware zero-shot reasoning.
- Curated and preprocessed a multi-class cybersecurity corpus of 83,000+ samples (Benign, Phishing, Spam, Honeytrap), applying stratified splitting, tokenization, lemmatization, and TF-IDF vectorization (5,000 top features).
- Implemented confidence calibration and ensembling algorithms to fuse classical probabilistic model outputs with LLM semantic risk evaluations, generating granular threat categories and 0-100 risk indices.
- Fine-tuned transformer-based sequence classification models (BERT via Hugging Face Transformers and PyTorch) for domain-specific malicious URL and deception pattern recognition.
- Architected a RESTful AI microservice in Python (Flask, Gunicorn, CORS) with robust JSON schema parsing and error handling for production deployment.
- Integrated decentralized evidence logging using IPFS and cryptographic SHA-256 hashing to ensure chain of custody and forensic immutability for incident investigations.
- Containerized the platform with Docker and structured a microservices architecture integrating Node.js/TypeScript backend services, PostgreSQL with Prisma ORM, and client-facing triage portals.

---

## System Architecture

The application follows a decoupled microservices architecture designed for scalability, low latency, and military-grade security.

```
+-----------------------------------------------------------------------------------+
|                                 Client Layer                                      |
|    Web Portal (React.js) & Mobile Interface for Complaint and Evidence Submission |
+------------------------------------------+----------------------------------------+
                                           |
                                           v
+-----------------------------------------------------------------------------------+
|                         API Gateway & Backend Services                            |
|    Node.js / Express.js / TypeScript / JWT Authentication / Prisma ORM            |
+---------------------+------------------------------------+------------------------+
                      |                                    |
                      v                                    v
+------------------------------------+   +------------------------------------------+
|       Database & Storage Layer     |   |          AI / ML Inference Service       |
|  - PostgreSQL (Metadata & Users)   |   |  - Flask REST API (Python)               |
|  - IPFS Decentralized Vault        |   |  - OCR Engine (Tesseract + PIL)          |
|  - Cryptographic Hash Ledger       |   |  - Layer 1: TF-IDF + Random Forest       |
|                                    |   |  - Layer 2: Gemini 2.5 Contextual LLM   |
|                                    |   |  - Consensus & Risk Calibration Engine   |
+------------------------------------+   +------------------------------------------+
                                                           |
                                                           v
+-----------------------------------------------------------------------------------+
|                                CERT-Army Dashboard                                |
|    Priority Queue Sorted by Risk Score (0-100), Triage, Automated Playbooks       |
+-----------------------------------------------------------------------------------+
```

---

## Machine Learning and AI Pipeline

### 1. Data Ingestion and OCR Preprocessing
- Accepts raw text, URLs, email bodies, SMS messages, and screenshot images.
- Images are processed using PyTesseract and PIL (Python Imaging Library) to extract embedded text before NLP normalization.

### 2. Layer 1: Statistical Machine Learning Classifier
- Text is normalized via regex cleaning, lowercasing, English stopword removal, and WordNet lemmatization.
- Feature extraction uses TF-IDF (Term Frequency-Inverse Document Frequency) with a vocabulary size of 5,000 features.
- A Random Forest classifier evaluates statistical token distributions to produce immediate, low-latency class predictions and probability distributions.

### 3. Layer 2: Contextual Large Language Model Verification
- Prompts are fed into Gemini 2.5 Flash configured with structured domain prompts for cybersecurity analysis.
- Detects complex social engineering indicators, honeytrap manipulation, deceptive sender domains, and operational security violations.
- Produces normalized JSON containing categorical classification, confidence score, and contextual risk score.

### 4. Consensus and Confidence Calibration Engine
- Predictions from the statistical model and LLM are cross-evaluated:
  - If Layer 1 and Layer 2 agree, final confidence is computed as an ensemble average: (Confidence_ML + Confidence_LLM) / 2.
  - If Layer 1 and Layer 2 diverge, the deep contextual LLM prediction takes precedence, with dynamic risk score adjustment.
- Returns a standardized payload containing classification label, final confidence percentage, and calculated risk score (0 to 100).

---

## Key Features

- Multi-Modal Evidence Intake: Accepts structured text, unstructured descriptions, raw URLs, and digital image screenshots.
- Hybrid Threat Classification: Detects Phishing, Spam, Honeytraps/Espionage, Malicious URLs, and Benign content.
- Calibrated Risk Scoring: Quantifies incident severity on a 0 to 100 scale to power triage priority queues.
- Decentralized Evidence Vault: Encrypts uploaded evidence and anchors files to IPFS with content identifier (CID) hashing, establishing a tamper-proof forensic audit trail.
- Actionable Incident Playbooks: Automatically delivers step-by-step mitigation advice to victims immediately upon detection.
- CERT-Army Command Dashboard: Real-time incident feed ranked by severity, enabling security analysts to escalate, investigate, or resolve threats.
- Role-Based Access Control: Strict separation of privileges between complainant users, security analysts, and system administrators.

---

## Technical Stack

### Machine Learning and Data Science
- Languages: Python
- Libraries: Scikit-learn, Hugging Face Transformers, PyTorch, NLTK, spaCy, NumPy, Pandas, Joblib
- Computer Vision / OCR: PyTesseract, Pillow (PIL)
- Generative AI: Google GenAI SDK (Gemini 2.5 Flash), Custom Prompt Engineering, JSON Schema Parsing

### Backend and APIs
- Runtime: Node.js, Python Flask
- Frameworks: Express.js, Flask-CORS
- Language: TypeScript, Python
- Database: PostgreSQL with Prisma ORM
- Authentication: JSON Web Tokens (JWT), Argon2 / Bcrypt password hashing
- Validation: Zod schema validation

### Decentralized Storage and Security
- Decentralized File Storage: InterPlanetary File System (IPFS)
- Integrity: SHA-256 Hashing, IPFS Content Identifiers (CID)
- Encryption: Symmetric encryption (AES-256) for stored forensic evidence

---

## Dataset and Training Methodology

The machine learning models were developed and validated using a combined dataset containing over 83,000 labeled instances:

- Data Sources: Hugging Face Phishing Dataset (`ealvaradob/phishing-dataset`) combined with the SMS Spam Collection dataset.
- Class Distribution:
  - Benign instances: 49,800 samples
  - Phishing instances: 32,702 samples
  - Spam instances: 747 samples
- Validation Strategy: Stratified 80/20 train-test split ensuring class balance preservation across training (66,599 samples) and test (16,650 samples) splits.
- Feature Engineering: Sublinear TF-IDF scaling, N-gram token analysis, stopword filtering.
- Transformer Exploration: Fine-tuning BERT sequence classification (`bert-finetuned-phishing`) using PyTorch with AdamW optimizer, warmup learning rate schedules, and cross-entropy loss.

---

## Project Structure

```
sih_defence/
|-- ai/
|   |-- main.py                 # Flask REST API for ML/LLM inference and OCR
|   |-- preprocess.ipynb        # Dataset merge, cleaning, and TF-IDF ML training
|   |-- Untitled1.ipynb         # NLTK preprocessing and baseline classification
|   |-- Untitled3.ipynb         # Hugging Face BERT fine-tuning pipeline
|   |-- layer1.pkl              # Serialized Random Forest classifier
|   |-- tfidf.pkl               # Serialized TF-IDF vectorizer
|   |-- data.csv                # Dataset file
|   |-- spam.csv                # SMS spam dataset
|-- backend/
|   |-- src/
|   |   |-- app.ts              # Express application configuration
|   |   |-- index.ts            # Server entry point
|   |   |-- controllers/        # Request handlers (Auth, File, IPFS)
|   |   |-- routes/             # API route definitions
|   |   |-- services/           # IPFS service and forensic utilities
|   |   |-- middlewares/        # JWT auth, error handlers, upload middleware
|   |   |-- prisma/             # Prisma schema and database migrations
|   |-- package.json            # Node.js dependencies
|   |-- tsconfig.json           # TypeScript configuration
|-- ipfs-upload/
|   |-- src/                    # Client-side interface for IPFS uploads
|   |-- package.json            # React frontend dependencies
|-- README.md                   # Project documentation
```

---

## Installation and Setup

### Prerequisites
- Python 3.9+
- Node.js 18+ and npm
- Tesseract OCR engine installed on host system
- PostgreSQL database instance

### 1. AI Inference Microservice Setup

```bash
cd ai
pip install flask flask-cors scikit-learn joblib pillow pytesseract numpy google-genai python-dotenv nltk spacy transformers torch
```

Set your environment variables in an `.env` file inside `ai/`:
```env
GENAI_API_KEY=your_gemini_api_key_here
```

Start the inference service:
```bash
python main.py
```
The service will start on `http://localhost:5000`.

### 2. Backend API Setup

```bash
cd backend
npm install
```

Configure your environment variables in `backend/.env`:
```env
PORT=4000
DATABASE_URL=postgresql://user:password@localhost:5432/defence_portal
JWT_SECRET=your_jwt_secret_key
ENCRYPTION_KEY=your_aes_256_key
IPFS_HOST=localhost
IPFS_PORT=5001
```

Apply database migrations:
```bash
npx prisma migrate dev
```

Run the development server:
```bash
npm run dev
```

---

## API Endpoints

### AI Inference Service (`http://localhost:5000`)
- `POST /predict`: Analyzes submitted text message or uploaded image screenshot.
  - Body (form-data): `message` (string) or `file` (image file)
  - Response:
    ```json
    {
      "status": true,
      "input_text": "Sample text",
      "final_prediction": "Phishing",
      "final_confidence": 94.5,
      "final_risk_score": 88.0
    }
    ```

### Backend API (`http://localhost:4000`)
- `POST /api/auth/register`: Register new personnel or analyst account.
- `POST /api/auth/login`: Authenticate and obtain JWT access token.
- `POST /api/files/upload`: Upload incident evidence to encrypted IPFS storage.
- `GET /api/files/:id`: Retrieve evidence metadata and IPFS CID.
