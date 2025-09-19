🏗️ Defence Cyber Incident & Safety Portal – Architecture
1. High-Level Workflow

Complaint Intake (Web + Mobile App)

Defence personnel, families, or veterans upload suspicious evidence (text, link, image, audio, video, file).

Authentication through Defence ID / Aadhaar-linked OTP / Secure Login.

Secure Storage + Blockchain Logging

Complaint & evidence stored in Encrypted Database.

A hash (fingerprint) of each complaint is stored on a private blockchain for immutability, tamper-proof logging, and audit trails.

AI/ML Analysis Layer

Models process evidence to detect:

🔗 Phishing URLs (URL reputation, NLP-based malicious intent detection).

🦠 Malware (file signature + sandbox-based behavior analysis).

👤 Honeytrap/Espionage (NLP for fake chats, sentiment manipulation).

🎭 Deepfake detection (for images/videos).

🔐 OPSEC risks (leak of sensitive keywords like location, operations, defence assets).

Incidents classified into categories: Fraud, Phishing, Malware, Espionage, OPSEC.

User Alerts & Mitigation Playbooks

If threat detected → real-time push notification + steps to follow.

Example: “Do not open this link → Reset bank credentials → Report to CERT.”

CERT-Army Dashboard

Incidents displayed with Risk Score (Critical, High, Medium, Low).

AI-generated Threat Intelligence Reports (e.g., multiple phishing attempts from same domain).

Role-based access for officers, analysts, and admins.

2. System Architecture (Layered)
🔹 Frontend Layer

Web App (React/Angular) – Portal for complaint submission & tracking.

Mobile App (Flutter/Kotlin) – Lightweight app for field usage.

Multi-factor authentication (Defence SSO + OTP).

🔹 Backend Layer

API Gateway (Node.js/Express or Spring Boot).

Complaint Management Service – Handles submission, encryption, storage.

AI/ML Analysis Service – Runs detection models.

Alert & Playbook Service – Sends notifications + guidance.

🔹 AI/ML Models

Phishing URL Detector (Logistic Regression / BERT for text classification).

Malware Detection (ML-based anomaly detection + YARA rules).

Image/Video Deepfake Detection (CNN/RNN).

Honeytrap/Chat Analysis (NLP sentiment + deception detection).

OPSEC Risk Analyzer (Keyword spotting + NLP).

🔹 Data Storage

Encrypted Database (PostgreSQL/MongoDB with AES-256 encryption).

File Storage (Cloud/On-Prem, encrypted).

Blockchain Layer (Hyperledger Fabric / Quorum Private Blockchain):

Stores hash of complaints & evidence for immutability.

Ensures tamper-proof, auditable logs.

🔹 Security

Role-Based Access Control (RBAC).

End-to-End Encryption (TLS + AES).

Zero Trust Principles (never trust, always verify).

Strict audit trails via Blockchain.

🔹 Deployment

On Secure Defence Cloud / On-Prem Servers.

Scalable using Docker + Kubernetes.

Mobile App + Web Portal both integrated with backend APIs.

3. Key Features to Highlight

AI-driven triage → Automatic detection & classification of incidents.

Blockchain logging → Ensures transparency, tamper-proof records, trust.

Real-time alerts → Fast response to protect users.

Playbook automation → Guided steps for both users & CERT officers.

Risk-ranked dashboards → Helps CERT-Army prioritize high-severity threats.

Dual availability (Web + Mobile) → Works even in field conditions.

4. Innovation Angle for SIH

AI + Blockchain Integration → First of its kind for defence incident reporting.

Deepfake & Honeytrap detection → Focus on new-age cyber threats.

Automated Playbooks → Converts AI detection into actionable guidance.

Prioritization for National Security → Unlike NCRP, this portal prioritizes defence-related cases.
