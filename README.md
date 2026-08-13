# 🎭 Liar Game

A mobile application for training critical thinking and communication skills through tructured real-time conversations with AI-driven linguistic analysis.

---

## 📱 Overview

Liar Game is a mobile platform where users engage in anonymous 1-on-1 conversations to practice ritical thinking, persuasion, and emotional awareness. The app combines real-time chat with I-powered linguistic analysis to provide users with "rough signals" about their communication atterns, complemented by a community forum for peer feedback and reflection.

---

## ✨ Features

### 🔥 Core Features

| Feature | Description |
|--------|-------------|
| Real-time Conversations | Anonymous matchmaking with live chat and typing indicators |
| Configurable Timer | Selectable conversation durations (10m, 15m, 30m, 1hr, 2hr) |
| Conversation History | View past conversations with full transcripts |
| Local Storage | Conversation logs saved locally for privacy and offline access |
| Ongoing Conversation Ribbon | Floating indicator to return to active conversations from any screen |
| Conversation Context | Messages persist when navigating away from conversations |

### 💬 Community Forum

| Feature | Description |
|--------|-------------|
| Post Types | General discussions, conversation logs, and challenge modes |
| Threaded Comments | Reddit-style nested replies with collapsible threads |
| Voting System | Up/down voting with toggle functionality |
| Post Management | Edit and delete your own posts |
| User Profiles | Click on usernames to view user profiles |
| Category Tags | Color-coded tags for conversation topics (Social, Ethical, Technological, ultural, Political) |

### 🔐 Authentication & Security

| Feature | Description |
|--------|-------------|
| JWT Authentication | Secure token-based authentication |
| User Profiles | View other users' profiles from forum and conversation logs |
| Export Consent Flow | 48-hour auto-approve for conversation exports |

### 🧠 AI Linguistic Analysis

| Feature | Description |
|--------|-------------|
| NeuroBiber Integration | Fast and interpretable stylistic feature extraction |
| Communication Patterns | Real-time analysis of argumentation style |
| Rough Signals | Non-judgmental feedback on communication habits |

---

## 🛠️ Tech Stack

 Layer  Technology 
-------------------
 **Frontend**  React Native (Expo SDK 56) 
 **Backend**  Node.js, Express, Socket.io 
 **Database**  MongoDB Atlas 
 **AI/Linguistics**  NeuroBiber (Python microservice - planned) 
 **Authentication**  JWT (JSON Web Tokens) 
 **Real-time Communication**  WebSockets (Socket.io) 
 **Local Storage**  AsyncStorage 

---

## 📁 Project Structure

```
liar-game
├── README.md
├── backend
│   ├── package-lock.json
│   ├── package.json
│   ├── scripts
│   │   └── generateConversationLogs.ts
│   ├── src
│   │   ├── config
│   │   │   └── index.ts
│   │   ├── controllers
│   │   │   ├── analysisController.ts
│   │   │   └── authController.ts
│   │   ├── index.ts
│   │   ├── middleware
│   │   │   └── auth.ts
│   │   ├── models
│   │   │   ├── Analysis.ts
│   │   │   ├── ConversationHistory.ts
│   │   │   ├── ForumComment.ts
│   │   │   ├── ForumPost.ts
│   │   │   ├── AnalysisReport.ts
│   │   │   ├── Topic.ts
│   │   │   ├── User.ts
│   │   │   ├── UserStatistics.ts
│   │   │   └── Vote.ts
│   │   └── routes
│   │       ├── analysisRoutes.ts
│   │       ├── authRoutes.ts
│   │       ├── forumRoutes.ts
│   │       ├── historyRoutes.ts
│   │       ├── topicRoutes.ts
│   │       └── userRoutes.ts
│   └── tsconfig.json
├── docs
│   ├── Testing.md
│   └── diagrams.md
├── mobile
│   ├── App.tsx
│   ├── app
│   ├── app.json
│   │   ├── analysis.tsx
│   │   ├── components
│   │   │   ├── ClickableUsername.tsx
│   │   │   ├── NotificationManager.tsx
│   │   │   ├── OngoingConversationRibbon.tsx
│   │   │   ├── RibbonButton.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Text.tsx
│   │   ├── context
│   │   │   ├── AuthContext.tsx
│   │   │   └── ConversationContext.tsx
│   │   ├── createForumPost.tsx
│   │   ├── conversation.tsx
│   │   ├── durationPicker.tsx
│   │   ├── forum.tsx
│   │   ├── forumPost.tsx
│   │   ├── history.tsx
│   │   ├── historyDetail.tsx
│   │   ├── index.tsx
│   │   ├── login.tsx
│   │   ├── matchmaking.tsx
│   │   ├── profile.tsx
│   │   ├── register.tsx
│   │   ├── styles
│   │   │   ├── colors.ts
│   │   │   ├── index.ts
│   │   │   ├── screens
│   │   │   │   ├── analysis.ts
│   │   │   │   ├── auth.ts
│   │   │   │   ├── createPost.ts
│   │   │   │   ├── conversation.ts
│   │   │   │   ├── forum.ts
│   │   │   │   ├── forumPost.ts
│   │   │   │   ├── history.ts
│   │   │   │   ├── historyDetail.ts
│   │   │   │   ├── home.ts
│   │   │   │   ├── matchmaking.ts
│   │   │   │   ├── profile.ts
│   │   │   │   └── topics.ts
│   │   │   └── sidebar.ts
│   │   ├── topics.tsx
│   │   └── utils
│   │       └── categoryColors.ts
│   ├── assets
│   │   ├── android-icon-background.png
│   │   ├── android-icon-foreground.png
│   │   ├── android-icon-monochrome.png
│   │   ├── favicon.png
│   │   ├── icon.png
│   │   └── splash-icon.png
│   ├── babel.config.js
│   ├── eas.json
│   ├── index.ts
│   ├── package-lock.json
│   ├── package.json
│   ├── services
│   │   ├── api.ts
│   │   └── localStorage.ts
│   └── tsconfig.json
└── neurobiber
    ├── app.py
    └── requirements.txt
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Expo CLI
- MongoDB Atlas account (free tier) or local MongoDB

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Fahad-Khateeb/liar-game.git
cd liar-game
```

**2. Backend Setup**

```bash
cd backend
npm install
npm run start
```

The backend will run on `http://localhost:3000`.

**3. Mobile Setup**

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go on your device (Android/iOS).

---

## 🔧 Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
HOST=0.0.0.0
```

For the mobile app, update the `BACKEND_URL` in `mobile/services/api.ts` with your computer's IP address.

---

## 📸 Screenshots

*(Screenshots will be added once the UI is finalized)*

---

## 📝 License

This project is for academic purposes as part of the BEng (Hons) Software Engineering programme at the University of Greater Manchester.

---

## 👤 Author

**Fahad Alaa Mahdy al-Khateeb**  
Student – BEng (Hons) Software Engineering  
University of Greater Manchester

---

## 🙏 Acknowledgements

- [NeuroBiber](https://arxiv.org/abs/2502.18590) – Fast and Interpretable Stylistic Feature Extraction. The transformer-based model used for rapid, 96-feature linguistic style profiling.
- [BiberPlus](https://github.com/davidjurgens/biberplus) – The pure Python toolkit that defines the 96 Biber-style linguistic features and provides the rule-based tagging framework that Neurobiber was trained to replicate.
- [NeuroBiber Model](https://huggingface.co/Blablablab/neurobiber) – The fine-tuned RoBERTa model (hosted on Hugging Face) that predicts the 96 features in a single forward pass, enabling fast and interpretable analysis.
- [Expo](https://expo.dev/) – React Native development framework used for building the cross-platform mobile application.
- [Socket.io](https://socket.io/) – Real-time bidirectional communication library enabling live conversation messaging.
- [MongoDB Atlas](https://www.mongodb.com/atlas) – Cloud database service for storing user data, conversation history, forum posts, and analysis reports.

---

## 📌 Status

| Aspect | Status |
|--------|--------|
| Development | 🟢 Active |
| Expo SDK | 56.0.0 |
| Backend | 🟢 Running |
| Mobile App | 🟢 Functional |
| Authentication | 🟢 Complete |
| Conversation Engine | 🟢 Complete |
| Community Forum | 🟢 Complete |
| User Profiles | 🟢 Complete |
| NeuroBiber AI | 🟢 Complete |

---

## 🔜 Upcoming Features

- [x] Complete NeuroBiber integration for linguistic analysis
- [ ] Enhanced matchmaking with skill-based pairing
- [ ] Push notifications for export requests
- [ ] User badges and achievements
- [ ] Challenge mode with structured conversation missions
- [ ] Advanced filtering and search for forum posts
- [ ] Production build optimization

---

## 🤝 Contributing

This is a student project and is not open for external contributions at this time.

---

## 📧 Contact

For questions or feedback, please reach out via the university email system.

---

**© 2026 Fahad Alaa Mahdy al-Khateeb – University of Greater Manchester**

---