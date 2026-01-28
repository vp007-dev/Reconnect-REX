"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import BackButton from './BackButton';

export default function StudentDashboard({ onBack, profile, onGoto }) {
  const studentId = profile?.id;
  const name = profile?.name || 'New Student';
  const email = profile?.email || '';

  const [stats, setStats] = useState(null);
  const [mentors, setMentors] = useState([]);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [connectionsCount, setConnectionsCount] = useState(0);
  const wsRef = useRef(null);
  const [chatExpanded, setChatExpanded] = useState(false);

  const mockMentors = [
    { id: 'mock_1', full_name: 'Priya Sharma', degree: 'M.Tech CS', department: 'Computer Science', graduation_year: 2016, current_company: 'Google', score: 95 },
    { id: 'mock_2', full_name: 'Rajesh Kumar', degree: 'B.Tech + MBA', department: 'Management', graduation_year: 2012, current_company: 'TechStartup Inc - CTO', score: 89 },
    { id: 'mock_3', full_name: 'Simran Kaur', degree: 'M.Tech CS', department: 'Computer Science', graduation_year: 2017, current_company: 'Microsoft', score: 92 },
  ];

  const conversationId = useMemo(() => {
    return selectedMentor && studentId ? `student:${studentId}:mentor:${selectedMentor.id}` : null;
  }, [selectedMentor, studentId]);
  const wsEnabled = (process.env.NEXT_PUBLIC_WS_ENABLED ?? '1') === '1';

  // Load network stats
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data.data || data);
      } catch (e) {
        console.error('Stats load error', e);
      }
    })();
  }, []);

  // Load mentor suggestions (AI matching)
  useEffect(() => {
    if (!studentId) return;
    (async () => {
      try {
        const res = await fetch(`/api/match/mentors?student_id=${encodeURIComponent(studentId)}&limit=6`);
        const data = await res.json();
        let list = data.suggestions || [];
        if (!list.length) list = mockMentors;
        setMentors(list);
        if (!selectedMentor && list.length) setSelectedMentor(list[0]);
      } catch (e) {
        console.error('Mentors load error', e);
      }
    })();
  }, [studentId]);

  // Load chat history and open WebSocket when mentor changes
  useEffect(() => {
    const load = async () => {
      if (!conversationId) return;
      try {
        const res = await fetch(`/api/chat/history?conversation_id=${encodeURIComponent(conversationId)}&limit=100`);
        const data = await res.json();
        setChatMessages(data.messages || []);
      } catch (e) {
        console.error('Chat history error', e);
      }
    };
    load();

    // connect WS (optional)
    if (conversationId && wsEnabled) {
      try {
        const httpBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000');
        const base = httpBase.replace(/^http/, 'ws');
        const ws = new WebSocket(`${base}/ws/chat?conversation_id=${encodeURIComponent(conversationId)}`);
        wsRef.current = ws;
        ws.onmessage = (evt) => {
          try {
            const payload = JSON.parse(evt.data);
            if (payload.type === 'typing') {
              setTyping(true);
              setTimeout(() => setTyping(false), 1200);
            } else if (payload.type === 'message') {
              setChatMessages((prev) => [...prev, { sender: payload.sender, message: payload.message, timestamp: payload.timestamp || new Date().toISOString() }]);
            }
          } catch {
            // ignore
          }
        };
        ws.onclose = () => { wsRef.current = null; };
      } catch (e) {
        console.error('WS connect failed', e);
      }
    }

    return () => {
      if (wsRef.current) { try { wsRef.current.close(); } catch { } wsRef.current = null; }
    };
  }, [conversationId]);

  const sendMessage = async () => {
    if (!chatInput.trim() || !conversationId) return;
    const msg = chatInput.trim();
    setChatInput('');
    const payload = { type: 'message', sender: `student:${studentId}`, message: msg, timestamp: new Date().toISOString() };
    setChatMessages((prev) => [...prev, { sender: payload.sender, message: payload.message, timestamp: payload.timestamp }]);
    // persist
    try {
      await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_id: conversationId, sender: payload.sender, message: payload.message, timestamp: payload.timestamp })
      });
    } catch (e) {
      console.error('Chat send failed', e);
    }
    // broadcast over WS
    try { wsRef.current?.send(JSON.stringify(payload)); } catch { }

    // request OpenRouter-backed mentor reply
    try {
      setTyping(true);
      // Try Next.js route first
      let ai = await fetch('/api/ai/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: conversationId,
          mentor_name: selectedMentor?.full_name || 'Mentor',
          user_message: msg,
          student_name: name,
          degree: undefined,
          department: undefined,
          goals: 'Find mentor guidance',
          history: chatMessages
        })
      });

      // Fallback to FastAPI if Next route is missing
      if (ai.status === 404) {
        const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').split('#')[0].trim();
        ai = await fetch(`${base}/ai/reply`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation_id: conversationId,
            mentor_name: selectedMentor?.full_name || 'Mentor',
            user_message: msg,
            student_name: name,
            degree: undefined,
            department: undefined,
            goals: 'Find mentor guidance',
            history: chatMessages
          })
        });
      }

      const aiData = await ai.json();
      const replyText = ai.ok && aiData.reply ? aiData.reply : pickAIFallback(msg, selectedMentor?.full_name || 'Mentor');
      const reply = { type: 'message', sender: `mentor:${selectedMentor?.id || 'ai'}`, message: replyText, timestamp: new Date().toISOString() };
      setChatMessages((prev) => [...prev, { sender: reply.sender, message: reply.message, timestamp: reply.timestamp }]);
      try { wsRef.current?.send(JSON.stringify(reply)); } catch { }
    } catch (e) {
      const reply = { type: 'message', sender: `mentor:${selectedMentor?.id || 'ai'}`, message: pickAIFallback(msg, selectedMentor?.full_name || 'Mentor'), timestamp: new Date().toISOString() };
      setChatMessages((prev) => [...prev, { sender: reply.sender, message: reply.message, timestamp: reply.timestamp }]);
    } finally {
      setTyping(false);
    }
  };

  function pickAIFallback(userMsg, mentorName) {
    const lower = userMsg.toLowerCase();
    if (lower.includes('resume') || lower.includes('cv')) return `${mentorName.split(' ')[0]}: Tailor your resume to one role, quantify impact, and keep it to one page.`;
    if (lower.includes('intern') || lower.includes('internship')) return `${mentorName.split(' ')[0]}: Apply early, showcase 2-3 solid projects, and network with alumni at your target companies.`;
    if (lower.includes('ds') || lower.includes('ml') || lower.includes('ai')) return `${mentorName.split(' ')[0]}: Build end-to-end ML projects and explain trade-offs; Kaggle and open-source help.`;
    return `${mentorName.split(' ')[0]}: Great question! Focus on a clear goal, consistent practice, and keep me updated on progress.`;
  }

  // connections count (persisted)
  useEffect(() => {
    (async () => {
      if (!profile?.id) return;
      try {
        const r = await fetch(`/api/connections/count?student_id=${encodeURIComponent(profile.id)}`);
        const j = await r.json();
        setConnectionsCount(j.count ?? 0);
      } catch {
        setConnectionsCount(mentors.length);
      }
    })();
  }, [profile?.id, mentors.length]);

  // Small inline growth chart from yearly stats
  const YearlyChart = () => {
    const byYear = stats?.by_year || {};
    const entries = Object.entries(byYear).sort(([a], [b]) => Number(a) - Number(b));
    const max = entries.reduce((m, [, v]) => Math.max(m, v), 1);
    const width = 260, height = 64, pad = 8;
    const points = entries.map(([year, val], idx) => {
      const x = pad + (idx * (width - 2 * pad)) / Math.max(entries.length - 1, 1);
      const y = height - pad - (val / max) * (height - 2 * pad);
      return `${x},${y}`;
    }).join(' ');
    return (
      <svg width={width} height={height}>
        <polyline fill="none" stroke="#8B5CF6" strokeWidth="2" points={points} />
      </svg>
    );
  };

  // Mock upcoming events by alumni (UI only for now)
  const upcomingEvents = [
    { id: 'ev1', title: 'AI in Industry: From Research to Product', date: 'Nov 22, 2025', time: '5:00 PM', venue: 'Auditorium A', host: 'Priya Sharma (Google)' },
    { id: 'ev2', title: 'Startup Journey: Zero to Series A', date: 'Dec 3, 2025', time: '4:30 PM', venue: 'Seminar Hall 2', host: 'Rajesh Kumar (CTO, TechStartup Inc)' },
    { id: 'ev3', title: 'Modern Web at Scale', date: 'Dec 10, 2025', time: '3:00 PM', venue: 'Block C, RM-301', host: 'Simran Kaur (Microsoft)' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', color: '#111111' }}>
      <BackButton onBack={onBack} />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 1rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', color: '#111111', margin: 0, fontFamily: 'var(--font-serif)' }}>Student Dashboard</h1>
            <p style={{ color: '#4b5563', marginTop: '0.25rem' }}>{name}{email ? ` • ${email}` : ''}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: 10, cursor: 'pointer' }} onClick={() => onGoto ? onGoto('ai-match') : (window.location.hash = '#ai-matching')}>🤖 AI Match</button>
            <button style={{ background: 'rgba(255,255,255,0.08)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', padding: '0.6rem 1rem', borderRadius: 10, cursor: 'pointer' }} onClick={() => window.location.hash = '#chat'}>💬 Chat</button>
          </div>
        </div>

        {/* Top stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
          <StatCard color="#10B981" label="Connections" value={connectionsCount} sub="Mentor contacts" />
          <StatCard color="#3B82F6" label="Total Alumni" value={stats?.total_alumni ?? '—'} sub="In the network" />
          <div style={{ padding: '1rem', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.8rem', color: '#4b5563' }}>Network Growth</div>
            <div style={{ marginTop: 6 }}><YearlyChart /></div>
          </div>
        </div>

        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '1rem' }}>
          {/* Left: AI Matching + Mentors list */}
          <div id="ai-matching" style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ padding: '1rem', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 0.5rem 0' }}>🤖 AI Matching</h3>
              <p style={{ margin: '0 0 0.75rem 0', color: '#4b5563' }}>Recommended mentors based on your degree and department</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                {mentors.map((m) => {
                  const active = selectedMentor?.id === m.id;
                  return (
                    <div key={m.id}
                      onMouseEnter={(e) => e.currentTarget.querySelector?.('.inner') && (e.currentTarget.querySelector('.inner').style.transform = 'translateY(-2px)')}
                      onMouseLeave={(e) => e.currentTarget.querySelector?.('.inner') && (e.currentTarget.querySelector('.inner').style.transform = 'translateY(0)')}
                      style={{
                        padding: 1,
                        borderRadius: 16,
                        background: active
                          ? 'linear-gradient(135deg, rgba(139,92,246,0.9), rgba(59,130,246,0.9))'
                          : 'linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.06))'
                      }}
                    >
                      <div className="inner" style={{
                        transition: 'transform 160ms ease',
                        borderRadius: 15,
                        padding: '0.95rem',
                        background: 'linear-gradient(180deg, rgba(17,17,17,0.85), rgba(12,12,12,0.9))',
                        border: '1px solid rgba(255,255,255,0.06)'
                      }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                            {m.full_name?.split(' ').map(s => s[0]).slice(0, 2).join('')}
                          </div>
                          <div style={{ cursor: 'pointer' }} onClick={() => setSelectedMentor(m)}>
                            <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{m.full_name}</div>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                              <span style={{ fontSize: '0.82rem', color: '#6b7280' }}> {m.degree || '—'} </span>
                              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}> • {m.department || '—'}</span>
                            </div>
                            {m.current_company && (
                              <div style={{ fontSize: '0.8rem', color: '#a3a3a3', marginTop: 6 }}>{m.current_company}</div>
                            )}
                          </div>
                          <div style={{ display: 'grid', alignItems: 'start', justifyItems: 'end', gap: 8 }}>
                            {typeof m.score === 'number' && (
                              <span style={{
                                fontSize: '0.8rem',
                                color: '#16a34a',
                                background: 'rgba(22,163,74,0.15)',
                                border: '1px solid rgba(22,163,74,0.25)',
                                padding: '4px 8px',
                                borderRadius: 999
                              }}>
                                Score {Math.round(m.score)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                          <div style={{ display: 'flex', gap: 10, color: '#a3a3a3', fontSize: '0.8rem' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8B5CF6', alignSelf: 'center' }} />
                            <span>Recommended mentor</span>
                          </div>
                          <button
                            onClick={async () => {
                              if (!profile?.id) return;
                              await fetch('/api/connections/connect', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ student_id: profile.id, mentor_id: m.id })
                              });
                              try { await fetch(`/api/connections/count?student_id=${encodeURIComponent(profile.id)}`); } catch { }
                            }}
                            style={{
                              background: 'linear-gradient(135deg, #10B981, #059669)',
                              color: 'white',
                              border: 'none',
                              padding: '0.55rem 0.95rem',
                              borderRadius: 10,
                              cursor: 'pointer',
                              boxShadow: '0 6px 18px rgba(16,185,129,0.25)',
                              fontWeight: 700
                            }}
                          >Connect</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {!mentors.length && <div style={{ color: '#4b5563' }}>No mentors found yet</div>}
              </div>
            </div>

            {/* Analytics panel */}
            <div style={{ padding: '1rem', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: 0 }}>📈 Network Statistics</h3>
              <p style={{ margin: '0.25rem 0 0.75rem 0', color: '#4b5563' }}>View your connections, engagement stats, and network growth.</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
                <MiniStat title="By Degree" value={Object.keys(stats?.by_degree || {}).length || 0} />
                <MiniStat title="By University" value={Object.keys(stats?.by_university || {}).length || 0} />
                <MiniStat title="OCR Imports" value={stats?.ocr_alumni ?? 0} />
                <MiniStat title="Manual" value={stats?.manual_alumni ?? 0} />
              </div>
            </div>

          </div>

          {/* Right: Chat (compact with expand) */}
          <div id="chat" style={{ padding: '1rem', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', minHeight: 0, alignSelf: 'start', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>💬 Chat</h3>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {selectedMentor && <div style={{ color: '#4b5563', fontSize: '0.9rem' }}>Mentor: {selectedMentor.full_name}</div>}
                <button onClick={() => setChatExpanded(true)} title="Expand" style={{ background: 'rgba(255,255,255,0.08)', color: 'white', border: '1px solid rgba(255,255,255,0.15)', padding: '0.35rem 0.6rem', borderRadius: 8, cursor: 'pointer' }}>⤢</button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '0.75rem', marginTop: '0.75rem' }}>
              <div style={{ borderRight: '1px solid rgba(255,255,255,0.1)', paddingRight: '0.5rem', overflowY: 'auto', height: 220 }}>
                {mentors.map((m) => (
                  <div key={m.id} onClick={() => setSelectedMentor(m)} style={{ padding: '0.5rem', borderRadius: 8, marginBottom: 6, cursor: 'pointer', background: selectedMentor?.id === m.id ? 'rgba(139,92,246,0.15)' : 'transparent' }}>
                    <div style={{ fontSize: '0.9rem' }}>{m.full_name.split(' ')[0]}</div>
                    <div style={{ fontSize: '0.75rem', color: '#4b5563' }}>{m.graduation_year || ''}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', height: 220 }}>
                <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', background: 'rgba(15,15,15,0.7)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }}>
                  {chatMessages.map((m, i) => {
                    const mine = (m.sender || '').startsWith(`student:${studentId}`);
                    return (
                      <div key={i} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 6 }}>
                        <div style={{ maxWidth: '75%', padding: '0.8rem 1rem', borderRadius: 12, background: mine ? 'linear-gradient(135deg, #8B5CF6, #3B82F6)' : 'rgba(255,255,255,0.06)', border: !mine ? '1px solid rgba(255,255,255,0.12)' : 'none', boxShadow: mine ? '0 6px 16px rgba(99,102,241,0.25)' : 'none' }}>
                          <div style={{ fontSize: '0.95rem' }}>{m.message}</div>
                          <div style={{ fontSize: '0.7rem', color: '#6b7280', marginTop: 2 }}>{new Date(m.timestamp || Date.now()).toLocaleTimeString()}</div>
                        </div>
                      </div>
                    );
                  })}
                  {!chatMessages.length && <div style={{ color: '#4b5563' }}>No messages yet. Say hello!</div>}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                  <input value={chatInput} onChange={(e) => { setChatInput(e.target.value); try { wsRef.current?.send(JSON.stringify({ type: 'typing', sender: `student:${studentId}` })); } catch { } }} placeholder={selectedMentor ? `Message ${selectedMentor.full_name}` : 'Select a mentor to start chatting'} disabled={!selectedMentor} style={{ flex: 1, padding: '0.75rem', background: '#333', color: 'white', border: '1px solid #555', borderRadius: 8 }} />
                  {typing && <span style={{ color: '#4b5563', fontSize: '0.85rem' }}>Mentor is typing…</span>}
                  <button type="submit" disabled={!selectedMentor || !chatInput.trim()} style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', color: 'white', border: 'none', padding: '0.75rem 1rem', borderRadius: 8, cursor: (!selectedMentor || !chatInput.trim()) ? 'not-allowed' : 'pointer' }}>Send</button>
                </form>
              </div>
            </div>
          </div>

          {/* Upcoming Events by Alumni (UI only) moved to right column */}
          <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: 0 }}>📅 Upcoming Events</h3>
            <p style={{ margin: '0.25rem 0 0.75rem 0', color: '#4b5563' }}>Talks and sessions by alumni at your campus</p>
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {upcomingEvents.map(ev => (
                <div key={ev.id} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 10, alignItems: 'center', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '0.7rem 0.8rem' }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                    {String(ev.date).split(' ')[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{ev.title}</div>
                    <div style={{ color: '#4b5563', fontSize: '0.85rem', marginTop: 2 }}>{ev.date} • {ev.time} • {ev.venue}</div>
                    <div style={{ color: '#6b7280', fontSize: '0.82rem', marginTop: 4 }}>Host: {ev.host}</div>
                  </div>
                  <button disabled style={{ background: 'rgba(255,255,255,0.08)', color: '#6b7280', border: '1px solid rgba(255,255,255,0.15)', padding: '0.45rem 0.8rem', borderRadius: 8, cursor: 'not-allowed' }}>Register (Soon)</button>
                </div>
              ))}
            </div>
          </div>

          {/* Project Collaboration (placeholder) moved to right column */}
          <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: 0 }}>🤝 Project Collaboration</h3>
            <p style={{ margin: '0.25rem 0 0.75rem 0', color: '#4b5563' }}>Team up with alumni on real-world projects (coming soon)</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'center', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '0.9rem' }}>
              <div style={{ color: '#6b7280', fontSize: '0.95rem' }}>
                Discover mentorship-backed projects in AI, Web, and Product. Submit your proposal and get matched.
              </div>
              <button disabled style={{ background: 'linear-gradient(135deg, #a78bfa, #6366f1)', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: 10, cursor: 'not-allowed', opacity: 0.7 }}>Explore (Soon)</button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen chat overlay */}
      {chatExpanded && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(5,5,5,0.9)', backdropFilter: 'blur(6px)', zIndex: 2000, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setChatExpanded(false)} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 0.8rem', borderRadius: 8, cursor: 'pointer' }}>← Back</button>
            </div>
            <div style={{ color: '#4b5563' }}>{selectedMentor ? `Mentor: ${selectedMentor.full_name}` : 'Chat'}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setChatExpanded(false)} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 0.8rem', borderRadius: 8, cursor: 'pointer' }}>Collapse</button>
              <button onClick={onBack} style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', color: 'white', border: 'none', padding: '0.5rem 0.8rem', borderRadius: 8, cursor: 'pointer' }}>Dashboard</button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1rem', padding: '1rem', height: '100%' }}>
            <div style={{ borderRight: '1px solid rgba(255,255,255,0.1)', paddingRight: '0.75rem', overflowY: 'auto' }}>
              {mentors.map((m) => (
                <div key={m.id} onClick={() => setSelectedMentor(m)} style={{ padding: '0.6rem', borderRadius: 8, marginBottom: 8, cursor: 'pointer', background: selectedMentor?.id === m.id ? 'rgba(139,92,246,0.18)' : 'transparent' }}>
                  <div style={{ fontSize: '1rem' }}>{m.full_name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#4b5563' }}>{m.graduation_year || ''}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', background: 'rgba(15,15,15,0.7)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12 }}>
                {chatMessages.map((m, i) => {
                  const mine = (m.sender || '').startsWith(`student:${studentId}`);
                  return (
                    <div key={i} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                      <div style={{ maxWidth: '75%', padding: '0.9rem 1.1rem', borderRadius: 12, background: mine ? 'linear-gradient(135deg, #8B5CF6, #3B82F6)' : 'rgba(255,255,255,0.06)', border: !mine ? '1px solid rgba(255,255,255,0.12)' : 'none', boxShadow: mine ? '0 6px 16px rgba(99,102,241,0.25)' : 'none' }}>
                        <div style={{ fontSize: '1rem' }}>{m.message}</div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: 4 }}>{new Date(m.timestamp || Date.now()).toLocaleTimeString()}</div>
                      </div>
                    </div>
                  );
                })}
                {!chatMessages.length && <div style={{ color: '#4b5563' }}>No messages yet. Say hello!</div>}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} style={{ display: 'flex', gap: '0.6rem', marginTop: '0.7rem', alignItems: 'center' }}>
                <input value={chatInput} onChange={(e) => { setChatInput(e.target.value); try { wsRef.current?.send(JSON.stringify({ type: 'typing', sender: `student:${studentId}` })); } catch { } }} placeholder={selectedMentor ? `Message ${selectedMentor.full_name}` : 'Select a mentor to start chatting'} disabled={!selectedMentor} style={{ flex: 1, padding: '0.9rem', background: '#333', color: 'white', border: '1px solid #555', borderRadius: 10 }} />
                {typing && <span style={{ color: '#4b5563', fontSize: '0.9rem' }}>Mentor is typing…</span>}
                <button type="submit" disabled={!selectedMentor || !chatInput.trim()} style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', color: 'white', border: 'none', padding: '0.9rem 1.1rem', borderRadius: 10, cursor: (!selectedMentor || !chatInput.trim()) ? 'not-allowed' : 'pointer' }}>Send</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ color, label, value, sub }) {
  return (
    <div style={{ padding: '1rem', borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
      <div style={{ fontSize: '0.8rem', color: '#4b5563' }}>{label}</div>
      <div style={{ fontSize: '1.6rem', fontWeight: 700, color }}>{value}</div>
      {sub && <div style={{ fontSize: '0.8rem', color: '#4b5563' }}>{sub}</div>}
    </div>
  );
}

function MiniStat({ title, value }) {
  return (
    <div style={{ padding: '0.8rem', borderRadius: 10, background: '#ffffff', border: '1px solid #e2e8f0' }}>
      <div style={{ fontSize: '0.8rem', color: '#4b5563' }}>{title}</div>
      <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{value}</div>
    </div>
  );
}
