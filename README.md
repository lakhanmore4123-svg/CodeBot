# 🤖 CODEBOT 2.0 — Complete Setup Guide (v2 — Updated)

## What's New in v2
- ✅ **Syllabus Tracker** — Dashboard now auto-detects which Java/Python/C topics you've actually asked about and shows per-topic ✓ badges with real coverage percentages
- ✅ **Heatmap Fixed** — Activity heatmap now properly renders month labels, day-of-week markers, and correct tooltip dates
- ✅ **Upload Resources Removed** — Cleaner Dashboard without the broken PDF/Audio upload section
- ✅ **Daily Milestone Reset** — Progress page now has daily milestones (resets every midnight) with a live toast notification when you unlock one, plus a manual ↺ Reset button
- ✅ **ChatGPT-style History** — Chat sidebar groups past conversations into Today / Yesterday / Weekday / X weeks ago sections with timestamps

---

## 📋 Prerequisites

| Tool     | Version | Download                            |
|----------|---------|-------------------------------------|
| Java JDK | 21+     | https://adoptium.net                |
| Maven    | 3.8+    | Bundled via mvnw                    |
| Node.js  | 18+     | https://nodejs.org                  |
| MySQL    | 8.0+    | https://dev.mysql.com/downloads     |

---

## 🗄️ Step 1: Database Setup

### Windows (one-click):
Double-click: 1_SETUP_DATABASE.bat

### Mac / Linux:
  bash scripts/start-mac-linux.sh

### Manual:
  mysql -u root -p < database/schema.sql

This creates the chatbot2 database with all 7 tables and seeds 22 Java knowledge entries.

---

## ⚙️ Step 2: Backend Configuration

Edit backend/src/main/resources/application.properties if your MySQL password differs:

  spring.datasource.password=root   <-- change this if needed
  groq.api.key=...                  <-- free key included; replace at console.groq.com if expired

---

## 🚀 Step 3: Running the App

### Windows:
  1_SETUP_DATABASE.bat   (run once)
  2_START_BACKEND.bat    (terminal 1)
  3_START_FRONTEND.bat   (terminal 2)

### Mac / Linux:
  Terminal 1:  cd backend && ./mvnw spring-boot:run
  Terminal 2:  cd frontend && npm install && npm run dev

---

## 🌐 Access

  Frontend:  http://localhost:5173
  Backend:   http://localhost:8080

---

## 🗺️ What Changed (v2)

### Dashboard.jsx — 3 changes
1. SYLLABUS TRACKER: Fetches your full chat history and scans it for 80+ topic keywords per language. Any matched topic shows a ✓ badge. Progress bars now reflect actual topic coverage (e.g. "12/48 topics = 25%").
2. HEATMAP FIX: Month labels use UTC dates to avoid off-by-one bugs. Day-of-week labels added on the left. Padding cells are now invisible (not dark). Tooltip shows "No activity" for empty days.
3. UPLOAD RESOURCES: Entire section removed — no more broken PDF/Audio upload UI.

### Chat.jsx — 2 changes
4. DAILY MILESTONES: 5 milestones stored in localStorage with today's date key — auto-resets at midnight. Toast notification pops when you unlock one. Manual reset button. Milestones: First Question (1), Warming Up (3), On a Roll (5), Deep Dive (10), Code Marathoner (20).
5. GROUPED HISTORY: Sidebar now shows date headers — Today / Yesterday / Monday / 2 weeks ago / March 2025 etc., sorted newest-first within each group. Each item shows a time stamp.

---

## 📁 Project Structure

  Codebot/
  ├── 1_SETUP_DATABASE.bat
  ├── 2_START_BACKEND.bat
  ├── 3_START_FRONTEND.bat
  ├── README.md
  ├── frontend/src/pages/
  │   ├── Chat.jsx          ← MODIFIED v2
  │   ├── Dashboard.jsx     ← MODIFIED v2
  │   ├── Auth.jsx
  │   ├── Flowchart.jsx
  │   ├── Frequency.jsx
  │   └── Landing.jsx
  ├── backend/              ← Spring Boot (unchanged)
  ├── database/schema.sql   ← Full DB + 22 seed entries
  └── scripts/

---

## 🔧 Troubleshooting

Backend won't start        → Check MySQL is running, credentials in application.properties, JDK 21 installed
Heatmap empty              → Send at least one chat message first (populates daily_activity table)
Syllabus shows 0%          → Ask topic questions like "what is polymorphism" to trigger keyword detection
Flowchart fails            → Get a new free Groq key at https://console.groq.com and update application.properties
Daily milestones not count → Check localStorage key "codebot_daily" in DevTools → Application tab
