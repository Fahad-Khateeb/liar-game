# Liar Game - System Diagrams

## Table of Contents
1. [System Architecture](#1-system-architecture)
2. [Entity Relationship Diagram (ERD)](#2-entity-relationship-diagram-erd)
3. [Data Flow Diagram - Context Level](#3-data-flow-diagram-context-level)
4. [Data Flow Diagram - Level 1](#4-data-flow-diagram-level-1)
5. [Use Case Diagram](#5-use-case-diagram)
6. [Sequence Diagram - Conversation Flow](#6-sequence-diagram-conversation-flow)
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
        DEBATE[Conversation Engine<br/>Matchmaking & Timer]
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
    User ||--o{ ConversationHistory : "participates in"
    User ||--o{ ForumPost : "creates"
    User ||--o{ ForumComment : "creates"
    User ||--o{ AnalysisReport: "has"
    User ||--o{ UserStatistics : "has"
    
    ConversationHistory ||--o{ ExportConsent : "has"
    
    ForumPost ||--o{ ForumComment : "contains"
    
    User {
        string _id PK
        string username UK
        string password_hash
        string email
        datetime createdAt
    }
    
    ConversationHistory {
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
    
    AnalysisReport{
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
        number totalConversations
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
    subgraph ExternalEntities["External Entities"]
        U[User]
    end
    
    subgraph System["System"]
        APP[Liar Game Mobile Application]
    end
    
    subgraph ExternalSystems["External Systems"]
        DB[(MongoDB Database)]
        NB[NeuroBiber AI Service]
    end
    
    U -->|"1. Register/Login"| APP
    U -->|"2. Select Topic"| APP
    U -->|"3. Send Messages"| APP
    U -->|"4. View Analysis"| APP
    U -->|"5. Create Forum Post"| APP
    U -->|"6. Comment/Vote"| APP
    
    APP -->|"7. Request Analysis"| NB
    NB -->|"8. Return Features"| APP
    
    APP -->|"9. Store/Retrieve Data"| DB
    DB -->|"10. Return Data"| APP
    
    APP -->|"11. Display Results"| U
```

---

## 4. Data Flow Diagram - Level 1

```mermaid
graph LR
    subgraph Auth[Authentication]
        A1[User Input] --> A2[Login] --> A3[JWT] --> A4[Access]
    end
    
    subgraph Conversation[Conversation Flow]
        B1[Select Topic] --> B2[Match] --> B3[Room] --> B4[Timer] --> B5[Messages] --> B6[Save]
    end
    
    subgraph Analysis[Analysis Flow]
        C1[Request] --> C2[Extract] --> C3[NeuroBiber] --> C4[Features] --> C5[Display]
    end
    
    subgraph Community[Community Flow]
        D1[Share Log] --> D2[Anonymize] --> D3[Post] --> D4[Feedback] --> D5[Vote/Comment]
    end
```

---

## 5. Use Case Diagrams

### 5.1 Authentication & Profile Use Cases

```mermaid
flowchart LR
    User((User))
    
    subgraph Auth["Authentication & Profile"]
        A1[Register Account]
        A2[Login]
        A3[View Profile]
        A4[View Statistics]
    end
    
    User --> A1
    User --> A2
    User --> A3
    User --> A4
```

### 5.2 Conversation & Matchmaking Use Cases

```mermaid
flowchart LR
    User((User))
    
    subgraph Conversation["Conversation & Matchmaking"]
        D1[Select Topic]
        D2[Match Opponent]
        D3[Send Messages]
        D4[View Timer]
        D5[End Conversation]
        D6[View History]
        D7[Export Log]
        D8[Consent to Export]
    end
    
    User --> D1
    User --> D2
    User --> D3
    User --> D4
    User --> D5
    User --> D6
    User --> D7
    User --> D8
```

### 5.3 AI Analysis Use Cases

```mermaid
flowchart LR
    User((User))
    
    subgraph Analysis["AI Analysis"]
        I1[Request AI Analysis]
        I2[View Analysis Results]
    end
    
    User --> I1
    User --> I2
```

### 5.4 Community Forum Use Cases

```mermaid
flowchart LR
    User((User))
    
    subgraph Forum["Community Forum"]
        F1[Create Forum Post]
        F2[Comment on Post]
        F3[Vote on Post]
        F4[Report Content]
    end
    
    User --> F1
    User --> F2
    User --> F3
    User --> F4
```

---

## 6. Sequence Diagram - Conversation Flow

```mermaid
sequenceDiagram
    actor User1
    actor User2
    participant App as Mobile App
    participant Socket as Socket.io Server
    participant Engine as Conversation Engine
    participant DB as MongoDB
    
    User1->>App: Select Topic
    User1->>App: Join Queue
    App->>Socket: emit joinQueue
    
    User2->>App: Select Topic
    User2->>App: Join Queue
    App->>Socket: emit joinQueue
    
    Socket->>Engine: Match Found
    Engine->>Socket: Create Room
    Socket->>App: emit matchFound
    App->>User1: Opponent Found
    App->>User2: Opponent Found
    
    User1->>App: Send Message
    App->>Socket: emit sendMessage
    Socket->>Engine: Store Message
    Engine->>DB: Save Message
    Socket->>App: emit newMessage
    App->>User2: Display Message
    
    User2->>App: Send Reply
    App->>Socket: emit sendMessage
    Socket->>Engine: Store Message
    Engine->>DB: Save Message
    Socket->>App: emit newMessage
    App->>User1: Display Reply
    
    Engine->>Socket: Timer End
    Socket->>App: emit timerEnd
    App->>User1: Conversation Ended
    App->>User2: Conversation Ended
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
    Backend->>DB: Get Conversation Messages
    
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
        Conversation[ConversationContext]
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
        Neuro[NeuroBiber Python/Flask]
    end
    
    Screens --> Auth
    Screens --> Conversation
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
graph TB
    subgraph Collections["Collections"]
        Users[Users Collection]
        Conversations[ConversationHistory Collection]
        Posts[ForumPost Collection]
        Comments[ForumComment Collection]
        Reports[AnalysisReportCollection]
        Stats[UserStatistics Collection]
    end
    
    Users -->|"1 to many"| Conversations
    Users -->|"1 to many"| Posts
    Users -->|"1 to many"| Comments
    Users -->|"1 to many"| Reports
    Users -->|"1 to 1"| Stats
    
    Conversations -->|"1 to many"| Posts
    Posts -->|"1 to many"| Comments
```

---

**Created: July 2026**  
**Project: Liar Game - BEng Software Engineering**  
**University of Greater Manchester**