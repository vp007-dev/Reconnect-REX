"use client";
import { useState, useEffect } from 'react';
import BackButton from './BackButton';
import { Linkedin, Github, Mail, Edit3, ArrowRight, Loader2, Check, AlertCircle } from 'lucide-react';

export default function StudentRegistrationPage({ onBack, onRegistered }) {
  const [mode, setMode] = useState('choose'); // choose | linkedin | github | manual
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // shared form state
  const [university, setUniversity] = useState('Punjab University');
  const [degree, setDegree] = useState('B.Tech');
  const [department, setDepartment] = useState('CSE');
  const [batch, setBatch] = useState('2025');

  // LinkedIn
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  // GitHub
  const [githubUsername, setGithubUsername] = useState('');

  // LinkedIn OAuth popup handler
  useEffect(() => {
    const listener = async (e) => {
      if (!e?.data || e.data.type !== 'linkedin_profile') return;
      const raw = e.data.profile;
      try {
        // Normalize via OpenRouter
        const normResp = await fetch('/api/ai/normalize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: 'linkedin', raw })
        });
        const norm = await normResp.json();
        const n = norm.normalized || {};
        setFullName(n.full_name || `${raw.firstName || ''} ${raw.lastName || ''}`.trim());
        setEmail(n.email || raw.email || '');
        setUniversity(n.university || university);
        setBatch(n.graduation_year ? String(n.graduation_year) : batch);
        setDegree(n.degree || degree);
        setDepartment(n.department || department);
        setMode('linkedin');
      } catch (err) {
        console.error('Normalize failed', err);
      }
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, []);

  const handleCreateFromLinkedIn = async () => {
    setLoading(true);
    setMessage('');
    try {
      const body = {
        alumni: [
          {
            full_name: fullName || undefined,
            graduation_year: parseInt(batch) || undefined,
            degree: degree || undefined,
            department: department || undefined,
            email: email || undefined,
            university: university || undefined,
            notes: `LinkedIn: ${linkedinUrl}`
          }
        ]
      };
      const res = await fetch('/api/web-parser/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('Create failed');
      const data = await res.json();
      setMessage('✅ Profile created');
      onRegistered && onRegistered({ id: data.alumni_ids?.[0], name: fullName, email });
    } catch (e) {
      setMessage('❌ Failed to create profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFromGithub = async () => {
    if (!githubUsername) return;
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/github/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: githubUsername,
          university,
          degree,
          department,
          batch
        })
      });
      if (!res.ok) throw new Error('GitHub import failed');
      const data = await res.json();
      setMessage('✅ Imported from GitHub');
      onRegistered && onRegistered({ id: data.alumni_ids?.[0], name: data.full_name, email: data.email });
    } catch (e) {
      setMessage('❌ Failed to import from GitHub');
    } finally {
      setLoading(false);
    }
  };

  const Card = ({ title, desc, icon: Icon, color, onClick }) => (
    <div
      onClick={onClick}
      className="group cursor-pointer p-6 rounded-2xl bg-white border border-slate-200 hover:border-slate-900 hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-300"
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 transition-colors text-white"
        style={{ background: color }}
      >
        <Icon size={24} />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-black transition-colors">
        {title}
      </h3>
      <p className="text-slate-500 text-sm group-hover:text-slate-600 transition-colors">
        {desc}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      <BackButton onBack={onBack} />

      <div className="max-w-4xl mx-auto px-4 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-serif font-bold text-center mb-4 text-slate-900">
          Student Registration
        </h1>
        <p className="text-center text-slate-500 mb-12 text-lg">
          Import your details or continue manually
        </p>

        {mode === 'choose' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card title="Import from LinkedIn" desc="Paste your profile link or use OAuth" icon={Linkedin} color="#0077B5" onClick={() => setMode('linkedin')} />
            <Card title="Import from GitHub" desc="Great for developers" icon={Github} color="#24292e" onClick={() => setMode('github')} />
            <Card title="Institution Email" desc="Verify via college email" icon={Mail} color="#0ea5e9" onClick={() => setMode('email')} />
            <Card title="Fill Manually" desc="Enter your details" icon={Edit3} color="#10B981" onClick={() => setMode('manual')} />
          </div>
        )}

        {mode !== 'choose' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/50">
            {/* common academic fields */}
            <h3 className="font-serif font-bold text-xl mb-6 text-slate-900 border-b border-slate-100 pb-4">
              Academic Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">University</label>
                <input value={university} onChange={(e) => setUniversity(e.target.value)} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Degree</label>
                <input value={degree} onChange={(e) => setDegree(e.target.value)} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Department</label>
                <input value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Batch (Year)</label>
                <input value={batch} onChange={(e) => setBatch(e.target.value)} className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
              </div>
            </div>

            {mode === 'linkedin' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                  <h3 className="font-serif font-bold text-xl text-slate-900">LinkedIn Import</h3>
                  <button
                    onClick={() => window.open('/api/auth/linkedin/start', 'linkedin', 'width=600,height=700')}
                    className="bg-[#0077b5] hover:bg-[#006097] text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
                  >
                    <Linkedin size={18} /> Sign in with LinkedIn
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full name</label>
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">LinkedIn Profile URL</label>
                  <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://www.linkedin.com/in/username" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                </div>
                <div className="flex gap-4 mt-8 pt-4 border-t border-slate-100">
                  <button onClick={() => setMode('choose')} className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all">Back</button>
                  <button onClick={handleCreateFromLinkedIn} disabled={loading || !linkedinUrl} className="flex-[2] px-4 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />} Create Profile
                  </button>
                </div>
              </div>
            )}

            {mode === 'email' && (
              <div className="space-y-6">
                <h3 className="font-serif font-bold text-xl text-slate-900 pb-4 border-b border-slate-100">Email Verification</h3>
                <div className="flex gap-3">
                  <input placeholder="your.name@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                  <button onClick={async () => {
                    const r = await fetch('/api/auth/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
                    const j = await r.json();
                    alert(j.sent ? `Verification code sent. Demo code: ${j.demo_code}` : 'Send failed');
                  }} className="bg-sky-500 hover:bg-sky-600 text-white px-6 py-2 rounded-lg font-bold transition-colors">Send Code</button>
                </div>
                <div className="flex gap-3">
                  <input placeholder="6-digit code" value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                  <button onClick={async () => {
                    const r = await fetch('/api/auth/email/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: githubUsername }) });
                    const j = await r.json();
                    if (j.verified) {
                      setMessage('✅ Email verified');
                      // Create a minimal profile and auto-route to dashboard
                      try {
                        const nameGuess = (email?.split('@')[0] || 'Verified Student')
                          .split(/[._-]/).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
                        const alumni = [{
                          name: nameGuess,
                          email,
                          university: university || 'Your University',
                          batch: batch || '',
                          degree: degree || '',
                          department: department || '',
                          source: 'Institution Email'
                        }];
                        const resp = await fetch('/api/web-parser/add', {
                          method: 'POST', headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ alumni })
                        });
                        const data = await resp.json();
                        const id = data?.alumni_ids?.[0];
                        onRegistered && onRegistered({ id, name: nameGuess, email });
                      } catch (e) {
                        console.error('Auto-create after email verify failed', e);
                        onRegistered && onRegistered({ name: 'Verified Student', email });
                      }
                    } else {
                      alert('Invalid code');
                    }
                  }} className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold transition-colors">Verify</button>
                </div>
              </div>
            )}

            {mode === 'github' && (
              <div className="space-y-6">
                <h3 className="font-serif font-bold text-xl text-slate-900 pb-4 border-b border-slate-100">GitHub Import</h3>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">GitHub Username</label>
                  <input value={githubUsername} onChange={(e) => setGithubUsername(e.target.value)} placeholder="octocat" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                </div>
                <div className="flex gap-4 mt-8 pt-4 border-t border-slate-100">
                  <button onClick={() => setMode('choose')} className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all">Back</button>
                  <button onClick={handleCreateFromGithub} disabled={loading || !githubUsername} className="flex-[2] px-4 py-3 bg-[#24292e] text-white font-bold rounded-xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <Github size={18} />} Import & Create
                  </button>
                </div>
              </div>
            )}

            {mode === 'manual' && (
              <div className="space-y-6">
                <h3 className="font-serif font-bold text-xl text-slate-900 pb-4 border-b border-slate-100">Manual Entry</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full name</label>
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                  </div>
                </div>
                <div className="flex gap-4 mt-8 pt-4 border-t border-slate-100">
                  <button onClick={() => setMode('choose')} className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all">Back</button>
                  <button onClick={handleCreateFromLinkedIn} disabled={loading || !fullName} className="flex-[2] px-4 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />} Create Profile
                  </button>
                </div>
              </div>
            )}

            {message && (
              <div className={`mt-6 p-4 rounded-xl flex items-center gap-3 ${message.startsWith('✅') ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
                }`}>
                {message.startsWith('✅') ? <Check size={20} /> : <AlertCircle size={20} />}
                <span className="font-medium">{message}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}