# 🎭 Liar Game

A mobile application for training critical thinking and communication skills through structured real-time debates with AI-driven linguistic analysis.

---

## 📱 Overview

Liar Game is a mobile platform where users engage in anonymous 1-on-1 debates to practice critical thinking, persuasion, and emotional awareness. The app combines real-time chat with AI-powered linguistic analysis to provide users with "rough signals" about their communication patterns, complemented by a community forum for peer feedback and reflection.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Real-time Debates** | Anonymous matchmaking with live chat and typing indicators |
| **AI Linguistic Analysis** | NeuroBiber integration for communication pattern detection |
| **Community Forum** | Share debate logs for peer feedback and discussion |
| **Debate History** | View past debates with full transcripts |
| **Configurable Timer** | Selectable debate durations (3–30 minutes) |
| **Visual Feedback** | Message bubbles and typing indicators for clarity |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React Native (Expo SDK 56) |
| **Backend** | Node.js, Express, Socket.io |
| **Database** | MongoDB Atlas |
| **AI/Linguistics** | NeuroBiber (Python microservice) |
| **Authentication** | JWT (JSON Web Tokens) |
| **Real-time Communication** | WebSockets (Socket.io) |

---

## 📁 Project Structure

```
liar-game/
├── backend/                     # Node.js server
│   ├── src/
│   │   ├── controllers/         # Request handlers
│   │   ├── middleware/          # Auth & validation
│   │   ├── models/              # MongoDB schemas
│   │   ├── routes/              # API endpoints
│   │   └── index.ts             # Server entry
│   ├── package.json
│   └── tsconfig.json
├── mobile/                      # React Native app
│   ├── app/
│   │   ├── styles/              # Shared UI styles
│   │   ├── screens/             # All app screens
│   │   └── services/            # API & socket client
│   ├── assets/                  # Images & icons
│   ├── app.json                 # Expo configuration
│   ├── package.json
│   └── tsconfig.json
├── .gitignore
└── README.md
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
npm install --legacy-peer-deps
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

- [NeuroBiber](https://arxiv.org/abs/2502.18590) – Fast and Interpretable Stylistic Feature Extraction
- [Expo](https://expo.dev/) – React Native development framework
- [Socket.io](https://socket.io/) – Real-time bidirectional communication
- [MongoDB Atlas](https://www.mongodb.com/atlas) – Cloud database service

---

## 📌 Status

| Aspect | Status |
|--------|--------|
| **Development** | 🟢 Active |
| **Expo SDK** | 56.0.0 |
| **Backend** | 🟢 Running |
| **Mobile App** | 🟢 Functional |

---

## 🔜 Upcoming Features

- [ ] Complete Community Forum with threaded comments
- [ ] Full NeuroBiber integration for real-time linguistic analysis
- [ ] User profiles with debate statistics
- [ ] Enhanced matchmaking with skill-based pairing
- [ ] Push notifications for debate invites

---

## 🤝 Contributing

This is a student project and is not open for external contributions at this time.

---

## 📧 Contact

For questions or feedback, please reach out via the university email system.

---

**© 2026 Fahad Alaa Mahdy al-Khateeb – University of Greater Manchester**