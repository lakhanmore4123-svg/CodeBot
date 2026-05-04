import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList
} from 'recharts';
import Sidebar from '../components/Sidebar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#fb923c', '#f472b6', '#a78bfa', '#facc15', '#60a5fa'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '10px',
        padding: '10px 16px',
        color: 'white',
        boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
      }}>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '12px' }}>Question</p>
        <p style={{ margin: '4px 0', fontWeight: 600, fontSize: '14px', maxWidth: '200px', wordWrap: 'break-word' }}>
          {payload[0]?.payload?.question}
        </p>
        <p style={{ margin: 0, color: '#38bdf8', fontWeight: 700 }}>
          🔥 Asked {payload[0]?.value} time{payload[0]?.value !== 1 ? 's' : ''}
        </p>
      </div>
    );
  }
  return null;
};

const StatCard = ({ label, value, sub, color, icon }) => (
  <div style={{
    background: '#0f172a',
    border: `1px solid ${color}33`,
    borderRadius: '14px',
    padding: '20px 24px',
    minWidth: '180px',
    flex: 1,
    boxShadow: `0 4px 20px ${color}11`,
  }}>
    <div style={{ fontSize: '24px', marginBottom: '8px' }}>{icon}</div>
    <p style={{ margin: '0 0 4px 0', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</p>
    <p style={{ margin: '0 0 4px 0', color, fontWeight: 700, fontSize: '20px', wordBreak: 'break-word' }}>{value}</p>
    <p style={{ margin: 0, color: '#475569', fontSize: '12px' }}>{sub}</p>
  </div>
);

const Frequency = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${API}/api/analytics/top-questions`)
      .then(res => {
        const sorted = [...(res.data || [])].sort((a, b) => b.frequency - a.frequency);
        setData(sorted);
        setLoading(false);
      })
      .catch(err => {
        console.error('API Error:', err);
        setError('Could not load frequency data. Make sure the server is running.');
        setLoading(false);
      });
  }, []);

  // Shorten long questions for X-axis label
  const formatLabel = (value) => {
    if (!value) return '';
    return value.length > 18 ? value.slice(0, 15) + '…' : value;
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0a1120', fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar />

      <div style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <span style={{ fontSize: '32px' }}>🔥</span>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: 'white' }}>
              Question Frequency
            </h1>
          </div>
          <p style={{ margin: 0, color: '#64748b', fontSize: '15px' }}>
            Most asked questions across all chat sessions
          </p>
        </div>

        {/* Stat Cards */}
        {!loading && !error && data.length > 0 && (
          <div style={{ display: 'flex', gap: '16px', marginBottom: '36px', flexWrap: 'wrap' }}>
            <StatCard
              label="Top Question"
              value={`"${data[0]?.question}"`}
              sub={`Asked ${data[0]?.frequency} times`}
              color="#38bdf8"
              icon="🥇"
            />
            <StatCard
              label="Total Questions Tracked"
              value={data.length}
              sub="Unique questions"
              color="#34d399"
              icon="📋"
            />
            <StatCard
              label="Total Asks"
              value={data.reduce((sum, d) => sum + d.frequency, 0)}
              sub="Across all sessions"
              color="#a78bfa"
              icon="💬"
            />
          </div>
        )}

        {/* Chart Card */}
        <div style={{
          background: '#0f172a',
          borderRadius: '16px',
          border: '1px solid #1e293b',
          padding: '32px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
        }}>
          <h2 style={{ margin: '0 0 24px 0', color: 'white', fontSize: '18px', fontWeight: 600 }}>
            Top Questions by Frequency
          </h2>

          {loading && (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
              <p>Loading frequency data...</p>
            </div>
          )}

          {error && (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#f43f5e' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚠️</div>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && data.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
              <p>No questions tracked yet. Start chatting!</p>
            </div>
          )}

          {!loading && !error && data.length > 0 && (
            <ResponsiveContainer width="100%" height={380}>
              <BarChart
                data={data}
                margin={{ top: 20, right: 20, left: 0, bottom: 60 }}
                barCategoryGap="30%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="question"
                  tickFormatter={formatLabel}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={{ stroke: '#1e293b' }}
                  tickLine={false}
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: 'Frequency',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#475569',
                    fontSize: 12,
                    dy: 40,
                  }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(56,189,248,0.05)' }} />
                <Bar dataKey="frequency" radius={[8, 8, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                  <LabelList
                    dataKey="frequency"
                    position="top"
                    style={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Question List */}
        {!loading && !error && data.length > 0 && (
          <div style={{ marginTop: '28px' }}>
            <h2 style={{ color: 'white', fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
              📋 Ranked List
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.map((item, index) => (
                <div key={item.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  background: '#0f172a',
                  border: '1px solid #1e293b',
                  borderRadius: '12px',
                  padding: '14px 20px',
                  transition: 'border-color 0.2s',
                  cursor: 'default',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = COLORS[index % COLORS.length]}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#1e293b'}
                >
                  <span style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: COLORS[index % COLORS.length] + '22',
                    color: COLORS[index % COLORS.length],
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '13px', flexShrink: 0,
                  }}>
                    #{index + 1}
                  </span>
                  <span style={{ flex: 1, color: '#e2e8f0', fontSize: '14px' }}>{item.question}</span>
                  <span style={{
                    background: COLORS[index % COLORS.length] + '22',
                    color: COLORS[index % COLORS.length],
                    padding: '4px 12px', borderRadius: '20px',
                    fontSize: '13px', fontWeight: 600, flexShrink: 0,
                  }}>
                    🔥 {item.frequency}x
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


export default Frequency;