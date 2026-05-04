#!/bin/bash
set -e

echo ""
echo "====================================================="
echo "  CODEBOT 2.0  |  Full Stack Launcher"
echo "====================================================="
echo ""

# ── Step 1: Database ───────────────────────────────────────
echo "[1/3] Setting up MySQL database..."
echo "      DB: chatbot2  |  User: root  |  Password: root"
echo ""
read -p "Run database schema now? (y/n): " RUN_DB
if [[ "$RUN_DB" == "y" || "$RUN_DB" == "Y" ]]; then
    mysql -u root -proot < database/schema.sql
    echo "✅ Database ready!"
fi

echo ""

# ── Step 2: Backend ────────────────────────────────────────
echo "[2/3] Starting Spring Boot backend (port 8080)..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    osascript -e 'tell app "Terminal" to do script "cd '"$(pwd)"'/backend && ./mvnw spring-boot:run"'
else
    gnome-terminal -- bash -c "cd $(pwd)/backend && ./mvnw spring-boot:run; exec bash" 2>/dev/null || \
    xterm -e "cd $(pwd)/backend && ./mvnw spring-boot:run" &
fi
echo "      Waiting 20 seconds for backend..."
sleep 20

# ── Step 3: Frontend ───────────────────────────────────────
echo "[3/3] Starting Vite frontend (port 5173)..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    osascript -e 'tell app "Terminal" to do script "cd '"$(pwd)"'/frontend && npm install && npm run dev"'
else
    gnome-terminal -- bash -c "cd $(pwd)/frontend && npm install && npm run dev; exec bash" 2>/dev/null || \
    xterm -e "cd $(pwd)/frontend && npm install && npm run dev" &
fi

echo ""
echo "====================================================="
echo "  CODEBOT is starting up!"
echo "  Frontend → http://localhost:5173"
echo "  Backend  → http://localhost:8080"
echo "====================================================="
echo ""
