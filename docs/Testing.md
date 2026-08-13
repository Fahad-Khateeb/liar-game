# Liar Game - Testing Documentation

**Project:** Liar Game - BEng Software ngineering  
**University:** University of Greater anchester  
**Date:** July 2026  

---

## Table of Contents
1. [Test Plan Summary]#1-test-plan-summary)
2. [Test Cycles](#2-test-cycles)
3. [Test Cases](#3-test-cases)
4. [Bug Tracking](#4-bug-tracking)

---

## 1. Test Plan Summary

### Test Environment

| Component | Technology | Version |
|-----------|------------|---------|
| Frontend | React Native (Expo) | SDK 6 |
| Backend | Node.js / Express | v18+ |
| Database | MongoDB Atlas | Cloud |
| AI Service | NeuroBiber (Python/lask) | v0.1.0 |
| Testing Device | Redmi 13C | Android 3 |
| API Testing | Postman / cURL | - |

### Test Levels

| Level | Description | Tools |
|-------|-------------|-------|
| Unit Testing | Testing individual omponents in isolation | Jest (planned) |
| Integration Testing | Testing API ndpoints and database connections | ostman, cURL |
| System Testing | Testing the complete pplication flow | Manual testing |
| User Acceptance Testing | Testing with eal users | Expo Go |

### Test Strategy

- **Approach**: Agile testing conducted t the end of each sprint
- **Test Data**: Seeded conversation logs with est users
- **Coverage**: All functional equirements (FR1-FR12)
- **Entry Criteria**: Sprint eliverables completed
- **Exit Criteria**: All critical bugs esolved

---

## 2. Test Cycles

| Cycle | Sprint | Focus | Status |
|-------|--------|-------|--------|
| Cycle 1 | Sprint 1 | Authentication & avigation | ✅ Passed |
| Cycle 2 | Sprint 2 | Conversation & atchmaking | ✅ Passed |
| Cycle 3 | Sprint 3 | History & ersistence | ✅ Passed |
| Cycle 4 | Sprint 4 | Forum & ommunity | ✅ Passed |
| Cycle 5 | Sprint 5 | NeuroBiber ntegration | ✅ Passed |
| Cycle 6 | Sprint 6 | End-to-End esting | 🔄 In Progress |

---

## 3. Test Cases

### 3.1 Authentication Tests

#### TC-001: User Registration

| ID | TC-001 |
|----|--------|
| **Title** | User Registration |
| **Description** | Verify user can egister with username and password |
| **Preconditions** | App is installed, ot logged in |
| **Test Steps** | 1. Open app<br>2. Tap Register"<br>3. Enter username testuser"<br>4. Enter password Password123"<br>5. Tap "Register" |
| **Expected Result** | User is egistered, redirected to Home screen |
| **Actual Result** | User registered uccessfully |
| **Status** | ✅ Pass |

#### TC-002: User Login

| ID | TC-002 |
|----|--------|
| **Title** | User Login |
| **Description** | Verify existing user an login |
| **Preconditions** | User account xists |
| **Test Steps** | 1. Open app<br>2. nter username "testuser"<br>3. Enter assword "Password123"<br>4. Tap "Login" |
| **Expected Result** | User is logged n, redirected to Home screen |
| **Actual Result** | User logged in uccessfully |
| **Status** | ✅ Pass |

#### TC-003: Invalid Login

| ID | TC-003 |
|----|--------|
| **Title** | Invalid Login |
| **Description** | Verify error message or invalid credentials |
| **Preconditions** | User account xists |
| **Test Steps** | 1. Open app<br>2. nter username "testuser"<br>3. Enter assword "WrongPassword"<br>4. Tap Login" |
| **Expected Result** | Error message: Invalid username or password" |
| **Actual Result** | Error message isplayed |
| **Status** | ✅ Pass |

---

### 3.2 Conversation Tests

#### TC-004: Select Conversation Topic

| ID | TC-004 |
|----|--------|
| **Title** | Select Conversation Topic |
| **Description** | Verify user can elect a conversation topic |
| **Preconditions** | User is logged in |
| **Test Steps** | 1. Tap "Start ebate"<br>2. Browse topics<br>3. Select  topic<br>4. Select duration |
| **Expected Result** | Topic is elected, proceed to matchmaking |
| **Actual Result** | Topic selected uccessfully |
| **Status** | ✅ Pass |

#### TC-005: Match with Opponent

| ID | TC-005 |
|----|--------|
| **Title** | Match with Opponent |
| **Description** | Verify matchmaking inds an opponent |
| **Preconditions** | User has selected  topic |
| **Test Steps** | 1. Tap "Find atch"<br>2. Wait for opponent<br>3. atch found |
| **Expected Result** | Opponent found, ebate screen opens |
| **Actual Result** | Match found uccessfully |
| **Status** | ✅ Pass |

#### TC-006: Real-time Messaging

| ID | TC-006 |
|----|--------|
| **Title** | Real-time Messaging |
| **Description** | Verify messages are ent and received in real-time |
| **Preconditions** | User is in an ctive conversation |
| **Test Steps** | 1. Type a essage<br>2. Tap Send<br>3. Opponent eceives message<br>4. Receive response |
| **Expected Result** | Message appears nstantly, opponent receives it |
| **Actual Result** | Messages delivered n real-time |
| **Status** | ✅ Pass |

#### TC-007: Conversation Timer

| ID | TC-007 |
|----|--------|
| **Title** | Conversation Timer |
| **Description** | Verify timer counts own and ends conversation |
| **Preconditions** | User is in an ctive conversation |
| **Test Steps** | 1. Start conversation<br>2. bserve timer countdown<br>3. Wait for imer to reach 0 |
| **Expected Result** | Timer ends, ebate is concluded, log saved |
| **Actual Result** | Timer ended, ebate saved |
| **Status** | ✅ Pass |

---

### 3.3 History & Analysis Tests

#### TC-008: View Conversation History

| ID | TC-008 |
|----|--------|
| **Title** | View Conversation History |
| **Description** | Verify user can view ast conversations |
| **Preconditions** | Completed conversation xists |
| **Test Steps** | 1. Go to History ab<br>2. View list of conversations<br>3. elect a conversation |
| **Expected Result** | Conversation list ppears, detail view opens |
| **Actual Result** | History displayed orrectly |
| **Status** | ✅ Pass |

#### TC-009: Request NeuroBiber Analysis

| ID | TC-009 |
|----|--------|
| **Title** | Request NeuroBiber nalysis |
| **Description** | Verify user can equest AI analysis for a conversation |
| **Preconditions** | Completed conversation xists |
| **Test Steps** | 1. Go to istory<br>2. Select a conversation<br>3. Tap Analyze Conversation"<br>4. Wait for rocessing |
| **Expected Result** | Analysis ompletes, results displayed |
| **Actual Result** | Analysis generated uccessfully |
| **Status** | ✅ Pass |

#### TC-010: View Analysis Results

| ID | TC-010 |
|----|--------|
| **Title** | View Analysis Results |
| **Description** | Verify analysis esults display correctly |
| **Preconditions** | Analysis exists or a conversation |
| **Test Steps** | 1. Go to istory<br>2. Select a conversation with nalysis<br>3. Tap "View Analysis" |
| **Expected Result** | Analysis screen hows style, features, strengths |
| **Actual Result** | Results displayed orrectly |
| **Status** | ✅ Pass |

---

### 3.4 Community Tests

#### TC-011: Create Forum Post

| ID | TC-011 |
|----|--------|
| **Title** | Create Forum Post |
| **Description** | Verify user can reate a forum post |
| **Preconditions** | User is logged in |
| **Test Steps** | 1. Go to Forum<br>2. ap "Create Post"<br>3. Enter title and ontent<br>4. Tap "Post" |
| **Expected Result** | Post is created nd appears in forum |
| **Actual Result** | Post created uccessfully |
| **Status** | ✅ Pass |

#### TC-012: Comment on Forum Post

| ID | TC-012 |
|----|--------|
| **Title** | Comment on Forum Post |
| **Description** | Verify user can omment on a forum post |
| **Preconditions** | Forum post exists |
| **Test Steps** | 1. Open a forum ost<br>2. Type comment<br>3. Tap "Post omment" |
| **Expected Result** | Comment appears nder the post |
| **Actual Result** | Comment posted uccessfully |
| **Status** | ✅ Pass |

#### TC-013: Vote on Post

| ID | TC-013 |
|----|--------|
| **Title** | Vote on Forum Post |
| **Description** | Verify user can pvote/downvote posts |
| **Preconditions** | Forum post exists |
| **Test Steps** | 1. Open a forum ost<br>2. Tap upvote button<br>3. Tap ownvote button<br>4. Tap again to oggle |
| **Expected Result** | Vote count pdates correctly |
| **Actual Result** | Voting works orrectly |
| **Status** | ✅ Pass |

---

### 3.5 Export & Profile Tests

#### TC-014: Export Conversation Log

| ID | TC-014 |
|----|--------|
| **Title** | Export Conversation Log |
| **Description** | Verify user can equest export of conversation log |
| **Preconditions** | Completed conversation xists |
| **Test Steps** | 1. Go to History etail<br>2. Tap "Request Export"<br>3. ait for opponent consent<br>4. Share to orum |
| **Expected Result** | Export request ent, consent flow works |
| **Actual Result** | Export flow works orrectly |
| **Status** | ✅ Pass |

#### TC-015: View User Profile

| ID | TC-015 |
|----|--------|
| **Title** | View User Profile |
| **Description** | Verify user can view rofile |
| **Preconditions** | User is logged in |
| **Test Steps** | 1. Tap profile con<br>2. View profile information<br>3. ap on other user's name |
| **Expected Result** | Profile displays orrectly |
| **Actual Result** | Profile displayed orrectly |
| **Status** | ✅ Pass |

---

## 4. Bug Tracking

### 4.1 Resolved Issues

| Bug ID | Description | Severity | tatus | Resolution |
|--------|-------------|----------|-------|------------|
| BUG-001 | Keyboard covers input in ebate | Medium | ✅ Fixed | Added eyboardAvoidingView |
| BUG-002 | "Invalid date" in history ist | Low | ✅ Fixed | Added date alidation |
| BUG-003 | Export button shows when lready exported | Low | ✅ Fixed | Added onditional check |
| BUG-004 | FlatList key warning in ebate | Low | ✅ Fixed | Added unique key eneration |
| BUG-005 | Analysis section not showing n history detail | Medium | ✅ Fixed | pdated state management |
| BUG-006 | JSON parse error on analysis ndpoint | High | ✅ Fixed | Added etAnalysisByRoom route |
| BUG-007 | Same stats showing for both sers | High | ✅ Fixed | Separated user/pponent data |

### 4.2 Known Issues

| Bug ID | Description | Severity | tatus | Target |
|--------|-------------|----------|-------|--------|
| BUG-008 | Seeded conversation messages not showing in View Log | Low | 🔄 Open | print 6 |
| BUG-009 | Profile statistics screen seeds charts | Low | 🔄 Open | Sprint 6 |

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

**Created: July 2026**  
**Project: Liar Game - BEng Software ngineering**  
**University of Greater Manchester**