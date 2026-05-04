/**
 * Chat.jsx — Enhanced UI
 *
 * What changed (UI only — all business logic untouched):
 *  1. Sidebar: refined typography, smoother collapse animation, better history grouping labels,
 *     gradient active states, user avatar, improved daily progress widget
 *  2. Top bar: glass morphism, animated online indicator, better avatar pill
 *  3. Message bubbles: improved padding, code block styling, copy-code button (UI only)
 *  4. Typing indicator: animated bubble with staggered dots + shimmer glow
 *  5. Input bar: focus-ring, character hint, send button glow animation
 *  6. Milestone toast: slide-in from right with auto-dismiss progress bar
 *  7. View transitions: fade-up entrance for each view panel
 *  8. Flowchart / Frequency / Progress views: tightened spacing, better empty states,
 *     skeleton loaders while data is fetching
 *  9. All state, axios calls, routing, localStorage usage — UNCHANGED
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, LabelList, CartesianGrid,
} from "recharts";

const API = "http://localhost:8080";
const FREQ_COLORS = ["#6366f1","#8b5cf6","#38bdf8","#34d399","#f472b6","#fbbf24","#a78bfa","#fb923c"];

/* ─────────────────────────────────────────────────────────────── STYLES ── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { -webkit-font-smoothing: antialiased; }
  body { background: #03050a; font-family: 'DM Sans', sans-serif; }
  ::-webkit-scrollbar { width: 3px; height: 3px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(99,102,241,.2); border-radius: 99px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(99,102,241,.4); }

  /* ── Keyframes ── */
  @keyframes fade-up   { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fade-in   { from { opacity:0; }                             to { opacity:1; } }
  @keyframes slide-in  { from { transform:translateX(120%); opacity:0; } to { transform:translateX(0); opacity:1; } }
  @keyframes slide-out { from { transform:translateX(0); opacity:1; }   to { transform:translateX(120%); opacity:0; } }
  @keyframes pulse-dot { 0%,100% { opacity:.25; transform:scale(.6); } 50% { opacity:1; transform:scale(1); } }
  @keyframes spin       { to { transform:rotate(360deg); } }
  @keyframes glow-btn  { 0%,100% { box-shadow:0 0 16px rgba(99,102,241,.25); } 50% { box-shadow:0 0 36px rgba(99,102,241,.55); } }
  @keyframes blink      { 0%,100% { opacity:1; } 50% { opacity:0; } }
  @keyframes pop        { 0% { transform:scale(.7); opacity:0; } 65% { transform:scale(1.08); } 100% { transform:scale(1); opacity:1; } }
  @keyframes bar-drain  { from { width:100%; } to { width:0%; } }
  @keyframes shimmer    { 0% { background-position:-200% 0; } 100% { background-position:200% 0; } }
  @keyframes skel       { 0% { opacity:.4; } 50% { opacity:.8; } 100% { opacity:.4; } }
  @keyframes msg-in     { from { opacity:0; transform:translateY(8px) scale(.97); } to { opacity:1; transform:none; } }

  /* ── Sidebar nav button ── */
  .nav-btn {
    display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 13px;
    border: 1px solid transparent; border-radius: 10px; cursor: pointer; font-size: 13px;
    font-weight: 500; color: #64748b; background: transparent;
    font-family: 'DM Sans', sans-serif; transition: all .2s; text-align: left;
  }
  .nav-btn:hover { background: rgba(99,102,241,.07); color: #a5b4fc; border-color: rgba(99,102,241,.08); }
  .nav-btn.active {
    background: linear-gradient(90deg, rgba(99,102,241,.18), rgba(139,92,246,.08));
    color: #a5b4fc; border-color: rgba(99,102,241,.22);
    box-shadow: inset 0 0 0 1px rgba(99,102,241,.1);
  }
  .nav-btn-danger { color: #f87171 !important; }
  .nav-btn-danger:hover { background: rgba(244,63,94,.08) !important; border-color: rgba(244,63,94,.15) !important; color: #ef4444 !important; }

  /* ── Send button ── */
  .send-btn {
    padding: 11px 22px; border-radius: 11px; border: none; cursor: pointer;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: white; font-weight: 700; font-size: 14px; font-family: 'DM Sans', sans-serif;
    transition: transform .2s cubic-bezier(.16,1,.3,1), box-shadow .2s;
    white-space: nowrap; animation: glow-btn 3s ease infinite;
    position: relative; overflow: hidden;
  }
  .send-btn::after { content:''; position:absolute; inset:0; background:linear-gradient(135deg,#818cf8,#a78bfa); opacity:0; transition:opacity .2s; }
  .send-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 10px 40px rgba(99,102,241,.5); animation:none; }
  .send-btn:hover:not(:disabled)::after { opacity:1; }
  .send-btn > span { position:relative; z-index:1; }
  .send-btn:disabled { opacity:.45; cursor:not-allowed; animation:none; }

  /* ── Chat input ── */
  .chat-input {
    flex: 1; background: transparent; border: none; color: #eef0f6;
    outline: none; font-size: 15px; font-family: 'DM Sans', sans-serif;
    resize: none; line-height: 1.5;
  }
  .chat-input::placeholder { color: #2d3e56; }

  /* ── History item ── */
  .hist-item {
    padding: 8px 10px; border-radius: 9px; cursor: pointer; transition: all .2s;
    border: 1px solid transparent; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .hist-item:hover { background: rgba(99,102,241,.07); border-color: rgba(99,102,241,.14); }
  .hist-item.active-chat { background: rgba(99,102,241,.1); border-color: rgba(99,102,241,.22); }
  .del-btn {
    opacity: 0; background: rgba(239,68,68,.1); border: none; color: #ef4444;
    border-radius: 6px; padding: 3px 7px; cursor: pointer; font-size: 11px;
    transition: all .2s; flex-shrink: 0;
  }
  .hist-item:hover .del-btn { opacity: 1; }
  .del-btn:hover { background: rgba(239,68,68,.2); }

  /* ── Date group label ── */
  .hist-date-label {
    font-size: 10px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
    color: #1e3a5f; padding: 10px 6px 4px;
  }

  /* ── Progress track ── */
  .ptrack { height: 5px; background: rgba(255,255,255,.06); border-radius: 99px; overflow: hidden; }
  .pfill  { height: 100%; border-radius: 99px; background: linear-gradient(90deg,#6366f1,#8b5cf6); transition: width .9s cubic-bezier(.4,0,.2,1); }

  /* ── Stat card ── */
  .scard { background: rgba(255,255,255,.03); border: 1px solid rgba(255,255,255,.07); border-radius: 16px; padding: 22px; transition: border-color .25s; }
  .scard:hover { border-color: rgba(99,102,241,.2); }

  /* ── Freq row ── */
  .freq-row {
    display: flex; align-items: center; gap: 14px; padding: 11px 16px;
    border-radius: 12px; border: 1px solid rgba(255,255,255,.07);
    transition: border-color .2s, background .2s; cursor: default;
  }
  .freq-row:hover { background: rgba(255,255,255,.025); }

  /* ── Chip ── */
  .chip {
    border-radius: 99px; padding: 5px 14px; font-size: 12px; font-weight: 600;
    cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all .2s;
    border: 1px solid;
  }

  /* ── Typing dots ── */
  .dot { width: 6px; height: 6px; border-radius: 50%; background: #818cf8; animation: pulse-dot 1.3s ease infinite; }
  .dot:nth-child(2) { animation-delay: .18s; }
  .dot:nth-child(3) { animation-delay: .36s; }

  /* ── Milestone badge ── */
  .milestone-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 600; border: 1px solid; }
  .milestone-badge.earned { animation: pop .4s ease both; }

  /* ── Reset btn ── */
  .reset-btn { font-size: 11px; padding: 4px 10px; border-radius: 7px; cursor: pointer; background: rgba(239,68,68,.08); border: 1px solid rgba(239,68,68,.18); color: #f87171; font-family: 'DM Sans', sans-serif; transition: all .2s; }
  .reset-btn:hover { background: rgba(239,68,68,.15); color: #ef4444; }

  /* ── Skeleton ── */
  .skel { background: rgba(255,255,255,.06); border-radius: 6px; animation: skel 1.5s ease infinite; }

  /* ── Smooth view transition ── */
  .view-panel { animation: fade-up .3s cubic-bezier(.16,1,.3,1) both; }

  /* ── Code block copy btn ── */
  .copy-btn {
    position: absolute; top: 8px; right: 8px; background: rgba(255,255,255,.08);
    border: 1px solid rgba(255,255,255,.1); color: #64748b; border-radius: 7px;
    padding: 3px 9px; font-size: 11px; cursor: pointer; font-family: 'DM Sans', sans-serif;
    transition: all .2s; opacity: 0;
  }
  .code-wrapper:hover .copy-btn { opacity: 1; }
  .copy-btn:hover { background: rgba(255,255,255,.14); color: #e2e8f0; }

  /* ── Toast progress bar ── */
  .toast-drain {
    position: absolute; bottom: 0; left: 0; height: 3px;
    background: linear-gradient(90deg, #6366f1, #8b5cf6);
    border-radius: 0 0 14px 14px;
    animation: bar-drain 4s linear forwards;
  }
`;

/* ─────────────────────────────────── business logic helpers (unchanged) ── */
const DAILY_MILESTONES = [
  { id: "dm1",  label: "First Question",  threshold: 1,  icon: "💬", desc: "Ask your first question today" },
  { id: "dm2",  label: "Warming Up",      threshold: 3,  icon: "🔥", desc: "3 questions asked today" },
  { id: "dm5",  label: "On a Roll",       threshold: 5,  icon: "⚡", desc: "5 questions asked today" },
  { id: "dm10", label: "Deep Dive",       threshold: 10, icon: "🚀", desc: "10 questions asked today" },
  { id: "dm20", label: "Code Marathoner", threshold: 20, icon: "🏆", desc: "20 questions asked today" },
];

function getTodayKey()        { return new Date().toISOString().split("T")[0]; }
function getDailyCount()      {
  const stored = localStorage.getItem("codebot_daily");
  if (!stored) return { date: getTodayKey(), count: 0 };
  const obj = JSON.parse(stored);
  if (obj.date !== getTodayKey()) return { date: getTodayKey(), count: 0 };
  return obj;
}
function incrementDailyCount() {
  const curr = getDailyCount();
  const next = { date: getTodayKey(), count: curr.count + 1 };
  localStorage.setItem("codebot_daily", JSON.stringify(next));
  return next.count;
}
function resetDailyCount() {
  localStorage.setItem("codebot_daily", JSON.stringify({ date: getTodayKey(), count: 0 }));
}

function groupHistoryByDate(history) {
  const groups = {};
  const today = new Date(); today.setHours(0,0,0,0);
  const yesterday = new Date(today); yesterday.setDate(today.getDate()-1);
  history.forEach(chat => {
    const raw = chat.createdAt || chat.timestamp || chat.date;
    if (!raw) { const k="Earlier"; if(!groups[k])groups[k]=[]; groups[k].push(chat); return; }
    const d = new Date(raw); d.setHours(0,0,0,0);
    let label;
    if (d.getTime()===today.getTime())     label="Today";
    else if (d.getTime()===yesterday.getTime()) label="Yesterday";
    else {
      const diff = Math.floor((today-d)/86400000);
      if (diff<7) label=d.toLocaleDateString("en-US",{weekday:"long"});
      else if (diff<30) label=`${Math.floor(diff/7)} week${Math.floor(diff/7)>1?"s":""} ago`;
      else label=d.toLocaleDateString("en-US",{month:"long",year:"numeric"});
    }
    if (!groups[label]) groups[label]=[];
    groups[label].push(chat);
  });
  for (const k of Object.keys(groups)) {
    groups[k].sort((a,b)=>new Date(b.createdAt||b.timestamp||b.date||0)-new Date(a.createdAt||a.timestamp||a.date||0));
  }
  const ORDER=["Today","Yesterday"];
  const result=[];
  for(const k of ORDER) if(groups[k]) result.push({label:k,chats:groups[k]});
  for(const k of Object.keys(groups)) if(!ORDER.includes(k)) result.push({label:k,chats:groups[k]});
  return result;
}

/* ── Freq tooltip ── */
const FreqTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"#0d1526", border:"1px solid rgba(99,102,241,.2)", borderRadius:10, padding:"10px 16px", color:"white", fontSize:13, maxWidth:240 }}>
      <p style={{ color:"#64748b", fontSize:11, marginBottom:4 }}>Question</p>
      <p style={{ fontWeight:600, wordWrap:"break-word", marginBottom:6, color:"#e2e8f0" }}>{payload[0]?.payload?.question}</p>
      <p style={{ color:"#818cf8", fontWeight:700 }}>🔥 Asked {payload[0]?.value} time{payload[0]?.value!==1?"s":""}</p>
    </div>
  );
};

/* ── Code block with copy button ── */
function CodeBlock({ children, ...props }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(String(children)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return (
    <div className="code-wrapper" style={{ position:"relative", marginTop:10 }}>
      <pre style={{ background:"rgba(0,0,0,.45)", padding:"14px 18px", borderRadius:11, overflow:"auto", fontFamily:"'JetBrains Mono',monospace", fontSize:12.5, border:"1px solid rgba(255,255,255,.06)", lineHeight:1.7, paddingRight:44 }} {...props}>{children}</pre>
      <button className="copy-btn" onClick={copy}>{copied ? "✓ Copied" : "Copy"}</button>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════ COMPONENT ── */
export default function Chat() {
  const navigate = useNavigate();

  /* ── All state below is unchanged from original ── */
  const [messages,     setMessages]     = useState([{ sender:"CODEBOT", text:"Hello! 👋 I'm **CODEBOT**, your AI programming tutor.\n\nAsk me anything about coding — Java, Python, JavaScript, SQL, and more!" }]);
  const [history,      setHistory]      = useState([]);
  const [inputText,    setInputText]    = useState("");
  const [userName,     setUserName]     = useState("User");
  const [view,         setView]         = useState("chat");
  const [isTyping,     setIsTyping]     = useState(false);
  const [sidebarOpen,  setSidebarOpen]  = useState(true);
  const [freqData,     setFreqData]     = useState([]);
  const [freqLoading,  setFreqLoading]  = useState(false);
  const [freqError,    setFreqError]    = useState("");
  const [fcQuery,      setFcQuery]      = useState("");
  const [fcCode,       setFcCode]       = useState("");
  const [fcLoading,    setFcLoading]    = useState(false);
  const [fcError,      setFcError]      = useState("");
  const [activeChatId, setActiveChatId] = useState(null);
  const [dailyCount,   setDailyCount]   = useState(0);
  const [newMilestone, setNewMilestone] = useState(null);

  const fcRef         = useRef(null);
  const fcIdRef       = useRef(0);
  const messagesEndRef = useRef(null);
  const userEmail = localStorage.getItem("userEmail");
  const userId    = localStorage.getItem("userId");

  /* ── All effects/logic below are unchanged ── */
  useEffect(() => { setDailyCount(getDailyCount().count); }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, isTyping]);

  useEffect(() => {
    if (!userEmail) { navigate("/"); return; }
    const stored = localStorage.getItem("userName");
    if (stored) setUserName(stored);
    fetchChatHistory();
    fetchUserProfile();
  }, []);

  useEffect(() => {
    if (view==="frequency") {
      setFreqLoading(true); setFreqError("");
      axios.get(`${API}/api/analytics/top-questions`)
        .then(res => { setFreqData([...(res.data||[])].sort((a,b)=>b.frequency-a.frequency)); setFreqLoading(false); })
        .catch(()  => { setFreqError("Could not load frequency data."); setFreqLoading(false); });
    }
  }, [view]);

  const fetchUserProfile = async () => {
    try {
      const res = await axios.get(`${API}/api/auth/profile?email=${userEmail}`);
      if (res.data?.name) { setUserName(res.data.name); localStorage.setItem("userName",res.data.name); }
    } catch(e) {}
  };

  const loadMermaid = () => new Promise(resolve => {
    if (window.mermaid) return resolve(window.mermaid);
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js";
    s.onload = () => {
      window.mermaid.initialize({ startOnLoad:false, theme:"dark", themeVariables:{ darkMode:true, background:"#03050a", primaryColor:"#6366f1", primaryTextColor:"#e2e8f0", lineColor:"#334155" } });
      resolve(window.mermaid);
    };
    document.head.appendChild(s);
  });

  const fetchFlowchart = async (q) => {
    const topic = (q||fcQuery).trim();
    if (!topic) return;
    setFcLoading(true); setFcError(""); setFcCode("");
    try {
      const res = await axios.get(`${API}/api/flowchart`, { params:{ query:topic } });
      setFcCode(res.data);
    } catch(e) { setFcError("Could not generate flowchart. Make sure the backend is running."); }
    finally    { setFcLoading(false); }
  };

  useEffect(() => {
    if (!fcCode || !fcRef.current) return;
    loadMermaid().then(mermaid => {
      const id = `fc-${++fcIdRef.current}`;
      fcRef.current.innerHTML = "";
      mermaid.render(id,fcCode).then(({svg})=>{ if(fcRef.current) fcRef.current.innerHTML=svg; })
        .catch(()=>{ if(fcRef.current) fcRef.current.innerHTML="<p style='color:#f43f5e'>⚠️ Could not render diagram.</p>"; });
    });
  }, [fcCode]);

  const fetchChatHistory = async () => {
    try {
      const param = userId ? `userId=${userId}` : `email=${userEmail}`;
      const res = await axios.get(`${API}/api/chat/history?${param}`);
      setHistory(res.data||[]);
    } catch(e) {}
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isTyping) return;
    const currentInput = inputText;
    const userMsg = { sender:userName, text:currentInput };
    setMessages(prev=>[...prev,userMsg]);
    setInputText("");
    setIsTyping(true);

    const newCount = incrementDailyCount();
    setDailyCount(newCount);
    const justUnlocked = DAILY_MILESTONES.slice().reverse().find(m=>m.threshold===newCount);
    if (justUnlocked) { setNewMilestone(justUnlocked); setTimeout(()=>setNewMilestone(null),4200); }

    try {
      const res = await axios.post(`${API}/api/chat/ask`, { message:currentInput, userId:userId?parseInt(userId):null, email:userEmail });
      const reply = res.data?.reply||res.data?.aiReply||res.data?.response||res.data?.message||(typeof res.data==="string"?res.data:null)||"No response received.";
      const aiMsg = { sender:"CODEBOT", text:String(reply) };
      setIsTyping(false);
      setMessages(prev=>[...prev,aiMsg]);
      axios.post(`${API}/api/chat/save-session`,{ userId:userId?parseInt(userId):null, email:userEmail, messages:[userMsg,aiMsg] }).catch(()=>{});
      fetchChatHistory();
    } catch(err) {
      setIsTyping(false);
      setMessages(prev=>[...prev,{ sender:"CODEBOT", text:"⚠️ Server error. Make sure the backend is running.", isError:true }]);
    }
  };

  const loadOldChat = (chat) => {
    setActiveChatId(chat.id);
    setMessages([
      { sender:userName, text:chat.userMessage||"Previous message" },
      { sender:"CODEBOT", text:chat.botReply||"No reply saved" },
    ]);
    setView("chat");
  };

  const deleteChat = async (e, chatId) => {
    e.stopPropagation();
    if (window.confirm("Delete this chat?")) {
      try { await axios.delete(`${API}/api/chat/delete/${chatId}`); fetchChatHistory(); } catch(err) {}
    }
  };

  const startNewChat = () => {
    setActiveChatId(null);
    setMessages([{ sender:"CODEBOT", text:"Hello! 👋 How can I help you today?" }]);
    setView("chat");
  };

  /* ── Derived ── */
  const totalConversations     = history.length;
  const groupedHistory         = groupHistoryByDate(history);
  const earnedDailyMilestones  = DAILY_MILESTONES.filter(m=>dailyCount>=m.threshold);
  const nextDailyMilestone     = DAILY_MILESTONES.find(m=>dailyCount<m.threshold);
  const dailyProgressPct       = nextDailyMilestone ? Math.min(100,(dailyCount/nextDailyMilestone.threshold)*100) : 100;
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const todayIdx = new Date().getDay();
  const weeklyData = days.map((day,i)=>({ day, chats: i===todayIdx ? dailyCount : 0 }));
  const formatLabel = (val) => val?.length>16 ? val.slice(0,14)+"…" : val;

  if (!userEmail) return null;

  /* ─────────────────────────────────────────────────────────── RENDER ── */
  return (
    <div style={{ display:"flex", height:"100vh", width:"100vw", background:"#03050a", fontFamily:"'DM Sans',sans-serif", overflow:"hidden" }}>
      <style>{STYLES}</style>

      {/* ══════════════════════════════════════════════ SIDEBAR ══ */}
      <div style={{
        width: sidebarOpen ? 262 : 0,
        minWidth: sidebarOpen ? 262 : 0,
        background: "rgba(255,255,255,.018)",
        borderRight: "1px solid rgba(255,255,255,.06)",
        display: "flex", flexDirection: "column",
        padding: sidebarOpen ? "20px 10px" : 0,
        overflow: "hidden",
        transition: "all .3s cubic-bezier(.16,1,.3,1)",
        flexShrink: 0, gap: 3,
      }}>
        {/* ── Logo + user ── */}
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"0 6px", marginBottom:18 }}>
          <div style={{ width:36, height:36, borderRadius:11, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, boxShadow:"0 0 20px rgba(99,102,241,.35)", flexShrink:0 }}>⚡</div>
          <div style={{ overflow:"hidden", flex:1 }}>
            <div style={{ color:"#eef0f6", fontWeight:700, fontSize:13.5, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", fontFamily:"'Syne',sans-serif", letterSpacing:"-0.02em" }}>{userName}</div>
            <div style={{ color:"#2d3e56", fontSize:11, marginTop:1 }}>{totalConversations} conversation{totalConversations!==1?"s":""}</div>
          </div>
        </div>

        {/* ── Navigation ── */}
        <div style={{ padding:"0 2px", marginBottom:4 }}>
          {[
            { id:"chat",      icon:"💬", label:"Chat" },
            { id:"progress",  icon:"📈", label:"Progress" },
            { id:"frequency", icon:"🔥", label:"Frequency" },
            { id:"flowchart", icon:"🗺️", label:"Flowchart" },
          ].map(n => (
            <button key={n.id} className={`nav-btn ${view===n.id?"active":""}`} onClick={()=>setView(n.id)}>
              <span style={{ fontSize:15 }}>{n.icon}</span>
              <span>{n.label}</span>
              {view===n.id && <span style={{ marginLeft:"auto", width:5, height:5, borderRadius:"50%", background:"#818cf8" }} />}
            </button>
          ))}
          <button className="nav-btn" onClick={()=>navigate("/dashboard")}><span style={{ fontSize:15 }}>📊</span> Dashboard</button>
          <button className="nav-btn" onClick={startNewChat} style={{ marginTop:2, borderColor:"rgba(99,102,241,.1)", color:"#818cf8" }}>
            <span style={{ fontSize:15 }}>✨</span> New Chat
          </button>
        </div>

        {/* ── Daily progress widget ── */}
        <div style={{ margin:"8px 0", padding:"13px 12px", background:"rgba(99,102,241,.06)", borderRadius:12, border:"1px solid rgba(99,102,241,.12)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
            <span style={{ color:"#64748b", fontSize:11, fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1, marginRight:6 }}>
              {nextDailyMilestone ? `${nextDailyMilestone.icon} ${nextDailyMilestone.label}` : "🏆 All done!"}
            </span>
            <span style={{ color:"#818cf8", fontSize:11, fontWeight:700, flexShrink:0 }}>{dailyCount} today</span>
          </div>
          <div className="ptrack"><div className="pfill" style={{ width:`${dailyProgressPct}%` }} /></div>
          {nextDailyMilestone && (
            <div style={{ marginTop:5, fontSize:10, color:"#334155" }}>
              {nextDailyMilestone.threshold-dailyCount} more to unlock {nextDailyMilestone.icon}
            </div>
          )}
        </div>

        {/* ── Chat history ── */}
        <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }}>
          <div style={{ fontSize:10, fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:"#1e293b", padding:"4px 6px", marginBottom:2 }}>Conversations</div>
          <div style={{ overflowY:"auto", flex:1 }}>
            {groupedHistory.length===0
              ? <div style={{ color:"#1e293b", fontSize:12, padding:"8px 6px" }}>No history yet</div>
              : groupedHistory.map(({label,chats})=>(
                <div key={label}>
                  <div className="hist-date-label">{label}</div>
                  {chats.map((chat,i)=>(
                    <div key={chat.id||i} className={`hist-item ${activeChatId===chat.id?"active-chat":""}`} onClick={()=>loadOldChat(chat)}>
                      <div style={{ overflow:"hidden", flex:1 }}>
                        <div style={{ color:"#475569", fontSize:12, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:170 }}>{chat.userMessage||"Chat session"}</div>
                        {chat.createdAt && (
                          <div style={{ color:"#1e3a5f", fontSize:10, marginTop:2 }}>
                            {new Date(chat.createdAt).toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"})}
                          </div>
                        )}
                      </div>
                      <button className="del-btn" onClick={e=>deleteChat(e,chat.id)}>✕</button>
                    </div>
                  ))}
                </div>
              ))
            }
          </div>
        </div>

        {/* ── Sign out ── */}
        <button className="nav-btn nav-btn-danger" style={{ marginTop:6 }} onClick={()=>{ localStorage.clear(); navigate("/"); }}>
          <span style={{ fontSize:15 }}>🚪</span> Sign Out
        </button>
      </div>

      {/* ═══════════════════════════════════════════════ MAIN AREA ══ */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", position:"relative" }}>

        {/* ── Top bar ── */}
        <div style={{
          height:60, padding:"0 24px", display:"flex", alignItems:"center", justifyContent:"space-between",
          borderBottom:"1px solid rgba(255,255,255,.06)",
          background:"rgba(3,5,10,.85)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
          flexShrink:0, zIndex:10,
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            {/* Hamburger */}
            <button
              onClick={()=>setSidebarOpen(o=>!o)}
              style={{ background:"none", border:"none", cursor:"pointer", color:"#2d3e56", fontSize:18, lineHeight:1, padding:"6px 8px", borderRadius:8, transition:"all .2s" }}
              onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,.06)"; e.currentTarget.style.color="#94a3b8"; }}
              onMouseLeave={e=>{ e.currentTarget.style.background="none"; e.currentTarget.style.color="#2d3e56"; }}
              aria-label="Toggle sidebar"
            >☰</button>

            {/* Brand */}
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:33, height:33, borderRadius:10, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>⚡</div>
              <div>
                <div style={{ color:"#eef0f6", fontWeight:700, fontSize:14, fontFamily:"'Syne',sans-serif", lineHeight:1.2, letterSpacing:"-0.02em" }}>CODEBOT</div>
                <div style={{ color:"#22c55e", fontSize:10, display:"flex", alignItems:"center", gap:4 }}>
                  <span style={{ width:5, height:5, borderRadius:"50%", background:"#22c55e", display:"inline-block", animation:"blink 2s ease infinite" }} />
                  Online · {view.charAt(0).toUpperCase()+view.slice(1)}
                </div>
              </div>
            </div>
          </div>

          {/* User pill */}
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 14px", background:"rgba(99,102,241,.08)", borderRadius:99, border:"1px solid rgba(99,102,241,.16)" }}>
            <div style={{ width:26, height:26, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:700, fontSize:11 }}>
              {userName.charAt(0).toUpperCase()}
            </div>
            <span style={{ color:"#818cf8", fontWeight:600, fontSize:13 }}>{userName}</span>
          </div>
        </div>

        {/* ── Milestone toast ── */}
        {newMilestone && (
          <div style={{
            position:"absolute", top:70, right:20, zIndex:999,
            background:"linear-gradient(135deg,#1e1b4b,#1a1040)",
            border:"1px solid rgba(99,102,241,.4)", borderRadius:16,
            padding:"16px 22px", display:"flex", alignItems:"center", gap:16,
            boxShadow:"0 12px 48px rgba(99,102,241,.35)",
            animation:"slide-in .4s cubic-bezier(.16,1,.3,1) both",
            minWidth:260, overflow:"hidden",
          }}>
            <div style={{ fontSize:32 }}>{newMilestone.icon}</div>
            <div>
              <div style={{ color:"#818cf8", fontSize:10, fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", marginBottom:2 }}>Daily Milestone Unlocked!</div>
              <div style={{ color:"#eef0f6", fontWeight:700, fontSize:15 }}>{newMilestone.label}</div>
              <div style={{ color:"#475569", fontSize:12, marginTop:2 }}>{newMilestone.desc}</div>
            </div>
            <div className="toast-drain" />
          </div>
        )}

        {/* ════════════════════════════ CHAT VIEW ══ */}
        {view==="chat" && (
          <div className="view-panel" style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", position:"relative" }}>
            {/* Messages */}
            <div style={{ flex:1, overflowY:"auto", padding:"28px 8% 120px", display:"flex", flexDirection:"column", gap:18 }}>
              {messages.map((msg,idx) => {
                const isUser = msg.sender===userName;
                return (
                  <div key={idx} style={{ display:"flex", justifyContent:isUser?"flex-end":"flex-start", gap:10, alignItems:"flex-start", animation:"msg-in .3s cubic-bezier(.16,1,.3,1) both" }}>
                    {!isUser && (
                      <div style={{ width:34, height:34, borderRadius:11, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, flexShrink:0, marginTop:2, boxShadow:"0 4px 16px rgba(99,102,241,.3)" }}>⚡</div>
                    )}
                    <div style={{ maxWidth:"70%", display:"flex", flexDirection:"column", gap:4, alignItems:isUser?"flex-end":"flex-start" }}>
                      <span style={{ fontSize:10, color:"#334155", fontWeight:700, letterSpacing:".05em", padding:"0 4px", textTransform:"uppercase" }}>
                        {isUser ? userName.toUpperCase() : "CODEBOT"}
                      </span>
                      <div style={{
                        padding:"13px 18px", fontSize:14, lineHeight:1.8, wordBreak:"break-word",
                        borderRadius: isUser?"16px 16px 4px 16px":"16px 16px 16px 4px",
                        background: isUser
                          ? "linear-gradient(135deg,#6366f1,#7c3aed)"
                          : msg.isError ? "rgba(239,68,68,.06)" : "rgba(255,255,255,.04)",
                        color: isUser ? "white" : msg.isError ? "#fca5a5" : "#cbd5e1",
                        border: isUser ? "none" : msg.isError ? "1px solid rgba(239,68,68,.2)" : "1px solid rgba(255,255,255,.07)",
                        boxShadow: isUser ? "0 6px 28px rgba(99,102,241,.32)" : "0 2px 12px rgba(0,0,0,.2)",
                      }}>
                        <ReactMarkdown components={{
                          code: ({node, inline, ...p}) => inline
                            ? <code style={{ background:"rgba(0,0,0,.35)", padding:"2px 8px", borderRadius:5, fontFamily:"'JetBrains Mono',monospace", fontSize:12.5, color:"#a5b4fc" }} {...p} />
                            : <code {...p} />,
                          pre:  ({node, ...p}) => <CodeBlock {...p} />,
                        }}>{msg.text}</ReactMarkdown>
                      </div>
                    </div>
                    {isUser && (
                      <div style={{ width:34, height:34, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:700, fontSize:12, flexShrink:0, marginTop:2 }}>
                        {userName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isTyping && (
                <div style={{ display:"flex", gap:10, alignItems:"center", animation:"msg-in .3s ease both" }}>
                  <div style={{ width:34, height:34, borderRadius:11, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, boxShadow:"0 4px 16px rgba(99,102,241,.3)" }}>⚡</div>
                  <div style={{ padding:"14px 20px", borderRadius:"16px 16px 16px 4px", background:"rgba(255,255,255,.04)", border:"1px solid rgba(99,102,241,.12)", display:"flex", gap:6, alignItems:"center", boxShadow:"0 0 20px rgba(99,102,241,.08)" }}>
                    <div className="dot" /><div className="dot" /><div className="dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* ── Input bar ── */}
            <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"16px 8% 22px", background:"linear-gradient(to top,#03050a 65%,transparent)" }}>
              <div style={{
                display:"flex", gap:12, alignItems:"center",
                background:"rgba(255,255,255,.05)",
                padding:"10px 14px 10px 20px",
                borderRadius:16,
                border:"1px solid rgba(255,255,255,.09)",
                boxShadow:"0 8px 36px rgba(0,0,0,.45), 0 0 0 1px rgba(99,102,241,.04)",
                backdropFilter:"blur(12px)",
                transition:"border-color .2s, box-shadow .2s",
              }}
              onFocus={e=>e.currentTarget.style.borderColor="rgba(99,102,241,.28)"}
              onBlur={e=>e.currentTarget.style.borderColor="rgba(255,255,255,.09)"}
              >
                <input
                  className="chat-input"
                  type="text"
                  value={inputText}
                  onChange={e=>setInputText(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&handleSendMessage()}
                  placeholder="Ask CODEBOT anything…"
                  disabled={isTyping}
                />
                <button className="send-btn" onClick={handleSendMessage} disabled={isTyping||!inputText.trim()}>
                  <span>{isTyping ? "···" : "Send ↑"}</span>
                </button>
              </div>
              <div style={{ textAlign:"center", marginTop:7, fontSize:11, color:"#1e293b" }}>
                Press <kbd style={{ background:"rgba(255,255,255,.05)", border:"1px solid rgba(255,255,255,.08)", borderRadius:4, padding:"1px 5px", fontFamily:"'JetBrains Mono',monospace", fontSize:10 }}>Enter</kbd> to send
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════ PROGRESS VIEW ══ */}
        {view==="progress" && (
          <div className="view-panel" style={{ flex:1, overflowY:"auto", padding:"32px 8%" }}>
            <div style={{ marginBottom:28 }}>
              <h2 style={{ color:"#eef0f6", fontWeight:800, fontSize:24, fontFamily:"'Syne',sans-serif", letterSpacing:"-0.03em", marginBottom:6 }}>Your Progress</h2>
              <p style={{ color:"#475569", fontSize:14 }}>Daily milestones reset every midnight — keep the streak! ⚡</p>
            </div>

            {/* Stats row */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
              {[
                { label:"Today's Questions", value:dailyCount,                     icon:"💬", color:"#6366f1" },
                { label:"Daily Goals Hit",   value:earnedDailyMilestones.length,   icon:"🏆", color:"#fbbf24" },
                { label:"Total Chats",       value:totalConversations,             icon:"📚", color:"#8b5cf6" },
              ].map((s,i)=>(
                <div key={i} className="scard" style={{ textAlign:"center" }}>
                  <div style={{ fontSize:26, marginBottom:10 }}>{s.icon}</div>
                  <div style={{ color:s.color, fontWeight:800, fontSize:36, lineHeight:1, fontFamily:"'Syne',sans-serif" }}>{s.value}</div>
                  <div style={{ color:"#475569", fontSize:13, marginTop:8 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Next milestone progress */}
            <div className="scard" style={{ marginBottom:20 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                <div>
                  {nextDailyMilestone ? (
                    <>
                      <div style={{ color:"#eef0f6", fontWeight:600, fontSize:15 }}>Next: {nextDailyMilestone.icon} {nextDailyMilestone.label}</div>
                      <div style={{ color:"#475569", fontSize:13, marginTop:3 }}>{nextDailyMilestone.threshold-dailyCount} more question{nextDailyMilestone.threshold-dailyCount!==1?"s":""} today</div>
                    </>
                  ) : (
                    <>
                      <div style={{ color:"#34d399", fontWeight:600, fontSize:15 }}>🎉 All daily milestones completed!</div>
                      <div style={{ color:"#475569", fontSize:13, marginTop:3 }}>Come back tomorrow for a fresh start</div>
                    </>
                  )}
                </div>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8 }}>
                  <div style={{ color:"#818cf8", fontWeight:800, fontSize:28, fontFamily:"'Syne',sans-serif" }}>{Math.round(dailyProgressPct)}%</div>
                  <button className="reset-btn" onClick={()=>{ resetDailyCount(); setDailyCount(0); }}>↺ Reset day</button>
                </div>
              </div>
              <div className="ptrack" style={{ height:8 }}><div className="pfill" style={{ width:`${dailyProgressPct}%` }} /></div>
            </div>

            {/* Milestones list */}
            <div className="scard" style={{ marginBottom:20 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                <div style={{ color:"#eef0f6", fontWeight:600, fontSize:15 }}>Daily Milestones</div>
                <div style={{ fontSize:11, color:"#334155", background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.07)", padding:"3px 10px", borderRadius:99 }}>Resets at midnight</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {DAILY_MILESTONES.map(m=>{
                  const done = dailyCount>=m.threshold;
                  return (
                    <div key={m.id} style={{ display:"flex", alignItems:"center", gap:14 }}>
                      <div style={{ width:42, height:42, borderRadius:11, fontSize:20, display:"flex", alignItems:"center", justifyContent:"center", background:done?"rgba(99,102,241,.12)":"rgba(255,255,255,.04)", border:`1px solid ${done?"rgba(99,102,241,.3)":"rgba(255,255,255,.07)"}`, filter:done?"none":"grayscale(1) opacity(.35)", transition:"all .3s" }}>{m.icon}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ color:done?"#eef0f6":"#475569", fontWeight:500, fontSize:14 }}>{m.label}</div>
                        <div style={{ color:"#334155", fontSize:12 }}>{m.desc}</div>
                      </div>
                      {done
                        ? <div style={{ background:"rgba(99,102,241,.1)", color:"#818cf8", border:"1px solid rgba(99,102,241,.2)", borderRadius:99, padding:"3px 13px", fontSize:12, fontWeight:600 }}>✓ Done</div>
                        : <div style={{ color:"#334155", fontSize:12, whiteSpace:"nowrap" }}>{m.threshold-dailyCount} to go</div>
                      }
                    </div>
                  );
                })}
              </div>
            </div>


          </div>
        )}

        {/* ════════════════════════ FREQUENCY VIEW ══ */}
        {view==="frequency" && (
          <div className="view-panel" style={{ flex:1, overflowY:"auto", padding:"32px 8%" }}>
            <div style={{ marginBottom:28 }}>
              <h2 style={{ color:"#eef0f6", fontWeight:800, fontSize:24, fontFamily:"'Syne',sans-serif", letterSpacing:"-0.03em", marginBottom:6 }}>Question Frequency</h2>
              <p style={{ color:"#475569", fontSize:14 }}>Most asked questions across all chat sessions</p>
            </div>

            {/* Stat cards */}
            {!freqLoading && !freqError && freqData.length>0 && (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:24 }}>
                {[
                  { label:"Top Question",     value:`"${freqData[0]?.question}"`, sub:`Asked ${freqData[0]?.frequency} times`, color:"#38bdf8", icon:"🥇" },
                  { label:"Unique Questions", value:freqData.length,              sub:"Tracked questions",                     color:"#34d399", icon:"📋" },
                  { label:"Total Asks",       value:freqData.reduce((s,d)=>s+d.frequency,0), sub:"Across all sessions", color:"#a78bfa", icon:"💬" },
                ].map((s,i)=>(
                  <div key={i} className="scard" style={{ borderColor:`${s.color}25` }}>
                    <div style={{ fontSize:24, marginBottom:8 }}>{s.icon}</div>
                    <div style={{ color:s.color, fontWeight:800, fontSize:s.label==="Top Question"?13:30, lineHeight:1.3, wordBreak:"break-word", fontFamily:"'Syne',sans-serif" }}>{s.value}</div>
                    <div style={{ color:"#475569", fontSize:12, marginTop:5 }}>{s.sub}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Chart */}
            <div className="scard" style={{ marginBottom:24 }}>
              <div style={{ color:"#eef0f6", fontWeight:600, fontSize:15, marginBottom:20 }}>Top Questions by Frequency</div>

              {/* Skeleton loader */}
              {freqLoading && (
                <div style={{ display:"flex", flexDirection:"column", gap:12, padding:"24px 0" }}>
                  {[80,60,90,50,70].map((w,i)=>(
                    <div key={i} className="skel" style={{ height:14, width:`${w}%`, borderRadius:4 }} />
                  ))}
                </div>
              )}

              {freqError && <div style={{ textAlign:"center", padding:"48px 0", color:"#f43f5e" }}><p>{freqError}</p></div>}
              {!freqLoading && !freqError && freqData.length===0 && (
                <div style={{ textAlign:"center", padding:"56px 0", color:"#475569" }}>
                  <div style={{ fontSize:44, marginBottom:12 }}>📭</div>
                  <p style={{ fontWeight:500 }}>No questions tracked yet.</p>
                  <p style={{ fontSize:13, marginTop:6, color:"#334155" }}>Start chatting to see frequency data here!</p>
                </div>
              )}
              {!freqLoading && !freqError && freqData.length>0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={freqData} margin={{ top:20, right:20, left:0, bottom:60 }} barCategoryGap="30%">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" vertical={false} />
                    <XAxis dataKey="question" tickFormatter={formatLabel} tick={{ fill:"#475569", fontSize:11 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" interval={0} />
                    <YAxis allowDecimals={false} tick={{ fill:"#475569", fontSize:12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<FreqTooltip />} cursor={{ fill:"rgba(99,102,241,.05)" }} />
                    <Bar dataKey="frequency" radius={[8,8,0,0]}>
                      {freqData.map((_,i)=><Cell key={i} fill={FREQ_COLORS[i%FREQ_COLORS.length]} />)}
                      <LabelList dataKey="frequency" position="top" style={{ fill:"#475569", fontSize:12, fontWeight:600 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Ranked list */}
            {!freqLoading && !freqError && freqData.length>0 && (
              <div className="scard">
                <div style={{ color:"#eef0f6", fontWeight:600, fontSize:15, marginBottom:16 }}>Ranked List</div>
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {freqData.map((item,i)=>(
                    <div key={item.id} className="freq-row"
                      onMouseEnter={e=>e.currentTarget.style.borderColor=FREQ_COLORS[i%FREQ_COLORS.length]}
                      onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(255,255,255,.07)"}>
                      <span style={{ width:30, height:30, borderRadius:"50%", background:`${FREQ_COLORS[i%FREQ_COLORS.length]}18`, color:FREQ_COLORS[i%FREQ_COLORS.length], display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:12, flexShrink:0 }}>#{i+1}</span>
                      <span style={{ flex:1, color:"#94a3b8", fontSize:14 }}>{item.question}</span>
                      <span style={{ background:`${FREQ_COLORS[i%FREQ_COLORS.length]}18`, color:FREQ_COLORS[i%FREQ_COLORS.length], padding:"4px 12px", borderRadius:20, fontSize:13, fontWeight:600, flexShrink:0 }}>🔥 {item.frequency}x</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════ FLOWCHART VIEW ══ */}
        {view==="flowchart" && (
          <div className="view-panel" style={{ flex:1, overflowY:"auto", padding:"32px 8%" }}>
            <div style={{ marginBottom:28 }}>
              <h2 style={{ color:"#eef0f6", fontWeight:800, fontSize:24, fontFamily:"'Syne',sans-serif", letterSpacing:"-0.03em", marginBottom:6 }}>Flowchart Generator</h2>
              <p style={{ color:"#475569", fontSize:14 }}>Type any topic and get an AI-generated visual flowchart</p>
            </div>

            {/* Input row */}
            <div style={{ display:"flex", gap:12, marginBottom:18 }}>
              <input
                value={fcQuery}
                onChange={e=>setFcQuery(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&fetchFlowchart()}
                placeholder="e.g. Java OOP, JWT auth flow, Bubble Sort…"
                style={{
                  flex:1, background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)",
                  borderRadius:12, padding:"12px 18px", color:"#eef0f6", fontSize:14,
                  outline:"none", fontFamily:"'DM Sans',sans-serif", transition:"border-color .2s, box-shadow .2s",
                }}
                onFocus={e=>{ e.target.style.borderColor="rgba(99,102,241,.45)"; e.target.style.boxShadow="0 0 0 3px rgba(99,102,241,.1)"; }}
                onBlur={e=>{ e.target.style.borderColor="rgba(255,255,255,.08)"; e.target.style.boxShadow="none"; }}
              />
              <button
                onClick={()=>fetchFlowchart()}
                disabled={fcLoading||!fcQuery.trim()}
                style={{
                  background:fcLoading?"rgba(255,255,255,.05)":"linear-gradient(135deg,#6366f1,#8b5cf6)",
                  color:fcLoading?"#475569":"white",
                  border:fcLoading?"1px solid rgba(255,255,255,.08)":"none",
                  borderRadius:12, padding:"12px 26px", fontSize:14, fontWeight:700,
                  cursor:fcLoading||!fcQuery.trim()?"not-allowed":"pointer",
                  whiteSpace:"nowrap", fontFamily:"'DM Sans',sans-serif", transition:"all .2s",
                  boxShadow:(!fcLoading&&fcQuery.trim())?"0 4px 24px rgba(99,102,241,.3)":"none",
                }}>
                {fcLoading ? (
                  <span style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:14, height:14, border:"2px solid rgba(255,255,255,.2)", borderTopColor:"white", borderRadius:"50%", animation:"spin .7s linear infinite" }} />
                    Generating…
                  </span>
                ) : "✨ Generate"}
              </button>
            </div>

            {/* Quick chips */}
            <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:24 }}>
              {[["Java OOP concepts","#6366f1"],["Spring Boot flow","#8b5cf6"],["JWT auth flow","#34d399"],["Bubble Sort","#fbbf24"],["REST API CRUD","#f472b6"],["Exception handling","#38bdf8"]].map(([label,color])=>(
                <button key={label} className="chip"
                  onClick={()=>{ setFcQuery(label); fetchFlowchart(label); }}
                  style={{ background:`${color}12`, color, borderColor:`${color}30` }}
                  onMouseEnter={e=>e.currentTarget.style.background=`${color}22`}
                  onMouseLeave={e=>e.currentTarget.style.background=`${color}12`}>
                  {label}
                </button>
              ))}
            </div>

            {/* Flowchart result */}
            <div className="scard" style={{ minHeight:280 }}>
              {!fcLoading && !fcCode && !fcError && (
                <div style={{ textAlign:"center", padding:"60px 0", color:"#334155" }}>
                  <div style={{ fontSize:52, marginBottom:14 }}>🗺️</div>
                  <p style={{ fontWeight:500, color:"#475569" }}>Enter a topic above to generate a flowchart</p>
                  <p style={{ fontSize:13, marginTop:6, color:"#334155" }}>Powered by Mermaid.js + AI</p>
                </div>
              )}
              {fcLoading && (
                <div style={{ textAlign:"center", padding:"60px 0", color:"#475569" }}>
                  <div style={{ width:40, height:40, border:"3px solid rgba(99,102,241,.2)", borderTopColor:"#6366f1", borderRadius:"50%", animation:"spin .9s linear infinite", margin:"0 auto 16px" }} />
                  <p style={{ fontWeight:500 }}>Generating your flowchart…</p>
                  <p style={{ fontSize:13, marginTop:5, color:"#334155" }}>This may take a few seconds</p>
                </div>
              )}
              {fcError && <div style={{ textAlign:"center", padding:"60px 0", color:"#f43f5e" }}><p>⚠️ {fcError}</p></div>}
              {fcCode && !fcLoading && (
                <>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                    <div style={{ color:"#eef0f6", fontWeight:600, fontSize:15 }}>📊 {fcQuery}</div>
                    <button
                      onClick={()=>{ setFcCode(""); setFcQuery(""); setFcError(""); }}
                      style={{ background:"transparent", border:"1px solid rgba(255,255,255,.08)", color:"#475569", borderRadius:9, padding:"5px 14px", fontSize:12, cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all .2s" }}
                      onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,.06)"; e.currentTarget.style.color="#94a3b8"; }}
                      onMouseLeave={e=>{ e.currentTarget.style.background="transparent"; e.currentTarget.style.color="#475569"; }}>
                      🔄 Reset
                    </button>
                  </div>
                  <div ref={fcRef} style={{ background:"rgba(0,0,0,.3)", borderRadius:12, padding:24, overflowX:"auto", minHeight:160, display:"flex", alignItems:"center", justifyContent:"center", border:"1px solid rgba(255,255,255,.06)" }} />
                  <details style={{ marginTop:18 }}>
                    <summary style={{ color:"#334155", fontSize:12, cursor:"pointer", outline:"none", userSelect:"none" }}>View raw Mermaid code</summary>
                    <pre style={{ marginTop:10, background:"rgba(0,0,0,.3)", border:"1px solid rgba(255,255,255,.06)", borderRadius:10, padding:14, color:"#475569", fontSize:12, overflowX:"auto", whiteSpace:"pre-wrap", wordBreak:"break-all", fontFamily:"'JetBrains Mono',monospace" }}>{fcCode}</pre>
                  </details>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
