# NetGenX — AI-Enabled Cyber Incident Portal for Defence

An interactive, AI-powered cyber threat detection, counter-intelligence, and tamper-proof evidence preservation portal built for the Indian Armed Forces ecosystem — serving personnel, veterans, military families, and CERT-Army — powered by Flask + Scikit-Learn, Express 5, IPFS, Hardhat/Ethereum, Google Gemini, and React 19.

Submit a suspicious message, upload a WhatsApp/Telegram chat export, or attach an untrusted APK/document/media file to receive a 0–100 risk score in seconds, trace multi-turn grooming and OPSEC elicitation across a 5-layer Counter-Intelligence Shield, notarize the evidence CID on an immutable blockchain ledger, escalate high-risk cases (`Score >= 80`) to CERT-Army, and review actionable mitigation guidance.

**Live Website:** [https://net-gen-x.vercel.app/](https://net-gen-x.vercel.app/) · **Demo Video:** [demo_video.mp4](./demo_video.mp4)

---

## Key Features

- **Single-Message, File & Malware Analysis (`/upload`):**
  - Analyzes SMS, WhatsApp messages, links, documents, images, audio, and video files via `/predict` using TF-IDF (`scikit-learn 1.6.1`) fused with defence-specific heuristics across English, Hinglish, and Hindi.
  - Detects targeted defence threats including **Honeytrap & Cyber Espionage**, **SPARSH Pension / Banking Phishing**, **Trojanized Military APKs & Malware**, **Sextortion / Blackmail**, and **OPSEC Information Elicitation**.
- **5-Layer Counter-Intelligence Shield & Chat-History Analysis (`/upload` — Chat History tab):**
  - Parses WhatsApp (Android & iPhone `.txt`), Telegram (`.json`), and `.csv` chat exports via `/shield/transcript/parse`, lets the reporter identify their own participant handle, and scores only counterpart messages while keeping the reporter's refusals as trajectory context.
  - Evaluates conversations across five counter-intelligence layers in `ml_service/shield/`: **Intent & Elicitation** (`intent.py`), **Threat Graph Clustering** (`threat_graph.py`), **Synthetic Artifact Detection** (`synthetic.py`), **Zero-Trust OPSEC Perimeter** (`zero_trust.py`), and **Multi-Turn Trajectory Modeling** (`trajectory.py`).
- **ConvoSentinel-Style RAG Case Memory & Monotone Risk Fusion (`ml_service/`):**
  - Matches conversation snippets against a labelled knowledge base (`ml_service/rag.py`, `models/rag_kb.joblib`) using TF-IDF + 128-d LSA embeddings with cosine k-NN and presents `"Similar Known Cases"` as retrieval evidence.
  - Fuses 54 Level-1 + Shield features and 10 RAG features through a bagged, monotone-constrained, ordinal `HistGradientBoostingClassifier` (`models/conversation_model.joblib`) to classify conversations into `LOW`, `MEDIUM`, or `HIGH` risk bands.
- **Tamper-Proof IPFS Storage & Blockchain Notarization (`ipfs/` & `block/`):**
  - Archives submitted text, chat transcripts, and binary files onto IPFS (with local vault fallback in `ipfs/storage/`) to obtain an immutable Content Identifier (CID).
  - Anchors the CID and risk metadata onto an append-only ledger (`block/ledger.json`) and a write-once Solidity smart contract (`block/contracts/CIDStorage.sol`) via Hardhat / Ethereum (`CIDStorage.storeCID`).
- **Automated CERT-Army Escalation & Official Command View (`/officialpage`):**
  - Automatically triggers CERT-Army escalation (`Score >= 80`, configurable via `ESCALATION_THRESHOLD`) with Case ID generation, Nodemailer email dispatch (`POST /escalate`), and persistent alert logging.
  - Provides CERT-Army / DCA officials a filterable, searchable incident command table (`All`, `High risk >= 80`, `Medium 40–79`, `Low < 40`) to inspect notarized CIDs and retrieve original evidence directly from IPFS.
- **Context-Aware AI Mitigation Guidance (`/chat`):**
  - Generates tailored step-by-step containment protocols and supports interactive follow-up Q&A via Google Gemini (`@google/genai`, `gemini-flash-lite-latest` by default) with deterministic threat-specific fallback protocols when offline.
- **Authentication, Security Hardening & Theme Support (`/auth`):**
  - Separate flows for **Defence Personnel / Veterans** (`officer@army.mil`) and **CERT-Army Officials** (`ARMY-CERT-01`) with bcrypt password hashing, JWT RBAC (`authenticateJWT`, `authorizeRole`), optional Twilio Verify 2FA OTP (`/sendotp`, `/verifyotp`), `express-rate-limit` brute-force protection, and light/dark theme switching (`next-themes`).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 7, React Router v7, Tailwind CSS v4, Radix UI / shadcn/ui, Lucide Icons, Zustand, Axios, Sonner, `next-themes` |
| **AI / ML Engine** | Python 3.10+, Flask 3, `scikit-learn==1.6.1`, NumPy, SciPy, Pandas, Joblib, `openpyxl` |
| **Counter-Intel & RAG** | 5-Layer Shield (`ml_service/shield/`), TF-IDF + 128-d LSA Cosine k-NN RAG (`rag.py`), Bagged Monotone Ordinal `HistGradientBoostingClassifier` (`conversation_model.py`) |
| **Security Gateway & Guidance** | Node.js 18+, Express 5, Mongoose (MongoDB + JSON fallback), JWT, bcrypt, Multer, `express-rate-limit`, Nodemailer, Twilio Verify, `@google/genai` |
| **Storage & Blockchain** | Kubo IPFS (`ipfs-http-client`), Solidity `^0.8.0` (`CIDStorage.sol`), Hardhat 2.17, Express Ledger API (`block/server.js`) |
| **Containers & Testing** | Docker & Docker Compose (`docker-compose.yml`), `pytest`, `test_integration.js`, ESLint |

---

## Architecture Overview

NetGenX runs as a four-service architecture (plus MongoDB and a Kubo IPFS daemon when containerized via `docker-compose.yml`):

1. **React Portal (`frontend/`, Port `5173`)**: Customer-facing & CERT-Army UI built with React 19 and shadcn/ui, communicating with the gateway, ML engine, and ledger via [frontend/src/lib/api.js](./frontend/src/lib/api.js).
2. **IPFS & Security Gateway (`ipfs/`, Port `8000`)**: Express 5 API handling JWT/cookie auth, Twilio OTP, IPFS evidence pinning, CERT-Army escalation emails, and Gemini guidance (`POST /gemini`). Falls back to local JSON stores (`ipfs/data/*.json`) and local vault storage when MongoDB or a Kubo daemon is absent.
3. **AI Threat & Counter-Intelligence Engine (`ml_service/`, Port `5000`)**: Flask inference service hosting the Level-1 message/file detector, the 5-layer Counter-Intelligence Shield, ConvoSentinel-style RAG case memory, and the conversation risk model.
4. **Blockchain Immutable Ledger (`block/`, Port `9000`)**: Express ledger + Hardhat Ethereum node (`8545`) running `CIDStorage.sol` for write-once evidence CID notarization.

For UI design details, see [frontend/DESIGN.md](./frontend/DESIGN.md) and the interactive [How It Works](/workflow) page on the live site: [https://net-gen-x.vercel.app/workflow](https://net-gen-x.vercel.app/workflow).

---

## ML Model Performance (Phase 1 & Phase 2)

NetGenX evaluates threats through a two-phase machine learning pipeline (configured for `scikit-learn==1.6.1`, metrics recorded in [ml_service/models/metrics.json](./ml_service/models/metrics.json) and [ml_service/models/conversation_metrics.json](./ml_service/models/conversation_metrics.json)):

### Phase 1 — Level-1 Single-Message & File Risk Engine (`ml_service/train.py`)

Uses word 1–2gram TF-IDF + char 2–5gram TF-IDF + 21 defence threat indicators feeding two heads:
- **Category Head (6 classes):** Soft-voting ensemble of `LogisticRegression` + sigmoid-calibrated `LinearSVC` *(replaced the earlier Random Forest prototype)*.
- **Severity Head (`LOW` / `MEDIUM` / `HIGH`):** Multinomial `LogisticRegression` producing expected-severity risk scores (`0–100`).

#### Overall Evaluation Summary

| Evaluation Split | Samples (`n`) | Category Accuracy | Category Macro F1 | Band Accuracy | Band Macro Precision | Band Macro Recall | Band Macro F1 |
|---|---|---|---|---|---|---|---|
| **5-Fold Stratified CV** | `5,351` | `99.55%` | `99.57%` | `98.82%` | `98.29%` | `98.93%` | `98.60%` |
| **Held-Out `challenge_set.csv`** | `44` | `100.00%` | `100.00%` | — | — | — | — |
| **Held-Out `challenge_set_v2.csv`** | `30` | `100.00%` | `100.00%` | — | — | — | — |
| **Held-Out `eval_realworld.csv`** | `47` | `100.00%` | `100.00%` | `93.62%` | `96.15%` | `88.89%` | `91.29%` |

- **Held-out Category Precision / Recall / F1:** `100.00%` across all 6 categories (`Benign`, `Honeytrap`, `Phishing`, `Malware`, `Blackmail`, `OPSEC`) on `challenge_set.csv`, `challenge_set_v2.csv`, and `eval_realworld.csv`, with `0.00%` benign false alarms at `>= 40`.
- **CV Escalation Performance:** `99.63%` threats flagged (`>= 40`), `0.27%` benign false alarms, `98.07%` high-severity escalation recall (`>= 80`), and `0.03%` non-high false escalations.

#### Phase 1 Per-Band Precision, Recall & F1

| Split | Band | Support | Precision | Recall | F1-Score |
|---|---|---|---|---|---|
| **5-Fold CV (`n = 5,351`)** | `LOW` | `1,835` | `99.29%` | `99.73%` | `99.51%` |
| **5-Fold CV (`n = 5,351`)** | `MEDIUM` | `1,080` | `95.62%` | `98.98%` | `97.27%` |
| **5-Fold CV (`n = 5,351`)** | `HIGH` | `2,436` | `99.96%` | `98.07%` | `99.01%` |
| **Held-Out `eval_realworld.csv` (`n = 47`)** | `LOW` | `15` | `100.00%` | `100.00%` | `100.00%` |
| **Held-Out `eval_realworld.csv` (`n = 47`)** | `MEDIUM` | `9` | `100.00%` | `66.67%` | `80.00%` |
| **Held-Out `eval_realworld.csv` (`n = 47`)** | `HIGH` | `23` | `88.46%` | `100.00%` | `93.88%` |

### Phase 2 — Chat-History Engine with ConvoSentinel-Style RAG + `HistGradientBoostingClassifier` (`ml_service/train_conversation.py`)

Combines 54 Level-1 & 5-Layer Shield trajectory features with 10 TF-IDF + 128-d LSA cosine k-NN RAG retrieval features in a 5-member bagged, monotone-constrained ordinal `HistGradientBoostingClassifier`.

- **Synthetic Holdout (`n = 4,000` conversations):** Tier Accuracy **`97.00%`**, Tier Macro F1 **`96.76%`**, Score-Band Accuracy **`96.35%`**, Band Macro Precision **`96.25%`**, Band Macro Recall **`95.74%`**, Band Macro F1 **`95.98%`**.

| Holdout Band (`n = 4,000`) | Support | Precision | Recall | F1-Score |
|---|---|---|---|---|
| `LOW` | `1,726` | `95.26%` | `97.86%` | `96.54%` |
| `MEDIUM` | `964` | `93.72%` | `91.29%` | `92.49%` |
| `HIGH` | `1,310` | `99.77%` | `98.09%` | `98.92%` |

- **160 Hand-Written Conversations Benchmark (never trained on):** Band accuracy **`135 / 160` (`84.38%`)** and CERT-Army escalation accuracy **`147 / 160` (`91.88%`)** with RAG enabled (improving over `131 / 160` and `144 / 160` before RAG, reducing false escalations from `11` to `7`).

---

## Application Workflow

1. **Authenticate (`/auth`):** Sign in as Defence Personnel (`officer@army.mil`) or a CERT-Army Official (`ARMY-CERT-01`) with optional SMS 2FA OTP, or register a new personnel account.
2. **Submit Message, Chat Export, or File (`/upload`):** Paste a suspicious message, upload a WhatsApp/Telegram/CSV chat history (or paste raw chat text and select your participant handle), or attach a suspicious APK, document, image, audio, or video file.
3. **AI & 5-Layer Counter-Intel Analysis (`ml_service`):** The engine scores single items or multi-turn conversations (`0–100`), breaks down all 5 Shield layers, retrieves similar historical cases via RAG, and outputs confidence, threat level (`LOW` / `MEDIUM` / `HIGH` / `CRITICAL`), and immediate containment steps.
4. **IPFS Archival & Blockchain Notarization (`ipfs` + `block`):** The evidence payload is stored to obtain an IPFS CID and anchored on the blockchain ledger (`CIDStorage.sol` + `ledger.json`).
5. **Automated CERT-Army Escalation & Official View (`/officialpage`):** Cases scoring `>= 80` automatically generate a Case ID and dispatch an alert to CERT-Army Command, where officials can search, filter by risk band, and inspect notarized CIDs.
6. **Interactive Mitigation Guidance (`/chat`):** Open the Guidance console directly from any analyzed case to view Gemini-generated next steps and ask follow-up containment questions.

---

## Demo & Screenshots Walkthrough

### Live Website & Demo Video

- **Live Deployment:** [https://net-gen-x.vercel.app/](https://net-gen-x.vercel.app/)
- **Full End-to-End Video Walkthrough:** [Watch `demo_video.mp4`](./demo_video.mp4) *(2m 33s — covers Personnel sign-in, benign vs. honeytrap WhatsApp chat analysis, 5-layer Shield inspection, IPFS/blockchain evidence recording, CERT-Army escalation, and Gemini mitigation guidance)*

[![NetGenX Demo Video Walkthrough](./docs/assets/01-landing.png)](./demo_video.mp4)

#### Pre-Seeded Demo Credentials

| Role | Identifier | Password | Extra |
|---|---|---|---|
| **Defence Personnel / Veteran** | `officer@army.mil` | `Password123` | 1-click *Demo accounts* fill on `/auth` |
| **CERT-Army Official Command** | `ARMY-CERT-01` (Dept: `defense`) | `DefShield@2025` | 2FA Code: `123456` (or dispatched SMS OTP) |

### Screen-by-Screen Tour

| Step | Screen | Preview |
|---|---|---|
| **1. Landing (`/`)** | Threat taxonomy overview, sample `86/100` Honeytrap detection card, and quick navigation to Check, Guidance, and Sign In | ![Landing page](./docs/assets/01-landing.png) |
| **2. Authentication (`/auth`)** | Personnel and CERT-Army Official sign-in tabs with pre-seeded demo account quick fill | ![Authentication screen](./docs/assets/02-auth.png) |
| **3. Check Dashboard (`/upload`)** | Unified **Message**, **Chat History**, and **File** submission workspace with instant honeytrap/phishing presets | ![Check dashboard](./docs/assets/03-check-dashboard.png) |
| **4. Benign Chat Check (`/upload`)** | Safe family WhatsApp export scored `10/100` (`Low risk`) with IPFS + blockchain evidence receipt | ![Benign chat analysis](./docs/assets/04-benign-chat.png) |
| **5. Honeytrap Escalation (`/upload`)** | Escalating honeytrap chat scored `95/100` (`CRITICAL`) with automated Case ID creation (`NGX-DEMO-0001`) and CERT-Army handover | ![Honeytrap escalation](./docs/assets/05-honeytrap-escalation.png) |
| **6. 5-Layer Shield (`/upload`)** | Per-layer breakdown across Intent & Elicitation, Threat Graph, Synthetic Artifacts, Zero-Trust OPSEC, Multi-Turn Trajectory, and IPFS CID | ![Five-layer Shield breakdown](./docs/assets/06-five-layer-shield.png) |
| **7. AI Guidance (`/chat`)** | Case-briefed Gemini containment steps, follow-up prompt chips, and interactive Q&A composer | ![AI mitigation guidance](./docs/assets/07-ai-guidance.png) |

---

## Prerequisites

- **Python** >= 3.10 (with `pip`)
- **Node.js** >= 18 and `npm`
- **Docker & Docker Compose** (optional, for containerized multi-service startup with MongoDB & Kubo IPFS)
- **Google Gemini API Key** (`GEMINI_KEY`, optional — deterministic fallback protocols are used if omitted)
- **MongoDB & Twilio Verify credentials** (optional — local JSON persistence in `ipfs/data/*.json` and dev OTP fallback work out of the box)

---

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ParasRana123/sih_defence.git
   cd sih_defence
   ```

2. **Install Python dependencies for the AI/ML engine:**
   ```bash
   cd ml_service
   pip install -r requirements.txt
   cd ..
   ```

3. **Install Node.js dependencies across services:**
   ```bash
   cd frontend && npm install && cd ..
   cd ipfs && npm install && cd ..
   cd block && npm install && cd ..
   ```

*(On Windows, running `start.bat` automatically installs any missing Python and Node.js dependencies before launching all services.)*

---

## Environment Variables

### Security Gateway (`ipfs/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `8000` | HTTP listen port for the IPFS & Security Gateway |
| `SECRET_KEY` | Recommended | `netgenx_defence_cyber_shield_secret_key_2025` | JWT signing secret for Personnel and Official sessions |
| `MONGODB` | No | — | MongoDB connection URI; falls back to `ipfs/data/*.json` if omitted |
| `IPFS_API_URL` | No | `http://127.0.0.1:5001` | Kubo IPFS RPC API endpoint (falls back to `ipfs/storage/` locally) |
| `IPFS_GATEWAY_URL` | No | `http://127.0.0.1:8080` | Kubo IPFS HTTP gateway URL |
| `ML_SERVICE_URL` | No | `http://localhost:5000` | AI Threat Engine URL (set to `http://ml-service:5000` in Docker) |
| `BLOCKCHAIN_URL` | No | `http://localhost:9000` | Blockchain Ledger URL (set to `http://blockchain-ledger:9000` in Docker) |
| `GEMINI_KEY` | Recommended | — | Google Gemini API key (`@google/genai`); deterministic fallback used if omitted |
| `GEMINI_GUIDANCE_MODEL` | No | `gemini-flash-lite-latest` | Gemini model ID for `/gemini` mitigation guidance |
| `GEMINI_TIMEOUT_MS` | No | `20000` | Timeout in milliseconds for Gemini requests |
| `CERT_ARMY_EMAIL` | No | `cert-army.incident@nic.in` | Recipient address for automated `Score >= 80` escalations |
| `EMAIL_USER` / `EMAIL_PASS` | No | — | SMTP / Gmail credentials for Nodemailer alert dispatch |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_VERIFY_SERVICE_SID` | No | — | Twilio Verify credentials for live SMS 2FA OTP |

### AI/ML Threat Engine (`ml_service`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | HTTP listen port for Flask ML service |
| `ESCALATION_THRESHOLD` | No | `80` | Risk score threshold (`0–100`) triggering CERT-Army escalation |
| `NETGENX_STATE_DIR` | No | Local state dir | Persistent directory for Shield session/graph state |
| `MAX_UPLOAD_MB` | No | `50` | Maximum allowed upload size in MB for `/predict` |
| `ADMIN_TOKEN` | No | — | Optional `X-Admin-Token` header for remote `/rag/cases` and `/model/reload` calls |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_IPFS_ADDRESS` / `VITE_IPFS_PORT` | No | `localhost` / `8000` | Host and port for the IPFS & Security Gateway |
| `VITE_ML_ADDRESS` / `VITE_ML_PORT` | No | `localhost` / `5000` | Host and port for the AI Threat Engine |
| `VITE_BLOCK_ADDRESS` / `VITE_BLOCK_PORT` | No | `localhost` / `9000` | Host and port for the Blockchain Ledger API |

---

## Local Development

### Option 1: 1-Click Windows Launcher (`start.bat`)

Starts the AI Engine (`5000`), IPFS Gateway (`8000`), Hardhat node (`8545`), Blockchain Ledger (`9000`), and Vite Frontend (`5173`):

```cmd
start.bat
```

Stop all services:

```cmd
start.bat stop
```

### Option 2: Docker Compose (Full Stack + MongoDB + Kubo IPFS)

```bash
docker compose up --build
```

### Option 3: Run Services Individually

```bash
# Terminal 1 — AI/ML Threat Engine (http://localhost:5000)
cd ml_service && python app.py

# Terminal 2 — IPFS & Security Gateway (http://localhost:8000)
cd ipfs && node server.js

# Terminal 3 — Blockchain Immutable Ledger (http://localhost:9000)
cd block && node server.js

# Terminal 4 — React Frontend (http://localhost:5173)
cd frontend && npm run dev
```

*(Optional: to retrain the Phase 2 RAG knowledge base and ordinal conversation model, run `cd ml_service && python train_conversation.py`.)*

---

## Testing & Verification

```bash
# 1. AI/ML & 5-Layer Shield unit tests (offline, no external services required)
cd ml_service
pytest

# 2. Held-out 160-conversation RAG + model evaluation
python evaluate_conversations.py
cd ..

# 3. Frontend lint & production bundle verification
cd frontend
npm run lint
npm run build
cd ..

# 4. Full end-to-end multi-service integration suite (requires all 4 services running)
node test_integration.js
```

---

## Deployment

- **Frontend (Vercel):** Deployed live at [https://net-gen-x.vercel.app/](https://net-gen-x.vercel.app/) using Vite (`npm run build` in `frontend/`, outputting `frontend/dist`).
- **Microservices Stack (Docker Compose):** All four application services (`ml_service/Dockerfile`, `ipfs/Dockerfile`, `block/Dockerfile`, `frontend/Dockerfile`) plus `mongo:latest` and `ipfs/kubo:latest` are orchestrated via [docker-compose.yml](./docker-compose.yml) on a shared `netgenx-network` bridge with health checks and persistent volumes.

---

## API Overview

### IPFS & Security Gateway (`:8000`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Gateway status check |
| `POST` | `/register`, `/loginuser`, `/loginofficial` | Personnel & CERT-Army Official authentication (JWT cookie + rate-limited) |
| `POST` | `/sendotp`, `/verifyotp` | Twilio Verify 2FA OTP dispatch and verification |
| `POST` | `/upload`, `/uploadtext` | Store binary evidence or text/chat reports to IPFS and return CID |
| `GET` | `/ipfs/:cid` | Retrieve archived evidence by IPFS CID |
| `POST` | `/escalate` | Escalate high-risk incidents (`Score >= 80`) to CERT-Army via email & log |
| `POST` | `/gemini` | Generate structured mitigation steps or answer follow-up guidance queries |
| `GET` | `/api/official/vault-status`, `/api/personnel/profile` | JWT-protected role endpoints (`Official` / `CERT-Army` and Personnel) |

### AI/ML Threat & Shield Engine (`:5000`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service liveness, loaded model, and Shield status |
| `POST` | `/predict` | Score a single message or uploaded file (`0–100`) with mitigation steps |
| `POST` | `/shield/analyze` | Full 5-layer Counter-Intelligence Shield inspection for a single JSON message |
| `POST` | `/shield/transcript/parse` | Parse WhatsApp/Telegram/CSV chat exports and list participants |
| `POST` | `/shield/conversation` | Multi-turn conversation risk scoring (5-layer Shield + RAG + ordinal model) |
| `POST` | `/shield/outbound` | Zero-trust DLP check for outbound replies |
| `GET` | `/shield/clusters` | Threat-graph cross-victim campaign clusters |
| `GET` / `POST` | `/rag/stats`, `/rag/cases` | Inspect RAG knowledge base size or append analyst-confirmed cases |
| `GET` / `POST` | `/model/metrics`, `/model/reload` | View held-out metrics or reload/retrain models |

### Blockchain Ledger API (`:9000`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Blockchain Ledger service status |
| `POST` | `/insert` | Anchor `{ cid, note }` to `CIDStorage.sol` (when Hardhat node is active) and `ledger.json` |
| `GET` | `/getcids` | Fetch all notarized evidence CIDs, timestamps, notes, and transaction hashes |

---

## Project Structure

```text
.
├── block/                           # Hardhat Ethereum project, CIDStorage.sol & Express ledger (:9000)
│   ├── contracts/CIDStorage.sol     # Write-once evidence CID smart contract
│   ├── scripts/                     # Hardhat deploy, interact, retrieve & watch scripts
│   ├── Dockerfile
│   └── server.js
├── docs/
│   └── assets/                      # Walkthrough screenshots extracted from demo_video.mp4
├── frontend/                        # React 19 + Vite + Tailwind CSS v4 + shadcn/ui portal (:5173)
│   ├── public/                      # Static emblems and icons
│   ├── src/
│   │   ├── components/              # App shell, dashboard forms, 5-layer Shield views, official rows, UI primitives
│   │   ├── lib/                     # API client (api.js), risk helpers, Zustand store
│   │   └── pages/                   # Home, Auth, Dashboard (/upload), Guidance (/chat), Official, HowItWorks
│   ├── DESIGN.md
│   └── Dockerfile
├── ipfs/                            # Express 5 Security & IPFS Gateway (:8000)
│   ├── data/                        # Local JSON fallback stores (users.json, officials.json)
│   ├── gemini.js                    # @google/genai mitigation guidance + fallback protocols
│   ├── mail.js                      # Nodemailer CERT-Army escalation mailer
│   ├── main.js                      # Kubo IPFS + local vault storage helpers
│   ├── twilio.js                    # Twilio Verify 2FA OTP integration
│   ├── Dockerfile
│   └── server.js
├── ml_service/                      # Flask AI Threat Engine + 5-Layer Shield (:5000)
│   ├── data/                        # Evaluation chat datasets & challenge sets
│   ├── models/                      # Trained risk, conversation, and RAG knowledge-base artifacts
│   ├── shield/                      # intent.py, threat_graph.py, synthetic.py, zero_trust.py, trajectory.py, engine.py
│   ├── tests/test_netgenx_ai.py     # Automated unit tests
│   ├── app.py                       # Flask API server
│   ├── model.py                     # Level-1 detector + mitigation taxonomy
│   ├── rag.py                       # ConvoSentinel-style TF-IDF + LSA RAG retriever
│   ├── train.py / train_conversation.py
│   └── Dockerfile
├── test_chats/                      # Sample WhatsApp, Telegram & CSV chats (benign + honeytrap/scam)
├── CogniShield_Research_Paper.pdf   # Accompanying CogniShield research paper
├── Defence_Cyber_Shield_Report.pdf  # Project technical report
├── demo_video.mp4                   # End-to-end platform walkthrough video
├── docker-compose.yml               # Multi-container orchestration (MongoDB, Kubo, ML, IPFS, Block, Frontend)
├── start.bat                        # 1-click Windows local stack launcher
├── test_integration.js              # 12-pipeline end-to-end integration test script
└── README.md
```

---

## Roadmap

- Anchor evidence CIDs onto a live public/consortium EVM testnet (beyond the local Hardhat development network) with explorer verification links in the CERT-Army Command View.
- Add analyst one-click case confirmation in `/officialpage` wired directly to `POST /rag/cases` so confirmed field incidents continuously enrich the RAG knowledge base.
- Expand regional Indian language coverage and voice/audio transcription pipelines for WhatsApp voice notes.

---

## Contributing

Contributions are welcome!

1. Fork the repository and create a feature branch (`git checkout -b feature/your-feature`).
2. Run the ML test suite (`cd ml_service && pytest`) and frontend checks (`cd frontend && npm run lint && npm run build`) before committing.
3. Open a Pull Request describing your changes and test coverage.

---

## License

The smart contract (`block/contracts/CIDStorage.sol`) is licensed under the **MIT License** (`SPDX-License-Identifier: MIT`). See individual service directories for component details.
