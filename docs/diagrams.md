# Liar Game - System Diagrams

## Table of Contents
1. [System Architecture](#1-system-architecture)
2. [Entity Relationship Diagram (ERD)](#2-entity-relationship-diagram-erd)
3. [Data Flow Diagram - Context Level](#3-data-flow-diagram-context-level)
4. [Data Flow Diagram - Level 1](#4-data-flow-diagram-level-1)
5. [Use Case Diagram](#5-use-case-diagram)
6. [Sequence Diagram - Debate Flow](#6-sequence-diagram-debate-flow)
7. [Sequence Diagram - NeuroBiber Analysis](#7-sequence-diagram-neurobiber-analysis)
8. [Sequence Diagram - Forum Export Flow](#8-sequence-diagram-forum-export-flow)
9. [Component Architecture](#9-component-architecture)
10. [Database Schema](#10-database-schema)

---

## 1. System Architecture

```mermaid
graph TB
    subgraph "Mobile Client (React Native / Expo)"
        UI[User Interface]
        LS[Local Storage<br/>AsyncStorage]
        WS[WebSocket Client<br/>Socket.io]
        API[API Client<br/>Fetch/Axios]
    end
    
    subgraph "Backend Server (Node.js / Express)"
        GW[API Gateway<br/>Express Router]
        SOCK[Socket.io Server]
        AUTH[Authentication<br/>JWT / bcrypt]
        DEBATE[Debate Engine<br/>Matchmaking & Timer]
        FORUM[Forum Service<br/>Posts & Comments]
        ANALYZE[Analysis Service<br/>NeuroBiber Integration]
    end
    
    subgraph "External Services"
        DB[(MongoDB Atlas)]
        NEURO[NeuroBiber<br/>Python Microservice<br/>Flask]
    end
    
    UI --> API
    UI --> WS
    UI --> LS
    
    API --> GW
    WS --> SOCK
    
    GW --> AUTH
    GW --> DEBATE
    GW --> FORUM
    GW --> ANALYZE
    
    AUTH --> DB
    DEBATE --> DB
    FORUM --> DB
    
    ANALYZE --> NEURO
    NEURO --> DB
```

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User --o{ DebateHistory : "participates in"
    User --o{ ForumPost : "creates"
    User --o{ ForumComment : "creates"
    User --o{ NeuroBiberReport : "has"
    User --o{ UserStatistics : "has"
    
    DebateHistory --o{ ExportConsent : "has"
    
    ForumPost --o{ ForumComment : "contains"
    
    User {
        string _id PK
        string username UK
        string password_hash
        string email
        datetime createdAt
    }
    
    DebateHistory {
        string roomId PK
        string topic
        string category
        array participants
        array messages
        number duration
        datetime startedAt
        datetime endedAt
        string status
        string exportedBy FK
        datetime exportedAt
    }
    
    ExportConsent {
        string userId FK
        string roomId FK
        boolean consented
        datetime respondedAt
        datetime requestedAt
        string requestedBy
        string status
    }
    
    ForumPost {
        string _id PK
        string userId FK
        string roomId FK
        string title
        string content
        string postType
        array tags
        number upvotes
        number downvotes
        datetime createdAt
        datetime updatedAt
    }
    
    ForumComment {
        string _id PK
        string postId FK
        string userId FK
        string parentId FK
        string content
        datetime createdAt
        datetime updatedAt
    }
    
    NeuroBiberReport {
        string _id PK
        string roomId FK
        string userId FK
        string username
        object features
        object summary
        object opponentFeatures
        object opponentSummary
        datetime createdAt
    }
    
    UserStatistics {
        string userId PK
        number totalDebates
        object styleDistribution
        object averageFeatures
        object trends
        array achievements
        object researchData
        datetime updatedAt
    }
```

---

## 3. Data Flow Diagram - Context Level

```mermaid
graph LR
    subgraph "External Entities"
        U[User]
    end
    
    subgraph "System"
        APP[Liar Game<br/>Mobile Application]
    end
    
    subgraph "External Systems"
        DB[(MongoDB<br/>Database)]
        NB[NeuroBiber<br/>AI Service]
    end
    
    U -->"1. Register/Login" APP
    U -->"2. Select Topic" APP
    U -->"3. Send Messages" APP
    U -->"4. View Analysis" APP
    U -->"5. Create Forum Post" APP
    U -->"6. Comment/Vote" APP
    
    APP -->"7. Request Analysis" NB
    NB -->"8. Return Features" APP
    
    APP -->"9. Store/Retrieve Data" DB
    DB -->"10. Return Data" APP
    
    APP -->"11. Display Results" U
```

---

## 4. Data Flow Diagram - Level 1

```mermaid
graph TD
    subgraph "1. Authentication Flow"
        A1[User Input] --> A2[Login/Register]
        A2 --> A3[Validate Credentials]
        A3 --> A4[Generate JWT]
        A4 --> A5[Store Token Locally]
        A5 --> A6[Access Granted]
    end
    
    subgraph "2. Debate Flow"
        B1[Select Topic] --> B2[Join Matchmaking Queue]
        B2 --> B3[Find Opponent]
        B3 --> B4[Create Room]
        B4 --> B5[Start Timer]
        B5 --> B6[Exchange Messages]
        B6 --> B7[Timer Ends]
        B7 --> B8[Save Transcript]
        B8 --> B9[End Debate]
    end
    
    subgraph "3. Analysis Flow"
        C1[Request Analysis] --> C2[Extract User Messages]
        C2 --> C3[Call NeuroBiber API]
        C3 --> C4[Generate Features]
        C4 --> C5[Save Report to DB]
        C5 --> C6[Display Results]
        C6 --> C7[Store Locally]
    end
    
    subgraph "4. Community Flow"
        D1[Share Debate Log] --> D2[Anonymize Messages]
        D2 --> D3[Create Forum Post]
        D3 --> D4[Community Views]
        D4 --> D5[Comment/Reply]
        D4 --> D6[Upvote/Downvote]
        D5 --> D7[Notification]
        D6 --> D7
    end
```

---

## 5. Use Case Diagram

```mermaid
graph TD
    subgraph "Liar Game Mobile Application"
        UC1[Register Account]
        UC2[Login]
        UC3[Select Debate Topic]
        UC4[Match with Opponent]
        UC5[Send Messages in Real-time]
        UC6[View Timer]
        UC7[End Debate]
        UC8[View Debate History]
        UC9[Request AI Analysis]
        UC10[View Analysis Results]
        UC11[Create Forum Post]
        UC12[Comment on Post]
        UC13[Vote on Post]
        UC14[View Profile]
        UC15[View Statistics]
        UC16[Export Debate Log]
        UC17[Consent to Export]
        UC18[Report Inappropriate Content]
    end
    
    User((User)) --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10
    User --> UC11
    User --> UC12
    User --> UC13
    User --> UC14
    User --> UC15
    User --> UC16
    User --> UC17
    User --> UC18
```

---

## 6. Sequence Diagram - Debate Flow

```mermaid
sequenceDiagram
    actor User1
    actor User2
    participant App as Mobile App
    participant Socket as Socket.io Server
    participant Engine as Debate Engine
    participant DB as MongoDB
    
    User1->>App: Select Topic
    User1->>App: Join Queue
    App->>Socket: emit('joinQueue')
    
    User2->>App: Select Topic
    User2->>App: Join Queue
    App->>Socket: emit('joinQueue')
    
    Socket->>Engine: Match Found
    Engine->>Socket: Create Room
    Socket->>App: emit('matchFound')
    App->>User1: Opponent Found
    App->>User2: Opponent Found
    
    User1->>App: Send Message
    App->>Socket: emit('sendMessage')
    Socket->>Engine: Store Message
    Engine->>DB: Save Message
    Socket->>App: emit('newMessage')
    App->>User2: Display Message
    
    User2->>App: Send Reply
    App->>Socket: emit('sendMessage')
    Socket->>Engine: Store Message
    Engine->>DB: Save Message
    Socket->>App: emit('newMessage')
    App->>User1: Display Reply
    
    Engine->>Socket: Timer End
    Socket->>App: emit('timerEnd')
    App->>User1: Debate Ended
    App->>User2: Debate Ended
    Engine->>DB: Save Transcript
```

---

## 7. Sequence Diagram - NeuroBiber Analysis

```mermaid
sequenceDiagram
    actor User
    participant App as Mobile App
    participant Backend as Node.js Backend
    participant Neuro as NeuroBiber Microservice
    participant DB as MongoDB
    
    User->>App: Request Analysis
    App->>Backend: POST /api/analyze/:roomId
    Backend->>DB: Get Debate Messages
    
    alt Messages Found
        Backend->>Backend: Extract User Messages
        Backend->>Neuro: POST /analyze
        Neuro->>Neuro: Extract 96 Features
        Neuro-->>Backend: Feature Results
        
        Backend->>Backend: Generate Summary
        Backend->>DB: Save Report
        Backend-->>App: Analysis Complete
        
        App->>App: Save to Local Storage
        App->>User: Display Results
    else No Messages
        Backend-->>App: Error
        App->>User: No Messages to Analyze
    end
```

---

## 8. Sequence Diagram - Forum Export Flow

```mermaid
sequenceDiagram
    actor User1
    actor User2
    participant App as Mobile App
    participant Backend as Node.js Backend
    participant DB as MongoDB
    participant Forum as Forum Service
    
    User1->>App: Request Export
    App->>Backend: POST /api/history/:roomId/export-request
    Backend->>DB: Check Existing Requests
    Backend->>DB: Create Consent Request
    Backend-->>App: Request Created
    
    App->>User1: Waiting for Consent
    Backend->>App: Notification to User2
    App->>User2: Export Request Pending
    
    User2->>App: Approve Export
    App->>Backend: POST /api/history/:roomId/export-respond
    Backend->>DB: Update Consent
    Backend-->>App: Consent Recorded
    
    App->>User1: Export Approved
    User1->>App: Share to Forum
    App->>Backend: POST /api/forum/posts
    Backend->>Forum: Create Post
    Forum->>DB: Save Post
    
    Backend-->>App: Post Created
    App->>User1: Post Shared Successfully
```

---

## 9. Component Architecture

```mermaid
graph TB
    subgraph "Presentation Layer"
        Screens[React Native Screens]
        Components[Reusable Components]
        Navigation[React Navigation]
    end
    
    subgraph "State Management"
        Auth[AuthContext]
        Debate[DebateContext]
        Local[AsyncStorage]
    end
    
    subgraph "Service Layer"
        API[API Service]
        Socket[Socket.io Service]
        Storage[Storage Service]
    end
    
    subgraph "Backend API Layer"
        Routes[Express Routes]
        Middleware[Middleware]
        Controllers[Controllers]
    end
    
    subgraph "Data Layer"
        Models[MongoDB Models]
        Queries[Database Queries]
    end
    
    subgraph "AI Layer"
        Neuro[NeuroBiber<br/>Python/Flask]
    end
    
    Screens --> Auth
    Screens --> Debate
    Screens --> Components
    
    Components --> API
    Components --> Socket
    Components --> Storage
    
    API --> Routes
    Socket --> Routes
    
    Routes --> Middleware
    Routes --> Controllers
    
    Controllers --> Models
    Controllers --> Neuro
    
    Neuro --> Models
```

---

## 10. Database Schema

```mermaid
graph TD
    subgraph "Collections"
        Users[Users Collection]
        Debates[DebateHistory Collection]
        Posts[ForumPost Collection]
        Comments[ForumComment Collection]
        Reports[NeuroBiberReport Collection]
        Stats[UserStatistics Collection]
    end
    
    Users -->"1 to many" Debates
    Users -->"1 to many" Posts
    Users -->"1 to many" Comments
    Users -->"1 to many" Reports
    Users -->"1 to 1" Stats
    
    Debates -->"1 to many" Posts
    
    Posts -->"1 to many" Comments
```

---

## How to View These Diagrams

### On GitHub
1. Push this file to your repository
2. Navigate to `docs/diagrams.md`
3. GitHub will automatically render the Mermaid diagrams

### In VS Code
1. Install "Mermaid Preview" extension
2. Open `diagrams.md`
3. Right-click → "Mermaid Preview"

### In Mermaid Live Editor
1. Go to https://mermaid.live/
2. Copy any diagram code (without the ```mermaid tags)
3. Paste in the editor
4. Export as PNG/SVG

---

**Created: July 2026**  
**Project: Liar Game - BEng Software Engineering**  
**University of Greater Manchester**