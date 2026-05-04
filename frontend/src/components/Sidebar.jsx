import React from 'react';
import { useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();

  return (
    <div className="sidebar" style={{ width: '250px', background: '#0f172a', color: 'white', height: '100vh', padding: '20px' }}>
      <h3 style={{ color: '#38bdf8' }}>🤖 CODEBOT</h3>

      <button style={{ background: '#334155', color: 'white', width: '100%', padding: '10px', border: 'none', borderRadius: '5px', marginBottom: '20px' }}>
        + New Chat
      </button>

      <div className="nav-links">
        <p onClick={() => navigate('/chat')} style={{ cursor: 'pointer' }}>💬 Chats</p>

        <p onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
          📊 Dashboard
        </p>

        <p onClick={() => navigate('/progress')} style={{ cursor: 'pointer' }}>
          📊 Progress
        </p>

        <p onClick={() => navigate('/flowchart')} style={{ cursor: 'pointer' }}>
          🗺️ Flowchart
        </p>

        <p onClick={() => navigate('/frequency')} style={{ cursor: 'pointer' }}>
          🔥 Question Frequency
        </p>

        <p onClick={() => navigate('/')} style={{ cursor: 'pointer', marginTop: '50px', color: '#f43f5e' }}>
          🚪 Sign Out
        </p>
      </div>
    </div>
  );
};

export default Sidebar;