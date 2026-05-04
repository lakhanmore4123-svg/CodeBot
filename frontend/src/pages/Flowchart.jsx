import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

/* ─── Mermaid lazy-loader ─── */
const loadMermaid = () =>
  new Promise((resolve) => {
    if (window.mermaid) return resolve(window.mermaid);
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
    script.onload = () => {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: 'dark',
        securityLevel: 'loose',
        flowchart: { useMaxWidth: true, htmlLabels: true },
        themeVariables: {
          darkMode: true,
          background: '#0f172a',
          primaryColor: '#38bdf8',
          primaryTextColor: '#e2e8f0',
          edgeLabelBackground: '#1e293b',
          lineColor: '#64748b',
        },
      });
      resolve(window.mermaid);
    };
    document.head.appendChild(script);
  });

/* ─────────────────────────────────────────────────────────────────
   sanitizeMermaid — MINIMAL, safe-only fixes
   Rule: only touch what is provably broken, never rewrite structure
───────────────────────────────────────────────────────────────── */
const sanitizeMermaid = (raw) => {
  if (!raw) return '';

  // 1. Strip markdown fences the AI sometimes wraps around the code
  let code = raw
    .replace(/^```[\w]*\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // 2. Normalise Windows line endings
  code = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 3. If the very first non-empty line is NOT a known diagram type,
  //    prepend "flowchart TD" so Mermaid has a valid header.
  const firstLine = code.split('\n').find(l => l.trim() !== '') || '';
  const hasHeader = /^(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|journey|gitGraph|mindmap|timeline|xychart)/i
    .test(firstLine.trim());
  if (!hasHeader) {
    code = 'flowchart TD\n' + code;
  }

  // 4. "graph LR/TD/TB/RL/BT" → "flowchart LR/TD/TB/RL/BT"
  //    (old alias that Mermaid 10 handles but can still trip up some builds)
  code = code.replace(/^graph\s+(LR|TD|TB|RL|BT)/im, 'flowchart $1');

  // 5. Fix unbalanced double-quotes on a line (most common AI mistake)
  //    If a line has an odd number of " chars, strip all of them from that line.
  code = code
    .split('\n')
    .map(line => {
      const qCount = (line.match(/"/g) || []).length;
      return qCount % 2 !== 0 ? line.replace(/"/g, '') : line;
    })
    .join('\n');

  return code.trim();
};

/* ─── Suggestion chips ─── */
const SUGGESTIONS = [
  'Java OOP concepts',
  'Spring Boot request lifecycle',
  'JWT Authentication flow',
  'Bubble Sort algorithm',
  'REST API CRUD flow',
  'Try-catch exception handling',
];
const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#fb923c', '#f472b6', '#a78bfa'];

let renderSeq = 0; // unique id per render call

/* ════════════════════════════════════════ */
const Flowchart = () => {
  const [query,       setQuery]   = useState('');
  const [mermaidCode, setMermaid] = useState('');
  const [loading,     setLoading] = useState(false);
  const [error,       setError]   = useState('');
  const diagramRef = useRef(null);

  /* ── Render whenever mermaidCode changes ── */
  useEffect(() => {
    if (!mermaidCode || !diagramRef.current) return;

    let cancelled = false;

    const render = async () => {
      const container = diagramRef.current;
      container.innerHTML = '';

      const mermaid = await loadMermaid();
      const clean   = sanitizeMermaid(mermaidCode);
      const id      = `fc-${++renderSeq}`;

      try {
        const { svg } = await mermaid.render(id, clean);
        if (!cancelled && container) container.innerHTML = svg;
      } catch (e) {
        // First attempt failed — try a minimal fallback before showing error
        try {
          const fallback =
            'flowchart TD\n' +
            `    A["${query || 'Topic'}"] --> B["Could not render full diagram"]\n` +
            '    B --> C["Try rephrasing your query"]';
          const { svg } = await mermaid.render(`${id}-fb`, fallback);
          if (!cancelled && container) {
            container.innerHTML =
              svg +
              "<p style='color:#f59e0b;font-size:12px;text-align:center;margin-top:8px'>" +
              '⚠️ Diagram was simplified — try rephrasing for a richer result.</p>';
          }
        } catch (_) {
          if (!cancelled && container) {
            container.innerHTML =
              "<div style='color:#f43f5e;padding:20px;text-align:center'>" +
              '<p>⚠️ <b>Could not render diagram</b></p>' +
              "<code style='font-size:11px;opacity:.7'>Check the raw code below</code></div>";
          }
        }
      }
    };

    render();
    return () => { cancelled = true; };
  }, [mermaidCode]);

  /* ── Fetch from backend ── */
  const fetchFlowchart = async (q) => {
    const topic = (q || query).trim();
    if (!topic) return;
    setLoading(true);
    setError('');
    setMermaid('');
    try {
      const res = await axios.get(`${API}/api/flowchart`, { params: { query: topic } });
      setMermaid(typeof res.data === 'string' ? res.data : JSON.stringify(res.data));
    } catch {
      setError('Backend connection failed. Please ensure your Spring Boot app is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter') fetchFlowchart(); };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#0a1120', color: 'white', fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar />

      <div style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '32px' }}>🗺️</span>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700 }}>Flowchart Generator</h1>
          </div>
          <p style={{ color: '#64748b', marginTop: '8px' }}>Visualize logic, algorithms, and architectures with AI</p>
        </div>

        {/* Search Bar */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe a process (e.g., How JWT works)..."
            style={{
              flex: 1,
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '12px',
              padding: '16px 20px',
              color: 'white',
              fontSize: '15px',
              outline: 'none',
            }}
          />
          <button
            onClick={() => fetchFlowchart()}
            disabled={loading || !query.trim()}
            style={{
              background: loading ? '#1e293b' : 'linear-gradient(135deg, #38bdf8, #818cf8)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '0 32px',
              fontWeight: 600,
              cursor: loading || !query.trim() ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {loading ? 'Generating...' : '✨ Generate'}
          </button>
        </div>

        {/* Suggestions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '32px' }}>
          {SUGGESTIONS.map((s, i) => (
            <button
              key={s}
              onClick={() => { setQuery(s); fetchFlowchart(s); }}
              style={{
                background: COLORS[i % COLORS.length] + '15',
                color: COLORS[i % COLORS.length],
                border: `1px solid ${COLORS[i % COLORS.length]}40`,
                borderRadius: '20px',
                padding: '6px 16px',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Main Canvas */}
        <div style={{
          background: '#0f172a',
          border: '1px solid #1e293b',
          borderRadius: '20px',
          padding: '32px',
          minHeight: '400px',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
          position: 'relative',
        }}>

          {loading && (
            <div style={{ textAlign: 'center', marginTop: '100px' }}>
              <div style={{ fontSize: '40px', animation: 'spin 2s linear infinite', display: 'inline-block' }}>⚙️</div>
              <p style={{ color: '#94a3b8', marginTop: '16px' }}>AI is architecting your flowchart...</p>
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </div>
          )}

          {error && (
            <div style={{ textAlign: 'center', marginTop: '100px', color: '#f43f5e' }}>
              <div style={{ fontSize: '40px' }}>❌</div>
              <p>{error}</p>
            </div>
          )}

          {!loading && !mermaidCode && !error && (
            <div style={{ textAlign: 'center', marginTop: '100px', color: '#334155' }}>
              <div style={{ fontSize: '60px', opacity: 0.2 }}>📊</div>
              <p>Results will appear here</p>
            </div>
          )}

          {mermaidCode && !loading && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid #1e293b', paddingBottom: '15px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', color: '#38bdf8' }}>Result for: {query}</h3>
                <button
                  onClick={() => { setMermaid(''); setQuery(''); setError(''); }}
                  style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '13px' }}
                >
                  Clear Canvas
                </button>
              </div>

              {/* SVG Output */}
              <div
                ref={diagramRef}
                style={{
                  background: '#070d17',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'center',
                  overflowX: 'auto',
                  minHeight: '120px',
                }}
              />

              <details style={{ marginTop: '24px' }}>
                <summary style={{ fontSize: '12px', color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
                  Show Raw Mermaid Code
                </summary>
                <pre style={{
                  marginTop: '10px',
                  background: '#020617',
                  padding: '16px',
                  borderRadius: '8px',
                  color: '#94a3b8',
                  fontSize: '12px',
                  overflowX: 'auto',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}>
                  {mermaidCode}
                </pre>
              </details>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Flowchart;
