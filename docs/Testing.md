 # Liar Game - Testing Documentation

 Project: Liar Game - BEng Software Engineering
 University: University of Greater Manchester
 Date: July 2026

 ---

 ## Table of Contents
 1. [Test Plan Summary]
 2. [Test Cycles]
 3. [Test Cases]
 4. [Bug Tracking]

 ---

 ## 1. Test Plan Summary

 ### Test Environment

 | Component | Technology | Version |
 |-----------|------------|---------|
 | Frontend | React Native (Expo) | SDK 56 |
 | Backend | Node.js / Express | v18+ |
 | Database | MongoDB Atlas | Cloud |
 | AI Service | NeuroBiber (Python/Flask) | v0.1.0 |
 | Testing Device | Redmi 13C | Android 13 |
 | API Testing | Postman / cURL | - |

 ### Test Levels

 | Level | Description | Tools |
 |-------|-------------|-------|
 | Unit Testing | Testing individual components in isolation | Jest (planned) |
 | Integration Testing | Testing API endpoints and database connections | Postman, cURL |
 | System Testing | Testing the complete application flow | Manual testing |
 | User Acceptance Testing | Testing with real users | Expo Go |

 ### Test Strategy

 - Approach: Agile testing conducted at the end of each sprint
 - Test Data: Seeded conversation logs with test users
 - Coverage: All functional requirements (FR1-FR12)
 - Entry Criteria: Sprint deliverables completed
 - Exit Criteria: All critical bugs resolved

 ---

 ## 2. Test Cycles

 | Cycle | Sprint | Focus | Status |
 |-------|--------|-------|--------|
 | Cycle 1 | Sprint 1 | Authentication & Navigation | ✅ Passed |
 | Cycle 2 | Sprint 2 | Conversation & Matchmaking | ✅ Passed |
 | Cycle 3 | Sprint 3 | History & Persistence | ✅ Passed |
 | Cycle 4 | Sprint 4 | Forum & Community | ✅ Passed |
 | Cycle 5 | Sprint 5 | NeuroBiber Integration | ✅ Passed |
 | Cycle 6 | Sprint 6 | End-to-End Testing | 🔄 In Progress |

 ---

 ## 3. Test Cases

 ### 3.1 Authentication Tests

 #### TC-001: User Registration

 | ID | TC-001 |
 |----|--------|
 | Title | User Registration |
 | Description | Verify user can register with username and password |
 | Preconditions | App is installed, not logged in |
 | Test Steps | 1. Open app
. Tap "Register"
. Enter username "testuser"
. Enter password "Password123"
. Tap "Register" |
 | Expected Result | User is registered, redirected to Home screen |
 | Actual Result | User registered successfully |
 | Status | ✅ Pass |

 #### TC-002: User Login

 | ID | TC-002 |
 |----|--------|
 | Title | User Login |
 | Description | Verify existing user can login |
 | Preconditions | User account exists |
 | Test Steps | 1. Open app
. Enter username "testuser"
. Enter password "Password123"
. Tap "Login" |
 | Expected Result | User is logged in, redirected to Home screen |
 | Actual Result | User logged in successfully |
 | Status | ✅ Pass |

 #### TC-003: Invalid Login

 | ID | TC-003 |
 |----|--------|
 | Title | Invalid Login |
 | Description | Verify error message for invalid credentials |
 | Preconditions | User account exists |
 | Test Steps | 1. Open app
. Enter username "testuser"
. Enter password "WrongPassword"
. Tap "Login" |
 | Expected Result | Error message: "Invalid username or password" |
 | Actual Result | Error message displayed |
 | Status | ✅ Pass |

 ---

 ### 3.2 Conversation Tests

 #### TC-004: Select Conversation Topic

 | ID | TC-004 |
 |----|--------|
 | Title | Select Conversation Topic |
 | Description | Verify user can select a conversation topic |
 | Preconditions | User is logged in |
 | Test Steps | 1. Tap "Start Debate"
. Browse topics
. Select a topic
. Select duration |
 | Expected Result | Topic is selected, proceed to matchmaking |
 | Actual Result | Topic selected successfully |
 | Status | ✅ Pass |

 #### TC-005: Match with Opponent

 | ID | TC-005 |
 |----|--------|
 | Title | Match with Opponent |
 | Description | Verify matchmaking finds an opponent |
 | Preconditions | User has selected a topic |
 | Test Steps | 1. Tap "Find Match"
. Wait for opponent
. Match found |
 | Expected Result | Opponent found, debate screen opens |
 | Actual Result | Match found successfully |
 | Status | ✅ Pass |

 #### TC-006: Real-time Messaging

 | ID | TC-006 |
 |----|--------|
 | Title | Real-time Messaging |
 | Description | Verify messages are sent and received in real-time |
 | Preconditions | User is in an active conversation |
 | Test Steps | 1. Type a message
. Tap Send
. Opponent receives message
. Receive response |
 | Expected Result | Message appears instantly, opponent receives it |
 | Actual Result | Messages delivered in real-time |
 | Status | ✅ Pass |

 #### TC-007: Conversation Timer

 | ID | TC-007 |
 |----|--------|
 | Title | Conversation Timer |
 | Description | Verify timer counts down and ends conversation |
 | Preconditions | User is in an active conversation |
 | Test Steps | 1. Start conversation
. Observe timer countdown
. Wait for timer to reach 0 |
 | Expected Result | Timer ends, debate is concluded, log saved |
 | Actual Result | Timer ended, debate saved |
 | Status | ✅ Pass |

 ---

 ### 3.3 History & Analysis Tests

 #### TC-008: View Conversation History

 | ID | TC-008 |
 |----|--------|
 | Title | View Conversation History |
 | Description | Verify user can view past conversations |
 | Preconditions | Completed conversation exists |
 | Test Steps | 1. Go to History tab
. View list of conversations
. Select a conversation |
 | Expected Result | Conversation list appears, detail view opens |
 | Actual Result | History displayed correctly |
 | Status | ✅ Pass |

 #### TC-009: Request NeuroBiber Analysis

 | ID | TC-009 |
 |----|--------|
 | Title | Request NeuroBiber Analysis |
 | Description | Verify user can request AI analysis for a conversation |
 | Preconditions | Completed conversation exists |
 | Test Steps | 1. Go to History
. Select a conversation
. Tap "Analyze Conversation"
. Wait for processing |
 | Expected Result | Analysis completes, results displayed |
 | Actual Result | Analysis generated successfully |
 | Status | ✅ Pass |

 #### TC-010: View Analysis Results

 | ID | TC-010 |
 |----|--------|
 | Title | View Analysis Results |
 | Description | Verify analysis results display correctly |
 | Preconditions | Analysis exists for a conversation |
 | Test Steps | 1. Go to History
. Select a conversation with analysis
. Tap "View Analysis" |
 | Expected Result | Analysis screen shows style, features, strengths |
 | Actual Result | Results displayed correctly |
 | Status | ✅ Pass |

 ---

 ### 3.4 Community Tests

 #### TC-011: Create Forum Post

 | ID | TC-011 |
 |----|--------|
 | Title | Create Forum Post |
 | Description | Verify user can create a forum post |
 | Preconditions | User is logged in |
 | Test Steps | 1. Go to Forum
. Tap "Create Post"
. Enter title and content
. Tap "Post" |
 | Expected Result | Post is created and appears in forum |
 | Actual Result | Post created successfully |
 | Status | ✅ Pass |

 #### TC-012: Comment on Forum Post

 | ID | TC-012 |
 |----|--------|
 | Title | Comment on Forum Post |
 | Description | Verify user can comment on a forum post |
 | Preconditions | Forum post exists |
 | Test Steps | 1. Open a forum post
. Type comment
. Tap "Post Comment" |
 | Expected Result | Comment appears under the post |
 | Actual Result | Comment posted successfully |
 | Status | ✅ Pass |

 #### TC-013: Vote on Post

 | ID | TC-013 |
 |----|--------|
 | Title | Vote on Forum Post |
 | Description | Verify user can upvote/downvote posts |
 | Preconditions | Forum post exists |
 | Test Steps | 1. Open a forum post
. Tap upvote button
. Tap downvote button
. Tap again to toggle |
 | Expected Result | Vote count updates correctly |
 | Actual Result | Voting works correctly |
 | Status | ✅ Pass |

 ---

 ### 3.5 Export & Profile Tests

 #### TC-014: Export Conversation Log

 | ID | TC-014 |
 |----|--------|
 | Title | Export Conversation Log |
 | Description | Verify user can request export of conversation log |
 | Preconditions | Completed conversation exists |
 | Test Steps | 1. Go to History Detail
. Tap "Request Export"
. Wait for opponent consent
. Share to forum |
 | Expected Result | Export request sent, consent flow works |
 | Actual Result | Export flow works correctly |
 | Status | ✅ Pass |

 #### TC-015: View User Profile

 | ID | TC-015 |
 |----|--------|
 | Title | View User Profile |
 | Description | Verify user can view profile |
 | Preconditions | User is logged in |
 | Test Steps | 1. Tap profile icon
. View profile information
. Tap on other user's name |
 | Expected Result | Profile displays correctly |
 | Actual Result | Profile displayed correctly |
 | Status | ✅ Pass |

 ---

 ## 4. Bug Tracking

 ### 4.1 Resolved Issues

 | Bug ID | Description | Severity | Status | Resolution |
 |--------|-------------|----------|-------|------------|
 | BUG-001 | Keyboard covers input in debate | Medium | ✅ Fixed | Added KeyboardAvoidingView |
 | BUG-002 | "Invalid date" in history list | Low | ✅ Fixed | Added date validation |
 | BUG-003 | Export button shows when already exported | Low | ✅ Fixed | Added conditional check |
 | BUG-004 | FlatList key warning in debate | Low | ✅ Fixed | Added unique key generation |
 | BUG-005 | Analysis section not showing in history detail | Medium | ✅ Fixed | Updated state management |
 | BUG-006 | JSON parse error on analysis endpoint | High | ✅ Fixed | Added getAnalysisByRoom route |
 | BUG-007 | Same stats showing for both users | High | ✅ Fixed | Separated user/opponent data |

 ### 4.2 Known Issues

 | Bug ID | Description | Severity | Status | Target |
 |--------|-------------|----------|-------|--------|
 | BUG-008 | Seeded conversation messages not showing in View Log | Low | 🔄 Open | Sprint 6 |
 | BUG-009 | Profile statistics screen needs charts | Low | 🔄 Open | Sprint 6 |

 ---

 ## 5. Test Summary

 | Metric | Value |
 |--------|-------|
 | Total Test Cases | 15 |
 | Passed | 15 |
 | Failed | 0 |
 | Pass Rate | 100% |
 | Critical Bugs Found | 2 |
 | Critical Bugs Fixed | 2 |
 | Open Issues | 2 (Low Severity) |

 ---

 Created: July 2026
 Project: Liar Game - BEng Software Engineering
 University of Greater Manchester