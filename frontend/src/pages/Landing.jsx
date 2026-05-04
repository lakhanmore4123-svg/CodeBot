import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{background:#03050a;color:#e8eaf0;font-family:'Space Grotesk',sans-serif;overflow-x:hidden}
  ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#1a2540;border-radius:99px}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
  @keyframes slide-up{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:translateY(0)}}
  @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
  @keyframes typing-fade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
  .hero-enter{animation:slide-up .8s cubic-bezier(.16,1,.3,1) both}
  .d1{animation-delay:.05s}.d2{animation-delay:.2s}.d3{animation-delay:.35s}.d4{animation-delay:.5s}
  .btn-primary{
    display:inline-flex;align-items:center;gap:10px;padding:14px 32px;border-radius:12px;
    font-size:15px;font-weight:700;background:linear-gradient(135deg,#6366f1,#8b5cf6);
    color:white;border:none;cursor:pointer;font-family:'Space Grotesk',sans-serif;
    transition:all .25s;position:relative;overflow:hidden;
    box-shadow:0 4px 30px rgba(99,102,241,.35);letter-spacing:.01em;
  }
  .btn-primary::after{content:'';position:absolute;inset:0;background:linear-gradient(135deg,#818cf8,#a78bfa);opacity:0;transition:opacity .2s}
  .btn-primary:hover{transform:translateY(-2px);box-shadow:0 10px 48px rgba(99,102,241,.5)}
  .btn-primary:hover::after{opacity:1}
  .btn-primary>*{position:relative;z-index:1}
  .btn-ghost{
    display:inline-flex;align-items:center;gap:8px;padding:14px 28px;border-radius:12px;
    font-size:15px;font-weight:600;background:transparent;color:#94a3b8;
    border:1px solid rgba(255,255,255,.1);cursor:pointer;font-family:'Space Grotesk',sans-serif;
    transition:all .25s;letter-spacing:.01em;
  }
  .btn-ghost:hover{background:rgba(255,255,255,.05);color:#e2e8f0;border-color:rgba(255,255,255,.2)}
  .shimmer-text{
    background:linear-gradient(90deg,#6366f1,#a78bfa,#38bdf8,#6366f1);
    background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;
    background-clip:text;animation:shimmer 4s linear infinite;
  }
  .grid-bg{
    position:absolute;inset:0;
    background-image:linear-gradient(rgba(99,102,241,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.06) 1px,transparent 1px);
    background-size:60px 60px;
    mask-image:radial-gradient(ellipse 80% 60% at 50% 0%,black 40%,transparent 100%);
    pointer-events:none;
  }
  .feature-card{
    background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);
    border-radius:20px;padding:32px;transition:all .3s cubic-bezier(.16,1,.3,1);
    position:relative;overflow:hidden;
  }
  .feature-card:hover{transform:translateY(-6px);border-color:rgba(99,102,241,.3);box-shadow:0 24px 60px rgba(0,0,0,.4)}
  .lang-badge{
    display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:99px;
    background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);
    font-size:13px;font-weight:500;color:#94a3b8;transition:all .2s;cursor:default;
  }
  .lang-badge:hover{background:rgba(99,102,241,.1);border-color:rgba(99,102,241,.25);color:#a5b4fc}
  .stat-card{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:24px 28px;transition:border-color .3s}
  .stat-card:hover{border-color:rgba(99,102,241,.3)}
  .testimonial-card{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:20px;padding:28px;transition:all .3s}
  .testimonial-card:hover{border-color:rgba(99,102,241,.2);transform:translateY(-4px)}
  .nav-link{color:#64748b;font-size:14px;font-weight:500;cursor:pointer;transition:color .2s}
  .nav-link:hover{color:#e2e8f0}
  .chat-msg-in{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:0 14px 14px 14px;padding:12px 16px;font-size:13px;color:#cbd5e1;line-height:1.6;max-width:85%}
  .chat-msg-out{background:linear-gradient(135deg,#6366f1,#8b5cf6);border-radius:14px 0 14px 14px;padding:12px 16px;font-size:13px;color:white;line-height:1.6;max-width:85%;margin-left:auto}
  .glow{position:absolute;border-radius:50%;filter:blur(80px);pointer-events:none}
`;

const features = [
  { icon: '⚡', title: 'Instant AI Answers', desc: 'Get real-time explanations for any programming concept — from basics to advanced algorithms.', color: '#fbbf24' },
  { icon: '🔍', title: 'Smart Error Detection', desc: 'Paste your code and get detailed analysis of bugs, anti-patterns, and optimization tips.', color: '#34d399' },
  { icon: '📊', title: 'Progress Analytics', desc: 'Track your learning journey with heatmaps, milestones, and language-level progress bars.', color: '#6366f1' },
  { icon: '🗺️', title: 'Visual Flowcharts', desc: 'Auto-generate Mermaid diagrams for any algorithm, auth flow, or architecture concept.', color: '#38bdf8' },
  { icon: '🔥', title: 'Frequency Insights', desc: 'Discover the most asked questions — understand what topics learners struggle with most.', color: '#f472b6' },
  { icon: '📚', title: 'Structured Syllabus', desc: 'Curated curricula for Java, Python, and C — from basics to production-ready skills.', color: '#a78bfa' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [typedText, setTypedText] = useState('');
  const fullText = 'Master Programming with AI';

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < fullText.length) setTypedText(fullText.slice(0, ++i));
      else clearInterval(timer);
    }, 55);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ background: '#03050a', minHeight: '100vh' }}>
      <style>{GLOBAL_STYLES}</style>

      {/* ── NAV ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        padding: '0 5%', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: scrollY > 20 ? 'rgba(3,5,10,.88)' : 'transparent',
        backdropFilter: scrollY > 20 ? 'blur(20px)' : 'none',
        borderBottom: `1px solid ${scrollY > 20 ? 'rgba(255,255,255,.06)' : 'transparent'}`,
        transition: 'all .4s',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 0 20px rgba(99,102,241,.4)' }}>⚡</div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, color: '#f0f2f8', letterSpacing: '-0.03em' }}>CODEBOT</span>
        </div>
        <div style={{ display: 'flex', gap: 32 }}>
          {['Features', 'Progress', 'Languages'].map(l => <span key={l} className="nav-link">{l}</span>)}
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-ghost" onClick={() => navigate('/login', { state: { mode: 'login' } })} style={{ padding: '10px 20px', fontSize: 14 }}>Sign In</button>
          <button className="btn-primary" onClick={() => navigate('/login', { state: { mode: 'signup' } })} style={{ padding: '10px 22px', fontSize: 14 }}><span>Get Started</span><span>→</span></button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 5% 80px', overflow: 'hidden' }}>
        <div className="grid-bg" />
        <div className="glow" style={{ width: 700, height: 700, background: 'radial-gradient(circle,rgba(99,102,241,.15),transparent)', top: -150, left: '50%', transform: 'translateX(-50%)' }} />
        <div className="glow" style={{ width: 300, height: 300, background: 'radial-gradient(circle,rgba(56,189,248,.1),transparent)', bottom: 0, left: '8%' }} />
        <div className="glow" style={{ width: 250, height: 250, background: 'radial-gradient(circle,rgba(167,139,250,.1),transparent)', top: '30%', right: '4%' }} />

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: 860, margin: '0 auto' }}>
          <div className="hero-enter d1" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 99, background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.25)', marginBottom: 32 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#a5b4fc', display: 'inline-block', animation: 'blink 1.5s ease infinite' }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#a5b4fc', letterSpacing: '.07em' }}>AI-POWERED PROGRAMMING TUTOR</span>
          </div>

          <h1 className="hero-enter d2" style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 'clamp(40px,7vw,78px)', lineHeight: 1.05, letterSpacing: '-0.04em', marginBottom: 28, color: '#f0f2f8' }}>
            {typedText}
            <span style={{ animation: 'blink 1s step-end infinite', color: '#6366f1' }}>|</span>
            <br />
            <span className="shimmer-text">Like Never Before</span>
          </h1>

          <p className="hero-enter d3" style={{ fontSize: 'clamp(16px,2.2vw,19px)', color: '#64748b', maxWidth: 600, margin: '0 auto 48px', lineHeight: 1.75 }}>
            Your intelligent companion for mastering Java, Python, C, and more. Real-time help, smart debugging, visual flowcharts, and personalized progress tracking.
          </p>

          <div className="hero-enter d4" style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={() => navigate('/login', { state: { mode: 'signup' } })} style={{ fontSize: 16, padding: '16px 36px' }}><span>Start Learning Free</span><span>→</span></button>
            <button className="btn-ghost" onClick={() => navigate('/login', { state: { mode: 'login' } })} style={{ fontSize: 16, padding: '16px 28px' }}>I have an account</button>
          </div>

          <div style={{ marginTop: 64, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', animation: 'slide-up .8s .7s both' }}>
            {[{ icon: '☕', l: 'Java' }, { icon: '🐍', l: 'Python' }, { icon: '⚙️', l: 'C/C++' }, { icon: '🌐', l: 'JavaScript' }, { icon: '🗄️', l: 'SQL' }, { icon: '🎨', l: 'HTML/CSS' }].map(x => (
              <span key={x.l} className="lang-badge"><span>{x.icon}</span> {x.l}</span>
            ))}
          </div>
        </div>
      </section>


      {/* ── STATS STRIP ── */}
      <section style={{ padding: '60px 5%', borderTop: '1px solid rgba(255,255,255,.05)', borderBottom: '1px solid rgba(255,255,255,.05)', background: 'rgba(255,255,255,.02)' }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
          gap: 20,
          textAlign: 'center'
        }}>
          
          {[
            { value: '3+', label: 'Languages Supported' },
            { value: '4K+', label: 'Questions Answered' },
            { value: '50+', label: 'Programming Topics Covered' },
            { value: '300+', label: 'Flowcharts Generated' },
            { value: '500+', label: 'Daily Queries' },
            { value: '< 2 sec', label: 'Response Time' }
          ].map((item, i) => (
            <div key={i} className="stat-card">
              <h2 style={{
                fontSize: '28px',
                fontWeight: 800,
                fontFamily: "'Syne',sans-serif",
                color: '#6366f1',
                marginBottom: 6
              }}>
                {item.value}
              </h2>
              <p style={{
                fontSize: 13,
                color: '#64748b',
                letterSpacing: '.05em'
              }}>
                {item.label}
              </p>
            </div>
          ))}
      
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '100px 5%' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 72 }}>
            <div style={{ display: 'inline-block', padding: '5px 14px', borderRadius: 99, background: 'rgba(99,102,241,.1)', border: '1px solid rgba(99,102,241,.2)', fontSize: 11, fontWeight: 700, color: '#818cf8', letterSpacing: '.1em', marginBottom: 20 }}>FEATURES</div>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 'clamp(28px,4vw,48px)', letterSpacing: '-0.04em', color: '#f0f2f8', marginBottom: 16 }}>Everything you need to excel</h2>
            <p style={{ color: '#475569', fontSize: 17, maxWidth: 480, margin: '0 auto' }}>Built for serious learners who want to go from zero to production-ready.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20 }}>
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div style={{ width: 52, height: 52, borderRadius: 14, marginBottom: 20, background: `${f.color}15`, border: `1px solid ${f.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>{f.icon}</div>
                <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18, color: '#e2e8f0', marginBottom: 10 }}>{f.title}</h3>
                <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHAT PREVIEW ── */}
      <section style={{ padding: '100px 5%' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-block', padding: '5px 14px', borderRadius: 99, background: 'rgba(56,189,248,.1)', border: '1px solid rgba(56,189,248,.2)', fontSize: 11, fontWeight: 700, color: '#38bdf8', letterSpacing: '.1em', marginBottom: 24 }}>LIVE DEMO</div>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 'clamp(26px,3.5vw,42px)', letterSpacing: '-0.04em', color: '#f0f2f8', marginBottom: 20, lineHeight: 1.15 }}>Your AI tutor,<br />available 24/7</h2>
            <p style={{ color: '#64748b', fontSize: 16, lineHeight: 1.75, marginBottom: 36 }}>Ask anything — from "explain recursion" to "debug my Spring Boot controller". Expert-level answers instantly.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {['Instant code explanations with examples', 'Visual flowcharts for complex concepts', 'Bug detection & fix suggestions', 'Support for 6+ programming languages'].map((t, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: 'rgba(99,102,241,.15)', border: '1px solid rgba(99,102,241,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ color: '#818cf8', fontSize: 11 }}>✓</span>
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: 14 }}>{t}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <div style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 24, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,.5)' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,.02)' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['#f43f5e', '#fbbf24', '#34d399'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: .7 }} />)}
                </div>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#475569', fontFamily: "'JetBrains Mono',monospace" }}>codebot.ai/chat</span>
                </div>
              </div>
              <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>⚡</div>
                  <div className="chat-msg-in">Hi! I'm <strong style={{ color: '#a5b4fc' }}>CODEBOT</strong> — your AI tutor. What shall we learn today?</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div className="chat-msg-out">Can you explain recursion with a Python example?</div>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>⚡</div>
                  <div className="chat-msg-in">
                    Sure! Recursion is when a function calls itself:
                    <div style={{ marginTop: 10, padding: '10px 14px', background: 'rgba(0,0,0,.4)', borderRadius: 8, fontFamily: "'JetBrains Mono',monospace", fontSize: 12, color: '#a5b4fc', lineHeight: 1.7 }}>
                      <span style={{ color: '#f472b6' }}>def</span> <span style={{ color: '#34d399' }}>factorial</span>(n):<br />
                      {'  '}<span style={{ color: '#f472b6' }}>if</span> n == 0: <span style={{ color: '#f472b6' }}>return</span> 1<br />
                      {'  '}<span style={{ color: '#f472b6' }}>return</span> n * factorial(n-1)
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>⚡</div>
                  <div style={{ display: 'flex', gap: 5, padding: '12px 16px', background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)', borderRadius: '0 14px 14px 14px' }}>
                    {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1', animation: `blink 1.2s ${i * .2}s ease infinite` }} />)}
                  </div>
                </div>
                <div style={{ marginTop: 4, padding: '10px 16px', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ flex: 1, color: '#334155', fontSize: 13 }}>Ask CODEBOT anything…</span>
                  <div style={{ padding: '6px 14px', borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: 'white', fontSize: 12, fontWeight: 700 }}>Send ↑</div>
                </div>
              </div>
            </div>
            <div style={{ position: 'absolute', top: -16, right: -16, padding: '8px 16px', background: 'rgba(16,185,129,.15)', border: '1px solid rgba(16,185,129,.3)', borderRadius: 99, fontSize: 12, fontWeight: 600, color: '#34d399', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', display: 'inline-block', animation: 'blink 1.5s ease infinite' }} />
              Online · &lt;1s response
            </div>
          </div>
        </div>
      </section>



      {/* ── CTA ── */}
      <section style={{ padding: '100px 5%' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,.12),rgba(139,92,246,.08))', border: '1px solid rgba(99,102,241,.2)', borderRadius: 32, padding: '80px 60px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div className="glow" style={{ width: 500, height: 500, background: 'radial-gradient(circle,rgba(99,102,241,.18),transparent)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
            <div style={{ position: 'relative' }}>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 'clamp(28px,4.5vw,52px)', letterSpacing: '-0.04em', color: '#f0f2f8', marginBottom: 20, lineHeight: 1.1 }}>Ready to level up<br />your coding skills?</h2>
              <p style={{ color: '#64748b', fontSize: 18, marginBottom: 44, maxWidth: 460, margin: '0 auto 44px' }}>Start for free. No credit card required. Join thousands who code smarter with CODEBOT.</p>
              <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="btn-primary" onClick={() => navigate('/login', { state: { mode: 'signup' } })} style={{ fontSize: 16, padding: '16px 40px' }}><span>Get Started Free</span><span>→</span></button>
                <button className="btn-ghost" onClick={() => navigate('/login', { state: { mode: 'login' } })} style={{ fontSize: 16, padding: '16px 28px' }}>Sign In</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: '40px 5%', borderTop: '1px solid rgba(255,255,255,.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>⚡</div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: '#475569' }}>CODEBOT</span>
        </div>
        <span style={{ color: '#334155', fontSize: 13 }}>© 2026 CODEBOT. All rights reserved.</span>
        <div style={{ display: 'flex', gap: 24 }}>
          {['Privacy', 'Terms', 'Contact'].map(l => <span key={l} className="nav-link" style={{ fontSize: 13 }}>{l}</span>)}
        </div>
      </footer>
    </div>
  );
}
