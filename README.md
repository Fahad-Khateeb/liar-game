# 🎭 Liar Game

A mobile application for training critical thinking and communication skills through structured eal-time conversations with AI-driven linguistic analysis.

---

## 📱 Overview

Liar Game is a mobile platform where users engage in anonymous 1-on-1 conversations to practice ritical thinking, persuasion, and emotional awareness. The app combines real-time chat with I-powered linguistic analysis to provide users with "rough signals" about their communication atterns, complemented by a community forum for peer feedback and reflection.

---

## ✨ Features

### 🔥 Core Features
* Real-time Conversations: Anonymous matchmaking with live chat and typing indicators.
* Configurable Timer: Selectable conversation durations (10m, 15m, 30m, 1hr, 2hr).
* Conversation History: View past conversations with full transcripts.
* Local Storage: Conversation logs saved locally for privacy and offline access.
* Ongoing Conversation Ribbon: Floating indicator to return to active conversations from any screen.
* Conversation Context: Messages persist when navigating away from conversations.

### 💬 Community Forum
* Post Types: General discussions, classic debates, and challenge modes.
* Threaded Comments: Reddit-style nested replies with collapsible threads.
* Voting System: Up/down voting with toggle functionality.
* Post Management: Edit and delete your own posts (soft deletion for nested comments).
* User Profiles: Click on usernames to view user profiles.
* Category Tags: Color-coded tags for conversation topics (Social, Ethical, Technological, Cultural, olitical).

### 🔐 Authentication & Security
* JWT Authentication: Secure token-based authentication.
* Export Consent Flow: 48-hour auto-approve/dual-consent mechanism for conversation exports.
* Data Privacy: Chat logs remain on the user's device until explicitly exported via consent.

### 🧠 AI Linguistic Analysis
* Multi-Model Pipeline: NeuroBiber (Linguistic), DistilBERT (Critical reasoning), DistilRoBERTa Social/Emotional).
* Phase-Sliced Context: Analysis is context-aware (e.g., separating Declare vs. Decide phases in hallenge mode).
* Rough Signals: Non-judgmental feedback on communication habits, rendered as charts and heatmaps.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React Native (Expo SDK 56) |
| Backend | Node.js, Express, Socket.io |
| Database | MongoDB Atlas |
| Analysis | Python (Flask), HuggingFace Transformers |
| Authentication | JWT (JSON Web Tokens) |
| Local Storage | AsyncStorage |

---

## 📁 Project Structure

```bash
liar-game
├── analysis
│   ├── .env
│   ├── app.py
│   ├── config.py
│   ├── models
│   │   ├── __init__.py
│   │   ├── critical.py
│   │   ├── linguistic.py
│   │   └── social.py
│   ├── requirements.txt
│   ├── routes
│   │   ├── __init__.py
│   │   ├── analyze.py
│   │   └── health.py
│   ├── services
│   │   ├── __init__.py
│   │   └── pipeline.py
│   └── test_analysis.py
├── backend
│   ├── package-lock.json
│   ├── package.json
│   ├── src
│   │   ├── config
│   │   │   └── index.ts
│   │   ├── controllers
│   │   │   ├── analysisController.ts
│   │   │   ├── authController.ts
│   │   │   ├── configController.ts
│   │   │   ├── forumController.ts
│   │   │   └── userController.ts
│   │   ├── index.ts
│   │   ├── middleware
│   │   │   └── auth.ts
│   │   ├── models
│   │   │   ├── Config.ts
│   │   │   ├── Forum.ts
│   │   │   └── User.ts
│   │   ├── routes
│   │   │   ├── analysisRoutes.ts
│   │   │   ├── authRoutes.ts
│   │   │   ├── configRoutes.ts
│   │   │   ├── forumRoutes.ts
│   │   │   └── userRoutes.ts
│   │   ├── services
│   │   │   ├── challenge.ts
│   │   │   ├── classic.ts
│   │   │   └── systemMessages.ts
│   │   ├── socket
│   │   │   ├── challenge.ts
│   │   │   ├── classic.ts
│   │   │   ├── index.ts
│   │   │   └── matchmaking.ts
│   │   └── types.ts
│   └── tsconfig.json
└── frontend
    ├── .env.example
    ├── App.tsx
    ├── app
    ├── app.json
    │   ├── components
    │   │   ├── Analysis
    │   │   │   ├── AnalysisView.tsx
    │   │   │   ├── CriticalSection.tsx
    │   │   │   ├── LinguisticSection.tsx
    │   │   │   ├── SocialSection.tsx
    │   │   │   └── index.ts
    │   │   ├── Charts.tsx
    │   │   ├── ChatView.tsx
    │   │   ├── ClickableUsername.tsx
    │   │   ├── NotificationManager.tsx
    │   │   ├── OGCRibbon.tsx
    │   │   ├── SideBar.tsx
    │   │   ├── Text.tsx
    │   │   └── index.ts
    │   ├── context
    │   │   └── AuthContext.tsx
    │   ├── screens
    │   │   ├── Auth.tsx
    │   │   ├── Challenge.tsx
    │   │   ├── Classic.tsx
    │   │   ├── CreateForumPost.tsx
    │   │   ├── Forum.tsx
    │   │   ├── ForumPost.tsx
    │   │   ├── History.tsx
    │   │   ├── HistoryDetail.tsx
    │   │   ├── Home.tsx
    │   │   ├── Matchmaking.tsx
    │   │   ├── Profile.tsx
    │   │   └── index.ts
    │   ├── services
    │   │   ├── analysis.ts
    │   │   ├── api.ts
    │   │   ├── forum.ts
    │   │   ├── index.ts
    │   │   └── localStorage.ts
    │   ├── styles
    │   │   ├── colors.ts
    │   │   ├── components
    │   │   │   ├── OGCRibbon.ts
    │   │   │   ├── charts.ts
    │   │   │   └── sideBar.ts
    │   │   ├── index.ts
    │   │   └── screens
    │   │       ├── auth.ts
    │   │       ├── conversation.ts
    │   │       ├── createPost.ts
    │   │       ├── forum.ts
    │   │       ├── forumPost.ts
    │   │       ├── history.ts
    │   │       ├── historyDetail.ts
    │   │       ├── home.ts
    │   │       ├── matchmaking.ts
    │   │       └── profile.ts
    │   ├── types.ts
    │   └── utils
    │       ├── format.ts
    │       ├── forum.ts
    │       ├── index.ts
    │       └── stats.ts
    ├── assets
    │   ├── adaptive-icon.png
    │   ├── favicon.png
    │   ├── icon.png
    │   └── splash-icon.png
    ├── babel.config.js
    ├── eas.json
    ├── env.d.ts
    ├── index.ts
    ├── package-lock.json
    ├── package.json
    └── tsconfig.json
 ```

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18 or higher)
* Python (3.9 or higher)
* MongoDB Atlas account (free tier) or local MongoDB
* Expo Go app installed on your physical mobile device (iOS/Android)

### 1. Environment Variables
You must create .env files in the backend and analysis directories.

```bash
# Backend
PORT=3000
HOST=192.168.1.160 # change to your local ip address fore testing
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

# Analysis
ANALYSIS_SERVICE_URL=http://127.0.0.1:5001
```

### 2. Database Setup
Before running the app, ensure your MongoDB database is populated with the required configuration.
1. Create a database named liar_game.
2. Create a Config collection.
3. Insert two documents for the game modes:
 * Challenge (mode: 0): { mode: 0, missions: [{ id: 1, title: "Red or Blue" }], durations: { pick: 0, declare: 300, decide: 1800 } }
 * Classic (mode: 1): { mode: 1, topics: [...], durations: [600, 900, 1800, 3600, 7200] }
 (See the Config.ts model in the backend for exact schema shapes).

### 3. Running the Backend
Open a terminal:
bash |cd backend |npm install |npm run dev |
The server should log ✅ Connected to MongoDB and Server running on port 3000.

### 4. Running the Analysis Service
Open a new terminal:
bash |cd analysis |python -m venv .venv |# Activate the virtual environment: |# Windows: .env\Scripts\activate |# Mac/Linux: source .venv/bin/activate |pip install -r requirements.txt |ython app.py |
The service will download the HuggingFace models on first run and then log Running on http://0.0.0.:5001.

### 5. Running the Frontend
Open a new terminal:
bash |cd frontend |npm install |npx expo start -c |
1. Ensure your mobile device is on the same Wi-Fi network as your computer.
2. Scan the QR code in the terminal using the Expo Go app.
3. Alternatively, press a to open the app in an Android Emulator.

---

## 📸 Screenshots

### 🏠 Home & Configuration
| | |
| :---: | :---: |
| ![Home Screen](screenshots/Home1.png) | ![Home Mode Select](screenshots/Home2.png) |
| *Main Home Screen* | *Mode Selection* |
| ![Topic Selection](screenshots/Topics.png) | ![Sidebar Navigation](screenshots/Sidebar.png) |
| *Classic Topic Picker* | *Global Sidebar* |

### 🎯 Challenge Mode (4 Phases)
| | | |
| :---: | :---: | :---: |
| ![Pick Phase](screenshots/Challenge1.png) | ![Declare Phase](screenshots/Challenge2.png) | ![Decide Phase](screenshots/Challenge3.png) |
| *1. Pick Phase* | *2. Declare Phase* | *3. Decide Phase* |
| ![Aftermath](screenshots/Challenge4.png) | ![Challenge Log](screenshots/Challenge5.png) | ![Challenge Details](screenshots/Challenge6.png) |
| *4. Aftermath & Chat* | *In-game System Messages* | *Challenge Summary* |

### 🧠 AI Analysis & Stats
| | |
| :---: | :---: |
| ![Analysis View 1](screenshots/Analysis2.png) | ![Analysis View 2](screenshots/Analysis3.png) |
| *Critical & Social Analysis* | *Linguistic Features* |
| ![Analysis View 3](screenshots/Analysis4.png) | ![Chat Log](screenshots/ChatLog.png) |
| *Combined Summary* | *Full Chat Log Modal* |

### 📊 Profile Charts
| | | |
| :---: | :---: | :---: |
| ![Profile Charts 1](screenshots/Charts1.png) | ![Profile Charts 2](screenshots/Charts2.png) | ![Profile Charts 3](screenshots/Charts3.png) |
| *Challenge Metrics* | *Reasoning Trends (ECG)* | *Emotion & Linguistic Heatmap* |

### 💬 Community Forum
| | | |
| :---: | :---: | :---: |
| ![Forum Feed](screenshots/Forum.png) | ![Forum Post](screenshots/ForumPost1.png) | ![Forum Thread](screenshots/ForumPost2.png) |
| *Community Feed* | *Post Details & Log* | *Nested Comments & Voting* |

### 📤 Export Consent Flow
| | |
| :---: | :---: |
| ![Export Request](screenshots/Export1.png) | ![Export Notification](screenshots/Export2.png) |
| *Requesting Consent* | *Notification Manager Alert* |

### 📜 History
| |
| :---: |
| ![History List](screenshots/History1.png) |
| *Local Conversation History* |

---

## 📝 License
This project is for academic purposes as part of the BEng (Hons) Software Engineering programme at he University of Greater Manchester.

---

## 👤 Author
Fahad Alaa Mahdy al-Khateeb
Student – BEng (Hons) Software Engineering
University of Greater Manchester

---

## 🙏 Acknowledgements
* NeuroBiber – Fast and Interpretable Stylistic Feature Extraction
* BiberPlus – Pure Python toolkit for Biber-style linguistic features
* NeuroBiber Model – Fine-tuned RoBERTa model on Hugging Face
* Expo – React Native development framework
* Socket.io – Real-time bidirectional communication
* MongoDB Atlas – Cloud database service

---
© 2026 Fahad Alaa Mahdy al-Khateeb – University of Greater Manchester